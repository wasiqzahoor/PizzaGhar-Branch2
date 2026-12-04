"use client";

/* Shared thermal BILL html (80mm) — Excel-style grid layout:
   every section (info, items, totals) is a fully bordered table so all
   content sits in neat rows/columns with nothing out of line.
   Used by POS, Orders and EditPOS so the printed bill is identical
   everywhere. */

export function buildBillHtml({ data, logo, totalQty, totalItems }) {
  const optionalRow = (label, value) =>
    value
      ? `<tr><td class="lbl">${label}</td><td>${value}</td></tr>`
      : "";

  const itemRows = data.items
    .map(
      (item) => `<tr>
          <td>${item.name}</td>
          <td class="right">${item.price}</td>
          <td class="right">${item.qty}</td>
          <td class="right">${item.price * item.qty}</td>
        </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <title>PizzaGhar Receipt</title>
  <style>
    @page { size: 80mm auto; margin: 0; }
    html, body { margin: 0; padding: 0; }
    body {
      width: 100%;
      max-width: 80mm;
      margin: 0 auto;
      box-sizing: border-box;
      padding: 6px;
      font-family: monospace;
      font-size: 12px;
      font-weight: bold;
      color: #000;
    }
    .center { text-align: center; }
    .line { border-top: 2px dashed #000; margin: 6px 0; }
    .small { font-size: 11px; }
    img.logo { max-width: 70mm; margin-bottom: 6px; }

    /* Excel-like grid: full borders on every cell */
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      margin: 4px 0;
    }
    th, td {
      border: 1px solid #000;
      padding: 3px 4px;
      font-size: 12px;
      overflow-wrap: anywhere;
      vertical-align: middle;
    }
    th { background: #e6e6e6; }
    .right { text-align: right; }
    .lbl { background: #f3f3f3; }
    .items th:nth-child(1), .items td:nth-child(1) { width: 46%; }
    .items th:nth-child(2), .items td:nth-child(2) { width: 20%; }
    .items th:nth-child(3), .items td:nth-child(3) { width: 12%; }
    .items th:nth-child(4), .items td:nth-child(4) { width: 22%; }
    .info td:nth-child(1) { width: 36%; }
    .summary td:nth-child(1) { width: 62%; }
    .summary .grand td { font-size: 14px; background: #f3f3f3; }
  </style>
</head>

<body>

  <div class="center">
    <img src="${logo}" class="logo" alt="Pizza Ghar Logo" />
  </div>

  <div class="center" style="font-size:20px; letter-spacing:1px;">PIZZA GHAR</div>
  <div class="center small">Orders @ 0330-5278777</div>

  <div class="line"></div>

  <table class="info">
    <tr><td class="lbl">Date</td><td>${data.date}</td></tr>
    <tr><td class="lbl">Invoice</td><td>${data.invoiceNo}</td></tr>
    <tr><td class="lbl">Customer</td><td>${data.customerName || "Walk-in"}</td></tr>
    ${optionalRow("Cell #", data.customerPhone)}
    ${optionalRow("Address", data.address)}
    ${optionalRow("Description", data.orderDescription)}
    ${optionalRow("Table", data.tableNo)}
    <tr><td class="lbl">Order Type</td><td>${data.orderType.toUpperCase()}</td></tr>
    <tr><td class="lbl">Payment</td><td>${data.paymentMethod}</td></tr>
  </table>

  <table class="items">
    <thead>
      <tr>
        <th>Item</th>
        <th class="right">Price</th>
        <th class="right">Qty</th>
        <th class="right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows}
    </tbody>
  </table>

  <table class="summary">
    <tr><td class="lbl">Sub Total</td><td class="right">${data.subtotal}</td></tr>
    <tr class="grand">
      <td class="lbl">Net Total</td>
      <td class="right">${Math.round(data.total)}</td>
    </tr>
    <tr><td class="lbl">Total QTY</td><td class="right">${totalQty}</td></tr>
    <tr><td class="lbl">Total Items</td><td class="right">${totalItems}</td></tr>
    <tr><td class="lbl">Cash Received</td><td class="right">${data.cashReceived || 0}</td></tr>
    <tr><td class="lbl">Cash Back</td><td class="right">${data.cashBack || 0}</td></tr>
    <tr><td class="lbl">Due Amount</td><td class="right">${data.dueAmount || 0}</td></tr>
  </table>

  <div class="line"></div>

  <div class="center" style="font-size:15px;">
    (*** BILL / ${data.billStatus.toUpperCase()} ***)
  </div>

  <div class="center" style="font-size:13px;">
    Thank You For Visiting
  </div>

  <div class="line"></div>

  <div class="center small">
    POS Developed by NewAiTechSofts PVT LTD 03415287464
  </div>

</body>
</html>`;
}
