 "use client";

 import { useState } from "react";
import { useRouter } from "next/navigation";

const navigationItems = [
  ["dashboard", "Dashboard", "dashboard", "/"],
  ["produk", "Produk", "inventory_2", "/produk"],
  ["bom", "Bill of Materials", "precision_manufacturing", "/bom"],
  ["mo", "Manufacturing Order", "factory", "/mo"],
  ["pemasok", "Vendor", "local_shipping", "/vendor"],
  ["rfq", "Pembelian / RFQ", "request_quote", "/rfq"],
  ["purchase-order", "Purchase Order", "shopping_cart", "/po"],
  ["sales-quotation", "Sales Quotation", "description", "/salesquantition"],
  ["sales-order", "Sales Order", "assignment", "/salesorder"],
  ["delivery-order", "Delivery Order", "local_shipping", "/do"],
  ["invoice", "Invoice & Pembayaran", "payments", "/customerinvoicedanregister"],
  ["laporan", "Laporan", "analytics", "/rekapvendorbilldaninvoice"],
] as const;

export default function ErpSidebar({ activeKey }: { activeKey: string }) {
  const router = useRouter();
  const [manufacturingOpen, setManufacturingOpen] = useState(
    activeKey === "produk" || activeKey === "bom" || activeKey === "mo"
  );
  const [purchaseOpen, setPurchaseOpen] = useState(
    activeKey === "pemasok" || activeKey === "rfq" || activeKey === "purchase-order"
  );
  const [salesOpen, setSalesOpen] = useState(
    activeKey === "sales-quotation" || activeKey === "sales-order" || activeKey === "delivery-order"
  );

  const navigate = (href: string) => {
    if (window.location.pathname !== href) {
      router.push(href);
    }
  };

  return (
    <aside className="erp-sidebar">
      <a className="erp-brand" href="/">
        <span className="erp-brand-mark">MR</span>
        <strong className="erp-brand-text">PT Mitra Roti</strong>
      </a>
      <nav className="erp-nav" aria-label="Navigasi utama">
        {navigationItems.map(([key, label, icon, href]) => {
          if (key === "produk") {
            return (
              <div className="erp-nav-group" key="manufacturing">
                <button
                  aria-expanded={manufacturingOpen}
                  className={`erp-nav-group-toggle${activeKey === "produk" || activeKey === "bom" || activeKey === "mo" ? " active" : ""}`}
                  type="button"
                  onClick={() => setManufacturingOpen((open) => !open)}
                >
                  <span className="material-symbols-outlined">manufacturing</span>
                  <span>Manufacturing</span>
                  <span className={`material-symbols-outlined erp-nav-chevron${manufacturingOpen ? " open" : ""}`}>expand_more</span>
                </button>
                {manufacturingOpen && (
                  <div className="erp-nav-group-items">
                    <a
                      aria-current={activeKey === "produk" ? "page" : undefined}
                      className={activeKey === "produk" ? "active" : ""}
                      href="/produk"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/produk");
                      }}
                    >
                      <span className="material-symbols-outlined">inventory_2</span>
                      Produk
                    </a>
                    <a
                      aria-current={activeKey === "bom" ? "page" : undefined}
                      className={activeKey === "bom" ? "active" : ""}
                      href="/bom"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/bom");
                      }}
                    >
                      <span className="material-symbols-outlined">precision_manufacturing</span>
                      Bill of Materials
                    </a>
                    <a
                      aria-current={activeKey === "mo" ? "page" : undefined}
                      className={activeKey === "mo" ? "active" : ""}
                      href="/mo"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/mo");
                      }}
                    >
                      <span className="material-symbols-outlined">factory</span>
                      Manufacturing Order
                    </a>
                  </div>
                )}
              </div>
            );
          }

          if (key === "bom" || key === "mo") return null;

          if (key === "pemasok") {
            return (
              <div className="erp-nav-group" key="purchase">
                <button
                  aria-expanded={purchaseOpen}
                  className={`erp-nav-group-toggle${activeKey === "pemasok" || activeKey === "rfq" || activeKey === "purchase-order" ? " active" : ""}`}
                  type="button"
                  onClick={() => setPurchaseOpen((open) => !open)}
                >
                  <span className="material-symbols-outlined">shopping_cart</span>
                  <span>Purchase</span>
                  <span className={`material-symbols-outlined erp-nav-chevron${purchaseOpen ? " open" : ""}`}>expand_more</span>
                </button>
                {purchaseOpen && (
                  <div className="erp-nav-group-items">
                    <a
                      aria-current={activeKey === "pemasok" ? "page" : undefined}
                      className={activeKey === "pemasok" ? "active" : ""}
                      href="/vendor"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/vendor");
                      }}
                    >
                      <span className="material-symbols-outlined">local_shipping</span>
                      Vendor
                    </a>
                    <a
                      aria-current={activeKey === "rfq" ? "page" : undefined}
                      className={activeKey === "rfq" ? "active" : ""}
                      href="/rfq"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/rfq");
                      }}
                    >
                      <span className="material-symbols-outlined">request_quote</span>
                      Pembelian / RFQ
                    </a>
                    <a
                      aria-current={activeKey === "purchase-order" ? "page" : undefined}
                      className={activeKey === "purchase-order" ? "active" : ""}
                      href="/po"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/po");
                      }}
                    >
                      <span className="material-symbols-outlined">shopping_cart</span>
                      Purchase Order
                    </a>
                  </div>
                )}
              </div>
            );
          }

          if (key === "rfq" || key === "purchase-order") return null;

          if (key === "sales-quotation") {
            return (
              <div className="erp-nav-group" key="sales">
                <button
                  aria-expanded={salesOpen}
                  className={`erp-nav-group-toggle${activeKey === "sales-quotation" || activeKey === "sales-order" || activeKey === "delivery-order" ? " active" : ""}`}
                  type="button"
                  onClick={() => setSalesOpen((open) => !open)}
                >
                  <span className="material-symbols-outlined">point_of_sale</span>
                  <span>Sales</span>
                  <span className={`material-symbols-outlined erp-nav-chevron${salesOpen ? " open" : ""}`}>expand_more</span>
                </button>
                {salesOpen && (
                  <div className="erp-nav-group-items">
                    <a
                      aria-current={activeKey === "sales-quotation" ? "page" : undefined}
                      className={activeKey === "sales-quotation" ? "active" : ""}
                      href="/salesquantition"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/salesquantition");
                      }}
                    >
                      <span className="material-symbols-outlined">description</span>
                      Sales Quotation
                    </a>
                    <a
                      aria-current={activeKey === "sales-order" ? "page" : undefined}
                      className={activeKey === "sales-order" ? "active" : ""}
                      href="/salesorder"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/salesorder");
                      }}
                    >
                      <span className="material-symbols-outlined">assignment</span>
                      Sales Order
                    </a>
                    <a
                      aria-current={activeKey === "delivery-order" ? "page" : undefined}
                      className={activeKey === "delivery-order" ? "active" : ""}
                      href="/do"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate("/do");
                      }}
                    >
                      <span className="material-symbols-outlined">local_shipping</span>
                      Delivery Order
                    </a>
                  </div>
                )}
              </div>
            );
          }

          if (key === "sales-order" || key === "delivery-order") return null;

          return (
            <a
              aria-current={key === activeKey ? "page" : undefined}
              className={key === activeKey ? "active" : ""}
              href={href}
              key={key}
              onClick={(event) => {
                event.preventDefault();
                navigate(href);
              }}
            >
              <span className="material-symbols-outlined">{icon}</span>
              {label}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}

export { navigationItems as ERP_NAVIGATION_ITEMS };
