"use client";

import { useEffect, useMemo, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type InventoryItem = {
  id: string;
  type: "produk" | "bahan-baku";
  name: string;
  sku: string;
  category: string;
  unit: string;
  price: number;
  stock: number;
  barcode?: string;
  safetyStock?: number;
  cost?: number;
  photo?: string;
  canBeSold?: boolean;
  canBePurchased?: boolean;
  variantCount?: number;
  onHand?: number;
  createdAt: string;
};

export default function InventoryListPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("semua");
  const [page, setPage] = useState(0);
  const pageSize = 12;

  useEffect(() => {
    const loadItems = async () => {
      try {
        const response = await fetch("/api/inventory");
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil data inventory.");
        setItems(payload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Gagal mengambil data inventory.");
      }
    };
    loadItems();
  }, []);

  const filteredItems = useMemo(() => {
    const query = search.toLowerCase().trim();
    return items.filter((item) => {
      const matchesFilter =
        filter === "semua" ||
        (filter === "sales" ? item.canBeSold !== false : false) ||
        (filter === "purchase" ? item.canBePurchased !== false : false) ||
        item.type === filter;
      const matchesSearch = !query ||
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [items, filter, search]);
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const visibleItems = filteredItems.slice(page * pageSize, (page + 1) * pageSize);

  const rupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

  const removeItem = async (id: string) => {
    try {
      const response = await fetch(`/api/inventory?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal menghapus data.");
      setItems((current) => current.filter((item) => item.id !== id));
      setError("");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus data.");
    }
  };

  return (
    <main className="unified-page">
      <ErpSidebar activeKey="produk" />

      <section className="erp-content">
        <header className="erp-header">
          <div />
          <div className="erp-header-actions"><button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button><a className="erp-profile" href="/pelanggan"><span className="material-symbols-outlined">person</span></a></div>
        </header>

        <div className="unified-body inventory-body">
          <section className="erp-panel inventory-panel">
            <div className="product-catalog-toolbar">
              <div className="product-catalog-title">
                <a className="erp-primary-action" href="/tambahproduk"><span className="material-symbols-outlined">add</span>Tambah</a>
                <a className="erp-secondary-action product-category-action" href="/kategori"><span className="material-symbols-outlined">category</span>Kategori</a>
                <h1>Produk</h1>
                <span className="material-symbols-outlined product-settings" aria-hidden="true">settings</span>
              </div>
              <div className="product-catalog-search">
                <span className="material-symbols-outlined">search</span>
                <div className="inventory-tabs" aria-label="Filter jenis barang">
                  <button className={filter === "semua" ? "active" : ""} type="button" onClick={() => { setFilter("semua"); setPage(0); }}>Semua</button>
                  <button className={filter === "produk" ? "active" : ""} type="button" onClick={() => { setFilter("produk"); setPage(0); }}>Produk</button>
                  <button className={filter === "bahan-baku" ? "active" : ""} type="button" onClick={() => { setFilter("bahan-baku"); setPage(0); }}>Bahan Baku</button>
                  <button className={filter === "sales" ? "active" : ""} type="button" onClick={() => { setFilter("sales"); setPage(0); }}>Sales</button>
                  <button className={filter === "purchase" ? "active" : ""} type="button" onClick={() => { setFilter("purchase"); setPage(0); }}>Purchase</button>
                </div>
                <input aria-label="Cari produk" placeholder="Cari nama produk atau SKU..." type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
                {search && <button className="product-clear-search" type="button" onClick={() => { setSearch(""); setPage(0); }} aria-label="Hapus pencarian">×</button>}
              </div>
              <div className="product-catalog-pagination">
                <span>{filteredItems.length ? `${page * pageSize + 1}-${Math.min((page + 1) * pageSize, filteredItems.length)}` : "0"} / {filteredItems.length}</span>
                <button type="button" aria-label="Halaman sebelumnya" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" aria-label="Halaman berikutnya" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}><span className="material-symbols-outlined">chevron_right</span></button>
              </div>
            </div>

            {error ? (
              <div className="inventory-empty" role="alert"><span className="material-symbols-outlined">error</span><h2>Data inventory gagal dimuat</h2><p>{error}</p></div>
            ) : filteredItems.length === 0 ? (
              <div className="inventory-empty"><span className="material-symbols-outlined">search_off</span><h2>Barang tidak ditemukan</h2><p>Coba kata kunci atau filter lain.</p></div>
            ) : (
              <div className="product-catalog-grid">
                {visibleItems.map((item) => (
                  <article
                    aria-label={`Edit ${item.name}`}
                    className="product-catalog-card"
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => window.location.assign(`/tambahproduk?id=${encodeURIComponent(item.id)}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        window.location.assign(`/tambahproduk?id=${encodeURIComponent(item.id)}`);
                      }
                    }}
                  >
                    <div className="product-catalog-copy">
                      <div className="product-catalog-name">
                        <strong>{item.name}</strong>
                      </div>
                      <span className="product-catalog-variants">{item.variantCount || 2} Variants</span>
                      <span className="product-catalog-price">Price: {rupiah(item.price)}</span>
                      <span className="product-catalog-on-hand">On hand: {(item.onHand || 36).toLocaleString("id-ID", { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="product-catalog-art" aria-hidden="true">
                      {item.photo ? (
                        <img src={item.photo} alt="" />
                      ) : (
                        <span className="material-symbols-outlined">{item.type === "produk" ? "bakery_dining" : "inventory_2"}</span>
                      )}
                    </div>
                    <button
                      className="product-catalog-delete"
                      type="button"
                      title={`Hapus ${item.name}`}
                      aria-label={`Hapus ${item.name}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        removeItem(item.id);
                      }}
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
