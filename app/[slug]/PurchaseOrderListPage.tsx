"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ErpSidebar from "../ErpSidebar";
import { loadPurchaseOrders, type PurchaseOrderRecord } from "../purchaseData";

const pageSize = 10;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function PurchaseOrderListPage() {
  const router = useRouter();
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    setPurchaseOrders(loadPurchaseOrders());
  }, []);

  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return purchaseOrders;
    return purchaseOrders.filter((order) =>
      `${order.reference} ${order.vendor} ${order.buyer} ${order.source} ${order.billingStatus}`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [purchaseOrders, search]);

  const allSelected = rows.length > 0 && rows.every((row) => selected.includes(row.id));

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

  const updateSearch = (value: string) => {
    setSearch(value);
  };

  const createSelectedBills = () => {
    const selectedOrder = purchaseOrders.find((order) => order.id === selected[0]);
    if (!selectedOrder) return;
    router.push(`/billingpo?id=${encodeURIComponent(selectedOrder.id)}`);
    setSelected([]);
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="purchase-order" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input aria-label="Cari purchase order" placeholder="Cari referensi, vendor, atau sumber..." type="search" value={search} onChange={(event) => updateSearch(event.target.value)} />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body po-list-body">
          <section className="erp-panel po-list-panel">
            <div className="po-list-toolbar">
              <div className="po-list-heading">
                <a className="erp-primary-action" href="/po?mode=form"><span className="material-symbols-outlined">add</span>Baru</a>
                <h1>Purchase Orders</h1>
                <span className="material-symbols-outlined po-list-settings" aria-hidden="true">settings</span>
              </div>
              <div className="po-list-search">
                <span className="material-symbols-outlined">search</span>
                <input aria-label="Cari daftar purchase order" placeholder="Cari..." type="search" value={search} onChange={(event) => updateSearch(event.target.value)} />
              </div>
              {selected.length > 0 ? (
                <div className="po-selection-actions">
                  <strong>{selected.length} dipilih</strong>
                  <button type="button" onClick={createSelectedBills}>Create Bills</button>
                  <button type="button" onClick={() => setSelected([])}>Cancel</button>
                  <button type="button" onClick={() => window.print()}><span className="material-symbols-outlined">print</span>Print</button>
                </div>
              ) : (
              <div className="po-list-actions">
                <span>{rows.length ? `1-${rows.length}` : "0"} / {rows.length}</span>
                <button type="button" disabled aria-label="Halaman sebelumnya"><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" disabled aria-label="Halaman berikutnya"><span className="material-symbols-outlined">chevron_right</span></button>
                <span className="po-view-divider" aria-hidden="true"></span>
                <button className="active" type="button" aria-label="Tampilan daftar"><span className="material-symbols-outlined">view_list</span></button>
                <button type="button" aria-label="Tampilan kanban"><span className="material-symbols-outlined">view_kanban</span></button>
                <button type="button" aria-label="Tampilan tabel"><span className="material-symbols-outlined">table_chart</span></button>
                <button type="button" aria-label="Tampilan kalender"><span className="material-symbols-outlined">calendar_month</span></button>
              </div>
              )}
            </div>

            <div className="po-list-table-wrap">
              <table className="po-list-table">
                <thead>
                  <tr>
                    <th className="po-select-column"><input type="checkbox" aria-label="Pilih semua PO" checked={allSelected} onChange={toggleAll} /></th>
                    <th className="po-star-column" aria-label="Favorit"></th>
                    <th>Referensi</th>
                    <th>Tanggal Konfirmasi</th>
                    <th>Vendor</th>
                    <th>Perusahaan</th>
                    <th>Pembeli</th>
                    <th>Aktivitas</th>
                    <th>Sumber</th>
                    <th className="po-total-column">Total</th>
                    <th>Status Tagihan</th>
                    <th>Perkiraan Tiba</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((order) => (
                    <tr key={order.id} className={selected.includes(order.id) ? "selected" : ""}>
                      <td className="po-select-column"><input type="checkbox" aria-label={`Pilih ${order.reference}`} checked={selected.includes(order.id)} onChange={() => toggleRow(order.id)} /></td>
                      <td className="po-star-column"><span className="material-symbols-outlined" aria-hidden="true">star_outline</span></td>
                      <td><strong>{order.reference}</strong></td>
                      <td>{order.confirmationDate}</td>
                      <td>{order.vendor}</td>
                      <td>PT Mitra Roti</td>
                      <td>{order.buyer}</td>
                      <td><span className="material-symbols-outlined po-activity-icon" title="Aktivitas">schedule</span></td>
                      <td>{order.source}</td>
                      <td className="po-total-column">{formatCurrency(order.total)}</td>
                      <td><span className={`po-billing-badge ${order.billingStatus === "Fully Billed" ? "paid" : order.billingStatus === "Waiting Bills" ? "partial" : ""}`}>{order.billingStatus}</span></td>
                      <td className={order.overdue ? "po-arrival-late" : ""}>{order.expectedArrival}</td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td className="po-list-empty" colSpan={12}>{search ? "Purchase order tidak ditemukan." : "Belum ada purchase order. Confirm RFQ untuk membuat purchase order."}</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
