"use client";

import { useEffect, useMemo, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type ManufacturingOrder = {
  id: string;
  reference: string;
  start: string;
  product: string;
  source: string;
  componentsAvailable: boolean;
  quantity: number;
  state: "Draft" | "Confirmed" | "Done";
};

export default function MoListPage() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [orders, setOrders] = useState<ManufacturingOrder[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await fetch(`/api/mos?t=${Date.now()}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil manufacturing order.");
        setOrders(
          payload.map((order: {
            id: string;
            reference: string;
            scheduledDate: string;
            product: string;
            billOfMaterial: string;
            components: Array<{ quantity: string; stock: number }>;
            quantity: string;
            status: "draft" | "confirmed" | "done";
          }) => ({
            id: order.id,
            reference: order.reference,
            start: order.scheduledDate || "-",
            product: order.product,
            source: order.billOfMaterial || "-",
            componentsAvailable: order.components.every(
              (component) => component.stock >= Number(component.quantity) && component.stock > 0
            ),
            quantity: Number(order.quantity) || 0,
            state: order.status === "done" ? "Done" : order.status === "confirmed" ? "Confirmed" : "Draft",
          }))
        );
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Gagal mengambil manufacturing order.");
      }
    };
    loadOrders();
  }, []);

  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return orders;
    return orders.filter((order) =>
      `${order.reference} ${order.product} ${order.source} ${order.state}`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [orders, search]);

  const allSelected = rows.length > 0 && rows.every((row) => selected.includes(row.id));
  const totalQuantity = rows.reduce((total, row) => total + row.quantity, 0);

  const toggleAll = () => {
    setSelected((current) =>
      allSelected
        ? current.filter((id) => !rows.some((row) => row.id === id))
        : [...new Set([...current, ...rows.map((row) => row.id)])]
    );
  };

  const toggleRow = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((rowId) => rowId !== id) : [...current, id]
    );
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="mo" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input
              aria-label="Cari manufacturing order"
              placeholder="Cari nomor MO atau produk..."
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body mo-list-body">
          <section className="erp-panel mo-list-panel">
            <div className="mo-list-toolbar">
              <div className="mo-list-heading">
                <a className="erp-primary-action" href="/mo?mode=form"><span className="material-symbols-outlined">add</span>Buat MO</a>
                <h1>Manufacturing Orders</h1>
                <span className="material-symbols-outlined mo-list-settings" aria-hidden="true">settings</span>
              </div>
              <div className="mo-list-search">
                <span className="material-symbols-outlined">search</span>
                <input
                  aria-label="Cari daftar manufacturing order"
                  placeholder="Cari..."
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <div className="mo-list-pagination">
                <span>{rows.length ? `1-${rows.length}` : "0"} / {rows.length}</span>
                <button type="button" disabled aria-label="Halaman sebelumnya"><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" disabled aria-label="Halaman berikutnya"><span className="material-symbols-outlined">chevron_right</span></button>
              </div>
            </div>

            <div className="mo-list-table-wrap">
              <table className="mo-list-table">
                <thead>
                  <tr>
                    <th className="mo-select-column"><input type="checkbox" aria-label="Pilih semua MO" checked={allSelected} onChange={toggleAll} /></th>
                    <th className="mo-star-column" aria-label="Favorit"></th>
                    <th>Referensi</th>
                    <th>Mulai</th>
                    <th>Produk</th>
                    <th>Aktivitas Berikutnya</th>
                    <th>Sumber</th>
                    <th>Status Komponen</th>
                    <th className="mo-quantity-column">Kuantitas</th>
                    <th>Perusahaan</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((order) => (
                    <tr
                      key={order.id}
                      className={selected.includes(order.id) ? "selected" : ""}
                      role="button"
                      tabIndex={0}
                      onClick={() => window.location.assign(`/mo?mode=form&id=${encodeURIComponent(order.id)}`)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          window.location.assign(`/mo?mode=form&id=${encodeURIComponent(order.id)}`);
                        }
                      }}
                    >
                      <td className="mo-select-column"><input type="checkbox" aria-label={`Pilih ${order.reference}`} checked={selected.includes(order.id)} onClick={(event) => event.stopPropagation()} onChange={() => toggleRow(order.id)} /></td>
                      <td className="mo-star-column"><span className="material-symbols-outlined" aria-hidden="true">star_outline</span></td>
                      <td><strong>{order.reference}</strong></td>
                      <td className="mo-start-date">{order.start}</td>
                      <td>{order.product}</td>
                      <td><span className="material-symbols-outlined mo-activity-icon" title="Aktivitas produksi">schedule</span></td>
                      <td>{order.source}</td>
                      <td><span className={`mo-component-status${order.componentsAvailable ? " available" : ""}`}>{order.componentsAvailable ? "Tersedia" : "Tidak Tersedia"}</span></td>
                      <td className="mo-quantity-column">{order.quantity.toLocaleString("id-ID")} pcs</td>
                      <td>PT Mitra Roti</td>
                      <td><span className={`mo-state-badge${order.state === "Done" ? " ready" : ""}`}>{order.state}</span></td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td className="mo-list-empty" colSpan={11}>Manufacturing order tidak ditemukan.</td></tr>}
                </tbody>
                {rows.length > 0 && (
                  <tfoot>
                    <tr><td colSpan={8}></td><td className="mo-quantity-column"><strong>{totalQuantity.toLocaleString("id-ID")} pcs</strong></td><td colSpan={2}></td></tr>
                  </tfoot>
                )}
              </table>
            </div>
            {error && <p className="mo-list-error" role="alert">{error}</p>}
          </section>
        </div>
      </section>
    </main>
  );
}
