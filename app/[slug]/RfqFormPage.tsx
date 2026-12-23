"use client";

import { useEffect, useState } from "react";
import ErpSidebar from "../ErpSidebar";
import {
  confirmRfq,
  createRfqDraft,
  loadRfqRecords,
  saveRfqRecord,
  type RfqStatus,
} from "../purchaseData";

type RfqTab = "products" | "other";
type PickerType = "vendor" | "product";

type VendorOption = { name: string; reference: string };
type ProductOption = { name: string; reference: string; stock: string };

const vendors: VendorOption[] = [
  { name: "PT Bogasari Flour Mills", reference: "VND-0089" },
  { name: "PT Rotikolat", reference: "VND-0122" },
  { name: "PT Holland Bakery Supply", reference: "VND-0134" },
  { name: "Ready Mat Ingredients", reference: "VND-0160" },
  { name: "Gemini Kemasan Indonesia", reference: "VND-0192" },
];

const products: ProductOption[] = [
  { name: "Tepung Terigu Protein Tinggi", reference: "RM-TRG-0092", stock: "250.00" },
  { name: "Gula Kristal Rafinasi", reference: "RM-GLA-0031", stock: "180.00" },
  { name: "Mentega Premium", reference: "RM-MTG-0044", stock: "95.00" },
  { name: "Telur Ayam Segar", reference: "RM-TLR-0028", stock: "140.00" },
  { name: "Ragi Instan", reference: "RM-RGI-0017", stock: "42.00" },
];

export default function RfqFormPage({ initialRfqId }: { initialRfqId?: string }) {
  const [activeTab, setActiveTab] = useState<RfqTab>("products");
  const [status, setStatus] = useState<RfqStatus>("draft");
  const [recordId, setRecordId] = useState("");
  const [reference, setReference] = useState("");
  const [vendor, setVendor] = useState("");
  const [vendorReference, setVendorReference] = useState("");
  const [deadline, setDeadline] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [picker, setPicker] = useState<PickerType | null>(null);
  const [searchType, setSearchType] = useState<PickerType>("vendor");
  const [productTargetId, setProductTargetId] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [lines, setLines] = useState([
    { id: 1, product: "Tepung Terigu Protein Tinggi", quantity: "25.00", unitPrice: "14.500", taxes: "", amount: "362.500" },
  ]);

  useEffect(() => {
    const existing = initialRfqId
      ? loadRfqRecords().find((record) => record.id === initialRfqId)
      : undefined;
    const draft = existing || createRfqDraft();
    setRecordId(draft.id);
    setReference(draft.reference);
    setVendor(draft.vendor);
    setStatus(draft.status);
    setDeadline(draft.deadline);
    setHydrated(true);
  }, [initialRfqId]);

  const totalAmount = lines.reduce((total, line) => {
    const quantity = Number(line.quantity.replace(/\./g, "").replace(",", "."));
    const unitPrice = Number(line.unitPrice.replace(/\./g, "").replace(",", "."));
    return total + (Number.isFinite(quantity) ? quantity : 0) * (Number.isFinite(unitPrice) ? unitPrice : 0);
  }, 0);

  useEffect(() => {
    if (!hydrated || !recordId) return;
    saveRfqRecord({
      id: recordId,
      reference,
      vendor,
      buyer: "Tim Pengadaan",
      deadline,
      amount: totalAmount,
      status,
    });
  }, [deadline, hydrated, recordId, reference, status, totalAmount, vendor]);

  const updateLine = (id: number, field: "quantity" | "unitPrice", value: string) => {
    setLines((rows) => rows.map((row) => {
      if (row.id !== id) return row;
      const quantity = Number((field === "quantity" ? value : row.quantity).replace(/\./g, "").replace(",", "."));
      const unitPrice = Number((field === "unitPrice" ? value : row.unitPrice).replace(/\./g, "").replace(",", "."));
      const amount = Number.isFinite(quantity) && Number.isFinite(unitPrice)
        ? new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(quantity * unitPrice)
        : "0";
      return { ...row, [field]: value, amount };
    }));
  };

  const handleConfirm = () => {
    const confirmed = confirmRfq({
      id: recordId,
      reference,
      vendor,
      buyer: "Tim Pengadaan",
      deadline,
      amount: totalAmount,
      status,
    });
    setStatus(confirmed.status);
  };

  const selectVendor = (name: string) => {
    setVendor(name);
    setPicker(null);
    setSearchOpen(false);
  };

  const openSearch = (type: PickerType, targetId?: number) => {
    setSearchType(type);
    if (targetId !== undefined) setProductTargetId(targetId);
    setPicker(null);
    setSearchOpen(true);
  };

  const selectProduct = (id: number, name: string) => {
    setLines((rows) => rows.map((row) => row.id === id ? { ...row, product: name } : row));
    setPicker(null);
    setSearchOpen(false);
  };

  const filteredVendors = vendors.filter((item) =>
    `${item.name} ${item.reference}`.toLocaleLowerCase("id-ID").includes(search.toLocaleLowerCase("id-ID"))
  );
  const filteredProducts = products.filter((item) =>
    `${item.name} ${item.reference}`.toLocaleLowerCase("id-ID").includes(search.toLocaleLowerCase("id-ID"))
  );

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="rfq" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari referensi atau vendor..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body rfq-form-body">
          <div className="rfq-form-toolbar">
            <div className="rfq-form-title">
              <a href="/rfq?mode=form">New</a>
              <div><strong>Requests for Quotation</strong><span>New <span className="material-symbols-outlined">settings</span></span></div>
            </div>
          </div>

          <div className="rfq-form-actions">
            {status === "draft" && <button className="rfq-form-primary" type="button" onClick={handleConfirm}>Confirm Order</button>}
            <button type="button">Print</button>
            <div className="rfq-form-status">
              <span className={status === "draft" ? "active" : ""}>RFQ</span>
              <span className={status === "purchase" ? "active" : ""}>Purchase Order</span>
            </div>
          </div>

          <section className="rfq-form-document">
            <div className="rfq-form-heading">
              <span className="material-symbols-outlined">star_outline</span>
              <h1>{reference || "New"}</h1>
            </div>

            <div className="rfq-form-grid">
              <div className="rfq-form-column">
                <label className="rfq-form-picker">
                  <span>Vendor <i>?</i></span>
                  <div className="rfq-form-picker-control">
                    <button type="button" onClick={() => setPicker(picker === "vendor" ? null : "vendor")}>
                      <span>{vendor || "Name, TIN, Email, or Reference"}</span>
                      <span className="material-symbols-outlined">arrow_drop_down</span>
                    </button>
                    {picker === "vendor" && (
                      <div className="rfq-form-dropdown">
                        {vendors.slice(0, 5).map((item) => (
                          <button key={item.reference} type="button" onClick={() => selectVendor(item.name)}>
                            <span>{item.name}</span><small>{item.reference}</small>
                          </button>
                        ))}
                        <button className="rfq-form-search-more" type="button" onClick={() => openSearch("vendor")}>Search more...</button>
                      </div>
                    )}
                  </div>
                </label>
                <label><span>Vendor Reference <i>?</i></span><input value={vendorReference} onChange={(event) => setVendorReference(event.target.value)} /></label>
                <label><span>Currency</span><input defaultValue="USD" /></label>
              </div>
              <div className="rfq-form-column">
                <label><span>Order Deadline <i>?</i></span><input value={deadline} onChange={(event) => setDeadline(event.target.value)} type="datetime-local" /></label>
                <label><span>Expected Arrival <i>?</i></span><input defaultValue="2026-12-18" type="date" /></label>
                <label><span>Deliver To <i>?</i></span><input defaultValue="YourCompany: Receipts" /></label>
              </div>
            </div>

            <div className="rfq-form-tabs" role="tablist">
              <button className={activeTab === "products" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("products")}>Products</button>
              <button className={activeTab === "other" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("other")}>Other Information</button>
            </div>

            {activeTab === "products" && (
              <div className="rfq-form-tab-panel">
                <table className="rfq-form-table">
                  <thead><tr><th>Product</th><th>Quantity</th><th>Unit Price</th><th>Taxes</th><th>Amount</th><th aria-label="Aksi" /></tr></thead>
                  <tbody>
                    {lines.map((line) => (
                      <tr key={line.id}>
                        <td>
                          <div className="rfq-form-product-control">
                            <span className="rfq-form-drag">⠿</span>
                            <button type="button" onClick={() => {
                              setPicker(picker === "product" ? null : "product");
                              setProductTargetId(line.id);
                            }}>
                              <span>{line.product}</span><span className="material-symbols-outlined">arrow_drop_down</span>
                            </button>
                            {picker === "product" && (
                              <div className="rfq-form-dropdown rfq-form-product-dropdown">
                                {products.slice(0, 5).map((item) => (
                                  <button key={item.reference} type="button" onClick={() => selectProduct(line.id, item.name)}>
                                    <span>{item.name}</span><small>{item.reference}</small>
                                  </button>
                                ))}
                                <button className="rfq-form-search-more" type="button" onClick={() => openSearch("product", line.id)}>Search more...</button>
                              </div>
                            )}
                          </div>
                        </td>
                        <td><input value={line.quantity} onChange={(event) => updateLine(line.id, "quantity", event.target.value)} type="number" /></td>
                        <td><input value={line.unitPrice} onChange={(event) => updateLine(line.id, "unitPrice", event.target.value)} /></td>
                        <td><input defaultValue={line.taxes} /></td>
                        <td>{line.amount}</td>
                        <td><button type="button" aria-label={`Hapus ${line.product}`} onClick={() => setLines((rows) => rows.filter((row) => row.id !== line.id))}><span className="material-symbols-outlined">delete</span></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button className="rfq-form-add" type="button" onClick={() => setLines((rows) => [...rows, { id: Date.now(), product: "Pilih produk", quantity: "0.00", unitPrice: "0.00", taxes: "", amount: "0.00" }])}><span className="material-symbols-outlined">add</span>Add a product</button>
              </div>
            )}

            {activeTab === "other" && (
              <div className="rfq-form-tab-panel rfq-form-other">
                <label><span>Terms and Conditions</span><textarea placeholder="Define your terms and conditions..." /></label>
              </div>
            )}
          </section>
        </div>
      </section>

      {searchOpen && (
        <div className="rfq-form-search-overlay" role="presentation" onMouseDown={() => setSearchOpen(false)}>
          <section className="rfq-form-search-modal" role="dialog" aria-modal="true" aria-labelledby="rfq-search-title" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <h2 id="rfq-search-title">Search: {searchType === "vendor" ? "Vendor" : "Product"}</h2>
              <button type="button" aria-label="Close" onClick={() => setSearchOpen(false)}><span className="material-symbols-outlined">close</span></button>
            </header>
            <div className="rfq-form-search-toolbar">
              <span className="material-symbols-outlined">search</span>
              <input placeholder="Search..." value={search} onChange={(event) => setSearch(event.target.value)} />
              <span>{searchType === "vendor" ? filteredVendors.length : filteredProducts.length} / {searchType === "vendor" ? vendors.length : products.length}</span>
            </div>
            <div className="rfq-form-search-table-wrap">
              <table className="rfq-form-search-table">
                <thead><tr><th>Name</th><th>Reference</th><th>{searchType === "vendor" ? "Country" : "On Hand"}</th></tr></thead>
                <tbody>
                  {(searchType === "vendor" ? filteredVendors : filteredProducts).map((item) => (
                    <tr key={item.reference} onClick={() => searchType === "vendor" ? selectVendor(item.name) : selectProduct(productTargetId ?? lines[0]?.id ?? 1, item.name)}>
                      <td>{item.name}</td><td>{item.reference}</td><td>{searchType === "vendor" ? "Indonesia" : (item as ProductOption).stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer>
              <a href={searchType === "vendor" ? "/vendor?mode=form" : "/tambahproduk"}>New</a>
              <button type="button" onClick={() => setSearchOpen(false)}>Close</button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
