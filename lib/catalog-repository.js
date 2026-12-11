import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  categoryCodePrefixes,
  getNextCategorySerial,
  generateImageCode,
  productImages,
} from "@/lib/catalog-data";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const CATALOG_STORAGE_BUCKET = "jewellery-images";
const localCatalogPath = path.join(process.cwd(), ".catalog-data", "catalog.json");
let localWriteQueue = Promise.resolve();

async function readLocalCatalog() {
  try {
    const catalog = JSON.parse(await readFile(localCatalogPath, "utf8"));
    catalog.images ||= [];
    catalog.suppliers ||= [];
    catalog.counters ||= {};
    for (const category of Object.keys(categoryCodePrefixes)) {
      const savedCounter = Number(catalog.counters[category]) || 0;
      const imageCounter = catalog.images.reduce((highest, image) => (
        image.category === category
          ? Math.max(highest, Number(image.categorySerialNumber || image.serialNumber) || 0)
          : highest
      ), 0);
      catalog.counters[category] = Math.max(savedCounter, imageCounter, getNextCategorySerial(category) - 1);
    }
    return catalog;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const counters = Object.fromEntries(Object.keys(categoryCodePrefixes).map((category) => [category, 0]));
    for (const image of productImages) {
      counters[image.category] = Math.max(
        counters[image.category] || 0,
        image.categorySerialNumber || productImages.filter((item) => item.category === image.category).indexOf(image) + 1,
      );
    }
    return {
      images: productImages.map((image) => ({
        ...image,
        categorySerialNumber: productImages.filter((item) => item.category === image.category).indexOf(image) + 1,
        originalCost: null,
        retailCost: null,
        supplierId: null,
        supplierName: "",
      })),
      counters,
      suppliers: [],
    };
  }
}

async function writeLocalCatalog(catalog) {
  await mkdir(path.dirname(localCatalogPath), { recursive: true });
  await writeFile(localCatalogPath, JSON.stringify(catalog, null, 2), "utf8");
}

function withLocalCatalogWrite(operation) {
  const next = localWriteQueue.then(async () => {
    const catalog = await readLocalCatalog();
    const result = await operation(catalog);
    await writeLocalCatalog(catalog);
    return result;
  });
  localWriteQueue = next.catch(() => {});
  return next;
}

export async function listLocalCatalogImages() {
  const { images } = await readLocalCatalog();
  return images.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function listLocalSuppliers() {
  const { suppliers } = await readLocalCatalog();
  return suppliers.sort((a, b) => a.name.localeCompare(b.name));
}

export async function createLocalSupplier(name) {
  return withLocalCatalogWrite((catalog) => {
    const normalizedName = name.trim();
    const duplicate = catalog.suppliers.some(
      (supplier) => supplier.name.trim().toLocaleLowerCase() === normalizedName.toLocaleLowerCase(),
    );
    if (duplicate) {
      const error = new Error("A supplier with this name already exists.");
      error.code = "23505";
      throw error;
    }

    const supplier = {
      id: randomUUID(),
      name: normalizedName,
      createdAt: new Date().toISOString(),
    };
    catalog.suppliers.push(supplier);
    return supplier;
  });
}

export async function getLocalSupplierById(id) {
  const { suppliers } = await readLocalCatalog();
  return suppliers.find((supplier) => supplier.id === id) || null;
}

export async function createLocalImage({ imageUrl, category, originalCost, retailCost, supplierId, fileName }) {
  return withLocalCatalogWrite((catalog) => {
    const supplier = catalog.suppliers.find((item) => item.id === supplierId);
    if (!supplier) throw new Error("Select a valid supplier.");

    catalog.counters[category] = Math.max(catalog.counters[category] || 0, getNextCategorySerial(category) - 1) + 1;
    const categorySerialNumber = catalog.counters[category];
    const record = {
      id: randomUUID(),
      imageCode: generateImageCode(category, categorySerialNumber),
      enteredNumber: categorySerialNumber,
      serialNumber: categorySerialNumber,
      categorySerialNumber,
      category,
      originalCost,
      retailCost,
      supplierId,
      supplierName: supplier.name,
      imageUrl,
      createdAt: new Date().toISOString(),
      fileName,
    };
    catalog.images.unshift(record);
    return record;
  });
}

export async function updateLocalImage({ id, category, originalCost, retailCost, supplierId }) {
  return withLocalCatalogWrite((catalog) => {
    const image = catalog.images.find((item) => item.id === id);
    if (!image) return null;
    const supplier = catalog.suppliers.find((item) => item.id === supplierId);
    if (!supplier) throw new Error("Select a valid supplier.");

    if (category !== image.category || !image.categorySerialNumber) {
      catalog.counters[category] = (catalog.counters[category] || 0) + 1;
      image.categorySerialNumber = catalog.counters[category];
      image.serialNumber = image.categorySerialNumber;
    }
    image.category = category;
    image.imageCode = generateImageCode(category, image.categorySerialNumber || image.serialNumber);
    image.originalCost = originalCost;
    image.retailCost = retailCost;
    image.supplierId = supplierId;
    image.supplierName = supplier.name;
    return image;
  });
}

export async function deleteLocalImage(id) {
  return withLocalCatalogWrite((catalog) => {
    const index = catalog.images.findIndex((item) => item.id === id);
    if (index < 0) return null;
    return catalog.images.splice(index, 1)[0];
  });
}

function mapDatabaseImage(row) {
  return {
    id: row.id,
    imageCode: row.image_code,
    enteredNumber: row.entered_number,
    serialNumber: row.category_serial_number ?? row.serial_number,
    categorySerialNumber: row.category_serial_number ?? row.serial_number,
    category: row.categories?.name ?? row.category,
    imageUrl: row.image_url,
    storagePath: row.storage_path,
    createdAt: row.created_at,
    fileName: row.storage_path?.split("/").at(-1),
    originalCost: row.original_cost === null || row.original_cost === undefined ? null : Number(row.original_cost),
    retailCost: row.retail_cost === null || row.retail_cost === undefined ? null : Number(row.retail_cost),
    supplierId: row.supplier_id ?? null,
    supplierName: row.supplier?.name ?? row.suppliers?.name ?? row.supplier_name ?? "",
  };
}

function raiseSupabaseError(error) {
  if (error) {
    const raisedError = new Error(error.message || "Supabase catalogue request failed.");
    raisedError.code = error.code;
    throw raisedError;
  }
}

export async function listCatalogImages() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return listLocalCatalogImages();

  const { data, error } = await supabase
    .from("images")
    .select("id,image_code,entered_number,serial_number,category_serial_number,image_url,storage_path,created_at,original_cost,retail_cost,supplier_id,categories(name),supplier:suppliers!images_supplier_id_fkey(name)")
    .order("created_at", { ascending: false })
    .limit(10000);
  raiseSupabaseError(error);
  return (data || []).map(mapDatabaseImage);
}

export async function listCatalogSuppliers() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return listLocalSuppliers();

  const { data, error } = await supabase.from("suppliers").select("id,name,created_at").order("name");
  raiseSupabaseError(error);
  return (data || []).map((supplier) => ({
    id: supplier.id,
    name: supplier.name,
    createdAt: supplier.created_at,
  }));
}

export async function getCatalogSupplierById(id) {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return getLocalSupplierById(id);

  const { data, error } = await supabase.from("suppliers").select("id,name").eq("id", id).maybeSingle();
  raiseSupabaseError(error);
  return data;
}

export async function createCatalogSupplier(name) {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return createLocalSupplier(name);

  const { data, error } = await supabase.from("suppliers").insert({ name }).select("id,name,created_at").single();
  raiseSupabaseError(error);
  return { id: data.id, name: data.name, createdAt: data.created_at };
}

export async function getNextImageCode(category) {
  const supabase = getSupabaseAdminClient();

  if (!categoryCodePrefixes[category]) {
    throw new Error("Select a supported jewellery category.");
  }

  if (!supabase) {
    const catalog = await readLocalCatalog();
    const usedSerial = catalog.counters[category] || getNextCategorySerial(category) - 1;
    return generateImageCode(category, usedSerial + 1);
  }

  const { data, error } = await supabase.rpc("preview_catalog_image_code", {
    p_category: category,
  });
  raiseSupabaseError(error);
  return data;
}

export async function createCloudImage({ imageUrl, storagePath, category, originalCost, retailCost, supplierId }) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.rpc("create_catalog_image", {
    p_image_url: imageUrl,
    p_storage_path: storagePath,
    p_category: category,
    p_original_cost: originalCost,
    p_retail_cost: retailCost,
    p_supplier_id: supplierId,
  });
  raiseSupabaseError(error);
  return data;
}

export async function updateCloudImage({ id, category, originalCost, retailCost, supplierId }) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.rpc("update_catalog_image", {
    p_image_id: id,
    p_category: category,
    p_original_cost: originalCost,
    p_retail_cost: retailCost,
    p_supplier_id: supplierId,
  });
  raiseSupabaseError(error);
  return data;
}

export async function deleteCloudImage(id) {
  const supabase = getSupabaseAdminClient();
  const { data: image, error: lookupError } = await supabase
    .from("images")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();
  raiseSupabaseError(lookupError);

  const { error } = await supabase.from("images").delete().eq("id", id);
  raiseSupabaseError(error);

  if (image?.storage_path) {
    const { error: storageError } = await supabase.storage
      .from(CATALOG_STORAGE_BUCKET)
      .remove([image.storage_path]);
    if (storageError) console.error("Unable to remove deleted catalogue image from Storage:", storageError.message);
  }
}

export async function uploadCloudImage(file, storagePath) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.storage
    .from(CATALOG_STORAGE_BUCKET)
    .upload(storagePath, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
    });
  raiseSupabaseError(error);

  const { data: publicUrl } = supabase.storage
    .from(CATALOG_STORAGE_BUCKET)
    .getPublicUrl(data.path);

  return { path: data.path, publicUrl: publicUrl.publicUrl };
}

export async function deleteCloudStorageObject(storagePath) {
  const supabase = getSupabaseAdminClient();
  if (!supabase || !storagePath) return;
  const { error } = await supabase.storage.from(CATALOG_STORAGE_BUCKET).remove([storagePath]);
  if (error) console.error("Unable to clean up catalogue image from Storage:", error.message);
}

export function mapCloudImage(image) {
  return mapDatabaseImage(image);
}