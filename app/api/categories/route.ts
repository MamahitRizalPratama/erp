import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type Category = {
  id: string;
  name: string;
  type: "produk" | "bahan-baku";
  createdAt: string;
};

const dataDirectory = join(process.cwd(), "data");
const dataFile = join(dataDirectory, "categories.json");

async function readCategories(): Promise<Category[]> {
  const content = await readFile(dataFile, "utf8");
  const categories = JSON.parse(content);
  if (!Array.isArray(categories)) throw new Error("Data kategori tidak valid.");
  return categories;
}

async function writeCategories(categories: Category[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(dataFile, JSON.stringify(categories, null, 2), "utf8");
}

export async function GET(request: Request) {
  try {
    const type = new URL(request.url).searchParams.get("type");
    const categories = await readCategories();
    return NextResponse.json(
      type === "produk" || type === "bahan-baku"
        ? categories.filter((category) => category.type === type)
        : categories
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal membaca kategori.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const type = body.type === "bahan-baku" ? "bahan-baku" : "produk";
    if (!name) {
      return NextResponse.json({ error: "Nama kategori wajib diisi." }, { status: 400 });
    }

    const categories = await readCategories();
    if (categories.some((category) => category.type === type && category.name.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json({ error: "Kategori sudah ada." }, { status: 409 });
    }

    const category: Category = {
      id: randomUUID(),
      name,
      type,
      createdAt: new Date().toISOString(),
    };
    await writeCategories([category, ...categories]);
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyimpan kategori.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
