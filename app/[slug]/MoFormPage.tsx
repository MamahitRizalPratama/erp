"use client";

import { useEffect, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type MoTab = "components" | "work-orders" | "miscellaneous";

type InventoryOption = {
  id: string;
  type: "produk" | "bahan-baku";
  name: string;
  sku: string;
  stock: number;
};

type BomOption = {
  id: string;
  product: string;
  reference: string;
  components: Array<{ name: string; quantity: string; cost: number }>;
};

export default function MoFormPage({ initialMoId }: { initialMoId?: string }) {
  const [activeTab, setActiveTab] = useState<MoTab>("components");
  const [status, setStatus] = useState<"draft" | "confirmed" | "done">("draft");
  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("1.00");
  const [billOfMaterial, setBillOfMaterial] = useState("");
  const [componentRows, setComponentRows] = useState([
    { id: 1, product: "Pilih komponen", quantity: "0.00", baseQuantity: 0, stock: 0 },
  ]);
  const [componentMenuOpen, setComponentMenuOpen] = useState<number | null>(null);
  const [componentSearchOpen, setComponentSearchOpen] = useState(false);
  const [componentSearch, setComponentSearch] = useState("");
  const [componentTargetId, setComponentTargetId] = useState<number | null>(null);
  const [inventoryItems, setInventoryItems] = useState<InventoryOption[]>([]);
  const [bomOptions, setBomOptions] = useState<BomOption[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [scheduledDate, setScheduledDate] = useState("2026-12-18T15:48");
  const [appliedScheduledDate, setAppliedScheduledDate] = useState("2026-12-18T15:48");
  const [responsible, setResponsible] = useState("Mitchell Admin");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [inventoryResponse, bomResponse] = await Promise.all([
          fetch(`/api/inventory?t=${Date.now()}`, { cache: "no-store" }),
          fetch(`/api/boms?t=${Date.now()}`, { cache: "no-store" }),
        ]);
        const [inventoryPayload, bomPayload] = await Promise.all([
          inventoryResponse.json(),
          bomResponse.json(),
        ]);
        if (!inventoryResponse.ok) throw new Error(inventoryPayload.error || "Gagal mengambil inventory.");
        if (!bomResponse.ok) throw new Error(bomPayload.error || "Gagal mengambil BOM.");
        setInventoryItems(inventoryPayload);
        setBomOptions(bomPayload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Gagal mengambil data.");
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!initialMoId) return;
    const loadOrder = async () => {
      try {
        const response = await fetch(`/api/mos?t=${Date.now()}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil MO.");
        const order = payload.find((item: { id: string }) => item.id === initialMoId);
        if (!order) throw new Error("Manufacturing order tidak ditemukan.");
        setEditingId(order.id);
        setProduct(order.product);
        setBillOfMaterial(order.billOfMaterial);
        setQuantity(order.quantity);
        setScheduledDate(order.scheduledDate);
        setAppliedScheduledDate(order.scheduledDate);
        setResponsible(order.responsible);
        setStatus(order.status);
        setComponentRows(order.components.map((component: { name: string; quantity: string; stock: number }, index: number) => ({
          id: index + 1,
          product: component.name,
          quantity: component.quantity,
          baseQuantity: Number(component.quantity) || 0,
          stock: component.stock,
        })));
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Gagal mengambil MO.");
      }
    };
    loadOrder();
  }, [initialMoId]);

  const products = inventoryItems.filter((item) => item.type === "produk");
  const componentOptions = inventoryItems.filter((item) => item.type === "bahan-baku");
  const matchingBoms = bomOptions.filter((bom) => !product || bom.product === product);

  const addComponent = () => {
    const id = Date.now();
    setComponentRows((rows) => [
      ...rows,
      { id, product: "Pilih komponen", quantity: "1.00", baseQuantity: 1, stock: 0 },
    ]);
    setComponentTargetId(id);
    setComponentMenuOpen(id);
  };

  const selectComponent = (id: number, name: string, stock: number) => {
    setComponentRows((rows) =>
      rows.map((row) => row.id === id ? { ...row, product: name, stock } : row)
    );
    setComponentMenuOpen(null);
    setComponentSearchOpen(false);
  };

  const selectBom = (reference: string) => {
    setBillOfMaterial(reference);
    const bom = bomOptions.find((item) => item.reference === reference);
    if (!bom) return;
    const outputQuantity = Number(quantity) || 1;
    setComponentRows(
      bom.components.map((component, index) => {
        const inventoryComponent = componentOptions.find((item) => item.name === component.name);
        const baseQuantity = Number(component.quantity) || 0;
        return {
          id: index + 1,
          product: component.name,
          quantity: (baseQuantity * outputQuantity).toFixed(2),
          baseQuantity,
          stock: inventoryComponent?.stock || 0,
        };
      })
    );
  };

  const changeQuantity = (value: string) => {
    setQuantity(value);
    const outputQuantity = Number(value) || 0;
    setComponentRows((rows) =>
      rows.map((row) => ({
        ...row,
        quantity: (row.baseQuantity * outputQuantity).toFixed(2),
      }))
    );
  };

  const saveOrder = async (nextStatus: "draft" | "confirmed" | "done") => {
    if (!product) {
      setError("Produk wajib dipilih.");
      return;
    }

    try {
      const response = await fetch(
        editingId ? `/api/mos?id=${encodeURIComponent(editingId)}` : "/api/mos",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            product,
            billOfMaterial,
            quantity,
            scheduledDate: appliedScheduledDate,
            responsible,
            components: componentRows.map((row) => ({
              name: row.product,
              quantity: row.quantity,
              stock: row.stock,
            })),
            status: nextStatus,
          }),
        }
      );
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal menyimpan MO.");
      setEditingId(payload.id);
      setStatus(nextStatus);
      if (nextStatus === "done") window.location.assign("/mo");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan MO.");
    }
  };

  const applyScheduledDate = () => {
    setAppliedScheduledDate(scheduledDate);
    setError("");
  };

  const filteredComponents = componentOptions.filter((component) =>
    `${component.name} ${component.sku}`.toLocaleLowerCase("id-ID").includes(componentSearch.toLocaleLowerCase("id-ID"))
  );

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="mo" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari nomor MO atau produk..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body mo-form-body">
          <div className="mo-form-toolbar">
            <div className="mo-form-title">
              <a href="/mo?mode=form">New</a>
              <div><strong>Manufacturing Orders</strong><span>New <span className="material-symbols-outlined">settings</span></span></div>
            </div>
            <button type="button"><span className="material-symbols-outlined">view_list</span>Overview</button>
          </div>

          <div className="mo-form-actions">
            {status === "draft" && <button className="mo-form-primary" type="button" onClick={() => saveOrder("confirmed")}>Confirm</button>}
            {status === "confirmed" && <button className="mo-form-primary" type="button" onClick={() => saveOrder("done")}>Mark as Done</button>}
            {status !== "draft" && <button type="button" onClick={() => saveOrder("draft")}>Reset to Draft</button>}
            <div className="mo-form-status">
              <span className={status === "draft" ? "active" : ""}>Draft</span>
              <span className={status === "confirmed" ? "active" : ""}>Confirmed</span>
              <span className={status === "done" ? "active" : ""}>Done</span>
            </div>
          </div>

          <section className="mo-form-document">
            {error && <p className="mo-form-load-error" role="alert">{error}</p>}
            <h1>{status === "draft" ? "New" : "MO/2026/00001"}</h1>
            <div className="mo-form-grid">
              <div className="mo-form-column">
                <label>
                  <span>Product</span>
                  <select value={product} onChange={(event) => {
                    setProduct(event.target.value);
                    setBillOfMaterial("");
                    setComponentRows([]);
                  }}>
                    <option value="">Product to build...</option>
                    {products.map((item) => <option key={item.id}>{item.name}</option>)}
                  </select>
                </label>
                <label>
                  <span>Quantity</span>
                  <div className="mo-form-quantity">
                    <input value={quantity} onChange={(event) => changeQuantity(event.target.value)} type="number" />
                    <span>To Produce</span>
                  </div>
                </label>
                <label>
                  <span>Bill of Material <i>?</i></span>
                  <select value={billOfMaterial} onChange={(event) => selectBom(event.target.value)}>
                    <option value="">Select bill of material</option>
                    {matchingBoms.map((bom) => <option key={bom.id} value={bom.reference}>{bom.reference}</option>)}
                  </select>
                </label>
              </div>

              <div className="mo-form-column">
                <label className="mo-form-scheduled-date">
                  <span>Scheduled Date <i>?</i></span>
                  <div>
                    <input value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} type="datetime-local" />
                    <button type="button" onClick={applyScheduledDate}>Apply</button>
                  </div>
                </label>
                <label>
                  <span>Responsible</span>
                  <div className="mo-form-responsible">
                    <span className="material-symbols-outlined">person</span>
                    <input value={responsible} onChange={(event) => setResponsible(event.target.value)} />
                  </div>
                </label>
              </div>
            </div>

            <div className="mo-form-tabs" role="tablist">
              <button className={activeTab === "components" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("components")}>Components</button>
              <button className={activeTab === "work-orders" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("work-orders")}>Work Orders</button>
              <button className={activeTab === "miscellaneous" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("miscellaneous")}>Miscellaneous</button>
            </div>

            {activeTab === "components" && (
              <div className="mo-form-tab-panel">
                <table className="mo-form-table">
                  <thead><tr><th>Product</th><th>To Consume</th><th aria-label="Aksi" /></tr></thead>
                  <tbody>
                    {componentRows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <div className="mo-form-component">
                            <span className="mo-form-drag">⠿</span>
                            <div className="mo-form-component-control">
                              <button type="button" onClick={() => {
                                setComponentMenuOpen(componentMenuOpen === row.id ? null : row.id);
                                setComponentTargetId(row.id);
                              }}>
                                <span>{row.product}</span>
                                <span className="material-symbols-outlined">arrow_drop_down</span>
                              </button>
                              {componentMenuOpen === row.id && (
                                <div className="mo-form-component-dropdown">
                                  {componentOptions.slice(0, 8).map((component) => (
                                    <button key={`${component.sku}-${component.name}`} type="button" onClick={() => selectComponent(row.id, component.name, component.stock)}>
                                      <span>{component.name}</span>
                                      <small>{component.sku}</small>
                                    </button>
                                  ))}
                                  <button className="mo-form-search-more" type="button" onClick={() => {
                                    setComponentMenuOpen(null);
                                    setComponentTargetId(row.id);
                                    setComponentSearchOpen(true);
                                  }}>Search more...</button>
                                </div>
                              )}
                            </div>
                            <span className={`mo-form-availability ${row.stock >= Number(row.quantity) && row.stock > 0 ? "available" : "unavailable"}`}>
                              {row.stock >= Number(row.quantity) && row.stock > 0 ? "Available" : "Unavailable"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <input
                            value={row.quantity}
                            type="number"
                            onChange={(event) => setComponentRows((rows) =>
                              rows.map((item) => item.id === row.id ? { ...item, quantity: event.target.value } : item)
                            )}
                          />
                        </td>
                        <td><button type="button" aria-label={`Hapus ${row.product}`} onClick={() => setComponentRows((rows) => rows.filter((item) => item.id !== row.id))}><span className="material-symbols-outlined">delete</span></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button className="mo-form-add" type="button" onClick={addComponent}><span className="material-symbols-outlined">add</span>Add a line</button>
              </div>
            )}

            {activeTab === "work-orders" && (
              <div className="mo-form-tab-panel mo-form-empty">
                <span className="material-symbols-outlined">precision_manufacturing</span>
                <strong>Belum ada work order</strong>
                <p>Work order akan tersedia setelah manufacturing order dikonfirmasi.</p>
              </div>
            )}

            {activeTab === "miscellaneous" && (
              <div className="mo-form-tab-panel mo-form-misc">
                <label><span>Catatan Produksi</span><textarea placeholder="Tambahkan instruksi produksi..." /></label>
                <label><span>Lokasi Produksi</span><input defaultValue="Gudang Produksi Utama" /></label>
              </div>
            )}
          </section>
        </div>
      </section>

      {componentSearchOpen && (
        <div className="mo-form-search-overlay" role="presentation" onMouseDown={() => setComponentSearchOpen(false)}>
          <section className="mo-form-search-modal" role="dialog" aria-modal="true" aria-labelledby="mo-component-search-title" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <h2 id="mo-component-search-title">Search: Component</h2>
              <button type="button" aria-label="Close" onClick={() => setComponentSearchOpen(false)}><span className="material-symbols-outlined">close</span></button>
            </header>
            <div className="mo-form-search-toolbar">
              <span className="material-symbols-outlined">search</span>
              <input placeholder="Search..." value={componentSearch} onChange={(event) => setComponentSearch(event.target.value)} />
              <button type="button" aria-label="Filter"><span className="material-symbols-outlined">filter_list</span></button>
              <span>{filteredComponents.length} / {componentOptions.length}</span>
            </div>
            <div className="mo-form-search-table-wrap">
              <table className="mo-form-search-table">
                <thead><tr><th>Internal Reference</th><th>Name</th><th>On Hand</th><th>Forecasted</th></tr></thead>
                <tbody>
                  {filteredComponents.map((component) => (
                    <tr key={`${component.sku}-${component.name}`} onClick={() => selectComponent(componentTargetId ?? componentRows[0]?.id ?? 1, component.name, component.stock)}>
                      <td>{component.sku}</td>
                      <td><span className="material-symbols-outlined">star_outline</span>{component.name}</td>
                      <td>{component.stock.toFixed(2)}</td>
                      <td>{component.stock.toFixed(2)}</td>
                    </tr>
                  ))}
                  {filteredComponents.length === 0 && <tr><td className="mo-form-search-empty" colSpan={4}>No components found.</td></tr>}
                </tbody>
              </table>
            </div>
            <footer>
              <a href="/tambahbahanbaku">New</a>
              <button type="button" onClick={() => setComponentSearchOpen(false)}>Close</button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
