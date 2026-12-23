"use client";

import { useState } from "react";
import ErpSidebar from "../ErpSidebar";

type CategoryType = "produk" | "bahan-baku";

export default function CategoryFormPage() {
  const [name, setName] = useState("");
  const [type, setType] = useState<CategoryType>("produk");
  const [toast, setToast] = useState("");

  const saveCategory = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setToast("Nama kategori wajib diisi.");
      window.setTimeout(() => setToast(""), 3000);
      return;
    }

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, type }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal menyimpan kategori.");
      setToast("Kategori berhasil ditambahkan.");
      window.setTimeout(() => setToast(""), 3000);
      window.location.assign("/tambahproduk");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Gagal menyimpan kategori.");
      window.setTimeout(() => setToast(""), 3000);
    }
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="produk" />
      <section className="erp-content">
        <header className="erp-header">
          <div />
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body category-form-body">
          <section className="erp-panel category-form-panel">
            <div className="category-form-heading">
              <div>
                <div className="erp-breadcrumb"><span>Master Data</span><span>/</span><strong>Kategori Baru</strong></div>
                <h1>Tambah Kategori</h1>
                <p>Tambah kategori untuk Produk atau Bahan Baku.</p>
              </div>
              <a className="erp-secondary-action" href="/produk">Batal</a>
            </div>

            <div className="category-form">
              <label>
                Nama Kategori <b>*</b>
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Kue & Snack" type="text" />
              </label>
              <label>
                Jenis Kategori
                <select value={type} onChange={(event) => setType(event.target.value as CategoryType)}>
                  <option value="produk">Produk</option>
                  <option value="bahan-baku">Bahan Baku</option>
                </select>
              </label>
              <button className="erp-primary-action" type="button" onClick={saveCategory}>
                <span className="material-symbols-outlined">save</span>
                Simpan Kategori
              </button>
            </div>
          </section>
        </div>
      </section>
      {toast && <div className="erp-toast">{toast}</div>}
    </main>
  );
}
