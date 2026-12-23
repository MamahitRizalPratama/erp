"use client";

import { useMemo, useRef, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type InvoiceStatus = "Paid" | "Posted";

type Invoice = {
  id: string;
  number: string;
  customer: string;
  invoiceDate: string;
  dueDate: string;
  dueLabel: string;
  taxExcluded: number;
  total: number;
  status: InvoiceStatus;
};

const invoices: Invoice[] = [
  { id: "inv-13", number: "INV/2026/00013", customer: "abdul", invoiceDate: "Dec 13", dueDate: "5 days ago", dueLabel: "5 days ago", taxExcluded: 90000, total: 90000, status: "Posted" },
  { id: "inv-12", number: "INV/2026/00012", customer: "adi", invoiceDate: "Nov 28", dueDate: "Nov 28", dueLabel: "", taxExcluded: 1100000, total: 1100000, status: "Paid" },
  { id: "inv-11", number: "INV/2026/00011", customer: "abdul", invoiceDate: "Nov 28", dueDate: "Nov 28", dueLabel: "", taxExcluded: 1400000, total: 1400000, status: "Paid" },
  { id: "inv-10", number: "INV/2026/00010", customer: "dimas", invoiceDate: "Nov 28", dueDate: "Nov 28", dueLabel: "", taxExcluded: 425000, total: 425000, status: "Paid" },
  { id: "inv-08", number: "INV/2026/00008", customer: "LightUp", invoiceDate: "Nov 1", dueDate: "Last month", dueLabel: "Last month", taxExcluded: 750, total: 750, status: "Posted" },
  { id: "inv-01", number: "INV/2026/00001", customer: "Azure Interior", invoiceDate: "Nov 1", dueDate: "In 13 days", dueLabel: "In 13 days", taxExcluded: 31750, total: 31750, status: "Posted" },
  { id: "inv-02", number: "INV/2026/00002", customer: "Acme Corporation", invoiceDate: "Oct 30", dueDate: "Last month", dueLabel: "Last month", taxExcluded: 41750, total: 46250, status: "Posted" },
  { id: "inv-03", number: "INV/2026/00003", customer: "Acme Corporation", invoiceDate: "Oct 29", dueDate: "Last month", dueLabel: "Last month", taxExcluded: 19250, total: 20375, status: "Posted" },
  { id: "inv-09", number: "INV/2026/00009", customer: "OpenWood", invoiceDate: "Oct 27", dueDate: "Last month", dueLabel: "Last month", taxExcluded: 1799, total: 1799, status: "Posted" },
  { id: "inv-04", number: "INV/2026/00004", customer: "Acme Corporation", invoiceDate: "Oct 17", dueDate: "2 months ago", dueLabel: "2 months ago", taxExcluded: 31750, total: 31750, status: "Posted" },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

export default function InvoicingListPage() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [uploadName, setUploadName] = useState("");
  const uploadInput = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return invoices;
    return invoices.filter((invoice) =>
      `${invoice.number} ${invoice.customer} ${invoice.status}`.toLocaleLowerCase("id-ID").includes(query)
    );
  }, [search]);

  const allSelected = rows.length > 0 && rows.every((row) => selected.includes(row.id));
  const taxTotal = rows.reduce((total, row) => total + row.taxExcluded, 0);
  const total = rows.reduce((total, row) => total + row.total, 0);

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
      <ErpSidebar activeKey="invoice" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari nomor invoice atau customer..." type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body invoicing-list-body">
          <section className="erp-panel invoicing-list-panel">
            <div className="invoicing-list-toolbar">
              <div className="invoicing-list-heading">
                <a className="erp-primary-action" href="/customerinvoicedanregister?mode=form">
                  <span className="material-symbols-outlined">add</span>New
                </a>
                <button className="erp-secondary-action" type="button" onClick={() => uploadInput.current?.click()}>
                  <span className="material-symbols-outlined">upload</span>Upload
                </button>
                <input
                  ref={uploadInput}
                  className="invoicing-upload-input"
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  aria-label="Upload invoice"
                  onChange={(event) => setUploadName(event.target.files?.[0]?.name || "")}
                />
                <h1>Invoices</h1>
                <span className="material-symbols-outlined invoicing-list-settings">settings</span>
              </div>
              <div className="invoicing-list-search">
                <span className="material-symbols-outlined">search</span>
                <input placeholder="Invoices or Receipts" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
                <button type="button" aria-label="Filter"><span className="material-symbols-outlined">filter_list</span></button>
              </div>
              <div className="invoicing-list-actions">
                <span>{rows.length ? `1-${rows.length}` : "0"} / {rows.length}</span>
                <button type="button" disabled aria-label="Halaman sebelumnya"><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" disabled aria-label="Halaman berikutnya"><span className="material-symbols-outlined">chevron_right</span></button>
                <span className="invoicing-list-divider" />
                <button className="active" type="button" aria-label="Tampilan daftar"><span className="material-symbols-outlined">view_list</span></button>
                <button type="button" aria-label="Tampilan kanban"><span className="material-symbols-outlined">view_kanban</span></button>
                <button type="button" aria-label="Tampilan tabel"><span className="material-symbols-outlined">table_chart</span></button>
              </div>
            </div>

            {uploadName && <p className="invoicing-upload-feedback" role="status">{uploadName} dipilih.</p>}

            <div className="invoicing-list-table-wrap">
              <table className="invoicing-list-table">
                <thead>
                  <tr>
                    <th className="invoicing-select-column"><input type="checkbox" aria-label="Pilih semua invoice" checked={allSelected} onChange={toggleAll} /></th>
                    <th>Number</th>
                    <th>Customer</th>
                    <th>Invoice Date</th>
                    <th>Due Date</th>
                    <th>Tax Excluded</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((invoice) => (
                    <tr key={invoice.id} className={selected.includes(invoice.id) ? "selected" : ""}>
                      <td className="invoicing-select-column"><input type="checkbox" aria-label={`Pilih ${invoice.number}`} checked={selected.includes(invoice.id)} onChange={() => toggleRow(invoice.id)} /></td>
                      <td><strong>{invoice.number}</strong></td>
                      <td>{invoice.customer}</td>
                      <td>{invoice.invoiceDate}</td>
                      <td className={invoice.dueLabel ? "invoicing-due" : ""}>{invoice.dueDate}</td>
                      <td>{formatCurrency(invoice.taxExcluded)}</td>
                      <td>{formatCurrency(invoice.total)}</td>
                      <td><span className={`invoicing-status ${invoice.status === "Paid" ? "paid" : ""}`}>{invoice.status}</span></td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td className="invoicing-empty" colSpan={8}>Invoice tidak ditemukan.</td></tr>}
                </tbody>
                {rows.length > 0 && (
                  <tfoot>
                    <tr><td colSpan={5}></td><td>{formatCurrency(taxTotal)}</td><td>{formatCurrency(total)}</td><td></td></tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
