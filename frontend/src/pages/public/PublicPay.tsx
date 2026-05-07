import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../lib/api";

/**
 * Public UPI Payment Page — no login required.
 * Admin shares this URL via WhatsApp/SMS to the customer:
 *   /pay?inv=RDT-001&amount=15000&name=Amit
 *
 * Customer opens it on their phone → sees the QR + "Open in UPI App" button.
 */
export default function PublicPay() {
  const [params] = useSearchParams();
  const invoiceNo    = params.get("inv") || "";
  const amount       = Number(params.get("amount") || 0);
  const customerName = params.get("name") || "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<{ upiUri: string; qrDataUrl: string; payeeId: string; payeeName: string; amount: number } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!amount || amount <= 0) {
      setError("Invalid or missing payment amount in the link.");
      setLoading(false);
      return;
    }
    api.post("/payments/upi", { amount, invoiceNo, customerName })
      .then((res) => setData(res.data))
      .catch((err) => setError(err?.response?.data?.error || "Could not generate payment link"))
      .finally(() => setLoading(false));
  }, [amount, invoiceNo, customerName]);

  const copyId = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.payeeId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div
      data-testid="public-pay-page"
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 px-4 py-12"
    >
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-5 text-center">
          <p className="text-[10px] text-violet-200 uppercase tracking-widest font-bold">Ratandeep Traders</p>
          <h1 className="text-white font-bold text-xl mt-1">Solar Invoice Payment</h1>
          {invoiceNo && <p className="text-violet-100 text-xs mt-1">Invoice #{invoiceNo}</p>}
        </div>

        <div className="px-6 py-6">
          {loading ? (
            <div className="flex flex-col items-center py-12 gap-3">
              <div className="w-10 h-10 border-2 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
              <p className="text-sm text-slate-500">Preparing your payment…</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-center">
              <p className="text-3xl mb-2">⚠️</p>
              <p className="text-sm text-red-600 font-medium" data-testid="public-pay-error">{error}</p>
              <p className="text-xs text-slate-400 mt-3">
                Please contact us at <a href="tel:9813116005" className="text-violet-600 underline">98131-16005</a> for help.
              </p>
            </div>
          ) : data ? (
            <>
              {customerName && (
                <p className="text-sm text-slate-500 mb-4 text-center">
                  Hi <span className="font-bold text-slate-800">{customerName}</span>, please pay:
                </p>
              )}

              <div className="text-center bg-violet-50 border border-violet-100 rounded-2xl py-5 mb-5">
                <p className="text-[10px] uppercase tracking-widest text-violet-500 font-bold">Amount</p>
                <p className="text-4xl font-black text-violet-800 tabular-nums mt-1" data-testid="public-pay-amount">
                  ₹{data.amount.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="flex flex-col items-center gap-3 mb-5">
                <img
                  src={data.qrDataUrl}
                  alt="Scan to pay via UPI"
                  data-testid="public-pay-qr"
                  className="w-60 h-60 rounded-2xl border-2 border-slate-200 shadow-md"
                />
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Scan with any UPI app
                </p>
                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  {["GPay", "PhonePe", "Paytm", "BHIM", "Bank App"].map((a) => (
                    <span key={a} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 text-xs mb-5">
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50">
                  <p className="text-slate-500 font-medium">Pay to</p>
                  <p className="font-bold text-slate-800">{data.payeeName}</p>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <p className="text-slate-500 font-medium">UPI ID</p>
                  <button
                    onClick={copyId}
                    data-testid="public-pay-copy-id"
                    className="font-mono font-bold text-slate-700 hover:text-violet-600 transition-colors"
                  >
                    {data.payeeId} <span className="text-violet-500">{copied ? "✓" : "📋"}</span>
                  </button>
                </div>
              </div>

              <a
                href={data.upiUri}
                data-testid="public-pay-open-app"
                className="block w-full text-center py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white text-base font-black transition-colors shadow-lg shadow-violet-200"
              >
                📱 Pay Now via UPI App
              </a>

              <p className="text-[11px] text-slate-400 text-center mt-4 leading-relaxed">
                On mobile? Tap the button above to open your UPI app.<br/>
                On desktop? Scan the QR code with your phone.<br/>
                Need help? Call us at <a href="tel:9813116005" className="text-violet-600 font-bold">98131-16005</a>.
              </p>
            </>
          ) : null}
        </div>

        <div className="bg-slate-900 text-center py-3">
          <p className="text-[10px] text-slate-400 font-medium">
            Secure UPI payment · Powered by Ratandeep Traders
          </p>
        </div>
      </div>
    </div>
  );
}
