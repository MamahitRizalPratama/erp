import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type ComponentRecord = {
  name: string;
  quantity: string;
  stock: number;
};

type ManufacturingOrderRecord = {
  id: string;
  reference: string;
  product: string;
  billOfMaterial: string;
  quantity: string;
  scheduledDate: string;
  responsible: string;
  components: ComponentRecord[];
  status: "draft" | "confirmed" | "done";
  createdAt: string;
};

const dataDirectory = join(process.cwd(), "data");
const dataFile = join(dataDirectory, "manufacturing-orders.json");
const inventoryFile = join(dataDirectory, "inventory.json");

type InventoryItem = {
  id: string;
  type: "produk" | "bahan-baku";
  name: string;
  stock: number;
  onHand: number;
};

async function readOrders(): Promise<ManufacturingOrderRecord[]> {
  const content = await readFile(dataFile, "utf8");
  const orders = JSON.parse(content);
  if (!Array.isArray(orders)) throw new Error("Data manufacturing order tidak valid.");
  return orders;
}

async function writeOrders(orders: ManufacturingOrderRecord[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(dataFile, JSON.stringify(orders, null, 2), "utf8");
}

async function readInventory(): Promise<InventoryItem[]> {
  const content = await readFile(inventoryFile, "utf8");
  const items = JSON.parse(content);
  if (!Array.isArray(items)) throw new Error("Data inventory tidak valid.");
  return items;
}

async function writeInventory(items: InventoryItem[]) {
  await writeFile(inventoryFile, JSON.stringify(items, null, 2), "utf8");
}

async function applyManufacturingStock(
  product: string,
  quantity: string,
  components: ComponentRecord[]
) {
  const inventory = await readInventory();
  const producedQuantity = Number(quantity) || 0;
  const nextInventory = inventory.map((item) => {
    if (item.type === "produk" && item.name === product) {
      return {
        ...item,
        stock: Number(item.stock) + producedQuantity,
        onHand: (Number.isFinite(Number(item.onHand)) ? Number(item.onHand) : Number(item.stock)) + producedQuantity,
      };
    }

    const component = components.find((row) => row.name === item.name);
    if (item.type === "bahan-baku" && component) {
      const consumedQuantity = Number(component.quantity) || 0;
      return {
        ...item,
        stock: Number(item.stock) - consumedQuantity,
        onHand: (Number.isFinite(Number(item.onHand)) ? Number(item.onHand) : Number(item.stock)) - consumedQuantity,
      };
    }

    return item;
  });

  await writeInventory(nextInventory);
}

function normalizeComponents(components: unknown): ComponentRecord[] {
  if (!Array.isArray(components)) return [];
  return components.map((component: { name?: string; quantity?: string; stock?: number }) => ({
    name: typeof component.name === "string" ? component.name : "",
    quantity: typeof component.quantity === "string" ? component.quantity : "0",
    stock: Number(component.stock) || 0,
  }));
}

export async function GET() {
  try {
    return NextResponse.json(await readOrders(), {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal membaca manufacturing order.";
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

    const orders = await readOrders();
    const order: ManufacturingOrderRecord = {
      id: randomUUID(),
      reference: `MO/${new Date().getFullYear()}/${String(orders.length + 1).padStart(5, "0")}`,
      product,
      billOfMaterial: typeof body.billOfMaterial === "string" ? body.billOfMaterial : "",
      quantity: typeof body.quantity === "string" ? body.quantity : "1",
      scheduledDate: typeof body.scheduledDate === "string" ? body.scheduledDate : "",
      responsible: typeof body.responsible === "string" ? body.responsible : "",
      components: normalizeComponents(body.components),
      status: body.status === "confirmed" || body.status === "done" ? body.status : "draft",
      createdAt: new Date().toISOString(),
    };

    await writeOrders([order, ...orders]);
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyimpan manufacturing order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID manufacturing order wajib diisi." }, { status: 400 });
    }

    const body = await request.json();
    const product = typeof body.product === "string" ? body.product.trim() : "";
    if (!product) {
      return NextResponse.json({ error: "Produk wajib dipilih." }, { status: 400 });
    }

    const orders = await readOrders();
    const orderIndex = orders.findIndex((order) => order.id === id);
    if (orderIndex === -1) {
      return NextResponse.json({ error: "Manufacturing order tidak ditemukan." }, { status: 404 });
    }

    const updated: ManufacturingOrderRecord = {
      ...orders[orderIndex],
      product,
      billOfMaterial: typeof body.billOfMaterial === "string" ? body.billOfMaterial : "",
      quantity: typeof body.quantity === "string" ? body.quantity : "1",
      scheduledDate: typeof body.scheduledDate === "string" ? body.scheduledDate : "",
      responsible: typeof body.responsible === "string" ? body.responsible : "",
      components: normalizeComponents(body.components),
      status: body.status === "confirmed" || body.status === "done" ? body.status : "draft",
    };

    const nextOrders = [...orders];
    nextOrders[orderIndex] = updated;
    await writeOrders(nextOrders);

    if (orders[orderIndex].status !== "done" && updated.status === "done") {
      await applyManufacturingStock(updated.product, updated.quantity, updated.components);
    }

    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui manufacturing order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
