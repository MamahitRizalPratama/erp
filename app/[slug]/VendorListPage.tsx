"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type Vendor = {
  id: string;
  reference?: string;
  companyType?: "Person" | "Company";
  name: string;
  email: string;
  phone: string;
  city?: string;
  country: string;
  tags?: string[];
  active?: boolean;
  purchaseOrders: number;
  bills: number;
};

const pageSize = 10;
const avatarColors = ["#319d42", "#bd3972", "#468da2", "#49a98c", "#8b9b42", "#5a4ba1"];

export default function VendorListPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [showArchived, setShowArchived] = useState(false);

  const loadVendors = useCallback(async (archived: boolean) => {
    setLoading(true);
    setError("");
    try {
      const activeQuery = archived ? "false" : "true";
      const response = await fetch(`/api/vendors?kind=vendor&active=${activeQuery}&t=${Date.now()}`, {
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal mengambil data vendor.");
      setVendors(Array.isArray(payload) ? payload : []);
      setSelected([]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal mengambil data vendor.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendors(showArchived);
  }, [loadVendors, showArchived]);

  const filteredVendors = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return vendors;
    return vendors.filter((vendor) =>
      `${vendor.reference || ""} ${vendor.name} ${vendor.email} ${vendor.phone} ${vendor.city || ""} ${vendor.country} ${(vendor.tags || []).join(" ")}`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [vendors, search]);

  const pageCount = Math.max(1, Math.ceil(filteredVendors.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const pageVendors = filteredVendors.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const visibleIds = pageVendors.map((vendor) => vendor.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  const toggleVisibleSelection = () => {
    setSelected((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])]
    );
  };

  const toggleSelection = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((vendorId) => vendorId !== id) : [...current, id]
    );
  };

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleBulkArchive = async (nextActive: boolean) => {
    if (selected.length === 0 || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/vendors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selected, active: nextActive }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal memperbarui status vendor.");
      await loadVendors(showArchived);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Gagal memperbarui status vendor.");
    } finally {
      setBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selected.length === 0 || busy) return;
    if (!window.confirm(`Hapus ${selected.length} vendor yang dipilih?`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/vendors?ids=${encodeURIComponent(selected.join(","))}`, {
        method: "DELETE",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal menghapus vendor.");
      await loadVendors(showArchived);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus vendor.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="pemasok" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input
              aria-label="Cari vendor"
              placeholder="Cari nama, email, referensi, atau nomor telepon..."
              type="search"
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
            />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body vendor-list-body">
          <section className="erp-panel vendor-list-panel">
            <div className="vendor-list-toolbar">
              <div className="vendor-list-heading">
                <a className="erp-primary-action" href="/vendor?mode=form"><span className="material-symbols-outlined">add</span>Tambah</a>
                <h1>{showArchived ? "Vendor (Diarsipkan)" : "Vendor"}</h1>
              </div>
              <div className="vendor-list-search">
                <span className="material-symbols-outlined">search</span>
                <input
                  aria-label="Cari daftar vendor"
                  placeholder="Cari..."
                  type="search"
                  value={search}
                  onChange={(event) => updateSearch(event.target.value)}
                />
              </div>
              <div className="vendor-list-pagination">
                <button
                  className={`vendor-filter-toggle${showArchived ? " active" : ""}`}
                  type="button"
                  onClick={() => {
                    setShowArchived((current) => !current);
                    setPage(0);
                  }}
                >
                  <span className="material-symbols-outlined">{showArchived ? "inventory_2" : "archive"}</span>
                  {showArchived ? "Lihat Aktif" : "Arsip"}
                </button>
                <span>{filteredVendors.length ? `${currentPage * pageSize + 1}-${Math.min((currentPage + 1) * pageSize, filteredVendors.length)}` : "0"} / {filteredVendors.length}</span>
                <button type="button" aria-label="Halaman sebelumnya" disabled={currentPage === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" aria-label="Halaman berikutnya" disabled={currentPage + 1 >= pageCount} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}><span className="material-symbols-outlined">chevron_right</span></button>
              </div>
            </div>

            {selected.length > 0 && (
              <div className="vendor-bulk-bar">
                <span><strong>{selected.length}</strong> dipilih</span>
                <button type="button" disabled={busy} onClick={() => handleBulkArchive(showArchived)}>
                  <span className="material-symbols-outlined">{showArchived ? "unarchive" : "archive"}</span>
                  {showArchived ? "Aktifkan" : "Arsipkan"}
                </button>
                <button className="danger" type="button" disabled={busy} onClick={handleBulkDelete}>
                  <span className="material-symbols-outlined">delete</span>
                  Hapus
                </button>
                <button type="button" disabled={busy} onClick={() => setSelected([])}>
                  Batal
                </button>
              </div>
            )}

            {error && <p className="bom-list-error" role="alert">{error}</p>}

            <div className="vendor-list-table-wrap">
              <table className="vendor-list-table">
                <thead>
                  <tr>
                    <th className="vendor-select-column"><input type="checkbox" aria-label="Pilih semua vendor" checked={allVisibleSelected} onChange={toggleVisibleSelection} /></th>
                    <th>Nama</th>
                    <th>Email</th>
                    <th>Telepon</th>
                    <th>Aktivitas</th>
                    <th>Negara</th>
                    <th className="vendor-activity-column" aria-label="Dokumen vendor"></th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr><td className="vendor-list-empty" colSpan={7}>Memuat data vendor...</td></tr>
                  )}
                  {!loading && pageVendors.map((vendor, index) => (
                    <tr
                      key={vendor.id}
                      className={selected.includes(vendor.id) ? "selected" : ""}
                      style={{ cursor: "pointer" }}
                      onClick={() => window.location.assign(`/vendor?mode=form&id=${encodeURIComponent(vendor.id)}`)}
                    >
                      <td className="vendor-select-column" onClick={(event) => event.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${vendor.name}`}
                          checked={selected.includes(vendor.id)}
                          onChange={() => toggleSelection(vendor.id)}
                        />
                      </td>
                      <td>
                        <div className="vendor-name-cell">
                          <span className="vendor-avatar" style={{ backgroundColor: avatarColors[(currentPage * pageSize + index) % avatarColors.length] }}>{vendor.name.charAt(0).toUpperCase()}</span>
                          <div>
                            <strong>{vendor.name}</strong>
                            {vendor.reference && <div className="vendor-sub-meta">{vendor.reference}{vendor.city ? ` • ${vendor.city}` : ""}</div>}
                          </div>
                        </div>
                      </td>
                      <td onClick={(event) => event.stopPropagation()}>
                        {vendor.email ? (
                          <a className="vendor-email" href={`mailto:${vendor.email}`}>{vendor.email}</a>
                        ) : (
                          <span>-</span>
                        )}
                      </td>
                      <td>{vendor.phone || "-"}</td>
                      <td><span className="material-symbols-outlined vendor-activity-icon" title="Aktivitas">schedule</span></td>
                      <td>{vendor.country || "-"}</td>
                      <td className="vendor-activity-column">
                        {vendor.purchaseOrders > 0 && <span className="vendor-count-pill orders"><span className="material-symbols-outlined">edit_note</span>{vendor.purchaseOrders}</span>}
                        {vendor.bills > 0 && <span className="vendor-count-pill bills"><span className="material-symbols-outlined">receipt_long</span>{vendor.bills}</span>}
                      </td>
                    </tr>
                  ))}
                  {!loading && pageVendors.length === 0 && (
                    <tr>
                      <td className="vendor-list-empty" colSpan={7}>
                        {showArchived ? "Tidak ada vendor yang diarsipkan." : "Vendor tidak ditemukan. Coba kata kunci lain."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
