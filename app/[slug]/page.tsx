import LegacyFrame from "./LegacyFrame";
import UnifiedItemPage from "./UnifiedItemPage";
import InventoryListPage from "./InventoryListPage";
import BomListPage from "./BomListPage";
import BomFormPage from "./BomFormPage";
import MoListPage from "./MoListPage";
import MoFormPage from "./MoFormPage";
import VendorListPage from "./VendorListPage";
import VendorFormPage from "./VendorFormPage";
import RfqListPage from "./RfqListPage";
import RfqFormPage from "./RfqFormPage";
import PurchaseOrderListPage from "./PurchaseOrderListPage";
import PoFormPage from "./PoFormPage";
import SalesQuotationListPage from "./SalesQuotationListPage";
import SalesQuotationFormPage from "./SalesQuotationFormPage";
import SalesOrderListPage from "./SalesOrderListPage";
import DeliveryOrderPage from "./DeliveryOrderPage";
import InvoicingListPage from "./InvoicingListPage";
import ReportOverviewPage from "./ReportOverviewPage";
import CategoryFormPage from "./CategoryFormPage";
import BillingPoPage from "./BillingPoPage";
import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string; id?: string }>;
};

const pages = new Set([
  "billingpo",
  "kategori",
  "bom",
  "customerinvoicedanregister",
  "do",
  "mo",
  "pelanggan",
  "po",
  "rekapvendorbilldaninvoice",
  "rfq",
  "salesorder",
  "salesquantition",
  "tambahproduk",
  "produk",
  "vendor",
]);

export function generateStaticParams() {
  return [...pages].map((slug) => ({ slug }));
}

export default async function LegacyPage({ params, searchParams }: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);

  if (slug === "tambahbahanbaku") {
    redirect("/tambahproduk");
  }

  if (!pages.has(slug)) {
    return (
      <main style={{ height: "100vh", padding: 32, fontFamily: "sans-serif" }}>
        <h1>Halaman tidak ditemukan</h1>
        <a href="/bom">Kembali ke BOM</a>
      </main>
    );
  }

  if (slug === "tambahproduk") {
    return <UnifiedItemPage initialType="produk" initialItemId={query.id} />;
  }

  if (slug === "produk") {
    return <InventoryListPage />;
  }

  if (slug === "kategori") {
    return <CategoryFormPage />;
  }

  if (slug === "bom") {
    return query.mode === "form" ? <BomFormPage initialBomId={query.id} /> : <BomListPage />;
  }

  if (slug === "mo") {
    return query.mode === "form" ? <MoFormPage initialMoId={query.id} /> : <MoListPage />;
  }

  if (slug === "vendor") {
    return query.mode === "form" ? <VendorFormPage initialVendorId={query.id} /> : <VendorListPage />;
  }

  if (slug === "pelanggan") {
    return <VendorFormPage kind="customer" />;
  }

  if (slug === "rfq") {
    return query.mode === "form" ? <RfqFormPage initialRfqId={query.id} /> : <RfqListPage />;
  }

  if (slug === "po") {
    return query.mode === "form" ? <PoFormPage /> : <PurchaseOrderListPage />;
  }

  if (slug === "salesquantition") {
    return query.mode === "form" ? <SalesQuotationFormPage /> : <SalesQuotationListPage />;
  }

  if (slug === "salesorder" && query.mode !== "form") {
    return <SalesOrderListPage />;
  }

  if (slug === "do" && query.mode !== "form") {
    return <DeliveryOrderPage />;
  }

  if (slug === "customerinvoicedanregister") {
    return query.mode === "form" ? (
      <LegacyFrame slug={slug} showModuleListLink />
    ) : <InvoicingListPage />;
  }

  if (slug === "rekapvendorbilldaninvoice") {
    return <ReportOverviewPage />;
  }

  if (slug === "billingpo") {
    return (
      <LegacyFrame slug={slug}>
        <BillingPoPage initialPoId={query.id} />
      </LegacyFrame>
    );
  }

  return <LegacyFrame slug={slug} showModuleListLink={query.mode === "form" && (slug === "bom" || slug === "mo" || slug === "vendor" || slug === "rfq" || slug === "po" || slug === "salesquantition" || slug === "salesorder" || slug === "do")} />;
}
