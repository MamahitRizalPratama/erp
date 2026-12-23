"use client";

import { useEffect, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type BomTab = "components" | "operations" | "miscellaneous";

type InventoryOption = {
  id: string;
  type: "produk" | "bahan-baku";
  name: string;
  sku: string;
  price: number;
  cost: number;
  onHand: number;
};

export default function BomFormPage({ initialBomId }: { initialBomId?: string }) {
  const [activeTab, setActiveTab] = useState<BomTab>("components");
  const [bomType, setBomType] = useState("manufacture");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [productMenuOpen, setProductMenuOpen] = useState(false);
  const [productSearchOpen, setProductSearchOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [componentRows, setComponentRows] = useState([
    { id: 1, component: "Select component", quantity: "25.00", cost: 0 },
  ]);
  const [componentMenuOpen, setComponentMenuOpen] = useState<number | null>(null);
  const [componentTargetId, setComponentTargetId] = useState<number | null>(null);
  const [componentSearchOpen, setComponentSearchOpen] = useState(false);
  const [componentSearch, setComponentSearch] = useState("");
  const [inventoryItems, setInventoryItems] = useState<InventoryOption[]>([]);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [reference, setReference] = useState("BOM/RT/001");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingComponents, setEditingComponents] = useState<
    Array<{ name: string; quantity: string; cost?: number }>
  >([]);

  useEffect(() => {
    const loadInventory = async () => {
      try {
        const response = await fetch(`/api/inventory?t=${Date.now()}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil data inventory.");
        setInventoryItems(payload);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Gagal mengambil data inventory.");
      }
    };
    loadInventory();
  }, []);

  useEffect(() => {
    if (!initialBomId) return;

    const loadBom = async () => {
      try {
        const response = await fetch(`/api/boms?t=${Date.now()}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil data BOM.");
        const bom = payload.find((item: { id: string }) => item.id === initialBomId);
        if (!bom) throw new Error("BOM tidak ditemukan.");

        setEditingId(bom.id);
        setSelectedProduct(bom.product);
        setReference(bom.reference);
        setBomType(bom.type === "Kit" ? "kit" : "manufacture");
        setEditingComponents(bom.components);
        setComponentRows(
          bom.components.map((component: { name: string; quantity: string; cost?: number }, index: number) => ({
            id: index + 1,
            component: component.name,
            quantity: component.quantity,
            cost: component.cost || 0,
          }))
        );
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : "Gagal mengambil data BOM.");
      }
    };
    loadBom();
  }, [initialBomId]);

  useEffect(() => {
    if (editingComponents.length === 0 || inventoryItems.length === 0) return;
    setComponentRows((rows) =>
      rows.map((row, index) => {
        const savedComponent = editingComponents[index];
        const inventoryComponent = inventoryItems.find(
          (item) => item.type === "bahan-baku" && item.name === row.component
        );
        return {
          ...row,
          cost: savedComponent?.cost || inventoryComponent?.cost || 0,
        };
      })
    );
  }, [editingComponents, inventoryItems]);

  const products = inventoryItems.filter((item) => item.type === "produk");
  const components = inventoryItems.filter((item) => item.type === "bahan-baku");

  const addComponent = () => {
    const id = Date.now();
    setComponentRows((rows) => [
      ...rows,
      { id, component: "Select component", quantity: "1.00", cost: 0 },
    ]);
    setComponentMenuOpen(id);
    setComponentTargetId(id);
  };

  const selectProduct = (name: string) => {
    setSelectedProduct(name);
    setProductMenuOpen(false);
    setProductSearchOpen(false);
  };

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku}`.toLocaleLowerCase("id-ID").includes(productSearch.toLocaleLowerCase("id-ID"))
  );

  const filteredComponents = components.filter((component) =>
    `${component.name} ${component.sku}`.toLocaleLowerCase("id-ID").includes(componentSearch.toLocaleLowerCase("id-ID"))
  );

  const selectComponent = (id: number, name: string) => {
    const selectedComponent = components.find((component) => component.name === name);
    setComponentRows((rows) =>
      rows.map((row) => row.id === id ? { ...row, component: name, cost: selectedComponent?.cost || 0 } : row)
    );
    setComponentMenuOpen(null);
    setComponentSearchOpen(false);
  };

  const saveBom = async () => {
    if (!selectedProduct) {
      setSaveError("Produk wajib dipilih.");
      return;
    }

    try {
      const selectedInventory = inventoryItems.find((item) => item.name === selectedProduct);
      const response = await fetch(
        editingId ? `/api/boms?id=${encodeURIComponent(editingId)}` : "/api/boms",
        {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: selectedProduct,
          productSku: selectedInventory?.sku || "",
          reference,
          type: bomType === "kit" ? "Kit" : "Manufaktur",
          components: componentRows.map((row) => ({
            name: row.component,
            quantity: row.quantity,
            cost: row.cost,
          })),
        }),
        }
      );
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal menyimpan BOM.");
      window.location.assign("/bom");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Gagal menyimpan BOM.");
    }
  };

  const totalBomCost = componentRows.reduce(
    (total, row) => total + (Number(row.quantity) || 0) * row.cost,
    0
  );

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="bom" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari SKU, produk, atau bahan baku..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body bom-form-body">
          <div className="bom-form-toolbar">
            <div className="bom-form-title">
              <a className="bom-form-new" href="/bom?mode=form">New</a>
              <div>
                <strong>Bills of Materials</strong>
                <span>False <span className="material-symbols-outlined">settings</span></span>
              </div>
            </div>
            <div className="bom-form-tools">
              <button type="button"><span className="material-symbols-outlined">precision_manufacturing</span>Operations<br />Performance</button>
              <button type="button"><span className="material-symbols-outlined">view_list</span>BoM Overview</button>
            </div>
          </div>

          <div className="bom-form-actions">
            <button className="bom-form-primary" type="button" onClick={saveBom}>
              {editingId ? "Save Changes" : "Save"}
            </button>
            <button type="button">Discard</button>
          </div>

          <section className="bom-form-document">
            {loadError && <p className="bom-form-load-error" role="alert">{loadError}</p>}
            {saveError && <p className="bom-form-load-error" role="alert">{saveError}</p>}
            <div className="bom-form-product">
              <label className="bom-form-product-selector">
                <span>Product</span>
                <div className="bom-form-product-control">
                  <button type="button" onClick={() => setProductMenuOpen((open) => !open)}>
                    <span>{selectedProduct || "Select a product"}</span>
                    <span className="material-symbols-outlined">arrow_drop_down</span>
                  </button>
                  {productMenuOpen && (
                    <div className="bom-form-product-dropdown">
                      {products.slice(0, 7).map((product) => (
                        <button key={product.id} type="button" onClick={() => selectProduct(product.name)}>
                          <span>{product.name}</span>
                          {product.sku && <small>{product.sku}</small>}
                        </button>
                      ))}
                      <button className="bom-form-search-more" type="button" onClick={() => {
                        setProductMenuOpen(false);
                        setProductSearchOpen(true);
                      }}>Search more...</button>
                    </div>
                  )}
                </div>
              </label>
              <label>
                <span>Product Variant <i>?</i></span>
                <input placeholder="Select a variant" />
              </label>
            </div>

            <div className="bom-form-grid">
              <div className="bom-form-field-column">
                <label>
                  <span>Quantity <i>?</i></span>
                  <input defaultValue="1.00" type="number" />
                </label>
              </div>
              <div className="bom-form-field-column">
                <label>
                  <span>Reference</span>
                  <input value={reference} onChange={(event) => setReference(event.target.value)} />
                </label>
                <fieldset>
                  <legend>BoM Type <i>?</i></legend>
                  <label>
                    <input checked={bomType === "manufacture"} name="bom-type" type="radio" value="manufacture" onChange={() => setBomType("manufacture")} />
                    <span>Manufacture this product</span>
                  </label>
                  <label>
                    <input checked={bomType === "kit"} name="bom-type" type="radio" value="kit" onChange={() => setBomType("kit")} />
                    <span>Kit</span>
                  </label>
                </fieldset>
                <label>
                  <span>Company</span>
                  <input defaultValue="My Company (San Francisco)" />
                </label>
              </div>
            </div>

            <div className="bom-form-tabs" role="tablist">
              <button className={activeTab === "components" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("components")}>Components</button>
              <button className={activeTab === "operations" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("operations")}>Operations</button>
              <button className={activeTab === "miscellaneous" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("miscellaneous")}>Miscellaneous</button>
            </div>

            {activeTab === "components" && (
              <div className="bom-form-tab-panel">
                <table className="bom-form-table">
                  <thead><tr><th>Component</th><th>Quantity</th><th>BoM Cost</th><th aria-label="Aksi" /></tr></thead>
                  <tbody>
                    {componentRows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <div className="bom-form-component-control">
                            <span className="bom-form-drag">⠿</span>
                            <button type="button" onClick={() => {
                              setComponentMenuOpen(componentMenuOpen === row.id ? null : row.id);
                              setComponentTargetId(row.id);
                            }}>
                              <span>{row.component}</span>
                              <span className="material-symbols-outlined">arrow_drop_down</span>
                            </button>
                            {componentMenuOpen === row.id && (
                              <div className="bom-form-product-dropdown bom-form-component-dropdown">
                                {components.slice(0, 8).map((component) => (
                                  <button key={component.id} type="button" onClick={() => selectComponent(row.id, component.name)}>
                                    <span>{component.name}</span>
                                    {component.sku && <small>{component.sku}</small>}
                                  </button>
                                ))}
                                <button className="bom-form-search-more" type="button" onClick={() => {
                                  setComponentMenuOpen(null);
                                  setComponentTargetId(row.id);
                                  setComponentSearchOpen(true);
                                }}>Search more...</button>
                              </div>
                            )}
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
                        <td className="bom-form-cost">
                          {((Number(row.quantity) || 0) * row.cost).toLocaleString("id-ID", { minimumFractionDigits: 2 })}
                        </td>
                        <td><button type="button" aria-label={`Hapus ${row.component}`} onClick={() => setComponentRows((rows) => rows.filter((item) => item.id !== row.id))}><span className="material-symbols-outlined">delete</span></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="bom-form-total-cost">
                  <span>Total BoM Cost</span>
                  <strong>{totalBomCost.toLocaleString("id-ID", { minimumFractionDigits: 2 })}</strong>
                </div>
                <button className="bom-form-add" type="button" onClick={addComponent}><span className="material-symbols-outlined">add</span>Add a line</button>
              </div>
            )}

            {activeTab === "operations" && (
              <div className="bom-form-tab-panel bom-form-empty">
                <span className="material-symbols-outlined">precision_manufacturing</span>
                <strong>Belum ada operasi produksi</strong>
                <p>Tambahkan langkah produksi untuk mengatur alur kerja dan durasi.</p>
                <button type="button">Add operation</button>
              </div>
            )}

            {activeTab === "miscellaneous" && (
              <div className="bom-form-tab-panel bom-form-misc">
                <label><span>Catatan / Changelog</span><textarea placeholder="Tambahkan catatan perubahan formula..." /></label>
                <label><span>Tanggal Efektif</span><input type="date" defaultValue="2026-12-18" /></label>
              </div>
            )}
          </section>
        </div>
      </section>

      {productSearchOpen && (
        <div className="bom-form-search-overlay" role="presentation" onMouseDown={() => setProductSearchOpen(false)}>
          <section className="bom-form-search-modal" role="dialog" aria-modal="true" aria-labelledby="bom-product-search-title" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <h2 id="bom-product-search-title">Search: Product</h2>
              <button type="button" aria-label="Close" onClick={() => setProductSearchOpen(false)}><span className="material-symbols-outlined">close</span></button>
            </header>
            <div className="bom-form-search-toolbar">
              <span className="material-symbols-outlined">search</span>
              <input placeholder="Search..." value={productSearch} onChange={(event) => setProductSearch(event.target.value)} />
              <button type="button" aria-label="Filter"><span className="material-symbols-outlined">filter_list</span></button>
              <span>{filteredProducts.length} / {products.length}</span>
            </div>
            <div className="bom-form-search-table-wrap">
              <table className="bom-form-search-table">
                <thead><tr><th>Product Name</th><th>Internal Reference</th><th>Sales Price</th><th>Cost</th><th>On Hand</th><th>Forecasted</th></tr></thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id} onClick={() => selectProduct(product.name)}>
                      <td><span className="material-symbols-outlined">star_outline</span>{product.name}</td>
                      <td>{product.sku}</td>
                      <td>{product.price.toLocaleString("id-ID")}</td>
                      <td>{product.cost.toLocaleString("id-ID")}</td>
                      <td>{product.onHand.toLocaleString("id-ID", { minimumFractionDigits: 2 })}</td>
                      <td>{product.onHand.toLocaleString("id-ID", { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && <tr><td className="bom-form-search-empty" colSpan={6}>No products found.</td></tr>}
                </tbody>
              </table>
            </div>
            <footer>
              <a href="/tambahproduk">New</a>
              <button type="button" onClick={() => setProductSearchOpen(false)}>Close</button>
            </footer>
          </section>
        </div>
      )}

      {componentSearchOpen && (
        <div className="bom-form-search-overlay" role="presentation" onMouseDown={() => setComponentSearchOpen(false)}>
          <section className="bom-form-search-modal" role="dialog" aria-modal="true" aria-labelledby="bom-component-search-title" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <h2 id="bom-component-search-title">Search: Component</h2>
              <button type="button" aria-label="Close" onClick={() => setComponentSearchOpen(false)}><span className="material-symbols-outlined">close</span></button>
            </header>
            <div className="bom-form-search-toolbar">
              <span className="material-symbols-outlined">search</span>
              <input placeholder="Search..." value={componentSearch} onChange={(event) => setComponentSearch(event.target.value)} />
              <button type="button" aria-label="Filter"><span className="material-symbols-outlined">filter_list</span></button>
              <span>{filteredComponents.length} / {components.length}</span>
            </div>
            <div className="bom-form-search-table-wrap">
              <table className="bom-form-search-table">
                <thead><tr><th>Internal Reference</th><th>Name</th><th>Variant Values</th><th>Sales Price</th><th>Cost</th><th>On Hand</th><th>Forecasted</th></tr></thead>
                <tbody>
                  {filteredComponents.map((component) => (
                    <tr key={component.id} onClick={() => selectComponent(componentTargetId ?? componentRows[0]?.id ?? 1, component.name)}>
                      <td>{component.sku}</td>
                      <td><span className="material-symbols-outlined">star_outline</span>{component.name}</td>
                      <td>-</td>
                      <td>{component.price.toLocaleString("id-ID")}</td>
                      <td>{component.cost.toLocaleString("id-ID")}</td>
                      <td>{component.onHand.toLocaleString("id-ID", { minimumFractionDigits: 2 })}</td>
                      <td>{component.onHand.toLocaleString("id-ID", { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                  {filteredComponents.length === 0 && <tr><td className="bom-form-search-empty" colSpan={7}>No components found.</td></tr>}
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
