"use client";

import { useMemo, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type QuotationStatus = "Sales Order" | "Quotation";

type Quotation = {
  id: string;
  number: string;
  createdAt: string;
  customer: string;
  salesperson: string;
  total: number;
  status: QuotationStatus;
};

const quotations: Quotation[] = [
  { id: "sq-034", number: "SQ/2026/00034", createdAt: "13 Des 2026, 23:51", customer: "Abdul", salesperson: "Tim Penjualan", total: 90000, status: "Sales Order" },
  { id: "sq-033", number: "SQ/2026/00033", createdAt: "13 Des 2026, 23:50", customer: "Asep", salesperson: "Tim Penjualan", total: 240000, status: "Sales Order" },
  { id: "sq-032", number: "SQ/2026/00032", createdAt: "13 Des 2026, 23:49", customer: "Dimas", salesperson: "Tim Penjualan", total: 40000, status: "Quotation" },
  { id: "sq-031", number: "SQ/2026/00031", createdAt: "13 Des 2026, 23:49", customer: "Abdul", salesperson: "Tim Penjualan", total: 420000, status: "Sales Order" },
  { id: "sq-030", number: "SQ/2026/00030", createdAt: "13 Des 2026, 23:46", customer: "Adi", salesperson: "Tim Penjualan", total: 70000, status: "Sales Order" },
  { id: "sq-029", number: "SQ/2026/00029", createdAt: "28 Nov 2026, 08:44", customer: "Abdul", salesperson: "Tim Penjualan", total: 1400000, status: "Sales Order" },
  { id: "sq-028", number: "SQ/2026/00028", createdAt: "28 Nov 2026, 08:41", customer: "Adi", salesperson: "Tim Penjualan", total: 1100000, status: "Sales Order" },
  { id: "sq-027", number: "SQ/2026/00027", createdAt: "28 Nov 2026, 08:30", customer: "Dimas", salesperson: "Tim Penjualan", total: 425000, status: "Sales Order" },
  { id: "sq-026", number: "SQ/2026/00026", createdAt: "27 Nov 2026, 16:20", customer: "Sari", salesperson: "Tim Penjualan", total: 185000, status: "Quotation" },
  { id: "sq-025", number: "SQ/2026/00025", createdAt: "27 Nov 2026, 14:05", customer: "Budi", salesperson: "Tim Penjualan", total: 320000, status: "Sales Order" },
  { id: "sq-024", number: "SQ/2026/00024", createdAt: "26 Nov 2026, 11:18", customer: "Nina", salesperson: "Tim Penjualan", total: 95000, status: "Quotation" },
  { id: "sq-023", number: "SQ/2026/00023", createdAt: "25 Nov 2026, 09:40", customer: "Rina", salesperson: "Tim Penjualan", total: 560000, status: "Sales Order" },
  { id: "sq-022", number: "SQ/2026/00022", createdAt: "24 Nov 2026, 15:10", customer: "Asep", salesperson: "Tim Penjualan", total: 275000, status: "Sales Order" },
  { id: "sq-021", number: "SQ/2026/00021", createdAt: "23 Nov 2026, 10:32", customer: "Dewi", salesperson: "Tim Penjualan", total: 84000, status: "Quotation" },
  { id: "sq-020", number: "SQ/2026/00020", createdAt: "22 Nov 2026, 13:15", customer: "Hendra", salesperson: "Tim Penjualan", total: 720000, status: "Sales Order" },
  { id: "sq-019", number: "SQ/2026/00019", createdAt: "21 Nov 2026, 08:54", customer: "Maya", salesperson: "Tim Penjualan", total: 155000, status: "Sales Order" },
  { id: "sq-018", number: "SQ/2026/00018", createdAt: "20 Nov 2026, 16:42", customer: "Tono", salesperson: "Tim Penjualan", total: 410000, status: "Quotation" },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function SalesQuotationListPage() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return quotations;
    return quotations.filter((quotation) =>
      `${quotation.number} ${quotation.customer} ${quotation.salesperson} ${quotation.status}`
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
      <ErpSidebar activeKey="sales-quotation" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input aria-label="Cari quotation" placeholder="Cari nomor penawaran atau pelanggan..." type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body sales-quotation-body">
          <section className="erp-panel sales-quotation-panel">
            <div className="sales-quotation-toolbar">
              <div className="sales-quotation-heading">
                <a className="erp-primary-action" href="/salesquantition?mode=form"><span className="material-symbols-outlined">add</span>Baru</a>
                <h1>Quotation Penjualan</h1>
                <span className="material-symbols-outlined sales-quotation-settings" aria-hidden="true">settings</span>
              </div>
              <div className="sales-quotation-search">
                <span className="material-symbols-outlined">search</span>
                <input aria-label="Cari daftar quotation" placeholder="Cari..." type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
              </div>
              <div className="sales-quotation-actions">
                <span>{rows.length ? `1-${rows.length}` : "0"} / {rows.length}</span>
                <button type="button" disabled aria-label="Halaman sebelumnya"><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" disabled aria-label="Halaman berikutnya"><span className="material-symbols-outlined">chevron_right</span></button>
                <span className="sales-quotation-divider" aria-hidden="true"></span>
                <button className="active" type="button" aria-label="Tampilan daftar"><span className="material-symbols-outlined">view_list</span></button>
                <button type="button" aria-label="Tampilan kanban"><span className="material-symbols-outlined">view_kanban</span></button>
                <button type="button" aria-label="Tampilan kalender"><span className="material-symbols-outlined">calendar_month</span></button>
                <button type="button" aria-label="Tampilan aktivitas"><span className="material-symbols-outlined">schedule</span></button>
              </div>
            </div>

            <div className="sales-quotation-table-wrap">
              <table className="sales-quotation-table">
                <thead>
                  <tr>
                    <th className="sales-quotation-select"><input type="checkbox" aria-label="Pilih semua quotation" checked={allSelected} onChange={toggleAll} /></th>
                    <th>Nomor</th>
                    <th>Tanggal Dibuat</th>
                    <th>Pelanggan</th>
                    <th>Salesperson</th>
                    <th>Aktivitas</th>
                    <th>Perusahaan</th>
                    <th className="sales-quotation-total">Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((quotation) => (
                    <tr key={quotation.id} className={selected.includes(quotation.id) ? "selected" : ""}>
                      <td className="sales-quotation-select"><input type="checkbox" aria-label={`Pilih ${quotation.number}`} checked={selected.includes(quotation.id)} onChange={() => toggleRow(quotation.id)} /></td>
                      <td><strong>{quotation.number}</strong></td>
                      <td>{quotation.createdAt}</td>
                      <td>{quotation.customer}</td>
                      <td>{quotation.salesperson}</td>
                      <td><span className="material-symbols-outlined sales-quotation-activity" title="Aktivitas">schedule</span></td>
                      <td>PT Mitra Roti</td>
                      <td className="sales-quotation-total">{formatCurrency(quotation.total)}</td>
                      <td><span className={`sales-quotation-status ${quotation.status === "Sales Order" ? "ordered" : ""}`}>{quotation.status}</span></td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td className="sales-quotation-empty" colSpan={9}>Quotation tidak ditemukan.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
