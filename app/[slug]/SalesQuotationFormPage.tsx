"use client";

import { useEffect, useState } from "react";
import ErpSidebar from "../ErpSidebar";

type QuotationTab = "order-lines" | "other";
type PickerType = "customer" | "product";

type CustomerOption = { name: string; reference: string };
type ProductOption = { name: string; reference: string; price: string };
type PaymentTerm = { name: string; company: string };

const products: ProductOption[] = [
  { name: "Roti Tawar Premium", reference: "PRD-RT-001", price: "18.000" },
  { name: "Roti Manis Cokelat", reference: "PRD-RMC-001", price: "20.000" },
  { name: "Roti Tawar Gandum", reference: "PRD-RTG-002", price: "22.000" },
  { name: "Donat Gula", reference: "PRD-DG-004", price: "12.000" },
  { name: "Croissant", reference: "PRD-CR-006", price: "25.000" },
];

const paymentTerms: PaymentTerm[] = [
  { name: "Immediate Payment", company: "My Company" },
  { name: "15 Days", company: "My Company" },
  { name: "21 Days", company: "My Company" },
  { name: "30 Days", company: "My Company" },
  { name: "45 Days", company: "My Company" },
  { name: "End of Following Month", company: "My Company" },
  { name: "10 Days after End of Next Month", company: "My Company" },
  { name: "30% Now, Balance 60 Days", company: "My Company" },
  { name: "2/7 Net 30", company: "My Company" },
  { name: "90 days on the 10th", company: "My Company" },
  { name: "30% Advance End of Following Month", company: "My Company" },
];

export default function SalesQuotationFormPage() {
  const [activeTab, setActiveTab] = useState<QuotationTab>("order-lines");
  const [status, setStatus] = useState<"quotation" | "sent" | "order">("quotation");
  const [customer, setCustomer] = useState("");
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerError, setCustomerError] = useState("");
  const [customerSaving, setCustomerSaving] = useState(false);
  const [template, setTemplate] = useState("");
  const [picker, setPicker] = useState<PickerType | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchType, setSearchType] = useState<PickerType>("customer");
  const [search, setSearch] = useState("");
  const [paymentTerm, setPaymentTerm] = useState("Immediate");
  const [paymentMenuOpen, setPaymentMenuOpen] = useState(false);
  const [paymentSearchOpen, setPaymentSearchOpen] = useState(false);
  const [paymentSearch, setPaymentSearch] = useState("");
  const [productTargetId, setProductTargetId] = useState<number | null>(null);
  const [lines, setLines] = useState([
    { id: 1, product: "Roti Tawar Premium", quantity: "10.00", unitPrice: "18.000", taxes: "", amount: "180.000" },
  ]);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const response = await fetch("/api/vendors?kind=customer&active=true", { cache: "no-store" });
        const payload = await response.json() as Array<CustomerOption & { error?: string }>;
        if (!response.ok) {
          throw new Error(payload[0]?.error || "Gagal mengambil data pelanggan.");
        }
        setCustomers(payload.map((item) => ({ name: item.name, reference: item.reference })));
      } catch (loadError) {
        setCustomerError(loadError instanceof Error ? loadError.message : "Gagal mengambil data pelanggan.");
      }
    };

    loadCustomers();
  }, []);

  const addLine = () => {
    setLines((rows) => [...rows, {
      id: Date.now(), product: "Pilih produk", quantity: "0.00", unitPrice: "0", taxes: "", amount: "0",
    }]);
  };

  const selectCustomer = (name: string) => {
    setCustomer(name);
    setPicker(null);
    setSearchOpen(false);
  };

  const selectProduct = (id: number, name: string, price: string) => {
    setLines((rows) =>
      rows.map((row) => row.id === id ? { ...row, product: name, unitPrice: price, amount: price } : row)
    );
    setPicker(null);
    setSearchOpen(false);
  };

  const openSearch = (type: PickerType, targetId?: number) => {
    setSearchType(type);
    if (targetId !== undefined) setProductTargetId(targetId);
    setPicker(null);
    setSearchOpen(true);
  };

  const openCustomerModal = () => {
    setSearchOpen(false);
    setCustomerError("");
    setCustomerModalOpen(true);
  };

  const createCustomer = async () => {
    const trimmedName = customerName.trim();
    if (!trimmedName) {
      setCustomerError("Nama pelanggan wajib diisi.");
      return;
    }

    setCustomerSaving(true);
    setCustomerError("");
    try {
      const response = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "customer",
          name: trimmedName,
          email: customerEmail.trim(),
          companyType: "Company",
          country: "Indonesia",
          active: true,
        }),
      });
      const payload = await response.json() as CustomerOption & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Gagal menyimpan pelanggan.");
      }

      setCustomers((current) => [
        { name: payload.name, reference: payload.reference },
        ...current,
      ]);
      setCustomer(payload.name);
      setCustomerName("");
      setCustomerEmail("");
      setCustomerModalOpen(false);
    } catch (saveError) {
      setCustomerError(saveError instanceof Error ? saveError.message : "Gagal menyimpan pelanggan.");
    } finally {
      setCustomerSaving(false);
    }
  };

  const filteredCustomers = customers.filter((item) =>
    `${item.name} ${item.reference}`.toLocaleLowerCase("id-ID").includes(search.toLocaleLowerCase("id-ID"))
  );
  const filteredProducts = products.filter((item) =>
    `${item.name} ${item.reference}`.toLocaleLowerCase("id-ID").includes(search.toLocaleLowerCase("id-ID"))
  );
  const filteredPaymentTerms = paymentTerms.filter((item) =>
    item.name.toLocaleLowerCase("id-ID").includes(paymentSearch.toLocaleLowerCase("id-ID"))
  );

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="sales-quotation" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari nomor penawaran atau pelanggan..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body quotation-form-body">
          <div className="quotation-form-toolbar">
            <div className="quotation-form-title">
              <a href="/salesquantition?mode=form">New</a>
              <div><strong>Quotations</strong><span>New <span className="material-symbols-outlined">settings</span></span></div>
            </div>
          </div>

          <div className="quotation-form-actions">
            {status === "quotation" && <button className="quotation-form-primary" type="button" onClick={() => setStatus("sent")}>Send</button>}
            {status === "sent" && <button className="quotation-form-primary" type="button" onClick={() => setStatus("order")}>Confirm</button>}
            <button type="button">Print</button>
            <button type="button">Preview</button>
            <div className="quotation-form-status">
              <span className={status === "quotation" ? "active" : ""}>Quotation</span>
              <span className={status === "sent" ? "active" : ""}>Quotation Sent</span>
              <span className={status === "order" ? "active" : ""}>Sales Order</span>
            </div>
          </div>

          <section className="quotation-form-document">
            <h1>{status === "quotation" ? "NEW" : "SQ/2026/00035"}</h1>
            <div className="quotation-form-grid">
              <div className="quotation-form-column">
                <label className="quotation-form-picker">
                  <span>Customer</span>
                  <div className="quotation-form-picker-control">
                    <button type="button" onClick={() => setPicker(picker === "customer" ? null : "customer")}>
                      <span>{customer || "Type to find a customer..."}</span>
                      <span className="material-symbols-outlined">arrow_drop_down</span>
                    </button>
                    {picker === "customer" && (
                      <div className="quotation-form-dropdown">
                        {customers.slice(0, 4).map((item) => (
                          <button key={item.reference} type="button" onClick={() => selectCustomer(item.name)}>
                            <span>{item.name}</span><small>{item.reference}</small>
                          </button>
                        ))}
                        <button className="quotation-form-search-more" type="button" onClick={() => openSearch("customer")}>Search more...</button>
                      </div>
                    )}
                  </div>
                </label>
                <label>
                  <span>Quotation Template</span>
                  <select value={template} onChange={(event) => setTemplate(event.target.value)}>
                    <option value="">Select template</option>
                    <option>Standard Quotation</option>
                    <option>Wholesale Quotation</option>
                  </select>
                </label>
              </div>
              <div className="quotation-form-column">
                <label><span>Expiration <i>?</i></span><input defaultValue="2027-01-16" type="date" /></label>
                <label className="quotation-form-payment">
                  <span>Payment Terms</span>
                  <div className="quotation-form-payment-control">
                    <button type="button" onClick={() => setPaymentMenuOpen((open) => !open)}>
                      <span>{paymentTerm}</span>
                      <span className="material-symbols-outlined">arrow_drop_down</span>
                    </button>
                    {paymentMenuOpen && (
                      <div className="quotation-form-dropdown">
                        {paymentTerms.slice(0, 5).map((item) => (
                          <button key={item.name} type="button" onClick={() => {
                            setPaymentTerm(item.name);
                            setPaymentMenuOpen(false);
                          }}>{item.name}</button>
                        ))}
                        <button className="quotation-form-search-more" type="button" onClick={() => {
                          setPaymentMenuOpen(false);
                          setPaymentSearchOpen(true);
                        }}>Search more...</button>
                      </div>
                    )}
                  </div>
                </label>
              </div>
            </div>

            <div className="quotation-form-tabs" role="tablist">
              <button className={activeTab === "order-lines" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("order-lines")}>Order Lines</button>
              <button className={activeTab === "other" ? "active" : ""} type="button" role="tab" onClick={() => setActiveTab("other")}>Other Info</button>
            </div>

            {activeTab === "order-lines" && (
              <div className="quotation-form-tab-panel">
                <table className="quotation-form-table">
                  <thead><tr><th>Product</th><th>Quantity</th><th>Unit Price</th><th>Taxes</th><th>Amount</th><th aria-label="Aksi" /></tr></thead>
                  <tbody>
                    {lines.map((line) => (
                      <tr key={line.id}>
                        <td>
                          <div className="quotation-form-product-control">
                            <button type="button" onClick={() => {
                              setPicker(picker === "product" ? null : "product");
                              setProductTargetId(line.id);
                            }}>
                              <span>{line.product}</span>
                              <span className="material-symbols-outlined">arrow_drop_down</span>
                            </button>
                            {picker === "product" && (
                              <div className="quotation-form-dropdown quotation-form-product-dropdown">
                                {products.slice(0, 4).map((item) => (
                                  <button key={item.reference} type="button" onClick={() => selectProduct(line.id, item.name, item.price)}>
                                    <span>{item.name}</span><small>{item.reference}</small>
                                  </button>
                                ))}
                                <button className="quotation-form-search-more" type="button" onClick={() => openSearch("product", line.id)}>Search more...</button>
                              </div>
                            )}

                            {paymentSearchOpen && (
                              <div className="quotation-form-search-overlay" role="presentation" onMouseDown={() => setPaymentSearchOpen(false)}>
                                <section className="quotation-form-search-modal quotation-form-payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-term-search-title" onMouseDown={(event) => event.stopPropagation()}>
                                  <header>
                                    <h2 id="payment-term-search-title">Search: Payment Terms</h2>
                                    <button type="button" aria-label="Close" onClick={() => setPaymentSearchOpen(false)}><span className="material-symbols-outlined">close</span></button>
                                  </header>
                                  <div className="quotation-form-search-toolbar">
                                    <span className="material-symbols-outlined">search</span>
                                    <input placeholder="Search..." value={paymentSearch} onChange={(event) => setPaymentSearch(event.target.value)} />
                                    <span>{filteredPaymentTerms.length} / {paymentTerms.length}</span>
                                  </div>
                                  <div className="quotation-form-search-table-wrap">
                                    <table className="quotation-form-search-table">
                                      <thead><tr><th>Payment Terms</th><th>Company</th></tr></thead>
                                      <tbody>
                                        {filteredPaymentTerms.map((item) => (
                                          <tr key={item.name} onClick={() => {
                                            setPaymentTerm(item.name);
                                            setPaymentSearchOpen(false);
                                          }}>
                                            <td>{item.name}</td>
                                            <td>{item.company}</td>
                                          </tr>
                                        ))}
                                        {filteredPaymentTerms.length === 0 && <tr><td className="quotation-form-search-empty" colSpan={2}>No payment terms found.</td></tr>}
                                      </tbody>
                                    </table>
                                  </div>
                                  <footer>
                                    <button type="button" onClick={() => setPaymentSearchOpen(false)}>Close</button>
                                  </footer>
                                </section>
                              </div>
                            )}
                          </div>
                        </td>
                        <td><input defaultValue={line.quantity} type="number" /></td>
                        <td><input defaultValue={line.unitPrice} /></td>
                        <td><input defaultValue={line.taxes} /></td>
                        <td>{line.amount}</td>
                        <td><button type="button" aria-label={`Hapus ${line.product}`} onClick={() => setLines((rows) => rows.filter((row) => row.id !== line.id))}><span className="material-symbols-outlined">delete</span></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button className="quotation-form-add" type="button" onClick={addLine}><span className="material-symbols-outlined">add</span>Add a product</button>
              </div>
            )}

            {activeTab === "other" && (
              <div className="quotation-form-tab-panel quotation-form-other">
                <label><span>Salesperson</span><input defaultValue="Tim Penjualan" /></label>
                <label><span>Sales Team</span><input defaultValue="Penjualan Retail" /></label>
                <label><span>Delivery Terms</span><textarea placeholder="Tambahkan syarat pengiriman..." /></label>
              </div>
            )}

            <div className="quotation-form-totals">
              <span>Untaxed Amount:</span><strong>$ 0.00</strong>
              <span>Total:</span><strong>$ 0.00</strong>
            </div>
          </section>

          {searchOpen && (
            <div className="quotation-form-search-overlay" role="presentation" onMouseDown={() => setSearchOpen(false)}>
              <section className="quotation-form-search-modal" role="dialog" aria-modal="true" aria-labelledby="quotation-search-title" onMouseDown={(event) => event.stopPropagation()}>
                <header>
                  <h2 id="quotation-search-title">Search: {searchType === "customer" ? "Customer" : "Product"}</h2>
                  <button type="button" aria-label="Close" onClick={() => setSearchOpen(false)}><span className="material-symbols-outlined">close</span></button>
                </header>
                <div className="quotation-form-search-toolbar">
                  <span className="material-symbols-outlined">search</span>
                  <input placeholder="Search..." value={search} onChange={(event) => setSearch(event.target.value)} />
                  <span>{searchType === "customer" ? filteredCustomers.length : filteredProducts.length} / {searchType === "customer" ? customers.length : products.length}</span>
                </div>
                <div className="quotation-form-search-table-wrap">
                  <table className="quotation-form-search-table">
                    <thead><tr><th>Name</th><th>Reference</th><th>{searchType === "customer" ? "Country" : "Sales Price"}</th></tr></thead>
                    <tbody>
                      {(searchType === "customer" ? filteredCustomers : filteredProducts).map((item) => (
                        <tr key={item.reference} onClick={() => searchType === "customer" ? selectCustomer(item.name) : selectProduct(productTargetId ?? lines[0]?.id ?? 1, item.name, (item as ProductOption).price)}>
                          <td>{item.name}</td>
                          <td>{item.reference}</td>
                          <td>{searchType === "customer" ? "Indonesia" : (item as ProductOption).price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <footer>
                  {searchType === "customer" ? (
                    <button type="button" onClick={openCustomerModal}>New</button>
                  ) : (
                    <a href="/tambahproduk">New</a>
                  )}
                  <button type="button" onClick={() => setSearchOpen(false)}>Close</button>
                </footer>
              </section>
            </div>
          )}

          {customerModalOpen && (
            <div className="quotation-form-search-overlay" role="presentation" onMouseDown={() => setCustomerModalOpen(false)}>
              <section className="quotation-form-search-modal quotation-form-customer-modal" role="dialog" aria-modal="true" aria-labelledby="customer-create-title" onMouseDown={(event) => event.stopPropagation()}>
                <header>
                  <h2 id="customer-create-title">New Customer</h2>
                  <button type="button" aria-label="Close" onClick={() => setCustomerModalOpen(false)}><span className="material-symbols-outlined">close</span></button>
                </header>
                <div className="quotation-form-customer-fields">
                  <label><span>Name</span><input value={customerName} onChange={(event) => setCustomerName(event.target.value)} autoFocus /></label>
                  <label><span>Email</span><input type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} /></label>
                  {customerError && <p role="alert">{customerError}</p>}
                </div>
                <footer>
                  <button type="button" disabled={customerSaving} onClick={createCustomer}>{customerSaving ? "Saving..." : "Save"}</button>
                  <button type="button" onClick={() => setCustomerModalOpen(false)}>Cancel</button>
                </footer>
              </section>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
