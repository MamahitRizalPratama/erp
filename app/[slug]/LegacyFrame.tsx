"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import ErpSidebar, { ERP_NAVIGATION_ITEMS } from "../ErpSidebar";

const labelRoutes: Record<string, string> = {
  dashboard: "/",
  produk: "/produk",
  "tambah produk": "/tambahproduk",
  stok: "/mo",
  pemasok: "/vendor",
  "pemasok dan vendor": "/vendor",
  laporan: "/rekapvendorbilldaninvoice",
  "rekap vendor": "/rekapvendorbilldaninvoice",
  "vendor bill": "/rekapvendorbilldaninvoice",
  pelanggan: "/pelanggan",
  vendor: "/vendor",
  bom: "/bom",
  "bill of materials": "/bom",
  "manufacturing order": "/mo",
  manufacturing: "/mo",
  "sales order": "/salesorder",
  "sales quotation": "/salesquantition",
  quotation: "/salesquantition",
  "purchase order": "/po",
  rfq: "/rfq",
  "delivery order": "/do",
  "customer invoice": "/customerinvoicedanregister",
  invoice: "/customerinvoicedanregister",
  mo: "/mo",
};

export default function LegacyFrame({
  slug,
  children,
  showModuleListLink = false,
}: {
  slug: string;
  children?: ReactNode;
  showModuleListLink?: boolean;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    setFrameReady(false);
  }, [slug]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const attachNavigation = () => {
      const doc = frame.contentDocument;
      if (!doc) return;

      doc.querySelectorAll("aside").forEach((element) => element.remove());
      doc.querySelectorAll("header.fixed").forEach((element) => element.remove());

      const wrapper = doc.querySelector("body > div.pl-64");
      const legacyMain =
        wrapper?.querySelector("main.relative") ||
        doc.querySelector("main.relative");

      if (legacyMain) {
        if (legacyMain.parentElement !== doc.body) {
          doc.body.appendChild(legacyMain);
        }
        (legacyMain as HTMLElement).style.margin = "0";
        (legacyMain as HTMLElement).style.width = "100%";
        (legacyMain as HTMLElement).style.boxSizing = "border-box";
        (legacyMain as HTMLElement).style.padding = "24px";
        (legacyMain as HTMLElement).style.paddingTop = "24px";
        (legacyMain as HTMLElement).style.overflowX = "hidden";
      }

      doc.querySelectorAll("body > div").forEach((element) => {
        if (!element.contains(doc.querySelector("main.relative"))) {
          element.remove();
        }
      });

      doc.body.setAttribute(
        "style",
        "margin:0 !important;padding:0 !important;overflow-x:hidden !important;background:#fbf8f3;"
      );
      doc.documentElement.setAttribute(
        "style",
        "margin:0 !important;padding:0 !important;"
      );

      if (!doc.getElementById("erp-legacy-isolation")) {
        const style = doc.createElement("style");
        style.id = "erp-legacy-isolation";
        style.textContent = `
          html, body { zoom:1; font-size:14px !important; font-family:Inter,sans-serif !important; overflow-x:hidden !important; background:#fbf8f3 !important; }
          body, body *:not(.material-symbols-outlined) { font-family:Inter,sans-serif !important; }
          body h1, body h2, body h3, body [class*="headline"] { font-family:"Plus Jakarta Sans",sans-serif !important; }
          body h1 { font-size:32px !important; line-height:40px !important; font-weight:700 !important; letter-spacing:-0.02em; }
          body h2 { font-size:16px !important; line-height:24px !important; font-weight:700 !important; }
          body h3, body th { font-size:12px !important; line-height:18px !important; font-weight:700 !important; }
          body p, body td, body input, body select, body textarea, body button, body label, body li { font-size:14px !important; line-height:20px !important; }
          body [class*="label-sm"], body [class*="body-sm"], body small { font-size:12px !important; line-height:16px !important; }
          body [class*="label-lg"], body [class*="body-lg"] { font-size:16px !important; line-height:24px !important; }
          body .material-symbols-outlined { font-family:"Material Symbols Outlined" !important; }
          aside { display:none !important; }
          .bg-surface, .bg-background, main.relative, main { background:#fbf8f3 !important; }
          .bg-surface-bright { background:#fffdf9 !important; }
          .bg-surface-container-lowest, .bg-surface-dim { background:#ffffff !important; }
          .bg-surface-container-low { background:#f7f1e8 !important; }
          .bg-surface-container { background:#f1ede6 !important; }
          .bg-surface-container-high, .bg-surface-container-highest { background:#e9dfd1 !important; }
          .text-on-surface, .text-on-background { color:#33251c !important; }
          .text-on-surface-variant, .text-outline { color:#735f50 !important; }
          .text-primary { color:#8a4b20 !important; }
          .bg-primary, .bg-primary-container, .bg-tertiary, .bg-tertiary-container { background:#8a4b20 !important; color:#ffffff !important; }
          .bg-primary-fixed, .bg-primary\\/10, .bg-primary\\/5, .bg-primary-fixed\\/50, .bg-secondary-fixed { background:#f8ead2 !important; color:#8a4b20 !important; }
          .border-primary, .border-outline { border-color:#d7c8b7 !important; }
          body > div.pl-64 { padding-left:0 !important; }
          header.fixed { display:none !important; }
          main.relative { width:100% !important; padding-top:24px !important; overflow-x:hidden !important; }
          main { font-family:Inter,sans-serif !important; }
        `;
        doc.head.appendChild(style);
      }

      doc.querySelectorAll<HTMLAnchorElement>("a").forEach((anchor) => {
        if (anchor.dataset.erpNavigationAttached === "true") return;

        const dataPath = anchor.dataset.path?.toLowerCase();
        const text = anchor.textContent?.trim().toLowerCase() || "";
        let route =
          (dataPath && labelRoutes[dataPath]) ||
          Object.entries(labelRoutes).find(([label]) => text.includes(label))?.[1];

        const href = anchor.getAttribute("href") || "";
        const htmlHref = href.match(/^([^/?#]+)\.html(?:[#?].*)?$/i);
        if (htmlHref) route = `/${htmlHref[1]}`;
        if (href.startsWith("/") && href !== "/") route = href;

        if (route) {
          anchor.dataset.erpNavigationAttached = "true";
          anchor.setAttribute("href", route);
          anchor.addEventListener("click", (event) => {
            event.preventDefault();
            window.top?.location.assign(route!);
          });
        }
      });

      setFrameReady(true);
    };

    frame.addEventListener("load", attachNavigation);
    if (frame.contentDocument?.readyState === "complete") {
      attachNavigation();
    }
    return () => frame.removeEventListener("load", attachNavigation);
  }, [slug]);

  const activeKey =
    slug === "tambahproduk" || slug === "produk"
      ? "produk"
      : slug === "vendor"
        ? "pemasok"
        : slug === "rfq"
          ? "rfq"
          : slug === "po"
            ? "purchase-order"
            : slug === "salesquantition"
              ? "sales-quotation"
              : slug === "salesorder"
                ? "sales-order"
                : slug === "do"
                  ? "delivery-order"
                  : slug === "customerinvoicedanregister"
                    ? "invoice"
                    : slug === "rekapvendorbilldaninvoice"
                      ? "laporan"
                      : slug;

  return (
    <main className="legacy-shell">
      <ErpSidebar activeKey={activeKey} />
      <section className="legacy-content">
        <header className="erp-header">
          {showModuleListLink ? (
            <a className="erp-secondary-action" href={`/${slug}`}>Kembali ke Daftar {slug === "mo" ? "MO" : slug === "vendor" ? "Vendor" : slug === "rfq" ? "RFQ" : slug === "po" ? "Purchase Order" : slug === "salesquantition" ? "Quotation" : slug === "salesorder" ? "Sales Order" : slug === "do" ? "Delivery Order" : "BOM"}</a>
          ) : (
            <div className="erp-search">
              <span className="material-symbols-outlined">search</span>
              <input placeholder="Cari SKU, produk, atau bahan baku..." type="search" />
            </div>
          )}
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan">
              <span className="material-symbols-outlined">person</span>
            </a>
          </div>
        </header>
        {children ? (
          <div className="legacy-page-content">{children}</div>
        ) : (
          <iframe
            key={slug}
            ref={frameRef}
            src={`/legacy/${slug}.html`}
            title={slug}
            className={`legacy-frame${frameReady ? " loaded" : ""}`}
            scrolling="auto"
          />
        )}
      </section>
    </main>
  );
}
