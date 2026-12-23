"use client";

import { useMemo, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type InvoiceStatus = "Lunas" | "Perlu Ditagih" | "Ditagih Sebagian";

type SalesOrder = {
  id: string;
  number: string;
  orderDate: string;
  customer: string;
  salesperson: string;
  total: number;
  invoiceStatus: InvoiceStatus;
};

const salesOrders: SalesOrder[] = [
  { id: "so-034", number: "SO/2026/00034", orderDate: "13 Des 2026, 23:51", customer: "Abdul", salesperson: "Tim Penjualan", total: 90000, invoiceStatus: "Lunas" },
  { id: "so-033", number: "SO/2026/00033", orderDate: "13 Des 2026, 23:50", customer: "Asep", salesperson: "Tim Penjualan", total: 240000, invoiceStatus: "Perlu Ditagih" },
  { id: "so-031", number: "SO/2026/00031", orderDate: "13 Des 2026, 23:49", customer: "Abdul", salesperson: "Tim Penjualan", total: 420000, invoiceStatus: "Perlu Ditagih" },
  { id: "so-030", number: "SO/2026/00030", orderDate: "13 Des 2026, 23:48", customer: "Adi", salesperson: "Tim Penjualan", total: 70000, invoiceStatus: "Perlu Ditagih" },
  { id: "so-028", number: "SO/2026/00028", orderDate: "28 Nov 2026, 08:47", customer: "Adi", salesperson: "Tim Penjualan", total: 1100000, invoiceStatus: "Lunas" },
  { id: "so-029", number: "SO/2026/00029", orderDate: "28 Nov 2026, 08:47", customer: "Abdul", salesperson: "Tim Penjualan", total: 1400000, invoiceStatus: "Lunas" },
  { id: "so-027", number: "SO/2026/00027", orderDate: "28 Nov 2026, 08:46", customer: "Dimas", salesperson: "Tim Penjualan", total: 425000, invoiceStatus: "Lunas" },
  { id: "so-026", number: "SO/2026/00026", orderDate: "27 Nov 2026, 16:20", customer: "Sari", salesperson: "Tim Penjualan", total: 185000, invoiceStatus: "Ditagih Sebagian" },
  { id: "so-025", number: "SO/2026/00025", orderDate: "27 Nov 2026, 14:05", customer: "Budi", salesperson: "Tim Penjualan", total: 320000, invoiceStatus: "Perlu Ditagih" },
  { id: "so-024", number: "SO/2026/00024", orderDate: "26 Nov 2026, 11:18", customer: "Nina", salesperson: "Tim Penjualan", total: 95000, invoiceStatus: "Lunas" },
  { id: "so-023", number: "SO/2026/00023", orderDate: "25 Nov 2026, 09:40", customer: "Rina", salesperson: "Tim Penjualan", total: 560000, invoiceStatus: "Ditagih Sebagian" },
  { id: "so-022", number: "SO/2026/00022", orderDate: "24 Nov 2026, 15:10", customer: "Asep", salesperson: "Tim Penjualan", total: 275000, invoiceStatus: "Lunas" },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function SalesOrderListPage() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return salesOrders;
    return salesOrders.filter((order) =>
      `${order.number} ${order.customer} ${order.salesperson} ${order.invoiceStatus}`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [search]);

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

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="sales-order" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input aria-label="Cari sales order" placeholder="Cari nomor pesanan atau pelanggan..." type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body sales-order-body">
          <section className="erp-panel sales-order-panel">
            <div className="sales-order-toolbar">
              <div className="sales-order-heading">
                <a className="erp-primary-action" href="/salesorder?mode=form"><span className="material-symbols-outlined">add</span>Baru</a>
                <h1>Sales Orders</h1>
                <span className="material-symbols-outlined sales-order-settings" aria-hidden="true">settings</span>
              </div>
              <div className="sales-order-search">
                <span className="material-symbols-outlined">search</span>
                <input aria-label="Cari daftar sales order" placeholder="Cari..." type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
              </div>
              <div className="sales-order-actions">
                <span>{rows.length ? `1-${rows.length}` : "0"} / {rows.length}</span>
                <button type="button" disabled aria-label="Halaman sebelumnya"><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" disabled aria-label="Halaman berikutnya"><span className="material-symbols-outlined">chevron_right</span></button>
                <span className="sales-order-divider" aria-hidden="true"></span>
                <button className="active" type="button" aria-label="Tampilan daftar"><span className="material-symbols-outlined">view_list</span></button>
                <button type="button" aria-label="Tampilan kanban"><span className="material-symbols-outlined">view_kanban</span></button>
                <button type="button" aria-label="Tampilan kalender"><span className="material-symbols-outlined">calendar_month</span></button>
                <button type="button" aria-label="Tampilan aktivitas"><span className="material-symbols-outlined">schedule</span></button>
              </div>
            </div>

            <div className="sales-order-table-wrap">
              <table className="sales-order-table">
                <thead>
                  <tr>
                    <th className="sales-order-select"><input type="checkbox" aria-label="Pilih semua sales order" checked={allSelected} onChange={toggleAll} /></th>
                    <th>Nomor</th>
                    <th>Tanggal Pesanan</th>
                    <th>Pelanggan</th>
                    <th>Salesperson</th>
                    <th>Aktivitas</th>
                    <th>Perusahaan</th>
                    <th className="sales-order-total">Total</th>
                    <th>Status Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((order) => (
                    <tr key={order.id} className={selected.includes(order.id) ? "selected" : ""}>
                      <td className="sales-order-select"><input type="checkbox" aria-label={`Pilih ${order.number}`} checked={selected.includes(order.id)} onChange={() => toggleRow(order.id)} /></td>
                      <td><strong>{order.number}</strong></td>
                      <td>{order.orderDate}</td>
                      <td>{order.customer}</td>
                      <td>{order.salesperson}</td>
                      <td><span className="material-symbols-outlined sales-order-activity" title="Aktivitas">schedule</span></td>
                      <td>PT Mitra Roti</td>
                      <td className="sales-order-total">{formatCurrency(order.total)}</td>
                      <td><span className={`sales-order-status ${order.invoiceStatus === "Lunas" ? "paid" : order.invoiceStatus === "Ditagih Sebagian" ? "partial" : ""}`}>{order.invoiceStatus}</span></td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td className="sales-order-empty" colSpan={9}>Sales order tidak ditemukan.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
