// routes/payments.js
const Payment = require("../models/Payment");
const express  = require("express");
const nodemailer = require("nodemailer");
const QRCode = require("qrcode");
const router   = express.Router();

// ── Helper: build UPI deep-link + QR image (PNG buffer) for embedding ────────
async function buildUpi({ amount, invoiceNo, customerName }) {
  const payeeId   = process.env.UPI_ID;
  const payeeName = process.env.UPI_PAYEE_NAME || "Ratandeep Traders";
  if (!payeeId) return null;

  const note = invoiceNo
    ? `Invoice ${invoiceNo}${customerName ? " - " + customerName : ""}`
    : "Solar Payment";
  const params = new URLSearchParams({
    pa: payeeId,
    pn: payeeName,
    am: Number(amount).toFixed(2),
    cu: "INR",
    tn: note,
  });
  const upiUri    = `upi://pay?${params.toString()}`;
  const qrPngBuf  = await QRCode.toBuffer(upiUri, {
    errorCorrectionLevel: "M",
    type: "png",
    width: 320,
    margin: 1,
    color: { dark: "#0f172a", light: "#ffffff" },
  });
  const qrDataUrl = `data:image/png;base64,${qrPngBuf.toString("base64")}`;
  return { upiUri, qrPngBuf, qrDataUrl, payeeId, payeeName };
}

/**
 * POST /api/payments/upi
 * Generate UPI deep-link + QR (used by Admin UPI modal).
 */
router.post("/upi", async (req, res) => {
  try {
    const { amount, invoiceNo, customerName } = req.body;
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      return res.status(400).json({ error: "amount must be a positive number" });
    }
    const upi = await buildUpi({ amount: amt, invoiceNo, customerName });
    if (!upi) {
      return res.status(500).json({
        error: "UPI_ID is not configured on the server. Please add it to backend .env",
      });
    }
    res.json({
      upiUri:     upi.upiUri,
      qrDataUrl:  upi.qrDataUrl,
      payeeId:    upi.payeeId,
      payeeName:  upi.payeeName,
      amount:     amt,
      invoiceNo,
    });
  } catch (err) {
    console.error("UPI generation error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/create", async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/", async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("customerId")
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/send-invoice-email", async (req, res) => {
  try {
    const { to, customerName, invoiceNo, amount, gstRate = 8.9, note, pdfBase64 } = req.body;

    if (!to || !pdfBase64) {
      return res.status(400).json({ error: "Missing required fields: to, pdfBase64" });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER || process.env.MAIL_USER,
        pass: process.env.EMAIL_PASS || process.env.MAIL_PASS,
      },
    });

    const gstAmount  = Math.round(amount * (gstRate / 100));
    const grandTotal = amount + gstAmount;

    // Build UPI block (only if UPI_ID is configured) — embed grandTotal so customer pays full amount inc. GST
    const upi = await buildUpi({ amount: grandTotal, invoiceNo, customerName });

    const upiBlockHtml = upi ? `
      <div style="background:linear-gradient(135deg,#7c3aed,#c026d3);padding:24px;border-radius:12px;margin:24px 0;text-align:center;color:#fff;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.85;">Pay Instantly via UPI</p>
        <p style="margin:0 0 16px;font-size:28px;font-weight:bold;">₹${grandTotal.toLocaleString("en-IN")}</p>

        <div style="background:#fff;display:inline-block;padding:10px;border-radius:10px;">
          <img src="cid:upi-qr-${invoiceNo}" alt="UPI QR Code" width="220" height="220" style="display:block;border-radius:6px;" />
        </div>

        <p style="margin:14px 0 4px;font-size:12px;opacity:.9;">Scan with any UPI app — GPay · PhonePe · Paytm · BHIM</p>
        <p style="margin:0 0 16px;font-size:13px;font-weight:600;">UPI ID: ${upi.payeeId}</p>

        <a href="${upi.upiUri}"
           style="display:inline-block;background:#fff;color:#7c3aed;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px;">
          📱 Pay Now via UPI App
        </a>

        <p style="margin:14px 0 0;font-size:11px;opacity:.75;line-height:1.5;">
          Tap the button above on your phone to open it directly in your UPI app.<br/>
          Already paid? Please ignore this section.
        </p>
      </div>
    ` : "";

    const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1e293b;">
      <div style="background:#0f172a;padding:24px 32px;border-radius:12px 12px 0 0;">
        <h1 style="color:#fff;margin:0;font-size:22px;">Ratandeep Traders</h1>
        <p style="color:#e8920a;margin:4px 0 0;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Solar Energy Solutions</p>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:none;padding:28px 32px;border-radius:0 0 12px 12px;">
        <p style="font-size:15px;">Dear <strong>${customerName}</strong>,</p>
        <p style="color:#475569;font-size:14px;line-height:1.6;">
          Thank you for choosing Ratandeep Traders for your solar energy needs.
          Please find your invoice <strong>#${invoiceNo}</strong> attached.
        </p>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:20px 0;">
          <table style="width:100%;font-size:13px;border-collapse:collapse;">
            <tr>
              <td style="color:#64748b;padding:4px 0;">Invoice No.</td>
              <td style="text-align:right;font-weight:600;">#${invoiceNo}</td>
            </tr>
            <tr>
              <td style="color:#64748b;padding:4px 0;">Subtotal</td>
              <td style="text-align:right;font-weight:600;">₹${amount.toLocaleString("en-IN")}</td>
            </tr>
            <tr>
              <td style="color:#64748b;padding:4px 0;">GST (${gstRate}%)</td>
              <td style="text-align:right;font-weight:600;">₹${gstAmount.toLocaleString("en-IN")}</td>
            </tr>
            <tr style="border-top:1px solid #e2e8f0;">
              <td style="padding:8px 0 4px;font-weight:700;font-size:14px;">Total Due</td>
              <td style="text-align:right;font-weight:700;font-size:14px;color:#e8920a;">₹${grandTotal.toLocaleString("en-IN")}</td>
            </tr>
          </table>
        </div>

        ${upiBlockHtml}

        ${note ? `<p style="color:#475569;font-size:13px;font-style:italic;background:#fffbeb;border-left:3px solid #f59e0b;padding:10px 14px;border-radius:0 6px 6px 0;">${note}</p>` : ""}

        <p style="color:#94a3b8;font-size:12px;margin-top:24px;line-height:1.6;">
          For any queries, contact us at
          <a href="mailto:ratandeeptraders1@gmail.com" style="color:#e8920a;">ratandeeptraders1@gmail.com</a>
          or call <strong>98131-16005</strong>.
        </p>
      </div>
    </div>
  `;

    const attachments = [{
      filename:    `Invoice-${invoiceNo}.pdf`,
      content:     pdfBase64,
      encoding:    "base64",
      contentType: "application/pdf",
    }];

    if (upi) {
      // Embed QR PNG inline (cid) so customer sees the QR even with images blocked-then-allowed
      attachments.push({
        filename: `upi-qr-${invoiceNo}.png`,
        content:  upi.qrPngBuf,
        cid:      `upi-qr-${invoiceNo}`,
        contentType: "image/png",
      });
    }

    await transporter.sendMail({
      from:        `"Ratandeep Traders" <${process.env.EMAIL_USER || process.env.MAIL_USER}>`,
      to,
      subject:     `Invoice #${invoiceNo} — Ratandeep Traders (Pay via UPI)`,
      html,
      attachments,
    });

    res.json({ success: true, message: `Invoice sent to ${to}` });
  } catch (err) {
    console.error("send-invoice-email error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to send invoice email. Please try again.",
    });
  }
});

module.exports = router;
