import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export type PartnerContactType = "contact" | "invoice" | "delivery" | "other";

export type PartnerContact = {
  id: string;
  type: PartnerContactType;
  name: string;
  role: string;
  email: string;
  phone: string;
  notes: string;
};

export type VendorRecord = {
  id: string;
  kind: "vendor" | "customer";
  reference: string;
  companyType: "Person" | "Company";
  name: string;
  email: string;
  phone: string;
  street: string;
  street2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isPKP: boolean;
  npwp: string;
  website: string;
  tags: string[];
  contacts: PartnerContact[];
  salesperson: string;
  paymentTerms: string;
  pricelist: string;
  taxId: string;
  bankAccount: string;
  paymentMethod: string;
  notes: string;
  active: boolean;
  purchaseOrders: number;
  bills: number;
  salesTotal: number;
  invoicedTotal: number;
  createdAt: string;
  updatedAt: string;
};

const dataDirectory = join(process.cwd(), "data");
const dataFile = join(dataDirectory, "vendors.json");
const noCacheHeaders = { "Cache-Control": "no-store, no-cache, must-revalidate" };
const validContactTypes = new Set<PartnerContactType>(["contact", "invoice", "delivery", "other"]);

async function readVendors(): Promise<VendorRecord[]> {
  try {
    const content = await readFile(dataFile, "utf8");
    const vendors = JSON.parse(content);
    if (!Array.isArray(vendors)) {
      throw new Error("Data vendor tidak valid.");
    }
    return vendors;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeVendors(vendors: VendorRecord[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(dataFile, JSON.stringify(vendors, null, 2), "utf8");
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return [...new Set(value.map((tag) => (typeof tag === "string" ? tag.trim() : "")).filter(Boolean))];
  }
  if (typeof value === "string") {
    return [...new Set(value.split(",").map((tag) => tag.trim()).filter(Boolean))];
  }
  return [];
}

function normalizeContacts(value: unknown): PartnerContact[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw) => {
      const contact = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
      const name = toStringValue(contact.name);
      if (!name) return null;
      const rawType = toStringValue(contact.type) as PartnerContactType;
      return {
        id: toStringValue(contact.id) || randomUUID(),
        type: validContactTypes.has(rawType) ? rawType : "contact",
        name,
        role: toStringValue(contact.role),
        email: toStringValue(contact.email),
        phone: toStringValue(contact.phone),
        notes: toStringValue(contact.notes),
      };
    })
    .filter((contact): contact is PartnerContact => contact !== null);
}

function generateReference(vendors: VendorRecord[], kind: "vendor" | "customer"): string {
  const prefix = kind === "customer" ? "CUST" : "VND";
  const maxNumber = vendors.reduce((max, item) => {
    if (!item.reference?.startsWith(`${prefix}-`)) return max;
    const numeric = Number(item.reference.slice(prefix.length + 1));
    return Number.isFinite(numeric) && numeric > max ? numeric : max;
  }, 0);
  return `${prefix}-${String(maxNumber + 1).padStart(4, "0")}`;
}

function isValidEmail(email: string): boolean {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function matchesSearch(vendor: VendorRecord, query: string): boolean {
  if (!query) return true;
  const haystack = [
    vendor.reference,
    vendor.name,
    vendor.email,
    vendor.phone,
    vendor.city,
    vendor.state,
    vendor.country,
    vendor.npwp,
    ...(Array.isArray(vendor.tags) ? vendor.tags : []),
    ...(Array.isArray(vendor.contacts) ? vendor.contacts.map((contact) => `${contact.name} ${contact.email}`) : []),
  ]
    .join(" ")
    .toLocaleLowerCase("id-ID");
  return haystack.includes(query);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const kind = searchParams.get("kind");
    const search = (searchParams.get("search") || "").trim().toLocaleLowerCase("id-ID");
    const activeParam = searchParams.get("active");
    const companyType = searchParams.get("companyType");
    const tag = (searchParams.get("tag") || "").trim().toLocaleLowerCase("id-ID");

    const vendors = await readVendors();

    if (id) {
      const found = vendors.find((vendor) => vendor.id === id);
      if (!found) {
        return errorResponse("Vendor tidak ditemukan.", 404);
      }
      return NextResponse.json(found, { headers: noCacheHeaders });
    }

    const filtered = vendors.filter((vendor) => {
      if (kind === "vendor" || kind === "customer") {
        if ((vendor.kind || "vendor") !== kind) return false;
      }
      if (activeParam === "true") {
        if (vendor.active === false) return false;
      } else if (activeParam === "false") {
        if (vendor.active !== false) return false;
      } else if (activeParam !== "all") {
        if (vendor.active === false) return false;
      }
      if (companyType === "Person" || companyType === "Company") {
        if (vendor.companyType !== companyType) return false;
      }
      if (tag) {
        const hasTag = (vendor.tags || []).some((item) => item.toLocaleLowerCase("id-ID") === tag);
        if (!hasTag) return false;
      }
      return matchesSearch(vendor, search);
    });

    return NextResponse.json(filtered, { headers: noCacheHeaders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal membaca data vendor.";
    return errorResponse(message, 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = toStringValue(body.name);
    if (!name) {
      return errorResponse("Nama vendor wajib diisi.", 400);
    }

    const email = toStringValue(body.email);
    if (!isValidEmail(email)) {
      return errorResponse("Format email tidak valid.", 400);
    }

    const kind: "vendor" | "customer" = body.kind === "customer" ? "customer" : "vendor";
    const vendors = await readVendors();
    const now = new Date().toISOString();

    const vendor: VendorRecord = {
      id: randomUUID(),
      kind,
      reference: toStringValue(body.reference) || generateReference(vendors, kind),
      companyType: body.companyType === "Person" ? "Person" : "Company",
      name,
      email,
      phone: toStringValue(body.phone),
      street: toStringValue(body.street),
      street2: toStringValue(body.street2),
      city: toStringValue(body.city),
      state: toStringValue(body.state),
      zip: toStringValue(body.zip),
      country: toStringValue(body.country, "Indonesia") || "Indonesia",
      isPKP: Boolean(body.isPKP),
      npwp: toStringValue(body.npwp),
      website: toStringValue(body.website),
      tags: normalizeTags(body.tags),
      contacts: normalizeContacts(body.contacts),
      salesperson: toStringValue(body.salesperson),
      paymentTerms: toStringValue(body.paymentTerms),
      pricelist: toStringValue(body.pricelist),
      taxId: toStringValue(body.taxId),
      bankAccount: toStringValue(body.bankAccount),
      paymentMethod: toStringValue(body.paymentMethod),
      notes: toStringValue(body.notes),
      active: body.active !== false,
      purchaseOrders: Number(body.purchaseOrders) || 0,
      bills: Number(body.bills) || 0,
      salesTotal: Number(body.salesTotal) || 0,
      invoicedTotal: Number(body.invoicedTotal) || 0,
      createdAt: now,
      updatedAt: now,
    };

    await writeVendors([vendor, ...vendors]);
    return NextResponse.json(vendor, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyimpan data vendor.";
    return errorResponse(message, 500);
  }
}

export async function PUT(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return errorResponse("ID vendor wajib diisi.", 400);
    }

    const body = await request.json();
    const name = toStringValue(body.name);
    if (!name) {
      return errorResponse("Nama vendor wajib diisi.", 400);
    }

    const email = toStringValue(body.email);
    if (!isValidEmail(email)) {
      return errorResponse("Format email tidak valid.", 400);
    }

    const vendors = await readVendors();
    const index = vendors.findIndex((vendor) => vendor.id === id);
    if (index === -1) {
      return errorResponse("Vendor tidak ditemukan.", 404);
    }

    const current = vendors[index];
    const updated: VendorRecord = {
      ...current,
      kind: body.kind === "customer" ? "customer" : body.kind === "vendor" ? "vendor" : current.kind,
      reference: toStringValue(body.reference) || current.reference,
      companyType: body.companyType === "Person" ? "Person" : "Company",
      name,
      email,
      phone: toStringValue(body.phone),
      street: toStringValue(body.street),
      street2: toStringValue(body.street2),
      city: toStringValue(body.city),
      state: toStringValue(body.state),
      zip: toStringValue(body.zip),
      country: toStringValue(body.country, current.country || "Indonesia") || "Indonesia",
      isPKP: Boolean(body.isPKP),
      npwp: toStringValue(body.npwp),
      website: toStringValue(body.website),
      tags: normalizeTags(body.tags),
      contacts: normalizeContacts(body.contacts),
      salesperson: toStringValue(body.salesperson),
      paymentTerms: toStringValue(body.paymentTerms),
      pricelist: toStringValue(body.pricelist),
      taxId: toStringValue(body.taxId),
      bankAccount: toStringValue(body.bankAccount),
      paymentMethod: toStringValue(body.paymentMethod),
      notes: toStringValue(body.notes),
      active: typeof body.active === "boolean" ? body.active : current.active,
      purchaseOrders: body.purchaseOrders !== undefined ? Number(body.purchaseOrders) || 0 : current.purchaseOrders,
      bills: body.bills !== undefined ? Number(body.bills) || 0 : current.bills,
      salesTotal: body.salesTotal !== undefined ? Number(body.salesTotal) || 0 : current.salesTotal,
      invoicedTotal: body.invoicedTotal !== undefined ? Number(body.invoicedTotal) || 0 : current.invoicedTotal,
      updatedAt: new Date().toISOString(),
    };

    const nextVendors = [...vendors];
    nextVendors[index] = updated;
    await writeVendors(nextVendors);
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui data vendor.";
    return errorResponse(message, 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const body = await request.json();

    const vendors = await readVendors();

    // Support bulk archive / unarchive like Odoo list actions
    if (!id && Array.isArray(body.ids) && typeof body.active === "boolean") {
      const targetIds = new Set(body.ids.filter((item: unknown): item is string => typeof item === "string"));
      if (targetIds.size === 0) {
        return errorResponse("Daftar ID vendor tidak valid.", 400);
      }
      const now = new Date().toISOString();
      let updatedCount = 0;
      const nextVendors = vendors.map((vendor) => {
        if (!targetIds.has(vendor.id)) return vendor;
        updatedCount += 1;
        return { ...vendor, active: body.active, updatedAt: now };
      });
      await writeVendors(nextVendors);
      return NextResponse.json({ updated: updatedCount, active: body.active });
    }

    if (!id) {
      return errorResponse("ID vendor wajib diisi.", 400);
    }

    const index = vendors.findIndex((vendor) => vendor.id === id);
    if (index === -1) {
      return errorResponse("Vendor tidak ditemukan.", 404);
    }

    const current = vendors[index];
    const updated: VendorRecord = { ...current, updatedAt: new Date().toISOString() };

    if (typeof body.active === "boolean") {
      updated.active = body.active;
    }

    if (body.addContact && typeof body.addContact === "object") {
      const normalized = normalizeContacts([body.addContact]);
      if (normalized.length === 0) {
        return errorResponse("Nama kontak wajib diisi.", 400);
      }
      updated.contacts = [...(current.contacts || []), normalized[0]];
    }

    if (typeof body.removeContactId === "string" && body.removeContactId) {
      updated.contacts = (current.contacts || []).filter((contact) => contact.id !== body.removeContactId);
    }

    const nextVendors = [...vendors];
    nextVendors[index] = updated;
    await writeVendors(nextVendors);
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui status vendor.";
    return errorResponse(message, 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const idsParam = searchParams.get("ids");

    let targetIds: string[] = [];
    if (id) {
      targetIds = [id];
    } else if (idsParam) {
      targetIds = idsParam.split(",").map((item) => item.trim()).filter(Boolean);
    } else {
      try {
        const body = await request.json();
        if (Array.isArray(body.ids)) {
          targetIds = body.ids.filter((item: unknown): item is string => typeof item === "string" && Boolean(item.trim()));
        }
      } catch {
        // Ignore empty body
      }
    }

    if (targetIds.length === 0) {
      return errorResponse("ID vendor wajib diisi.", 400);
    }

    const idSet = new Set(targetIds);
    const vendors = await readVendors();
    const nextVendors = vendors.filter((vendor) => !idSet.has(vendor.id));
    if (nextVendors.length === vendors.length) {
      return errorResponse("Vendor tidak ditemukan.", 404);
    }

    await writeVendors(nextVendors);
    return NextResponse.json({
      deleted: targetIds.length === 1 ? targetIds[0] : targetIds,
      count: vendors.length - nextVendors.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus data vendor.";
    return errorResponse(message, 500);
  }
}
