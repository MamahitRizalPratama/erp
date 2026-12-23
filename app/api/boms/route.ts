import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type BomRecord = {
  id: string;
  product: string;
  productSku: string;
  reference: string;
  type: "Manufaktur" | "Kit";
  components: Array<{ name: string; quantity: string; cost: number }>;
  createdAt: string;
};

const dataDirectory = join(process.cwd(), "data");
const dataFile = join(dataDirectory, "boms.json");

async function readBoms(): Promise<BomRecord[]> {
  const content = await readFile(dataFile, "utf8");
  const boms = JSON.parse(content);
  if (!Array.isArray(boms)) throw new Error("Data BOM tidak valid.");
  return boms;
}

async function writeBoms(boms: BomRecord[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(dataFile, JSON.stringify(boms, null, 2), "utf8");
}

function normalizeComponents(components: unknown) {
  if (!Array.isArray(components)) return [];
  return components.map((component: { name?: string; quantity?: string; cost?: number }) => ({
    name: typeof component.name === "string" ? component.name : "",
    quantity: typeof component.quantity === "string" ? component.quantity : "0",
    cost: Number(component.cost) || 0,
  }));
}

export async function GET() {
  try {
    return NextResponse.json(await readBoms(), {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal membaca data BOM.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const product = typeof body.product === "string" ? body.product.trim() : "";
    if (!product) {
      return NextResponse.json({ error: "Produk wajib dipilih." }, { status: 400 });
    }

    const boms = await readBoms();
    const bom: BomRecord = {
      id: randomUUID(),
      product,
      productSku: typeof body.productSku === "string" ? body.productSku : "",
      reference: typeof body.reference === "string" && body.reference.trim()
        ? body.reference.trim()
        : `BOM/${Date.now()}`,
      type: body.type === "Kit" ? "Kit" : "Manufaktur",
      components: normalizeComponents(body.components),
      createdAt: new Date().toISOString(),
    };

    await writeBoms([bom, ...boms]);
    return NextResponse.json(bom, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyimpan BOM.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID BOM wajib diisi." }, { status: 400 });
    }

    const body = await request.json();
    const product = typeof body.product === "string" ? body.product.trim() : "";
    if (!product) {
      return NextResponse.json({ error: "Produk wajib dipilih." }, { status: 400 });
    }

    const boms = await readBoms();
    const bomIndex = boms.findIndex((bom) => bom.id === id);
    if (bomIndex === -1) {
      return NextResponse.json({ error: "BOM tidak ditemukan." }, { status: 404 });
    }

    const updated: BomRecord = {
      ...boms[bomIndex],
      product,
      productSku: typeof body.productSku === "string" ? body.productSku : "",
      reference: typeof body.reference === "string" && body.reference.trim()
        ? body.reference.trim()
        : boms[bomIndex].reference,
      type: body.type === "Kit" ? "Kit" : "Manufaktur",
      components: normalizeComponents(body.components),
    };

    const nextBoms = [...boms];
    nextBoms[bomIndex] = updated;
    await writeBoms(nextBoms);
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui BOM.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
