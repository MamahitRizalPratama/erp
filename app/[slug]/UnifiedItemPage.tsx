"use client";

import { useEffect, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type ItemType = "produk" | "bahan-baku";

export default function UnifiedItemPage({
  initialType = "produk",
  initialItemId,
}: {
  initialType?: ItemType;
  initialItemId?: string;
}) {
  const [itemType, setItemType] = useState<ItemType>(initialType);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [itemName, setItemName] = useState("");
  const [sku, setSku] = useState(initialType === "produk" ? "PRD-RMC-001" : "RM-TRG-0092");
  const [barcode, setBarcode] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState(initialType === "produk" ? "100" : "250");
  const [safetyStock, setSafetyStock] = useState(initialType === "produk" ? "20" : "50");
  const [cost, setCost] = useState(initialType === "produk" ? "5000" : "12000");
  const [toast, setToast] = useState("");
  const [photo, setPhoto] = useState("");
  const [canBeSold, setCanBeSold] = useState(true);
  const [canBePurchased, setCanBePurchased] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const isProduct = itemType === "produk";
  const [categories, setCategories] = useState(
    initialType === "produk"
      ? ["Roti Manis", "Roti Tawar", "Roti Isi", "Kue & Snack", "Kemasan"]
      : ["Tepung & Biji-bijian", "Pemanis & Gula", "Produk Susu", "Penyedap & Rempah"]
  );

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await fetch(`/api/categories?type=${isProduct ? "produk" : "bahan-baku"}`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil kategori.");
        setCategories(payload.map((category: { name: string }) => category.name));
      } catch (error) {
        setToast(error instanceof Error ? error.message : "Gagal mengambil kategori.");
        window.setTimeout(() => setToast(""), 3000);
      }
    };
    loadCategories();
  }, [isProduct]);

  useEffect(() => {
    if (!initialItemId) return;

    const loadItem = async () => {
      try {
        const response = await fetch(`/api/inventory?t=${Date.now()}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil data.");
        const item = payload.find((current: { id: string }) => current.id === initialItemId);
        if (!item) throw new Error("Data inventory tidak ditemukan.");

        setEditingId(item.id);
        setItemType(item.type);
        setItemName(item.name);
        setSku(item.sku || "");
        setBarcode(item.barcode || "");
        setSelectedCategory(item.category || "");
        setPrice(String(item.price || ""));
        setStock(String(item.stock || 0));
        setSafetyStock(String(item.safetyStock || 0));
        setCost(String(item.cost || 0));
        setPhoto(item.photo || "");
        setCanBeSold(item.canBeSold !== false);
        setCanBePurchased(item.canBePurchased !== false);
      } catch (error) {
        setToast(error instanceof Error ? error.message : "Gagal mengambil data.");
        window.setTimeout(() => setToast(""), 3000);
      }
    };
    loadItem();
  }, [initialItemId]);

  const changeItemType = (type: ItemType) => {
    setItemType(type);
    if (type === "produk") {
      setCategories(["Roti Manis", "Roti Tawar", "Roti Isi", "Kue & Snack", "Kemasan"]);
      setSelectedCategory("");
    } else {
      setCategories(["Tepung & Biji-bijian", "Pemanis & Gula", "Produk Susu", "Penyedap & Rempah"]);
      setSelectedCategory("");
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const addCategory = async () => {
    const name = newCategory.trim();
    if (!name) return;
    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type: isProduct ? "produk" : "bahan-baku" }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal menyimpan kategori.");
      setCategories((current) => [payload.name, ...current]);
      setSelectedCategory(payload.name);
      setCategorySearch("");
      setNewCategory("");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Gagal menyimpan kategori.");
      window.setTimeout(() => setToast(""), 3000);
    }
  };

  const saveItem = async () => {
    const name = itemName.trim();
    const category = selectedCategory.trim();
    const numericPrice = Number(price);
    const missing: string[] = [];
    if (!name) missing.push("Nama");
    if (!category) missing.push("Kategori");
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) missing.push("Harga");
    if (missing.length > 0) {
      setToast(`Wajib diisi: ${missing.join(", ")}`);
      window.setTimeout(() => setToast(""), 3000);
      return;
    }

    try {
      const response = await fetch(
        editingId ? `/api/inventory?id=${encodeURIComponent(editingId)}` : "/api/inventory",
        {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: isProduct ? "produk" : "bahan-baku",
          name,
          sku: sku.trim(),
          barcode: barcode.trim(),
          category,
          price: numericPrice,
          stock: Number(stock) || 0,
          safetyStock: Number(safetyStock) || 0,
          cost: Number(cost) || 0,
          photo,
          canBeSold,
          canBePurchased,
        }),
        }
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Gagal menyimpan data.");
      }
      setToast(`${isProduct ? "Produk" : "Bahan baku"} berhasil ${editingId ? "diperbarui" : "ditambahkan"}`);
      window.setTimeout(() => setToast(""), 3000);
      window.location.assign("/produk");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Gagal menyimpan data.");
      window.setTimeout(() => setToast(""), 3000);
    }
  };

  return (
    <main className="unified-page">
      <ErpSidebar activeKey="produk" />

      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari SKU, produk, atau bahan baku..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan">
              <span className="material-symbols-outlined">person</span>
            </a>
          </div>
        </header>

        <div className="unified-body">
          <div className="erp-page-header">
            <div>
              <div className="erp-breadcrumb">
                <span>Master Data</span>
                <span>/</span>
                <strong>Tambah Baru</strong>
              </div>
              <h1>
                {editingId
                  ? `Edit ${isProduct ? "Produk" : "Bahan Baku"}`
                  : isProduct
                    ? "Pendaftaran Produk Baru"
                    : "Pendaftaran Bahan Baku Baru"}
              </h1>
            </div>
            <div className="erp-page-actions">
              <a className="erp-secondary-action unified-cancel-button" href="/produk">Batal</a>
              <button className="erp-primary-action" type="button" onClick={saveItem}>
                <span className="material-symbols-outlined">save</span>
                {editingId ? "Simpan Perubahan" : `Simpan ${isProduct ? "Produk" : "Bahan Baku"}`}
              </button>
            </div>
          </div>

          <div className="item-type-switch" aria-label="Jenis data">
            <button
              className={isProduct ? "active" : ""}
              type="button"
              onClick={() => changeItemType("produk")}
            >
              <span className="material-symbols-outlined">inventory_2</span>
              <span>
                <strong>Produk</strong>
                <small>Barang jadi atau produk penjualan</small>
              </span>
            </button>
            <button
              className={!isProduct ? "active" : ""}
              type="button"
              onClick={() => changeItemType("bahan-baku")}
            >
              <span className="material-symbols-outlined">category</span>
              <span>
                <strong>Bahan Baku</strong>
                <small>Komponen atau material produksi</small>
              </span>
            </button>
          </div>

          <div className="unified-capabilities" aria-label="Kemampuan barang">
            <label>
              <input
                checked={canBeSold}
                type="checkbox"
                onChange={(event) => setCanBeSold(event.target.checked)}
              />
              <span>Sales</span>
            </label>
            <label>
              <input
                checked={canBePurchased}
                type="checkbox"
                onChange={(event) => setCanBePurchased(event.target.checked)}
              />
              <span>Purchase</span>
            </label>
          </div>

          <div className="unified-grid">
            <section className="erp-panel unified-main-panel">
              <div className="erp-panel-heading">
                <div className="erp-panel-icon">
                  <span className="material-symbols-outlined">
                    {isProduct ? "inventory_2" : "category"}
                  </span>
                </div>
                <div>
                  <h2>Informasi {isProduct ? "Produk" : "Bahan Baku"}</h2>
                  <p>Identitas utama, kategori, dan satuan {isProduct ? "produk" : "material"}</p>
                </div>
              </div>

              <div className="unified-form">
                <label>
                  Foto {isProduct ? "Produk" : "Bahan Baku"}
                  <div className="unified-photo-upload">
                    {photo ? (
                      <img src={photo} alt={`Preview ${isProduct ? "produk" : "bahan baku"}`} />
                    ) : (
                      <span className="material-symbols-outlined">add_a_photo</span>
                    )}
                    <div>
                      <strong>{photo ? "Ganti Foto" : "Upload Foto"}</strong>
                      <small>PNG atau JPG, maksimal 2 MB</small>
                    </div>
                    <input
                      accept="image/png,image/jpeg"
                      aria-label={`Upload foto ${isProduct ? "produk" : "bahan baku"}`}
                      type="file"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        if (file.size > 2 * 1024 * 1024) {
                          setToast("Ukuran foto maksimal 2 MB");
                          window.setTimeout(() => setToast(""), 3000);
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => setPhoto(String(reader.result));
                        reader.readAsDataURL(file);
                      }}
                    />
                  </div>
                </label>

                <label>
                  Nama {isProduct ? "Produk" : "Bahan Baku"}
                  <input
                    placeholder={isProduct ? "Contoh: Roti Manis Cokelat" : "Contoh: Tepung Terigu Protein Tinggi"}
                    type="text"
                    value={itemName}
                    onChange={(event) => setItemName(event.target.value)}
                  />
                </label>

                <div className="unified-fields">
                  <label>
                    SKU / Kode
                    <input value={sku} onChange={(event) => setSku(event.target.value)} type="text" />
                  </label>
                  <label>
                    Barcode / EAN
                    <input value={barcode} onChange={(event) => setBarcode(event.target.value)} placeholder="Scan atau ketik barcode..." type="text" />
                  </label>
                </div>

                <label>
                  Kategori
                  <button
                    className="category-selector"
                    type="button"
                    onClick={() => setCategoryModalOpen(true)}
                  >
                    <span>{selectedCategory || "Pilih kategori"}</span>
                    <span className="material-symbols-outlined">expand_more</span>
                  </button>
                </label>

                <div className="unified-fields">
                  <label>
                    Satuan Dasar
                    <select defaultValue={isProduct ? "pcs" : "kg"}>
                      {isProduct ? (
                        <>
                          <option value="pcs">Pcs / Unit</option>
                          <option value="box">Box / Kardus</option>
                          <option value="pack">Pack</option>
                        </>
                      ) : (
                        <>
                          <option value="kg">Kilogram (kg)</option>
                          <option value="g">Gram (g)</option>
                          <option value="liter">Liter (L)</option>
                          <option value="pcs">Pcs / Unit</option>
                        </>
                      )}
                    </select>
                  </label>
                  <label>
                    {isProduct ? "Harga Jual" : "Harga Beli"}
                    <div className="currency-input">
                      <span>Rp</span>
                      <input value={price} onChange={(event) => setPrice(event.target.value)} type="number" />
                    </div>
                  </label>
                </div>
              </div>
            </section>

            <section className="erp-panel unified-side-panel">
              <div className="erp-panel-heading">
                <div className="erp-panel-icon">
                  <span className="material-symbols-outlined">warehouse</span>
                </div>
                <div>
                  <h2>Gudang & Stok</h2>
                  <p>Pengaturan persediaan awal</p>
                </div>
              </div>
              <div className="unified-form">
                <label>
                  Stok Awal
                  <div className="unit-input">
                    <input value={stock} onChange={(event) => setStock(event.target.value)} type="number" />
                    <span>{isProduct ? "pcs" : "kg"}</span>
                  </div>
                </label>
                <label>
                  Safety Stock
                  <div className="unit-input">
                    <input value={safetyStock} onChange={(event) => setSafetyStock(event.target.value)} type="number" />
                    <span>{isProduct ? "pcs" : "kg"}</span>
                  </div>
                </label>
                <label>
                  Cost
                  <div className="currency-input">
                    <span>Rp</span>
                    <input value={cost} onChange={(event) => setCost(event.target.value)} type="number" />
                  </div>
                </label>
              </div>
            </section>
          </div>

          <div className="unified-dock">
            <div>
              <span className="material-symbols-outlined">info</span>
              <span>
                <strong>Status Form: Siap Disimpan</strong>
                <small>Pastikan SKU dan satuan sudah sesuai.</small>
              </span>
            </div>
            <div>
              <button className="erp-primary-action" type="button" onClick={saveItem}>
                <span className="material-symbols-outlined">save</span>
                {editingId ? "Simpan Perubahan" : "Simpan & Tambah Baru"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {toast && <div className="erp-toast">{toast}</div>}

      {categoryModalOpen && (
        <div className="category-modal-backdrop" role="presentation">
          <div className="category-modal" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
            <div className="category-modal-header">
              <div>
                <h2 id="category-modal-title">Pilih Kategori</h2>
                <p>Semua kategori {isProduct ? "produk" : "bahan baku"}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setCategoryModalOpen(false)}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="category-search">
              <span className="material-symbols-outlined">search</span>
              <input
                autoFocus
                value={categorySearch}
                onChange={(event) => setCategorySearch(event.target.value)}
                placeholder="Search category..."
                type="search"
              />
            </div>

            <div className="category-list">
              {filteredCategories.map((category) => (
                <button
                  className={selectedCategory === category ? "selected" : ""}
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                >
                  <span>{category}</span>
                  {selectedCategory === category && (
                    <span className="material-symbols-outlined">check</span>
                  )}
                </button>
              ))}
              {filteredCategories.length === 0 && (
                <p className="category-empty">Kategori tidak ditemukan.</p>
              )}
            </div>

            <div className="category-new">
              <input
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
                placeholder="Nama kategori baru..."
                type="text"
              />
              <button type="button" onClick={addCategory}>
                <span className="material-symbols-outlined">add</span>
                New
              </button>
              <a className="category-page-link" href="/kategori">Tambah Kategori Baru</a>
            </div>

            <div className="category-modal-footer">
              <button
                className="category-close-button"
                type="button"
                onClick={() => setCategoryModalOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
