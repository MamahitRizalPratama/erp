export type RfqStatus = "draft" | "purchase";

export type RfqRecord = {
  id: string;
  reference: string;
  vendor: string;
  buyer: string;
  deadline: string;
  amount: number;
  status: RfqStatus;
};

export type PurchaseOrderRecord = {
  id: string;
  reference: string;
  confirmationDate: string;
  vendor: string;
  buyer: string;
  source: string;
  total: number;
  billingStatus: "Nothing to Bill" | "Waiting Bills" | "Fully Billed";
  expectedArrival: string;
  overdue: boolean;
};

const RFQ_STORAGE_KEY = "erp-rfq-records-v1";
const PO_STORAGE_KEY = "erp-purchase-order-records-v1";

function readStorage<T>(key: string): T[] {
  if (typeof window === "undefined") return [];

  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T[] : [];
  } catch (error) {
    console.error(`Gagal membaca data lokal (${key}).`, error);
    return [];
  }
}

function writeStorage<T>(key: string, value: T[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Gagal menyimpan data lokal (${key}).`, error);
  }
}

export function loadRfqRecords() {
  return readStorage<RfqRecord>(RFQ_STORAGE_KEY);
}

export function saveRfqRecord(record: RfqRecord) {
  const records = loadRfqRecords();
  const nextRecords = records.some((item) => item.id === record.id)
    ? records.map((item) => item.id === record.id ? record : item)
    : [...records, record];
  writeStorage(RFQ_STORAGE_KEY, nextRecords);
}

export function createRfqDraft(): RfqRecord {
  const records = loadRfqRecords();
  const year = new Date().getFullYear();
  const sequence = records.reduce((highest, record) => {
    const match = record.reference.match(/\/(\d{4})\/(\d+)$/);
    if (!match || Number(match[1]) !== year) return highest;
    return Math.max(highest, Number(match[2]));
  }, 0) + 1;

  return {
    id: `rfq-${Date.now()}`,
    reference: `RFQ/${year}/${String(sequence).padStart(5, "0")}`,
    vendor: "",
    buyer: "Tim Pengadaan",
    deadline: "",
    amount: 0,
    status: "draft",
  };
}

export function confirmRfq(record: RfqRecord) {
  const confirmedRecord = { ...record, status: "purchase" as const };
  saveRfqRecord(confirmedRecord);

  const purchaseOrders = readStorage<PurchaseOrderRecord>(PO_STORAGE_KEY);
  const existing = purchaseOrders.find((order) => order.source === record.reference);
  const confirmationDate = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
  const sequence = purchaseOrders.reduce((highest, order) => {
    const match = order.reference.match(/\/(\d{4})\/(\d+)$/);
    return match ? Math.max(highest, Number(match[2])) : highest;
  }, 0) + 1;
  const year = new Date().getFullYear();
  const purchaseOrder: PurchaseOrderRecord = {
    id: existing?.id || `po-${Date.now()}`,
    reference: existing?.reference || `PO/${year}/${String(sequence).padStart(5, "0")}`,
    confirmationDate,
    vendor: record.vendor,
    buyer: record.buyer,
    source: record.reference,
    total: record.amount,
    billingStatus: "Nothing to Bill",
    expectedArrival: record.deadline,
    overdue: false,
  };

  writeStorage(
    PO_STORAGE_KEY,
    existing
      ? purchaseOrders.map((order) => order.source === record.reference ? purchaseOrder : order)
      : [...purchaseOrders, purchaseOrder]
  );

  return confirmedRecord;
}

export function loadPurchaseOrders() {
  const storedOrders = readStorage<Omit<PurchaseOrderRecord, "billingStatus"> & {
    billingStatus: string;
  }>(PO_STORAGE_KEY);

  return storedOrders.map((order): PurchaseOrderRecord => ({
    ...order,
    billingStatus:
      order.billingStatus === "Waiting Bills" || order.billingStatus === "Fully Billed"
        ? order.billingStatus
        : "Nothing to Bill",
  }));
}

export function updatePurchaseOrderBillingStatus(
  orderId: string,
  billingStatus: PurchaseOrderRecord["billingStatus"]
) {
  const purchaseOrders = loadPurchaseOrders();
  const nextOrders = purchaseOrders.map((order) =>
    order.id === orderId ? { ...order, billingStatus } : order
  );
  writeStorage(PO_STORAGE_KEY, nextOrders);
  return nextOrders;
}
