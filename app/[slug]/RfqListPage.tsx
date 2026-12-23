"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ErpSidebar from "../ErpSidebar";
import { loadRfqRecords, type RfqRecord } from "../purchaseData";

const pageSize = 10;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function RfqListPage() {
  const [rfqRows, setRfqRows] = useState<RfqRecord[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [uploadName, setUploadName] = useState("");
  const uploadInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRfqRows(loadRfqRecords());
  }, []);

  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return rfqRows;
    return rfqRows.filter((row) =>
      `${row.reference} ${row.vendor} ${row.buyer} ${row.status}`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [rfqRows, search]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = rows.slice(page * pageSize, (page + 1) * pageSize);
  const visibleIds = pageRows.map((row) => row.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
  const metrics = [
    { label: "Draft", icon: "fiber_new", count: rows.filter((row) => row.status === "draft").length, tone: "new" },
    { label: "RFQ", icon: "send", count: rows.filter((row) => row.status === "draft").length, tone: "sent" },
    { label: "Purchase Order", icon: "shopping_cart", count: rows.filter((row) => row.status === "purchase").length, tone: "waiting" },
  ];

  const toggleVisibleSelection = () => {
    setSelected((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])]
    );
  };

  const toggleSelection = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((rowId) => rowId !== id) : [...current, id]
    );
  };

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="rfq" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input aria-label="Cari RFQ" placeholder="Cari referensi atau vendor..." type="search" value={search} onChange={(event) => updateSearch(event.target.value)} />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body rfq-list-body">
          <section className="erp-panel rfq-list-panel">
            <div className="rfq-list-toolbar">
              <div className="rfq-list-heading">
                <a className="erp-primary-action" href="/rfq?mode=form"><span className="material-symbols-outlined">add</span>Baru</a>
                <button className="erp-secondary-action" type="button" onClick={() => uploadInput.current?.click()}><span className="material-symbols-outlined">upload</span>Unggah</button>
                <input ref={uploadInput} className="rfq-upload-input" type="file" accept=".csv,.xlsx,.xls" aria-label="Unggah file RFQ" onChange={(event) => setUploadName(event.target.files?.[0]?.name || "")} />
                <h1>Permintaan Penawaran</h1>
                <span className="material-symbols-outlined rfq-list-settings" aria-hidden="true">settings</span>
              </div>
              <div className="rfq-list-search">
                <span className="material-symbols-outlined">search</span>
                <input aria-label="Cari daftar RFQ" placeholder="Cari..." type="search" value={search} onChange={(event) => updateSearch(event.target.value)} />
              </div>
              <div className="rfq-list-pagination">
                <span>{rows.length ? `${page * pageSize + 1}-${Math.min((page + 1) * pageSize, rows.length)}` : "0"} / {rows.length}</span>
                <button type="button" aria-label="Halaman sebelumnya" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" aria-label="Halaman berikutnya" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}><span className="material-symbols-outlined">chevron_right</span></button>
              </div>
            </div>

            {uploadName && <p className="rfq-upload-feedback" role="status">{uploadName} dipilih. Impor data RFQ belum dijalankan.</p>}

            <div className="rfq-metrics">
              {metrics.map((metric) => (
                <div className={`rfq-metric ${metric.tone}`} key={metric.tone}>
                  <strong>{metric.count}</strong>
                  <span>{metric.label}</span>
                  <span className="material-symbols-outlined">{metric.icon}</span>
                </div>
              ))}
              <div className="rfq-metric rfq-otd"><strong>—</strong><span>Ketepatan Waktu</span></div>
              <div className="rfq-metric rfq-days"><strong>—</strong><span>Rata-rata Hari ke Pesan</span></div>
            </div>

            <div className="rfq-list-table-wrap">
              <table className="rfq-list-table">
                <thead>
                  <tr>
                    <th className="rfq-select-column"><input type="checkbox" aria-label="Pilih semua RFQ" checked={allVisibleSelected} onChange={toggleVisibleSelection} /></th>
                    <th className="rfq-star-column" aria-label="Favorit"></th>
                    <th>Referensi</th>
                    <th>Vendor</th>
                    <th>Perusahaan</th>
                    <th>Pembeli</th>
                    <th>Tenggat Pesanan</th>
                    <th>Aktivitas</th>
                    <th className="rfq-total-column">Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row) => (
                    <tr key={row.id} className={selected.includes(row.id) ? "selected" : ""}>
                      <td className="rfq-select-column"><input type="checkbox" aria-label={`Pilih ${row.reference}`} checked={selected.includes(row.id)} onChange={() => toggleSelection(row.id)} /></td>
                      <td className="rfq-star-column"><span className="material-symbols-outlined" aria-hidden="true">star_outline</span></td>
                      <td><a href={`/rfq?mode=form&id=${encodeURIComponent(row.id)}`}><strong>{row.reference}</strong></a></td>
                      <td>{row.vendor}</td>
                      <td>PT Mitra Roti</td>
                      <td>{row.buyer}</td>
                      <td>{row.deadline || "—"}</td>
                      <td><span className="material-symbols-outlined rfq-activity-icon" title="Aktivitas">schedule</span></td>
                      <td className="rfq-total-column">{formatCurrency(row.amount)}</td>
                      <td><span className={`rfq-status-badge ${row.status === "draft" ? "rfq" : "purchase"}`}>{row.status === "draft" ? "RFQ" : "Purchase Order"}</span></td>
                    </tr>
                  ))}
                  {pageRows.length === 0 && <tr><td className="rfq-list-empty" colSpan={10}>{search ? "RFQ tidak ditemukan." : "Belum ada RFQ. Buat RFQ baru untuk memulai."}</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
