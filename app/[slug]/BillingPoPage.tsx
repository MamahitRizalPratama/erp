"use client";

import { useEffect, useState } from "react";
import {
  loadPurchaseOrders,
  updatePurchaseOrderBillingStatus,
  type PurchaseOrderRecord,
} from "../purchaseData";

type BillStatus = "draft" | "posted" | "paid";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function BillingPoPage({ initialPoId }: { initialPoId?: string }) {
  const [purchaseOrder, setPurchaseOrder] = useState<PurchaseOrderRecord | null>(null);
  const [status, setStatus] = useState<BillStatus>("draft");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentDate, setPaymentDate] = useState("");

  useEffect(() => {
    if (!initialPoId) return;
    const order = loadPurchaseOrders().find((item) => item.id === initialPoId);
    setPurchaseOrder(order || null);
    setStatus(
      order?.billingStatus === "Fully Billed"
        ? "paid"
        : order?.billingStatus === "Waiting Bills"
          ? "posted"
          : "draft"
    );
  }, [initialPoId]);

  const postBill = () => {
    if (!purchaseOrder) return;
    updatePurchaseOrderBillingStatus(purchaseOrder.id, "Waiting Bills");
    setStatus("posted");
  };

  const validatePayment = () => {
    if (!purchaseOrder) return;
    updatePurchaseOrderBillingStatus(purchaseOrder.id, "Fully Billed");
    setShowPayment(false);
    setStatus("paid");
  };

  const billReference = purchaseOrder
    ? `BILL/${new Date().getFullYear()}/${purchaseOrder.reference.split("/").pop()}`
    : "Draft Bill";

  return (
    <div className="odoo-billing-page">
      <div className="odoo-billing-toolbar">
        <div className="odoo-billing-toolbar-left">
          <a className="odoo-new-button" href="/po">Purchase Orders</a>
          <div className="odoo-toolbar-title">
            <strong>Vendor Bill</strong>
            <span>{purchaseOrder?.reference || "Purchase Order"}</span>
          </div>
        </div>
        {status === "paid" && (
          <button className="odoo-tool-button" type="button" onClick={() => window.print()}>
            <span className="material-symbols-outlined">print</span>Print Invoice
          </button>
        )}
      </div>

      <div className="odoo-billing-actions">
        {status === "draft" && (
          <button className="odoo-primary-button" type="button" onClick={postBill}>Post</button>
        )}
        {status === "posted" && (
          <button className="odoo-primary-button" type="button" onClick={() => setShowPayment(true)}>
            Register Payment
          </button>
        )}
        {status === "paid" && <span className="odoo-paid-badge">Paid</span>}
        <div className="odoo-status-flow">
          <span className={status === "draft" ? "active" : ""}>Draft</span>
          <span className={status === "posted" ? "active" : ""}>Waiting Bills</span>
          <span className={status === "paid" ? "active" : ""}>Fully Billed</span>
        </div>
      </div>

      <main className="odoo-billing-document">
        <section className="odoo-document-header">
          <div>
            <div className="odoo-document-kicker">{status === "paid" ? "Vendor Bill" : "Draft Bill"}</div>
            <h1>{status === "paid" ? billReference : "Draft Bill"}</h1>
          </div>
          {status === "paid" && <span className="odoo-paid-badge">Paid</span>}
        </section>

        <div className="odoo-document-grid">
          <div className="odoo-field-column">
            <label><span>Vendor</span><div className="odoo-vendor-field"><strong>{purchaseOrder?.vendor || "-"}</strong><span>{purchaseOrder?.buyer || "Tim Pengadaan"}</span><span>Indonesia</span></div></label>
            <label><span>Bill Reference</span><input value={purchaseOrder?.source || ""} readOnly /></label>
            <label><span>Auto-complete</span><input value={purchaseOrder?.reference || ""} readOnly /></label>
          </div>
          <div className="odoo-field-column odoo-field-column-right">
            <label><span>Bill Date</span><input value={purchaseOrder?.confirmationDate || ""} readOnly /></label>
            <label><span>Accounting Date</span><input value={purchaseOrder?.confirmationDate || ""} readOnly /></label>
            <label><span>Payment Terms</span><input value="Immediate Payment" readOnly /></label>
            <label><span>Company</span><input value="PT Mitra Roti" readOnly /></label>
          </div>
        </div>

        <div className="odoo-tabs">
          <button className="active" type="button">Invoice Lines</button>
          <button type="button">Other Info</button>
        </div>
        <div className="odoo-table-wrap">
          <table className="odoo-billing-table">
            <thead><tr><th>Product</th><th>Label</th><th>Quantity</th><th>Price</th><th>Taxes</th><th>Subtotal</th></tr></thead>
            <tbody>
              <tr>
                <td>{purchaseOrder?.source || "-"}</td>
                <td>{purchaseOrder?.source || "-"}</td>
                <td>1.00</td>
                <td>{formatCurrency(purchaseOrder?.total || 0)}</td>
                <td>-</td>
                <td>{formatCurrency(purchaseOrder?.total || 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="odoo-document-footer">
          <div><h3>Terms and Conditions</h3><textarea readOnly value="Immediate Payment" /></div>
          <div className="odoo-total"><span>Total:</span><strong>{formatCurrency(purchaseOrder?.total || 0)}</strong></div>
        </div>
      </main>

      {showPayment && (
        <div className="odoo-payment-overlay" role="presentation" onMouseDown={() => setShowPayment(false)}>
          <section className="odoo-payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-title" onMouseDown={(event) => event.stopPropagation()}>
            <header><h2 id="payment-title">Register Payment</h2><button type="button" aria-label="Tutup" onClick={() => setShowPayment(false)}>×</button></header>
            <div className="odoo-payment-grid">
              <label><span>Journal</span><select defaultValue="Cash (IDR)"><option>Cash (IDR)</option><option>Bank (IDR)</option></select></label>
              <label><span>Amount</span><input value={purchaseOrder?.total || 0} readOnly /></label>
              <label><span>Date</span><input type="date" value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} /></label>
              <label><span>Memo</span><input value={purchaseOrder?.source || ""} readOnly /></label>
            </div>
            <footer>
              <button className="odoo-primary-button" type="button" onClick={validatePayment}>Validate</button>
              <button className="odoo-secondary-button" type="button" onClick={() => setShowPayment(false)}>Cancel</button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
