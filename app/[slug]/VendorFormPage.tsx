"use client";

import { useEffect, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type VendorTab = "contacts" | "sales" | "invoicing" | "notes";
type ContactType = "contact" | "invoice" | "delivery" | "other";

type PartnerContact = {
  id: string;
  type: ContactType;
  name: string;
  role: string;
  email: string;
  phone: string;
  notes: string;
};

type VendorPayload = {
  id: string;
  kind: "vendor" | "customer";
  reference: string;
  companyType: "Person" | "Company";
  name: string;
  email: string;
  phone: string;
  street: string;
  street2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isPKP: boolean;
  npwp: string;
  website: string;
  tags: string[];
  contacts: PartnerContact[];
  salesperson: string;
  paymentTerms: string;
  pricelist: string;
  taxId: string;
  bankAccount: string;
  paymentMethod: string;
  notes: string;
  active: boolean;
  purchaseOrders: number;
  bills: number;
  salesTotal: number;
  invoicedTotal: number;
};

const states = [
  { name: "Jawa Barat", code: "JB" },
  { name: "Jawa Timur", code: "JT" },
  { name: "Jawa Tengah", code: "JTG" },
  { name: "DKI Jakarta", code: "DKI" },
  { name: "Banten", code: "BTN" },
  { name: "DI Yogyakarta", code: "DIY" },
  { name: "Bali", code: "BL" },
];

const contactTypeLabels: Record<ContactType, string> = {
  contact: "Kontak",
  invoice: "Alamat Invoice",
  delivery: "Alamat Pengiriman",
  other: "Lainnya",
};

const emptyContactDraft: Omit<PartnerContact, "id"> = {
  type: "contact",
  name: "",
  role: "",
  email: "",
  phone: "",
  notes: "",
};

const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value || 0);

export default function VendorFormPage({
  kind = "vendor",
  initialVendorId,
}: {
  kind?: "vendor" | "customer";
  initialVendorId?: string;
}) {
  const isCustomer = kind === "customer";
  const [activeTab, setActiveTab] = useState<VendorTab>("contacts");
  const [editingId, setEditingId] = useState<string | null>(initialVendorId || null);
  const [reference, setReference] = useState("");
  const [active, setActive] = useState(true);
  const [company, setCompany] = useState<"Person" | "Company">("Company");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [street2, setStreet2] = useState("");
  const [city, setCity] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("Indonesia");
  const [isPKP, setIsPKP] = useState(false);
  const [npwp, setNpwp] = useState("");
  const [website, setWebsite] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [contacts, setContacts] = useState<PartnerContact[]>([]);
  const [salesperson, setSalesperson] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [pricelist, setPricelist] = useState("");
  const [taxId, setTaxId] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [notes, setNotes] = useState("");
  const [purchaseOrders, setPurchaseOrders] = useState(0);
  const [bills, setBills] = useState(0);
  const [salesTotal, setSalesTotal] = useState(0);
  const [invoicedTotal, setInvoicedTotal] = useState(0);

  const [stateMenuOpen, setStateMenuOpen] = useState(false);
  const [stateSearchOpen, setStateSearchOpen] = useState(false);
  const [stateSearch, setStateSearch] = useState("");

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [contactDraft, setContactDraft] = useState(emptyContactDraft);
  const [contactError, setContactError] = useState("");

  const [loading, setLoading] = useState(Boolean(initialVendorId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!initialVendorId) return;

    const loadVendor = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/vendors?id=${encodeURIComponent(initialVendorId)}&t=${Date.now()}`, {
          cache: "no-store",
        });
        const payload = (await response.json()) as VendorPayload & { error?: string };
        if (!response.ok) throw new Error(payload.error || "Gagal mengambil data vendor.");

        setEditingId(payload.id);
        setReference(payload.reference || "");
        setActive(payload.active !== false);
        setCompany(payload.companyType === "Person" ? "Person" : "Company");
        setName(payload.name || "");
        setEmail(payload.email || "");
        setPhone(payload.phone || "");
        setStreet(payload.street || "");
        setStreet2(payload.street2 || "");
        setCity(payload.city || "");
        setSelectedState(payload.state || "");
        setZip(payload.zip || "");
        setCountry(payload.country || "Indonesia");
        setIsPKP(Boolean(payload.isPKP));
        setNpwp(payload.npwp || "");
        setWebsite(payload.website || "");
        setTagsText(Array.isArray(payload.tags) ? payload.tags.join(", ") : "");
        setContacts(Array.isArray(payload.contacts) ? payload.contacts : []);
        setSalesperson(payload.salesperson || "");
        setPaymentTerms(payload.paymentTerms || "");
        setPricelist(payload.pricelist || "");
        setTaxId(payload.taxId || "");
        setBankAccount(payload.bankAccount || "");
        setPaymentMethod(payload.paymentMethod || "");
        setNotes(payload.notes || "");
        setPurchaseOrders(payload.purchaseOrders || 0);
        setBills(payload.bills || 0);
        setSalesTotal(payload.salesTotal || 0);
        setInvoicedTotal(payload.invoicedTotal || 0);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Gagal mengambil data vendor.");
      } finally {
        setLoading(false);
      }
    };

    loadVendor();
  }, [initialVendorId]);

  const filteredStates = states.filter((state) =>
    `${state.name} ${state.code}`.toLocaleLowerCase("id-ID").includes(stateSearch.toLocaleLowerCase("id-ID"))
  );

  const selectState = (stateName: string) => {
    setSelectedState(stateName);
    setStateMenuOpen(false);
    setStateSearchOpen(false);
  };

  const openAddContactModal = () => {
    setEditingContactId(null);
    setContactDraft(emptyContactDraft);
    setContactError("");
    setContactModalOpen(true);
  };

  const openEditContactModal = (contact: PartnerContact) => {
    setEditingContactId(contact.id);
    setContactDraft({
      type: contact.type,
      name: contact.name,
      role: contact.role,
      email: contact.email,
      phone: contact.phone,
      notes: contact.notes,
    });
    setContactError("");
    setContactModalOpen(true);
  };

  const saveContact = () => {
    const trimmedName = contactDraft.name.trim();
    if (!trimmedName) {
      setContactError("Nama kontak wajib diisi.");
      return;
    }

    if (editingContactId) {
      setContacts((current) =>
        current.map((item) =>
          item.id === editingContactId
            ? { ...contactDraft, name: trimmedName, id: editingContactId }
            : item
        )
      );
    } else {
      setContacts((current) => [
        ...current,
        {
          ...contactDraft,
          name: trimmedName,
          id: `contact-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        },
      ]);
    }
    setContactModalOpen(false);
  };

  const removeContact = (contactId: string) => {
    setContacts((current) => current.filter((item) => item.id !== contactId));
  };

  const saveVendor = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(`${isCustomer ? "Nama pelanggan" : "Nama vendor"} wajib diisi.`);
      setSuccess("");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(
        editingId ? `/api/vendors?id=${encodeURIComponent(editingId)}` : "/api/vendors",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind,
            reference,
            companyType: company,
            name: trimmedName,
            email,
            phone,
            street,
            street2,
            city,
            state: selectedState,
            zip,
            country,
            isPKP,
            npwp,
            website,
            tags: tagsText,
            contacts,
            salesperson,
            paymentTerms,
            pricelist,
            taxId,
            bankAccount,
            paymentMethod,
            notes,
            active,
          }),
        }
      );

      const payload = (await response.json()) as VendorPayload & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Gagal menyimpan data vendor.");

      if (!isCustomer) {
        window.location.assign("/vendor");
        return;
      }

      setEditingId(payload.id);
      setReference(payload.reference || "");
      setSuccess("Data pelanggan berhasil disimpan.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan data vendor.");
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async () => {
    if (!editingId || saving) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const nextActive = !active;
      const response = await fetch(`/api/vendors?id=${encodeURIComponent(editingId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: nextActive }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal memperbarui status vendor.");
      setActive(nextActive);
      setSuccess(nextActive ? "Vendor diaktifkan kembali." : "Vendor telah diarsipkan.");
    } catch (archiveError) {
      setError(archiveError instanceof Error ? archiveError.message : "Gagal memperbarui status vendor.");
    } finally {
      setSaving(false);
    }
  };

  const deleteVendor = async () => {
    if (!editingId || saving) return;
    if (!window.confirm(`Hapus ${name || "vendor ini"} secara permanen?`)) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/vendors?id=${encodeURIComponent(editingId)}`, {
        method: "DELETE",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Gagal menghapus vendor.");
      window.location.assign(isCustomer ? "/pelanggan" : "/vendor");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus vendor.");
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    if (!isCustomer) {
      window.location.assign("/vendor");
      return;
    }
    setName("");
    setEmail("");
    setPhone("");
    setStreet("");
    setStreet2("");
    setCity("");
    setSelectedState("");
    setZip("");
    setNpwp("");
    setWebsite("");
    setTagsText("");
    setContacts([]);
    setNotes("");
    setError("");
    setSuccess("");
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey={isCustomer ? "pelanggan" : "pemasok"} />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari nama, email, atau nomor telepon..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body vendor-form-body">
          <div className="vendor-form-toolbar">
            <div className="vendor-form-title">
              <a href={isCustomer ? "/pelanggan" : "/vendor?mode=form"}>New</a>
              <div>
                <strong>{isCustomer ? "Customers" : "Vendors"}</strong>
                <span>
                  {editingId ? (reference || name || "Detail") : "New"}{" "}
                  <span className="material-symbols-outlined">settings</span>
                </span>
              </div>
            </div>
            <div className="vendor-form-tools">
              <button type="button"><span className="material-symbols-outlined">paid</span>Sales<br />{rupiah(salesTotal)}</button>
              <button type="button"><span className="material-symbols-outlined">receipt_long</span>{isCustomer ? "Invoiced" : "Bills"}<br />{isCustomer ? rupiah(invoicedTotal) : bills}</button>
              <button type="button"><span className="material-symbols-outlined">shopping_cart</span>{isCustomer ? "Sale Orders" : "Purchases"}<br />{isCustomer ? 0 : purchaseOrders}</button>
              <button type="button"><span className="material-symbols-outlined">warehouse</span>Lots/Serial Numbers</button>
            </div>
          </div>

          <div className="vendor-form-actions">
            <button className="vendor-form-primary" type="button" disabled={saving || loading} onClick={saveVendor}>
              {saving ? "Saving..." : editingId ? "Save Changes" : "Save"}
            </button>
            <button type="button" disabled={saving} onClick={handleDiscard}>Discard</button>
            {editingId && (
              <>
                <button className="vendor-form-secondary" type="button" disabled={saving || loading} onClick={toggleArchive}>
                  {active ? "Archive" : "Unarchive"}
                </button>
                <button className="vendor-form-danger" type="button" disabled={saving || loading} onClick={deleteVendor}>
                  Delete
                </button>
              </>
            )}
          </div>

          <section className="vendor-form-document">
            {!active && (
              <div className="vendor-form-archived-banner" role="status">
                <span className="material-symbols-outlined">archive</span>
                <span>{isCustomer ? "Pelanggan" : "Vendor"} ini sedang diarsipkan.</span>
              </div>
            )}
            {loading && <p className="bom-form-load-error">Memuat data vendor...</p>}
            {error && <p className="bom-form-load-error" role="alert">{error}</p>}
            {success && <p className="vendor-form-success" role="status">{success}</p>}

            <div className="vendor-form-main">
              <div className="vendor-form-logo">
                <span className="material-symbols-outlined">{company === "Person" ? "person" : "apartment"}</span>
              </div>

              <div className="vendor-form-content">
                <div className="vendor-form-type">
                  <label><input checked={company === "Person"} name="vendor-type" type="radio" onChange={() => setCompany("Person")} />Person</label>
                  <label><input checked={company === "Company"} name="vendor-type" type="radio" onChange={() => setCompany("Company")} />Company</label>
                </div>

                <label className="vendor-form-name">
                  <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Lumber Inc" />
                </label>

                <label className="vendor-form-contact">
                  <span className="material-symbols-outlined">mail</span>
                  <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" type="email" />
                </label>
                <label className="vendor-form-contact">
                  <span className="material-symbols-outlined">call</span>
                  <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone" type="tel" />
                </label>
              </div>
            </div>

            <div className="vendor-form-grid">
              <div className="vendor-form-address">
                <h2>Address</h2>
                <label><span>Street</span><input value={street} onChange={(event) => setStreet(event.target.value)} placeholder="Street..." /></label>
                <label><span>Street 2</span><input value={street2} onChange={(event) => setStreet2(event.target.value)} placeholder="Street 2..." /></label>
                <div className="vendor-form-address-row">
                  <label><span>City</span><input value={city} onChange={(event) => setCity(event.target.value)} placeholder="City" /></label>
                  <label className="vendor-form-state">
                    <span>State</span>
                    <div className="vendor-form-state-control">
                      <button type="button" onClick={() => setStateMenuOpen((open) => !open)}>
                        <span>{selectedState || "State"}</span>
                        <span className="material-symbols-outlined">arrow_drop_down</span>
                      </button>
                      {stateMenuOpen && (
                        <div className="vendor-form-state-dropdown">
                          {states.map((state) => (
                            <button key={state.code} type="button" onClick={() => selectState(state.name)}>
                              <span>{state.name}</span>
                              <small>{state.code}</small>
                            </button>
                          ))}
                          <button type="button" onClick={() => {
                            setStateMenuOpen(false);
                            setStateSearchOpen(true);
                          }}>Create and edit...</button>
                          <button className="vendor-form-state-search" type="button" onClick={() => {
                            setStateMenuOpen(false);
                            setStateSearchOpen(true);
                          }}>Search more...</button>
                        </div>
                      )}
                    </div>
                  </label>
                  <label><span>ZIP</span><input value={zip} onChange={(event) => setZip(event.target.value)} placeholder="ZIP" /></label>
                </div>
                <label>
                  <span>Country</span>
                  <select value={country} onChange={(event) => setCountry(event.target.value)}>
                    <option value="Indonesia">Indonesia</option>
                    <option value="Malaysia">Malaysia</option>
                    <option value="Singapore">Singapore</option>
                  </select>
                </label>
                <label className="vendor-form-pkp"><input checked={isPKP} type="checkbox" onChange={(event) => setIsPKP(event.target.checked)} />Is PKP?</label>
              </div>

              <div className="vendor-form-details">
                <label><span>Reference</span><input value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Otomatis (mis. VND-0015)" /></label>
                <label><span>NPWP <i>?</i></span><input value={npwp} onChange={(event) => setNpwp(event.target.value)} placeholder="NPWP" /></label>
                <label><span>Website</span><input value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="e.g. https://www.odoo.com" type="url" /></label>
                <label><span>Tags</span><input value={tagsText} onChange={(event) => setTagsText(event.target.value)} placeholder="e.g. Bahan Baku, VIP, Grosir" /></label>
              </div>
            </div>

            <div className="vendor-form-tabs" role="tablist">
              <button className={activeTab === "contacts" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("contacts")}>
                Contacts{contacts.length > 0 ? ` (${contacts.length})` : ""}
              </button>
              <button className={activeTab === "sales" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("sales")}>Sales &amp; Purchase</button>
              <button className={activeTab === "invoicing" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("invoicing")}>Invoicing</button>
              <button className={activeTab === "notes" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("notes")}>Notes</button>
            </div>

            {activeTab === "contacts" && (
              <div className="vendor-form-tab-panel">
                <button className="vendor-form-add-contact" type="button" onClick={openAddContactModal}>
                  <span className="material-symbols-outlined">add</span>Add Contact
                </button>
                {contacts.length > 0 && (
                  <div className="vendor-contact-grid">
                    {contacts.map((contact) => (
                      <article className="vendor-contact-card" key={contact.id}>
                        <div className="vendor-contact-card-head">
                          <strong>{contact.name}</strong>
                          <span className="vendor-contact-badge">{contactTypeLabels[contact.type]}</span>
                        </div>
                        {contact.role && <p className="vendor-contact-meta">{contact.role}</p>}
                        {contact.email && <p className="vendor-contact-meta">{contact.email}</p>}
                        {contact.phone && <p className="vendor-contact-meta">{contact.phone}</p>}
                        {contact.notes && <p className="vendor-contact-notes">{contact.notes}</p>}
                        <div className="vendor-contact-card-actions">
                          <button type="button" onClick={() => openEditContactModal(contact)}>Edit</button>
                          <button className="danger" type="button" onClick={() => removeContact(contact.id)}>Hapus</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
            {activeTab === "sales" && (
              <div className="vendor-form-tab-panel vendor-form-settings">
                <label><span>Salesperson</span><input value={salesperson} onChange={(event) => setSalesperson(event.target.value)} placeholder="Select salesperson" /></label>
                <label><span>Payment Terms</span><input value={paymentTerms} onChange={(event) => setPaymentTerms(event.target.value)} placeholder="e.g. 14 Hari, Net 30" /></label>
                <label><span>{isCustomer ? "Sales Pricelist" : "Purchase Pricelist"}</span><input value={pricelist} onChange={(event) => setPricelist(event.target.value)} placeholder="Select pricelist" /></label>
              </div>
            )}
            {activeTab === "invoicing" && (
              <div className="vendor-form-tab-panel vendor-form-settings">
                <label><span>Tax ID</span><input value={taxId} onChange={(event) => setTaxId(event.target.value)} placeholder="Tax identification" /></label>
                <label><span>Bank Account</span><input value={bankAccount} onChange={(event) => setBankAccount(event.target.value)} placeholder="e.g. BCA 1234567890" /></label>
                <label><span>Payment Method</span><input value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} placeholder="e.g. Transfer Bank, Tunai" /></label>
              </div>
            )}
            {activeTab === "notes" && (
              <div className="vendor-form-tab-panel vendor-form-settings">
                <label><span>Internal Notes</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={`Tambahkan catatan ${isCustomer ? "pelanggan" : "vendor"}...`} /></label>
              </div>
            )}
          </section>
        </div>
      </section>

      {stateSearchOpen && (
        <div className="vendor-form-search-overlay" role="presentation" onMouseDown={() => setStateSearchOpen(false)}>
          <section className="vendor-form-search-modal" role="dialog" aria-modal="true" aria-labelledby="vendor-state-search-title" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <h2 id="vendor-state-search-title">Search: State</h2>
              <button type="button" aria-label="Close" onClick={() => setStateSearchOpen(false)}><span className="material-symbols-outlined">close</span></button>
            </header>
            <div className="vendor-form-search-toolbar">
              <span className="material-symbols-outlined">search</span>
              <input placeholder="Search..." value={stateSearch} onChange={(event) => setStateSearch(event.target.value)} />
              <span>{filteredStates.length} / {states.length}</span>
            </div>
            <div className="vendor-form-search-table-wrap">
              <table className="vendor-form-search-table">
                <thead><tr><th>State Name</th><th>Code</th><th>Country</th></tr></thead>
                <tbody>
                  {filteredStates.map((state) => (
                    <tr key={state.code} onClick={() => selectState(state.name)}>
                      <td>{state.name}</td>
                      <td>{state.code}</td>
                      <td>Indonesia</td>
                    </tr>
                  ))}
                  {filteredStates.length === 0 && <tr><td className="vendor-form-search-empty" colSpan={3}>No states found.</td></tr>}
                </tbody>
              </table>
            </div>
            <footer>
              <button type="button" onClick={() => setStateSearchOpen(false)}>Close</button>
            </footer>
          </section>
        </div>
      )}

      {contactModalOpen && (
        <div className="vendor-form-search-overlay" role="presentation" onMouseDown={() => setContactModalOpen(false)}>
          <section className="vendor-form-search-modal" role="dialog" aria-modal="true" aria-labelledby="vendor-contact-modal-title" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <h2 id="vendor-contact-modal-title">{editingContactId ? "Edit Contact" : "Create Contact"}</h2>
              <button type="button" aria-label="Close" onClick={() => setContactModalOpen(false)}><span className="material-symbols-outlined">close</span></button>
            </header>
            <div className="vendor-contact-modal-body">
              {contactError && <p className="bom-form-load-error" role="alert">{contactError}</p>}
              <div className="vendor-form-type">
                {(Object.keys(contactTypeLabels) as ContactType[]).map((typeKey) => (
                  <label key={typeKey}>
                    <input
                      type="radio"
                      name="contact-type"
                      checked={contactDraft.type === typeKey}
                      onChange={() => setContactDraft((draft) => ({ ...draft, type: typeKey }))}
                    />
                    {contactTypeLabels[typeKey]}
                  </label>
                ))}
              </div>
              <div className="vendor-form-settings">
                <label><span>Contact Name</span><input value={contactDraft.name} onChange={(event) => setContactDraft((draft) => ({ ...draft, name: event.target.value }))} placeholder="e.g. Pak Budi" /></label>
                <label><span>Job Position</span><input value={contactDraft.role} onChange={(event) => setContactDraft((draft) => ({ ...draft, role: event.target.value }))} placeholder="e.g. Sales Manager" /></label>
                <label><span>Email</span><input type="email" value={contactDraft.email} onChange={(event) => setContactDraft((draft) => ({ ...draft, email: event.target.value }))} placeholder="e.g. budi@vendor.co.id" /></label>
                <label><span>Phone</span><input type="tel" value={contactDraft.phone} onChange={(event) => setContactDraft((draft) => ({ ...draft, phone: event.target.value }))} placeholder="e.g. +62 812-3456-7890" /></label>
                <label><span>Notes</span><textarea value={contactDraft.notes} onChange={(event) => setContactDraft((draft) => ({ ...draft, notes: event.target.value }))} placeholder="Catatan tambahan..." /></label>
              </div>
            </div>
            <footer className="vendor-contact-modal-footer">
              <button className="vendor-form-primary" type="button" onClick={saveContact}>Save Contact</button>
              <button type="button" onClick={() => setContactModalOpen(false)}>Cancel</button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
