import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type InventoryItem = {
  id: string;
  type: "produk" | "bahan-baku";
  name: string;
  sku: string;
  barcode: string;
  category: string;
  unit: string;
  price: number;
  stock: number;
  safetyStock: number;
  cost: number;
  photo: string;
  canBeSold: boolean;
  canBePurchased: boolean;
  variantCount: number;
  onHand: number;
  createdAt: string;
};

const dataDirectory = join(process.cwd(), "data");
const dataFile = join(dataDirectory, "inventory.json");

async function readItems(): Promise<InventoryItem[]> {
  const content = await readFile(dataFile, "utf8");
  const items = JSON.parse(content);
  if (!Array.isArray(items)) {
    throw new Error("Data inventory tidak valid.");
  }
  return items;
}

async function writeItems(items: InventoryItem[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(dataFile, JSON.stringify(items, null, 2), "utf8");
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  try {
    return NextResponse.json(await readItems(), {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal membaca data inventory.";
    return errorResponse(message, 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const price = Number(body.price);

    const missing: string[] = [];
    if (!name) missing.push("Nama");
    if (!category) missing.push("Kategori");
    if (!Number.isFinite(price) || price <= 0) missing.push("Harga");
    if (missing.length > 0) {
      return errorResponse(`Wajib diisi: ${missing.join(", ")}`, 400);
    }

    const items = await readItems();
    const item: InventoryItem = {
      id: randomUUID(),
      type: body.type === "bahan-baku" ? "bahan-baku" : "produk",
      name,
      sku: typeof body.sku === "string" ? body.sku.trim() : "",
      barcode: typeof body.barcode === "string" ? body.barcode.trim() : "",
      category,
      unit: body.type === "bahan-baku" ? "kg" : "pcs",
      price,
      stock: Number(body.stock) || 0,
      safetyStock: Number(body.safetyStock) || 0,
      cost: Number(body.cost) || 0,
      photo: typeof body.photo === "string" ? body.photo : "",
      canBeSold: body.canBeSold !== false,
      canBePurchased: body.canBePurchased !== false,
      variantCount: 2,
      onHand: 36,
      createdAt: new Date().toISOString(),
    };

    await writeItems([item, ...items]);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyimpan data inventory.";
    return errorResponse(message, 500);
  }

}

export async function PUT(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return errorResponse("ID inventory wajib diisi.", 400);

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const price = Number(body.price);

    const missing: string[] = [];
    if (!name) missing.push("Nama");
    if (!category) missing.push("Kategori");
    if (!Number.isFinite(price) || price <= 0) missing.push("Harga");
    if (missing.length > 0) {
      return errorResponse(`Wajib diisi: ${missing.join(", ")}`, 400);
    }

    const items = await readItems();
    const itemIndex = items.findIndex((item) => item.id === id);
    if (itemIndex === -1) {
      return errorResponse("Data inventory tidak ditemukan.", 404);
    }

    const current = items[itemIndex];
    const updated: InventoryItem = {
      ...current,
      type: body.type === "bahan-baku" ? "bahan-baku" : "produk",
      name,
      sku: typeof body.sku === "string" ? body.sku.trim() : "",
      barcode: typeof body.barcode === "string" ? body.barcode.trim() : "",
      category,
      unit: body.type === "bahan-baku" ? "kg" : "pcs",
      price,
      stock: Number(body.stock) || 0,
      safetyStock: Number(body.safetyStock) || 0,
      cost: Number(body.cost) || 0,
      photo: typeof body.photo === "string" ? body.photo : current.photo,
      canBeSold: body.canBeSold !== false,
      canBePurchased: body.canBePurchased !== false,
    };

    const nextItems = [...items];
    nextItems[itemIndex] = updated;
    await writeItems(nextItems);
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui data inventory.";
    return errorResponse(message, 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return errorResponse("ID inventory wajib diisi.", 400);

    const items = await readItems();
    const nextItems = items.filter((item) => item.id !== id);
    if (nextItems.length === items.length) {
      return errorResponse("Data inventory tidak ditemukan.", 404);
    }

    await writeItems(nextItems);
    return NextResponse.json({ deleted: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus data inventory.";
    return errorResponse(message, 500);
  }
}
