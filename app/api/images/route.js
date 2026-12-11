import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  MAX_IMAGE_CAPACITY,
  categoryCodePrefixes,
  validateImageFile,
} from "@/lib/catalog-data";
import {
  createCloudImage,
  createLocalImage,
  deleteCloudImage,
  deleteCloudStorageObject,
  deleteLocalImage,
  getCatalogSupplierById,
  listCatalogImages,
  mapCloudImage,
  updateCloudImage,
  updateLocalImage,
  uploadCloudImage,
} from "@/lib/catalog-repository";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminSession } from "@/lib/admin-auth";

const pageSizeDefault = 12;

function filterCatalogImages(images, category, search) {
  const normalizedSearch = search.trim().toLowerCase();
  return images.filter((image) => {
    const matchesCategory = category === "All" || image.category === category;
    const matchesSearch =
      !normalizedSearch ||
      image.imageCode.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });
}

function localFileExtension(file) {
  const extensionByType = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
  };
  return extensionByType[file.type] || ".jpg";
}

function positiveCost(value) {
  const rawCost = String(value ?? "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(rawCost)) return null;
  const cost = Number(rawCost);
  return Number.isFinite(cost) && cost > 0 && cost <= 9999999999.99 ? cost : null;
}

async function removeLocalFile(imageUrl) {
  if (!imageUrl?.startsWith("/uploads/")) return;
  const filePath = path.join(process.cwd(), "public", "uploads", path.basename(imageUrl));
  await unlink(filePath).catch(() => {});
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "All";
    const search = searchParams.get("search") || "";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(10000, Math.max(1, Number(searchParams.get("pageSize") || pageSizeDefault)));
    const filtered = filterCatalogImages(await listCatalogImages(), category, search);
    const start = (page - 1) * pageSize;

    const pageItems = filtered.slice(start, start + pageSize);
    const isAdmin = await getAdminSession();
    const items = isAdmin
      ? pageItems
      : pageItems.map(({ originalCost, supplierId, supplierName, ...publicImage }) => publicImage);

    return NextResponse.json({
      items,
      page,
      total: filtered.length,
      pageSize,
      maxCapacity: MAX_IMAGE_CAPACITY,
    });
  } catch (error) {
    return NextResponse.json({ error: "Unable to load catalogue images." }, { status: 503 });
  }
}

export async function POST(request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in is required." }, { status: 401 });
  }

  let uploadedStoragePath = "";
  let localFilePath = "";

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const category = String(formData.get("category") || "");
    const originalCost = positiveCost(formData.get("originalCost"));
    const retailCost = positiveCost(formData.get("retailCost"));
    const supplierId = String(formData.get("supplierId") || "");

    if (!file || typeof file.arrayBuffer !== "function" || !categoryCodePrefixes[category] || originalCost === null || retailCost === null || !supplierId) {
      return NextResponse.json({ error: "Choose an image, enter positive costs, select a supplier, and choose a supported category." }, { status: 400 });
    }

    const validation = validateImageFile({ type: file.type, name: file.name, size: file.size });
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    if ((await listCatalogImages()).length >= MAX_IMAGE_CAPACITY) {
      return NextResponse.json({ error: "Maximum image capacity reached." }, { status: 400 });
    }

    if (!(await getCatalogSupplierById(supplierId))) {
      return NextResponse.json({ error: "Select a valid supplier." }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    let record;

    if (supabase) {
      const storagePath = `${randomUUID()}${localFileExtension(file)}`;
      const uploaded = await uploadCloudImage(file, storagePath);
      uploadedStoragePath = uploaded.path;
      try {
        record = mapCloudImage(await createCloudImage({
          imageUrl: uploaded.publicUrl,
          storagePath: uploaded.path,
          category,
          originalCost,
          retailCost,
          supplierId,
        }));
      } catch (error) {
        await deleteCloudStorageObject(uploaded.path);
        uploadedStoragePath = "";
        throw error;
      }
    } else {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "Configure Supabase Storage and PostgreSQL before uploading in production." }, { status: 503 });
      }
      const fileName = `${randomUUID()}${localFileExtension(file)}`;
      const uploadsDirectory = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadsDirectory, { recursive: true });
      localFilePath = path.join(uploadsDirectory, fileName);
      await writeFile(localFilePath, Buffer.from(await file.arrayBuffer()));
      record = await createLocalImage({
        imageUrl: `/uploads/${fileName}`,
        category,
        originalCost,
        retailCost,
        supplierId,
        fileName: file.name,
      });
    }

    return NextResponse.json({ success: true, item: record });
  } catch (error) {
    if (uploadedStoragePath) await deleteCloudStorageObject(uploadedStoragePath);
    if (localFilePath) await unlink(localFilePath).catch(() => {});
    return NextResponse.json({ error: error.message || "Unable to upload image." }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || "");
    const category = String(body.category || "");
    const originalCost = positiveCost(body.originalCost);
    const retailCost = positiveCost(body.retailCost);
    const supplierId = String(body.supplierId || "");
    if (!id || !categoryCodePrefixes[category] || originalCost === null || retailCost === null || !supplierId) {
      return NextResponse.json({ error: "Image ID, supported category, positive costs, and supplier are required." }, { status: 400 });
    }

    if (!(await getCatalogSupplierById(supplierId))) {
      return NextResponse.json({ error: "Select a valid supplier." }, { status: 400 });
    }

    if (getSupabaseAdminClient()) {
      const item = mapCloudImage(await updateCloudImage({ id, category, originalCost, retailCost, supplierId }));
      return NextResponse.json({ success: true, item });
    }

    const item = await updateLocalImage({ id, category, originalCost, retailCost, supplierId });
    if (!item) return NextResponse.json({ error: "Image not found." }, { status: 404 });
    return NextResponse.json({ success: true, item });
  } catch (error) {
    const status = error.code === "23503" ? 400 : 500;
    return NextResponse.json({ error: error.message || "Unable to update image." }, { status });
  }
}

export async function DELETE(request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Image ID is missing." }, { status: 400 });

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      await deleteCloudImage(id);
    } else {
      const image = await deleteLocalImage(id);
      if (!image) return NextResponse.json({ error: "Image not found." }, { status: 404 });
      await removeLocalFile(image.imageUrl);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to delete image." }, { status: 500 });
  }
}