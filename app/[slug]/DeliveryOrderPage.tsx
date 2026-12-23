"use client";

import { useState } from "react";
import ErpSidebar from "../ErpSidebar";

type Stage = "Draft" | "Waiting" | "Ready" | "Done";
type DeliveryTab = "operations" | "additional" | "note";
type DeliveryLine = { id: number; product: string; demand: number; quantity: number; available: boolean };

const stages: Stage[] = ["Draft", "Waiting", "Ready", "Done"];

export default function DeliveryOrderPage() {
  const [stage, setStage] = useState<Stage>("Ready");
  const [activeTab, setActiveTab] = useState<DeliveryTab>("operations");
  const [lines, setLines] = useState<DeliveryLine[]>([
    { id: 1, product: "Roti Cokelat", demand: 400, quantity: 400, available: true },
    { id: 2, product: "Roti Tawar", demand: 300, quantity: 300, available: true },
  ]);
  const [toast, setToast] = useState("");

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  const updateQuantity = (id: number, quantity: number) => {
    setLines((current) => current.map((line) => line.id === id ? { ...line, quantity } : line));
  };

  const addLine = () => {
    setLines((current) => [
      ...current,
      { id: Date.now(), product: "Produk Baru", demand: 0, quantity: 0, available: true },
    ]);
  };

  const removeLine = (id: number) => {
    setLines((current) => current.filter((line) => line.id !== id));
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="delivery-order" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input aria-label="Cari delivery order" placeholder="Cari nomor DO, SO, atau pelanggan..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body delivery-order-body">
          <section className="delivery-order-page">
            <div className="delivery-order-topbar">
              <div className="delivery-order-crumb">
                <a className="erp-primary-action" href="/do?mode=form">Baru</a>
                <div>
                  <div><a href="/salesorder">Sales Orders</a><span>/</span><a href="/salesorder">S00033</a></div>
                  <strong>WH/OUT/00049 <span className="material-symbols-outlined">settings</span></strong>
                </div>
              </div>
              <button className="delivery-moves-button" type="button" onClick={() => notify("Riwayat pergerakan WH/OUT/00049")}>
                <span className="material-symbols-outlined">menu</span>Moves
              </button>
            </div>

            <div className="delivery-order-actions">
              <div className="delivery-action-buttons">
                <button className="delivery-action-primary" type="button" onClick={() => { setStage("Done"); notify("Delivery order berhasil divalidasi."); }}>Validasi</button>
                <button type="button" onClick={() => notify("Dokumen surat jalan siap dicetak.")}>Cetak</button>
                <button type="button" onClick={() => { setStage("Waiting"); notify("Delivery order dikembalikan ke status menunggu."); }}>Kembalikan</button>
                <button type="button" onClick={() => { setStage("Draft"); notify("Delivery order dibatalkan."); }}>Batalkan</button>
              </div>
              <div className="delivery-stage-track" aria-label={`Status ${stage}`}>
                {stages.map((item, index) => (
                  <span className={index <= stages.indexOf(stage) ? "active" : ""} key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="delivery-order-content">
              <div className="delivery-order-title">
                <span className="material-symbols-outlined">star_outline</span>
                <h1>WH/OUT/00049</h1>
              </div>

              <div className="delivery-order-info">
                <div className="delivery-info-left">
                  <div><strong>Alamat Pengiriman</strong><span>Asep</span></div>
                  <div><strong>Tipe Operasi</strong><span>PT Mitra Roti: Pengiriman</span></div>
                </div>
                <div className="delivery-info-right">
                  <div><strong>Tanggal Terjadwal <span>?</span></strong><span className="delivery-date-late">13 Des 2026, 23:50</span></div>
                  <div><strong>Tenggat <span>?</span></strong><span className="delivery-date-late">13 Des 2026, 23:50</span></div>
                  <div><strong>Ketersediaan Produk <span>?</span></strong><span className="delivery-available">Tersedia</span></div>
                  <div><strong>Dokumen Sumber <span>?</span></strong><a href="/salesorder">S00033</a></div>
                </div>
              </div>

              <div className="delivery-tabs" role="tablist" aria-label="Informasi delivery">
                <button className={activeTab === "operations" ? "active" : ""} role="tab" aria-selected={activeTab === "operations"} type="button" onClick={() => setActiveTab("operations")}>Operasi</button>
                <button className={activeTab === "additional" ? "active" : ""} role="tab" aria-selected={activeTab === "additional"} type="button" onClick={() => setActiveTab("additional")}>Info Tambahan</button>
                <button className={activeTab === "note" ? "active" : ""} role="tab" aria-selected={activeTab === "note"} type="button" onClick={() => setActiveTab("note")}>Catatan</button>
              </div>

              {activeTab === "operations" && (
                <div className="delivery-lines-wrap">
                  <table className="delivery-lines">
                    <thead><tr><th>Produk</th><th className="delivery-number-cell">Permintaan</th><th className="delivery-number-cell">Kuantitas</th><th className="delivery-availability-cell" aria-label="Ketersediaan"></th><th className="delivery-delete-cell"></th></tr></thead>
                    <tbody>
                      {lines.map((line) => (
                        <tr key={line.id}>
                          <td>{line.product}</td>
                          <td className="delivery-number-cell">{line.demand.toFixed(2)}</td>
                          <td className="delivery-number-cell"><input aria-label={`Kuantitas ${line.product}`} type="number" min="0" value={line.quantity} onChange={(event) => updateQuantity(line.id, Number(event.target.value))} /></td>
                          <td className="delivery-availability-cell"><span className="delivery-available-pill">{line.available ? "Tersedia" : "Tidak tersedia"}</span></td>
                          <td className="delivery-delete-cell"><button type="button" title={`Hapus ${line.product}`} aria-label={`Hapus ${line.product}`} onClick={() => removeLine(line.id)}><span className="material-symbols-outlined">delete</span></button></td>
                        </tr>
                      ))}
                      <tr><td colSpan={5}><button className="delivery-add-line" type="button" onClick={addLine}>Tambah Produk</button></td></tr>
                    </tbody>
                  </table>
                </div>
              )}
              {activeTab === "additional" && (
                <div className="delivery-tab-panel">
                  <div><strong>Perusahaan</strong><span>PT Mitra Roti</span></div>
                  <div><strong>Lokasi Sumber</strong><span>Gudang Produk Jadi</span></div>
                  <div><strong>Lokasi Tujuan</strong><span>Lokasi Pelanggan</span></div>
                  <div><strong>Penanggung Jawab</strong><span>Tim Pengiriman</span></div>
                </div>
              )}
              {activeTab === "note" && (
                <div className="delivery-tab-panel delivery-note-panel">
                  <label htmlFor="delivery-note">Catatan pengiriman</label>
                  <textarea id="delivery-note" placeholder="Tambahkan catatan untuk pengiriman ini..." rows={4} />
                </div>
              )}
            </div>
          </section>
        </div>
        {toast && <div className="erp-toast" role="status">{toast}</div>}
      </section>
    </main>
  );
}
