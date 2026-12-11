import { NextResponse } from "next/server";
import { getNextImageCode } from "@/lib/catalog-repository";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in is required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "";

  try {
    const imageCode = await getNextImageCode(category);
    return NextResponse.json({ imageCode });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to generate image code." }, { status: 400 });
  }
}