"use client";

import { useMemo, useState } from "react";
import ErpSidebar from "../ErpSidebar";

const overviewCards = [
  {
    title: "Receipts",
    badge: "7 To Receive",
    late: "6 Late",
    operations: "22 Operations",
    chart: [78, 46, 70, 34, 58, 24, 40, 18, 26, 14],
  },
  {
    title: "Delivery Orders",
    badge: "13 To Deliver",
    late: "1 Waiting",
    operations: "16 Operations",
    chart: [92, 65, 84, 52, 74, 44, 62, 30, 48, 22],
  },
  {
    title: "Manufacturing",
    badge: "4 To Manufacture",
    late: "4 Late",
    operations: "0 Operations",
    chart: [88, 58, 76, 42, 66, 36, 52, 26, 38, 16],
  },
];

export default function ReportOverviewPage() {
  const [search, setSearch] = useState("");

  const cards = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return overviewCards;
    return overviewCards.filter((card) =>
      `${card.title} ${card.badge} ${card.late} ${card.operations}`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [search]);

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="laporan" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari laporan atau operasi..." type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body report-overview-body">
          <div className="report-overview-toolbar">
            <div>
              <h1>Inventory Overview</h1>
              <span className="material-symbols-outlined">settings</span>
            </div>
            <div className="report-overview-search">
              <span className="material-symbols-outlined">search</span>
              <input placeholder="Search..." type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
              <button type="button" aria-label="Filter"><span className="material-symbols-outlined">filter_list</span></button>
            </div>
            <div className="report-overview-pagination">
              <span>{cards.length ? `1-${cards.length}` : "0"} / {cards.length}</span>
              <button type="button" disabled aria-label="Halaman sebelumnya"><span className="material-symbols-outlined">chevron_left</span></button>
              <button type="button" disabled aria-label="Halaman berikutnya"><span className="material-symbols-outlined">chevron_right</span></button>
            </div>
          </div>

          <div className="report-overview-grid">
            {cards.map((card) => (
              <section className="report-overview-card" key={card.title}>
                <header>
                  <h2>{card.title}</h2>
                  <button type="button" aria-label={`Menu ${card.title}`}><span className="material-symbols-outlined">more_vert</span></button>
                </header>
                <div className="report-overview-metrics">
                  <span className="report-overview-badge">{card.badge}</span>
                  <div><span>{card.late}</span><span>{card.operations}</span></div>
                </div>
                <div className="report-overview-chart" aria-label={`Grafik ${card.title}`}>
                  {card.chart.map((height, index) => (
                    <span
                      className={index < 5 ? "late" : "normal"}
                      key={`${card.title}-${index}`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </section>
            ))}
            {cards.length === 0 && <p className="report-overview-empty">Tidak ada laporan yang cocok.</p>}
          </div>
        </div>
      </section>
    </main>
  );
}
