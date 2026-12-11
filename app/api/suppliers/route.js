import { NextResponse } from "next/server";
import {
  createCatalogSupplier,
  listCatalogSuppliers,
} from "@/lib/catalog-repository";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    return NextResponse.json({ items: await listCatalogSuppliers() });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to load suppliers." }, { status: 503 });
  }
}

export async function POST(request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 100) {
      return NextResponse.json({ error: "Enter a supplier name of 1 to 100 characters." }, { status: 400 });
    }

    const supplier = await createCatalogSupplier(name);
    return NextResponse.json({ success: true, item: supplier }, { status: 201 });
  } catch (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "A supplier with this name already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: error.message || "Unable to save supplier." }, { status: 500 });
  }
}
