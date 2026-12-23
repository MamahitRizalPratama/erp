"use client";

import { useState } from "react";
import ErpSidebar from "../ErpSidebar";

type PoTab = "products" | "other";
type ReceiptTab = "operations" | "additional" | "note";

export default function PoFormPage() {
  const [view, setView] = useState<"po" | "receipt">("po");
  const [poStatus, setPoStatus] = useState<"rfq" | "sent" | "purchase">("purchase");
  const [receiptStatus, setReceiptStatus] = useState<"draft" | "ready" | "done">("draft");
  const [poTab, setPoTab] = useState<PoTab>("products");
  const [receiptTab, setReceiptTab] = useState<ReceiptTab>("operations");
  const [poLines, setPoLines] = useState([
    { id: 1, product: "[FURN_0269] Office Chair Black", quantity: "5.00", received: "0.00", billed: "0.00", unitPrice: "130.50", amount: "652.50" },
    { id: 2, product: "[FURN_8888] Office Lamp", quantity: "15.00", received: "0.00", billed: "0.00", unitPrice: "38.00", amount: "570.00" },
  ]);
  const [receiptLines, setReceiptLines] = useState([
    { id: 1, product: "[FURN_0269] Office Chair Black", demand: "5.00", quantity: "5.00" },
    { id: 2, product: "[FURN_8888] Office Lamp", demand: "15.00", quantity: "15.00" },
  ]);

  const addPoLine = () => {
    setPoLines((rows) => [...rows, {
      id: Date.now(), product: "Pilih produk", quantity: "0.00", received: "0.00", billed: "0.00", unitPrice: "0.00", amount: "0.00",
    }]);
  };

  const addReceiptLine = () => {
    setReceiptLines((rows) => [...rows, {
      id: Date.now(), product: "Pilih produk", demand: "0.00", quantity: "0.00",
    }]);
  };

  return (
    <main className="erp-dashboard">
      <ErpSidebar activeKey="purchase-order" />
      <section className="erp-content">
        <header className="erp-header">
          <div className="erp-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Cari referensi, vendor, atau sumber..." type="search" />
          </div>
          <div className="erp-header-actions">
            <button type="button" aria-label="Notifikasi"><span className="material-symbols-outlined">notifications</span></button>
            <a className="erp-profile" href="/pelanggan" aria-label="Profil pelanggan"><span className="material-symbols-outlined">person</span></a>
          </div>
        </header>

        <div className="erp-body po-form-body">
          {view === "po" ? (
            <>
              <div className="po-form-toolbar">
                <div className="po-form-title">
                  <a href="/po?mode=form">New</a>
                  <div><strong>Requests for Quotation</strong><span>P00007 <span className="material-symbols-outlined">settings</span></span></div>
                </div>
                <div className="po-form-tools">
                  <button type="button"><span className="material-symbols-outlined">receipt_long</span>Bill Matching</button>
                  <button type="button"><span className="material-symbols-outlined">paid</span>Price Comparison</button>
                  <button type="button" onClick={() => setView("receipt")}><span className="material-symbols-outlined">local_shipping</span>Receipt</button>
                </div>
              </div>

              <div className="po-form-actions">
                <button className="po-form-primary" type="button" onClick={() => setView("receipt")}>Receive</button>
                <button type="button">Upload Bill</button>
                <button type="button" onClick={() => setPoStatus("sent")}>Send PO</button>
                <button type="button">Acknowledge</button>
                <button type="button">Print</button>
                <button type="button">Cancel</button>
                <div className="po-form-status">
                  <span className={poStatus === "rfq" ? "active" : ""}>RFQ</span>
                  <span className={poStatus === "sent" ? "active" : ""}>RFQ Sent</span>
                  <span className={poStatus === "purchase" ? "active" : ""}>Purchase Order</span>
                </div>
              </div>

              <section className="po-form-document">
                <div className="po-form-heading">
                  <span className="material-symbols-outlined">star_outline</span>
                  <div><small>Purchase Order</small><h1>P00007</h1></div>
                </div>

                <div className="po-form-grid">
                  <div className="po-form-column">
                    <label><span>Vendor <i>?</i></span><input defaultValue="Ready Mat - US12345675" /></label>
                    <label><span>Vendor Reference <i>?</i></span><input /></label>
                    <label><span>Currency</span><input defaultValue="USD" /></label>
                  </div>
                  <div className="po-form-column">
                    <label><span>Confirmation Date</span><input defaultValue="Dec 18, 4:05 AM" /></label>
                    <label><span>Expected Arrival <i>?</i></span><input defaultValue="Nov 1, 6:11 PM" /></label>
                    <label><span>Deliver To <i>?</i></span><input defaultValue="YourCompany: Receipts" /></label>
                  </div>
                </div>

                <div className="po-form-tabs" role="tablist">
                  <button className={poTab === "products" ? "active" : ""} type="button" role="tab" onClick={() => setPoTab("products")}>Products</button>
                  <button className={poTab === "other" ? "active" : ""} type="button" role="tab" onClick={() => setPoTab("other")}>Other Information</button>
                </div>

                {poTab === "products" && (
                  <div className="po-form-tab-panel">
                    <table className="po-form-table">
                      <thead><tr><th>Product</th><th>Quantity</th><th>Received</th><th>Billed</th><th>Unit Price</th><th>Taxes</th><th>Amount</th><th aria-label="Aksi" /></tr></thead>
                      <tbody>
                        {poLines.map((line) => (
                          <tr key={line.id}>
                            <td><span className="po-form-drag">⠿</span><input defaultValue={line.product} /></td>
                            <td><input defaultValue={line.quantity} type="number" /></td>
                            <td><input defaultValue={line.received} type="number" /></td>
                            <td><input defaultValue={line.billed} type="number" /></td>
                            <td><input defaultValue={line.unitPrice} /></td>
                            <td><input defaultValue="" /></td>
                            <td>{line.amount}</td>
                            <td><button type="button" aria-label={`Hapus ${line.product}`} onClick={() => setPoLines((rows) => rows.filter((row) => row.id !== line.id))}><span className="material-symbols-outlined">delete</span></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button className="po-form-add" type="button" onClick={addPoLine}><span className="material-symbols-outlined">add</span>Add a product</button>
                  </div>
                )}

                {poTab === "other" && (
                  <div className="po-form-tab-panel po-form-other">
                    <label><span>Terms and Conditions</span><textarea placeholder="Define your terms and conditions..." /></label>
                  </div>
                )}

                <div className="po-form-totals">
                  <span>Untaxed Amount:</span><strong>$ 1,222.50</strong>
                  <span>Total:</span><strong>$ 1,222.50</strong>
                </div>
              </section>
            </>
          ) : (
            <>
              <div className="po-form-toolbar">
                <div className="po-form-title">
                  <a href="/po?mode=form">New</a>
                  <div><strong>Requests for Quotation / P00007</strong><span>WH/IN/00014 <span className="material-symbols-outlined">settings</span></span></div>
                </div>
                <button type="button"><span className="material-symbols-outlined">view_list</span>Moves</button>
              </div>

              <div className="po-form-actions">
                {receiptStatus === "draft" && <button className="po-form-primary" type="button" onClick={() => setReceiptStatus("ready")}>Validate</button>}
                {receiptStatus === "ready" && <button className="po-form-primary" type="button" onClick={() => setReceiptStatus("done")}>Mark as Done</button>}
                <button type="button">Print</button>
                <button type="button" onClick={() => setView("po")}>Return</button>
                <button type="button" onClick={() => setReceiptStatus("draft")}>Cancel</button>
                <div className="po-form-status">
                  <span className={receiptStatus === "draft" ? "active" : ""}>Draft</span>
                  <span className={receiptStatus === "ready" ? "active" : ""}>Ready</span>
                  <span className={receiptStatus === "done" ? "active" : ""}>Done</span>
                </div>
              </div>

              <section className="po-form-document">
                <div className="po-form-heading">
                  <span className="material-symbols-outlined">star_outline</span>
                  <h1>WH/IN/00014</h1>
                </div>
                <div className="po-form-grid">
                  <div className="po-form-column">
                    <label><span>Receive From</span><input defaultValue="Ready Mat" /></label>
                    <label><span>Operation Type</span><input defaultValue="YourCompany: Receipts" /></label>
                  </div>
                  <div className="po-form-column">
                    <label><span>Scheduled Date <i>?</i></span><input defaultValue="Nov 1, 6:11 PM" /></label>
                    <label><span>Deadline <i>?</i></span><input defaultValue="Nov 1, 6:11 PM" /></label>
                    <label><span>Source Document <i>?</i></span><input defaultValue="P00007" /></label>
                  </div>
                </div>

                <div className="po-form-tabs" role="tablist">
                  <button className={receiptTab === "operations" ? "active" : ""} type="button" role="tab" onClick={() => setReceiptTab("operations")}>Operations</button>
                  <button className={receiptTab === "additional" ? "active" : ""} type="button" role="tab" onClick={() => setReceiptTab("additional")}>Additional Info</button>
                  <button className={receiptTab === "note" ? "active" : ""} type="button" role="tab" onClick={() => setReceiptTab("note")}>Note</button>
                </div>

                {receiptTab === "operations" && (
                  <div className="po-form-tab-panel">
                    <table className="po-form-table receipt">
                      <thead><tr><th>Product</th><th>Demand</th><th>Quantity</th><th aria-label="Aksi" /></tr></thead>
                      <tbody>
                        {receiptLines.map((line) => (
                          <tr key={line.id}>
                            <td><span className="po-form-drag">⠿</span><input defaultValue={line.product} /></td>
                            <td><input defaultValue={line.demand} type="number" /></td>
                            <td><input defaultValue={line.quantity} type="number" /></td>
                            <td><button type="button" aria-label={`Hapus ${line.product}`} onClick={() => setReceiptLines((rows) => rows.filter((row) => row.id !== line.id))}><span className="material-symbols-outlined">delete</span></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button className="po-form-add" type="button" onClick={addReceiptLine}><span className="material-symbols-outlined">add</span>Add a Product</button>
                  </div>
                )}

                {receiptTab === "additional" && (
                  <div className="po-form-tab-panel po-form-other">
                    <label><span>Effective Date</span><input defaultValue="Dec 18, 4:06 AM" /></label>
                  </div>
                )}

                {receiptTab === "note" && (
                  <div className="po-form-tab-panel po-form-other">
                    <label><span>Note</span><textarea placeholder="Tambahkan catatan penerimaan..." /></label>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
