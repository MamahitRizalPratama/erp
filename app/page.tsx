import ErpSidebar from "./ErpSidebar";

export default function Home() {
  const modules = [
    { title: "Produk", description: "Kelola produk jadi dan varian", href: "/produk", icon: "inventory_2" },
    { title: "Bill of Materials", description: "Susun formula dan kalkulasi HPP", href: "/bom", icon: "precision_manufacturing" },
    { title: "Manufacturing Order", description: "Pantau dan buat perintah produksi", href: "/mo", icon: "factory" },
    { title: "Vendor", description: "Kelola data vendor dan mitra usaha", href: "/vendor", icon: "local_shipping" },
    { title: "Sales Quotation", description: "Buat penawaran penjualan", href: "/salesquantition", icon: "request_quote" },
    { title: "Sales Order", description: "Kelola pesanan penjualan", href: "/salesorder", icon: "shopping_cart" },
    { title: "RFQ", description: "Permintaan penawaran ke vendor", href: "/rfq", icon: "handshake" },
    { title: "Purchase Order", description: "Buat dan pantau pesanan pembelian", href: "/po", icon: "description" },
    { title: "Delivery Order", description: "Kelola pengiriman dan penerimaan", href: "/do", icon: "local_shipping" },
    { title: "Invoice Pelanggan", description: "Register dan pembayaran invoice", href: "/customerinvoicedanregister", icon: "account_balance" },
  ];

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="dashboard" />

      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari produk, bahan baku, atau SKU..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan">
              <span className="material-symbols-outlined">person</span>
            </a>
          </div>
        </header>

        <div className="erp-body">
          <div className="erp-page-header">
            <div>
              <div className="erp-breadcrumb">
                <span>Dashboard</span>
                <span>/</span>
                <strong>Ringkasan Operasional</strong>
              </div>
              <h1>Dashboard PT Mitra Roti</h1>
            </div>
          </div>

          <div className="erp-dashboard-grid">
            <section className="erp-panel erp-summary-panel">
              <div className="erp-panel-heading">
                <div className="erp-panel-icon"><span className="material-symbols-outlined">analytics</span></div>
                <div>
                  <h2>Ringkasan Operasional</h2>
                  <p>Indikator utama aktivitas ERP saat ini</p>
                </div>
              </div>
              <div className="erp-stats">
                <div><span className="erp-stat-icon material-symbols-outlined">inventory_2</span><span>Produk aktif</span><strong>148</strong></div>
                <div><span className="erp-stat-icon material-symbols-outlined">category</span><span>Bahan baku</span><strong>64</strong></div>
                <div><span className="erp-stat-icon material-symbols-outlined">shopping_cart</span><span>Pesanan bulan ini</span><strong>32</strong></div>
                <div><span className="erp-stat-icon material-symbols-outlined">local_shipping</span><span>Vendor aktif</span><strong>18</strong></div>
              </div>
            </section>

            <section className="erp-panel erp-modules-panel">
              <div className="erp-panel-heading erp-modules-heading">
                <div className="erp-panel-icon"><span className="material-symbols-outlined">apps</span></div>
                <div>
                  <h2>Modul ERP</h2>
                  <p>Akses fungsi produksi, penjualan, pembelian, dan inventaris</p>
                </div>
              </div>
              <div className="erp-grid">
                {modules.map((module) => (
                  <a className="erp-card" href={module.href} key={module.href}>
                    <span className="erp-card-icon material-symbols-outlined">{module.icon}</span>
                    <span>
                      <strong>{module.title}</strong>
                      <small>{module.description}</small>
                    </span>
                    <span className="material-symbols-outlined erp-arrow">arrow_forward</span>
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
