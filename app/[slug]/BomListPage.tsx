"use client";

import { useEffect, useMemo, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type BomRow = {
  id: string;
  product: string;
  reference: string;
  type: "Manufaktur" | "Kit";
  components: Array<{ name: string; quantity: string; cost: number }>;
};

const pageSize = 10;

export default function BomListPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [bomRows, setBomRows] = useState<BomRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadInventory = async () => {
      try {
        const response = await fetch(`/api/boms?t=${Date.now()}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil data inventory.");
        setBomRows(payload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Gagal mengambil data inventory.");
      }
    };
    loadInventory();
  }, []);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return bomRows;
    return bomRows.filter((row) =>
      `${row.product} ${row.reference} ${row.type} PT Mitra Roti`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [bomRows, search]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const pageRows = filteredRows.slice(page * pageSize, (page + 1) * pageSize);
  const visibleIds = pageRows.map((row) => row.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  const toggleVisibleSelection = () => {
    setSelected((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])]
    );
  };

  const toggleSelection = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const printSelected = () => {
    if (selected.length === 0) return;
    window.setTimeout(() => window.print(), 0);
  };

  const selectedRows = bomRows.filter((row) => selected.includes(row.id));
  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="bom" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input
              aria-label="Cari BOM"
              placeholder="Cari produk, bahan baku, atau referensi..."
              type="search"
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
            />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body bom-list-body">
          <section className="erp-panel bom-list-panel">
            <div className="bom-list-toolbar">
              <div className="bom-list-heading">
                <a className="erp-primary-action" href="/bom?mode=form">
                  <span className="material-symbols-outlined">add</span>
                  Buat BOM
                </a>
                <h1>Bill of Materials</h1>
                <span className="material-symbols-outlined bom-list-settings" aria-hidden="true">settings</span>
              </div>
              <div className="bom-list-search">
                <span className="material-symbols-outlined">search</span>
                <input
                  aria-label="Cari daftar BOM"
                  placeholder="Cari produk atau referensi..."
                  type="search"
                  value={search}
                  onChange={(event) => changeSearch(event.target.value)}
                />
              </div>
              <div className="bom-list-pagination">
                {selected.length > 0 && (
                  <>
                    <span className="bom-list-selected-count">{selected.length} selected</span>
                    <button className="bom-list-clear-selection" type="button" aria-label="Batal pilih" onClick={() => setSelected([])}>
                      <span className="material-symbols-outlined">close</span>
                    </button>
                    <button className="bom-list-print" type="button" onClick={printSelected}>
                      <span className="material-symbols-outlined">print</span>
                      Print
                    </button>
                  </>
                )}
                <span>{filteredRows.length ? `${page * pageSize + 1}-${Math.min((page + 1) * pageSize, filteredRows.length)}` : "0"} / {filteredRows.length}</span>
                <button type="button" aria-label="Halaman sebelumnya" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" aria-label="Halaman berikutnya" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}><span className="material-symbols-outlined">chevron_right</span></button>
              </div>
            </div>

            {error && <p className="bom-list-error" role="alert">{error}</p>}
            <div className="bom-list-table-wrap">
              <table className="bom-list-table">
                <thead>
                  <tr>
                    <th className="bom-select-column"><input type="checkbox" aria-label="Pilih semua BOM" checked={allVisibleSelected} onChange={toggleVisibleSelection} /></th>
                    <th>Produk</th>
                    <th>Referensi</th>
                    <th>Tipe BOM</th>
                    <th>Perusahaan</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row) => (
                    <tr
                      key={row.id}
                      className={selected.includes(row.id) ? "selected" : ""}
                      role="button"
                      tabIndex={0}
                      onClick={() => window.location.assign(`/bom?mode=form&id=${encodeURIComponent(row.id)}`)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          window.location.assign(`/bom?mode=form&id=${encodeURIComponent(row.id)}`);
                        }
                      }}
                    >
                      <td className="bom-select-column">
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${row.product}`}
                          checked={selected.includes(row.id)}
                          onClick={(event) => event.stopPropagation()}
                          onChange={() => toggleSelection(row.id)}
                        />
                      </td>
                      <td><strong>{row.product}</strong></td>
                      <td>{row.reference}</td>
                      <td><span className={`bom-type-badge${row.type === "Kit" ? " kit" : ""}`}>{row.type}</span></td>
                      <td>PT Mitra Roti</td>
                    </tr>
                  ))}
                  {pageRows.length === 0 && (
                    <tr><td className="bom-list-empty" colSpan={5}>BOM tidak ditemukan. Coba kata kunci lain.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
      {selectedRows.length > 0 && (
        <section className="bom-print-view">
          <h1>BoM Overview</h1>
          {selectedRows.map((row) => (
            <article key={row.id}>
              <h2>{row.product}</h2>
              <p>{row.reference}</p>
              <table>
                <thead><tr><th>Product</th><th>Quantity</th><th>BoM Cost</th></tr></thead>
                <tbody>
                  {row.components.map((component, index) => (
                    <tr key={`${component.name}-${index}`}>
                      <td>{component.name}</td>
                      <td>{component.quantity}</td>
                      <td>{((Number(component.quantity) || 0) * (component.cost || 0)).toLocaleString("id-ID", { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                  {row.components.length === 0 && <tr><td colSpan={3}>Belum ada bahan baku.</td></tr>}
                </tbody>
              </table>
              <div className="bom-print-total">
                <span>Total BoM Cost</span>
                <strong>
                  {row.components
                    .reduce(
                      (total, component) =>
                        total + (Number(component.quantity) || 0) * (component.cost || 0),
                      0
                    )
                    .toLocaleString("id-ID", { minimumFractionDigits: 2 })}
                </strong>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
