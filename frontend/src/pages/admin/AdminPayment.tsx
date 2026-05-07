import { useEffect, useState, useRef } from "react";
import api from "../../lib/api";
import Toast, { useToast } from "../../components/Toast";

// ── Types ──────────────────────────────────────────────
type Query = {
  _id: string;
  name: string;
  phone: string;
  email: string;
  projectType: string;
  message: string;
  status: string;
  createdAt: string;
};

type PaymentHistory = {
  amount: number;
  paidAt: string;
  note?: string;
};

type PaymentRecord = {
  queryId:        string;
  amount:         number;   // total project cost (editable)
  amountPaid:     number;   // sum of all payments
  paymentHistory: PaymentHistory[];
  paid:           boolean;
  paidAt?:        string;
  invoiceNo:      string;
  gstRate:        number;   // GST percentage
  gstIncluded:    boolean;  // true for Residential (GST already in amount); false for Commercial/etc.
  projectKw:      number;   // kW capacity
  perWattPrice?:  number;   // commercial > 23 kW: per-watt rate (₹/W)
};

// ── Derived ────────────────────────────────────────────
const remaining  = (r: PaymentRecord) => Math.max(0, grandTotal(r) - r.amountPaid);
// For GST-included pricing, the project amount IS the customer-facing price; no extra GST.
// For GST-excluded pricing, GST is added on top.
const gstAmt = (r: PaymentRecord) =>
  r.gstIncluded
    ? Math.round(r.amount - r.amount / (1 + r.gstRate / 100))   // back-calculated for display only
    : Math.round(r.amount * (r.gstRate / 100));                  // added on top
const grandTotal = (r: PaymentRecord) =>
  r.gstIncluded ? r.amount : r.amount + gstAmt(r);
const subtotalAmt = (r: PaymentRecord) =>
  r.gstIncluded ? r.amount - gstAmt(r) : r.amount;

const KW_OPTIONS = [0.5,1,1.5,2,3,4,5,6,7,8,9,10,12,15,20,25,30,40,50,75,100,150,200,250,300,500];

// ── jsPDF loader ───────────────────────────────────────
declare global { interface Window { jspdf: any; } }
function loadJsPDF(): Promise<any> {
  return new Promise((resolve) => {
    if (window.jspdf) { resolve(window.jspdf.jsPDF); return; }
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.onload = () => resolve(window.jspdf.jsPDF);
    document.head.appendChild(s);
  });
}

// ── PDF builder ────────────────────────────────────────
async function buildAndDownloadPDF(query: Query, rec: PaymentRecord, returnBlob = false): Promise<Blob | void> {
  const jsPDF = await loadJsPDF();
  const doc   = new jsPDF({ unit: "mm", format: "a4" });
  const W     = 210;

  const gold  = [232,146,10]  as [number,number,number];
  const dark  = [15, 23, 42]  as [number,number,number];
  const mid   = [71, 85,105]  as [number,number,number];
  const lght  = [241,245,249] as [number,number,number];
  const white = [255,255,255] as [number,number,number];
  const green = [16,185,129]  as [number,number,number];

  // ── Header ──
  doc.setFillColor(...dark);  doc.rect(0,0,W,42,"F");
  doc.setFillColor(...gold);  doc.rect(0,42,W,3,"F");
  doc.setTextColor(...white); doc.setFont("helvetica","bold"); doc.setFontSize(22);
  doc.text("Ratandeep Traders",14,18);
  doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(...gold);
  doc.text("SOLAR ENERGY SOLUTIONS",14,24);
  doc.setTextColor(180,190,200); doc.setFontSize(7.5);
  doc.text("Punjab, India  |  98131-16005  |  ratandeeptraders1@gmail.com",14,30);
  doc.text("GSTIN: 03ABJPD8951H1ZP",14,36);
  doc.setTextColor(...white); doc.setFont("helvetica","bold"); doc.setFontSize(28);
  doc.text("INVOICE",W-14,22,{align:"right"});
  doc.setFontSize(9); doc.setFont("helvetica","normal"); doc.setTextColor(...gold);
  doc.text(`#${rec.invoiceNo}`,W-14,30,{align:"right"});

  // ── Bill To ──
  const mY = 52;
  doc.setFillColor(...lght); doc.roundedRect(14,mY,85,42,3,3,"F");
  doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.setTextColor(...mid);
  doc.text("BILL TO",20,mY+8);
  doc.setFont("helvetica","bold"); doc.setFontSize(11); doc.setTextColor(...dark);
  doc.text(query.name,20,mY+16);
  doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(...mid);
  doc.text(query.email,20,mY+23);
  doc.text(query.phone,20,mY+29);
  doc.text(`Project: ${query.projectType}`,20,mY+35);
  // kW badge
  doc.setFont("helvetica","bold"); doc.setFontSize(8);
  doc.setTextColor(...(gold as [number,number,number]));
  doc.text(`System Size: ${rec.projectKw} kW`,20,mY+41);

  // ── Invoice info ──
  doc.setFillColor(...lght); doc.roundedRect(111,mY,85,42,3,3,"F");
  [
    ["Invoice No.",  `#${rec.invoiceNo}`],
    ["Issue Date",   new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})],
    ["Project Type", query.projectType],
    ["System Size",  `${rec.projectKw} kW`],
    ["GST Rate",     `${rec.gstRate}%`],
    ["Status",       rec.paid || remaining(rec)===0 ? "FULLY PAID" : rec.amountPaid > 0 ? "PARTIAL" : "PENDING"],
  ].forEach(([label,value],i)=>{
    const ry = mY+8+i*6.5;
    doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...mid);
    doc.text(label,117,ry);
    doc.setFont("helvetica","bold"); doc.setTextColor(...dark);
    doc.text(String(value),190,ry,{align:"right"});
  });

  // ── Table ──
  const tY = mY+50;
  doc.setFillColor(...dark); doc.rect(14,tY,W-28,9,"F");
  doc.setFont("helvetica","bold"); doc.setFontSize(7.5); doc.setTextColor(...white);
  doc.text("#",18,tY+6);
  doc.text("DESCRIPTION",30,tY+6);
  doc.text("SIZE / TYPE",118,tY+6);
  doc.text("AMOUNT",194,tY+6,{align:"right"});

  // Item row
  doc.setFillColor(248,250,252); doc.rect(14,tY+9,W-28,16,"F");
  doc.setFont("helvetica","normal"); doc.setFontSize(9); doc.setTextColor(...dark);
  doc.text("1",18,tY+19);
  doc.text(`Solar Installation — ${query.projectType}`,30,tY+15);
  doc.setFontSize(7.5); doc.setTextColor(...mid);
  doc.text(`System capacity: ${rec.projectKw} kW${rec.perWattPrice ? ` @ Rs.${rec.perWattPrice}/W` : ""}`,30,tY+21);
  doc.setFontSize(8.5); doc.setTextColor(...dark);
  doc.text(`${rec.projectKw} kW · ${query.projectType}`,118,tY+18);
  doc.setFont("helvetica","bold"); doc.setFontSize(9);
  doc.text(`Rs.${subtotalAmt(rec).toLocaleString("en-IN")}`,194,tY+18,{align:"right"});

  // ── Totals block ──
  const toY = tY+32;
  const sub  = subtotalAmt(rec);
  const gst  = gstAmt(rec);
  const gtot = grandTotal(rec);
  const paid = rec.amountPaid;
  const rem  = remaining(rec);

  doc.setFillColor(...lght); doc.roundedRect(120,toY,76,48,3,3,"F");
  [
    ["Subtotal",           `Rs.${sub.toLocaleString("en-IN")}`],
    [rec.gstIncluded ? `GST (${rec.gstRate}% incl.)` : `GST (${rec.gstRate}%)`, `Rs.${gst.toLocaleString("en-IN")}`],
    ["Grand Total",        `Rs.${gtot.toLocaleString("en-IN")}`],
    ["Amount Paid",        `Rs.${paid.toLocaleString("en-IN")}`],
    ["Balance Due",        `Rs.${rem.toLocaleString("en-IN")}`],
  ].forEach(([label,value],i)=>{
    const ty = toY+9+i*7.8;
    doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(...mid);
    doc.text(label,126,ty);
    const isBold = label==="Grand Total"||label==="Balance Due";
    doc.setFont("helvetica", isBold?"bold":"normal");
    doc.setTextColor(...(isBold ? dark : mid));
    doc.text(value,190,ty,{align:"right"});
  });
  doc.setDrawColor(...mid); doc.line(126,toY+46,192,toY+46);
  doc.setFillColor(...(rem===0 ? green : dark as [number,number,number]));
  doc.roundedRect(120,toY+48,76,11,2,2,"F");
  doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.setTextColor(...white);
  doc.text(rem===0 ? "FULLY PAID" : "BALANCE DUE",126,toY+55);
  doc.setTextColor(...(gold as [number,number,number]));
  doc.text(rem===0 ? "✓" : `Rs.${rem.toLocaleString("en-IN")}`,190,toY+55,{align:"right"});

  // PAID watermark
  if (rec.paid || rem===0) {
    doc.setFont("helvetica","bold"); doc.setFontSize(36); doc.setTextColor(...green);
    doc.saveGraphicsState();
    doc.setGState(new (doc as any).GState({opacity:0.12}));
    doc.text("PAID",40,toY+30,{angle:15});
    doc.restoreGraphicsState();
  }

  // ── Payment history on invoice ──
  if (rec.paymentHistory.length > 0) {
    const phY = toY+66;
    doc.setFont("helvetica","bold"); doc.setFontSize(8); doc.setTextColor(...dark);
    doc.text("Payment History",14,phY);
    rec.paymentHistory.forEach((h,i)=>{
      const label = `• Rs.${h.amount.toLocaleString("en-IN")} received on ${new Date(h.paidAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}${h.note?` — ${h.note}`:""}`;
      doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...mid);
      doc.text(label,14,phY+6+i*5.5);
    });
  }

  // ── Notes ──
  const noteY = toY+100;
  doc.setFont("helvetica","bold"); doc.setFontSize(8); doc.setTextColor(...dark);
  doc.text("Notes & Terms",14,noteY);
  doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...mid);
  doc.text("• Payment due within 30 days of invoice date.",14,noteY+6);
  doc.text("• This invoice is computer-generated and valid without signature.",14,noteY+12);
  doc.text("• For queries: ratandeeptraders1@gmail.com  |  98131-16005",14,noteY+18);

  // ── Footer ──
  doc.setFillColor(...dark); doc.rect(0,272,W,25,"F");
  doc.setFillColor(...gold); doc.rect(0,272,W,2,"F");
  doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(150,160,175);
  doc.text("Thank you for choosing Ratandeep Traders — Powering a sustainable future.",W/2,282,{align:"center"});
  doc.text("www.rdtsolarvision.com  |  Punjab, India",W/2,289,{align:"center"});

  if (returnBlob) return doc.output("blob") as Blob;
  doc.save(`Invoice-${rec.invoiceNo}-${query.name.replace(/\s+/g,"-")}.pdf`);
}

// ── Amount Cell with popover ───────────────────────────
function AmountCell({ rec }: { rec: PaymentRecord }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const total  = grandTotal(rec);
  const pct    = total > 0 ? Math.min((rec.amountPaid / total) * 100, 100) : 0;
  const rem    = remaining(rec);
  const full   = pct >= 100;
  const barClr = full
    ? "linear-gradient(90deg,#059669,#10b981)"
    : pct >= 50 ? "linear-gradient(90deg,#d97706,#fbbf24)"
    : "linear-gradient(90deg,#dc2626,#f87171)";
  const pctClr = full ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-red-500";

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  return (
    <div ref={ref} className="relative min-w-[170px]">
      <button onClick={() => setOpen(p => !p)} className="text-left w-full group focus:outline-none">
        <p className="text-base font-black text-slate-800 leading-none tracking-tight tabular-nums">
          Rs.{total.toLocaleString("en-IN")}
        </p>

        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            ₹{rec.amountPaid.toLocaleString("en-IN")} paid
          </span>
          {rem > 0 ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              ₹{rem.toLocaleString("en-IN")} due
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">✓ Cleared</span>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-2.5 w-40 h-2 bg-slate-100 rounded-full overflow-hidden group-hover:h-2.5 transition-all duration-200">
          <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width:`${pct}%`, background: barClr }} />
        </div>
        <div className="flex items-center justify-between w-40 mt-1">
          <span className={`text-[10px] font-bold ${pctClr}`}>{pct.toFixed(0)}% collected</span>
          <span className="text-[9px] text-slate-400 group-hover:text-slate-600 transition-colors underline underline-offset-2 decoration-dotted">history ↓</span>
        </div>
      </button>

      {/* Popover */}
      {open && (
        <div className="absolute left-0 top-full mt-2 z-50 w-72 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-slate-800 px-4 py-3 flex items-center justify-between">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-300">Payment Breakdown</p>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white text-xs font-bold transition-colors">✕</button>
          </div>
          <div className="p-4 space-y-4">
            {/* 3-row summary — no overflow */}
            <div className="rounded-xl border border-slate-100 overflow-hidden divide-y divide-slate-100">
              {[
                { label:"Total", val:`₹${total.toLocaleString("en-IN")}`,           lclr:"text-slate-500",   vclr:"text-slate-800",   bg:"bg-slate-50" },
                { label:"Paid",  val:`₹${rec.amountPaid.toLocaleString("en-IN")}`,      lclr:"text-emerald-600", vclr:"text-emerald-700", bg:"bg-emerald-50" },
                { label:"Due",   val: rem>0 ? `₹${rem.toLocaleString("en-IN")}` : "—", lclr: rem>0?"text-amber-600":"text-slate-400", vclr: rem>0?"text-amber-700":"text-slate-300", bg: rem>0?"bg-amber-50":"bg-slate-50" },
              ].map(c=>(
                <div key={c.label} className={`flex items-center justify-between px-4 py-2.5 ${c.bg}`}>
                  <p className={`text-[10px] uppercase font-extrabold tracking-widest ${c.lclr}`}>{c.label}</p>
                  <p className={`text-sm font-black tabular-nums ${c.vclr}`}>{c.val}</p>
                </div>
              ))}
            </div>

            {/* Big bar */}
            <div>
              <div className="flex justify-between text-[10px] mb-1.5">
                <span className="text-slate-400 font-medium">Collection progress</span>
                <span className={`font-bold ${pctClr}`}>{pct.toFixed(0)}%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width:`${pct}%`, background: barClr }} />
              </div>
            </div>

            {/* kW */}
            {rec.projectKw > 0 && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
                <span className="text-base">☀️</span>
                <div>
                  <p className="text-[10px] font-bold text-amber-700">System Size</p>
                  <p className="text-sm font-black text-amber-800">{rec.projectKw} kW</p>
                </div>
              </div>
            )}

            {/* History */}
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">Transactions</p>
              {rec.paymentHistory.length === 0 ? (
                <div className="text-center py-4 text-slate-400">
                  <p className="text-2xl mb-1">💳</p>
                  <p className="text-xs italic">No transactions recorded yet.</p>
                </div>
              ) : (
                <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                  {rec.paymentHistory.map((h, i) => (
                    <li key={i} className="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-[9px] font-black text-emerald-700 shrink-0">{i+1}</div>
                        <div>
                          <p className="text-[11px] font-semibold text-slate-700">
                            {new Date(h.paidAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
                          </p>
                          <p className="text-[9px] text-slate-400">{h.note || "Payment received"}</p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-emerald-600">+₹{h.amount.toLocaleString("en-IN")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Invoice / Edit Modal ──────────────────────────
function InvoiceModal({
  query, existing, onSave, onClose,
}: {
  query: Query;
  existing?: PaymentRecord;
  onSave: (rec: PaymentRecord) => void;
  onClose: () => void;
}) {
  // Tabs: "setup" = set amount/gst/kW | "payment" = add partial payment
  const [tab, setTab]           = useState<"setup"|"payment">(existing ? "payment" : "setup");
  // Default GST-included for Residential, excluded for everything else
  const isResidential = query.projectType.toLowerCase() === "residential";
  const defaultGstIncluded = isResidential;
  const [gstIncluded, setGstIncluded] = useState<boolean>(existing?.gstIncluded ?? defaultGstIncluded);
  const [amount,  setAmount]    = useState(existing ? String(existing.amount) : "");
  const [gst,     setGst]       = useState(existing ? String(existing.gstRate) : "8.9");
  const [kw,      setKw]        = useState<number>(existing?.projectKw ?? 0);
  const [customKw,setCustomKw]  = useState(existing?.projectKw && !KW_OPTIONS.includes(existing.projectKw) ? String(existing.projectKw) : "");
  const [perWatt, setPerWatt]   = useState(existing?.perWattPrice ? String(existing.perWattPrice) : "");
  const [partAmt, setPartAmt]   = useState("");
  const [partNote,setPartNote]  = useState("");

  const finalKw   = customKw ? (parseFloat(customKw)||0) : kw;
  // Auto-calculate amount from per-watt price (only for commercial > 23kW)
  const usePerWatt = !isResidential && finalKw > 23 && perWatt !== "";
  const calculatedAmount = usePerWatt ? Math.round(parseFloat(perWatt) * finalKw * 1000) : 0;
  const numAmount = usePerWatt ? calculatedAmount : (parseFloat(amount) || 0);
  const numGst    = parseFloat(gst)    || 8.9;

  // Compute display values (GST inclusive vs exclusive)
  const subtotalCalc = gstIncluded
    ? Math.round(numAmount - numAmount / (1 + numGst / 100))
    : numAmount;
  const gstCalc = gstIncluded
    ? numAmount - subtotalCalc
    : Math.round(numAmount * (numGst / 100));
  const totalCalc = gstIncluded ? numAmount : numAmount + gstCalc;
  const rem       = existing ? remaining(existing) : 0;

  const handleSetup = () => {
    if (!numAmount || numAmount <= 0) return;
    const invoiceNo = existing?.invoiceNo ?? `RDT-${Date.now().toString().slice(-6)}`;
    const rec: PaymentRecord = {
      queryId:        query._id,
      amount:         numAmount,
      amountPaid:     existing?.amountPaid ?? 0,
      paymentHistory: existing?.paymentHistory ?? [],
      paid:           existing?.paid ?? false,
      paidAt:         existing?.paidAt,
      invoiceNo,
      gstRate:        numGst,
      gstIncluded,
      projectKw:      finalKw,
      perWattPrice:   usePerWatt ? parseFloat(perWatt) : undefined,
    };
    onSave(rec);
  };

  const handlePayment = () => {
    if (!existing) return;
    const p = parseFloat(partAmt);
    if (!p || p <= 0 || p > rem) return;
    const newHistory: PaymentHistory[] = [...existing.paymentHistory, { amount: p, paidAt: new Date().toISOString(), note: partNote || undefined }];
    const newPaid  = existing.amountPaid + p;
    const rec: PaymentRecord = {
      ...existing,
      amountPaid:     newPaid,
      paymentHistory: newHistory,
      paid:           newPaid >= existing.amount,
      paidAt:         newPaid >= existing.amount ? new Date().toISOString() : existing.paidAt,
    };
    onSave(rec);
  };

  const handleFullPayment = () => {
    if (!existing) return;
    const balance = remaining(existing);
    if (balance <= 0) return;
    const newHistory: PaymentHistory[] = [...existing.paymentHistory, { amount: balance, paidAt: new Date().toISOString(), note: "Full payment received" }];
    const rec: PaymentRecord = {
      ...existing,
      amountPaid:     existing.amount,
      paymentHistory: newHistory,
      paid:           true,
      paidAt:         new Date().toISOString(),
    };
    onSave(rec);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              {existing ? "Manage Invoice" : "New Invoice"}
            </p>
            <h2 className="text-white font-bold">{query.name}</h2>
            {existing && (
              <p className="text-[10px] text-amber-400 mt-0.5">#{existing.invoiceNo}</p>
            )}
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-500 text-white flex items-center justify-center font-bold transition-colors">✕</button>
        </div>

        {/* Tabs (only when editing existing) */}
        {existing && (
          <div className="flex border-b border-slate-100">
            {([
              { id:"setup",   label:"⚙️ Edit Project" },
              { id:"payment", label:"💰 Add Payment" },
            ] as const).map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 py-2.5 text-xs font-bold transition-colors ${
                  tab===t.id
                    ? "text-amber-600 border-b-2 border-amber-500 bg-amber-50/50"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >{t.label}</button>
            ))}
          </div>
        )}

        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">

          {/* ── SETUP TAB ── */}
          {tab === "setup" && (
            <>
              {/* Project Type display + GST-mode toggle */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Project Type</p>
                  <p className="text-sm font-bold text-slate-800">{query.projectType}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">GST Mode</p>
                  <p className={`text-sm font-bold ${gstIncluded ? "text-emerald-600" : "text-amber-600"}`}>
                    {gstIncluded ? "Included in price" : "Added on top"}
                  </p>
                </div>
              </div>

              {/* kW selector — first, since per-watt depends on it */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">
                  Solar System Size ☀️
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={customKw ? "custom" : (kw || "")}
                    onChange={(e) => {
                      if (e.target.value === "custom") { setCustomKw(""); setKw(0); }
                      else { setKw(Number(e.target.value)); setCustomKw(""); }
                    }}
                    data-testid="invoice-kw-select"
                    className="px-3 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-amber-400 text-sm font-bold text-slate-700 bg-white transition-colors"
                  >
                    <option value="">Select kW</option>
                    {KW_OPTIONS.map(k => (
                      <option key={k} value={k}>{k} kW</option>
                    ))}
                    <option value="custom">Custom kW…</option>
                  </select>
                  {(customKw !== "" || (!kw && customKw !== "")) && (
                    <div className="relative">
                      <input
                        type="number" min="0" step="0.5" placeholder="e.g. 7.5"
                        value={customKw}
                        onChange={(e) => setCustomKw(e.target.value)}
                        data-testid="invoice-kw-custom"
                        className="w-full pr-8 pl-3 py-2.5 border border-amber-300 rounded-xl outline-none focus:border-amber-500 text-sm font-bold text-slate-800 transition-colors"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">kW</span>
                    </div>
                  )}
                </div>
                {finalKw > 0 && (
                  <p className="text-xs text-amber-600 font-bold mt-1.5">
                    ☀️ {finalKw} kW selected
                    {!isResidential && finalKw > 23 && (
                      <span className="ml-2 text-violet-600">— per-watt pricing enabled</span>
                    )}
                  </p>
                )}
              </div>

              {/* Per-watt input (only commercial+ when kW > 23) */}
              {!isResidential && finalKw > 23 && (
                <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">
                    💡 Custom per-watt pricing (above 23 kW)
                  </p>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-violet-400 font-bold">₹</span>
                    <input
                      type="number" min="0" step="0.01" placeholder="e.g. 55.00"
                      value={perWatt}
                      onChange={(e) => setPerWatt(e.target.value)}
                      data-testid="invoice-per-watt-input"
                      className="w-full pl-8 pr-16 py-2.5 border border-violet-300 rounded-xl outline-none focus:border-violet-500 text-base font-bold text-slate-800 transition-colors bg-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-violet-500 text-xs font-bold">/ Watt</span>
                  </div>
                  {perWatt && finalKw > 0 && (
                    <p className="text-xs text-slate-700 font-medium">
                      = ₹{parseFloat(perWatt)} × {finalKw} kW × 1000 W ={" "}
                      <span className="font-black text-violet-700">
                        ₹{calculatedAmount.toLocaleString("en-IN")}
                      </span>
                    </p>
                  )}
                </div>
              )}

              {/* Project amount (manual entry, hidden when per-watt is active) */}
              {!usePerWatt && (
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">
                    Project {gstIncluded ? "Price (incl. GST)" : "Cost (excl. GST)"} (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                    <input
                      type="number" min="0" placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      data-testid="invoice-amount-input"
                      className="w-full pl-8 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-amber-400 text-lg font-bold text-slate-800 transition-colors"
                      autoFocus={!existing}
                    />
                  </div>
                </div>
              )}

              {/* GST */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">
                  GST Rate (%)
                </label>
                <div className="grid grid-cols-[1fr,auto] gap-2">
                  <div className="relative">
                    <input
                      type="number" min="0" max="100" step="0.1" placeholder="8.9"
                      value={gst}
                      onChange={(e) => setGst(e.target.value)}
                      data-testid="invoice-gst-input"
                      className="w-full pr-8 pl-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-amber-400 text-sm font-bold text-slate-800 transition-colors"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">%</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGstIncluded((p) => !p)}
                    data-testid="invoice-gst-toggle"
                    className={`px-3 py-2.5 text-xs font-bold rounded-xl border transition-colors whitespace-nowrap ${
                      gstIncluded
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                        : "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100"
                    }`}
                  >
                    {gstIncluded ? "incl." : "excl."}
                  </button>
                </div>
              </div>

              {/* Live breakdown preview */}
              {numAmount > 0 && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 space-y-2 text-xs">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">
                    Invoice Preview {gstIncluded && <span className="text-emerald-600 normal-case">(GST included)</span>}
                  </p>
                  {[
                    ["Project Cost",     `₹${subtotalCalc.toLocaleString("en-IN")}`],
                    [`GST (${numGst}%)${gstIncluded ? " incl." : ""}`, `₹${gstCalc.toLocaleString("en-IN")}`],
                    ["Customer Pays",    `₹${totalCalc.toLocaleString("en-IN")}`],
                    ["System Size",      finalKw ? `${finalKw} kW${usePerWatt ? ` @ ₹${perWatt}/W` : ""}` : "Not set"],
                  ].map(([l,v]) => (
                    <div key={l} className="flex justify-between">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${l==="Customer Pays"?"text-amber-600":"text-slate-700"}`}>{v}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
                <button
                  onClick={handleSetup}
                  disabled={!numAmount || numAmount <= 0}
                  data-testid="invoice-save-btn"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors"
                >
                  💾 Save Project Cost
                </button>
              </div>
              <p className="text-[10px] text-slate-400 text-center -mt-1">
                Invoice PDF will be available via the &quot;⬇ PDF&quot; button after saving.
              </p>
            </>
          )}

          {/* ── PAYMENT TAB ── */}
          {tab === "payment" && existing && (
            <>
              {/* Summary — stacked rows to avoid overflow */}
              <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                {[
                  { l:"Total", v:`₹${existing.amount.toLocaleString("en-IN")}`,     bg:"bg-slate-50",   lclr:"text-slate-500",   vclr:"text-slate-800"   },
                  { l:"Paid",  v:`₹${existing.amountPaid.toLocaleString("en-IN")}`, bg:"bg-emerald-50", lclr:"text-emerald-600", vclr:"text-emerald-700" },
                  { l:"Due",   v:`₹${rem.toLocaleString("en-IN")}`,                 bg: rem>0?"bg-amber-50":"bg-slate-50", lclr: rem>0?"text-amber-600":"text-slate-400", vclr: rem>0?"text-amber-700":"text-slate-300" },
                ].map(c=>(
                  <div key={c.l} className={`flex items-center justify-between px-4 py-2.5 ${c.bg}`}>
                    <p className={`text-[10px] uppercase font-extrabold tracking-widest ${c.lclr}`}>{c.l}</p>
                    <p className={`text-sm font-black tabular-nums ${c.vclr}`}>{c.v}</p>
                  </div>
                ))}
              </div>

              {/* kW display */}
              {existing.projectKw > 0 && (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
                  <span className="text-lg">☀️</span>
                  <p className="text-sm font-black text-amber-800">{existing.projectKw} kW system</p>
                </div>
              )}

              {rem <= 0 ? (
                <div className="text-center py-4">
                  <p className="text-3xl mb-2">✅</p>
                  <p className="text-sm font-bold text-emerald-600">Fully paid — no balance remaining</p>
                </div>
              ) : (
                <>
                  {/* Full payment button */}
                  <button
                    onClick={handleFullPayment}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-black transition-colors flex items-center justify-center gap-2 shadow-sm shadow-emerald-200"
                  >
                    ✅ Mark Full Payment — ₹{rem.toLocaleString("en-IN")} received
                  </button>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-xs text-slate-400 font-medium">or enter partial amount</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  {/* Partial amount */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Amount Received (₹)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <input
                        type="number" min="0" max={rem} placeholder="0.00"
                        value={partAmt}
                        onChange={(e) => setPartAmt(e.target.value)}
                        className="w-full pl-8 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-amber-400 text-lg font-bold text-slate-800 transition-colors"
                        autoFocus
                      />
                    </div>
                    {parseFloat(partAmt) > rem && (
                      <p className="text-xs text-red-500 mt-1">⚠ Exceeds remaining balance of ₹{rem.toLocaleString("en-IN")}</p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Note (optional)</label>
                    <input
                      type="text" placeholder="e.g. Advance, Milestone 1, Final…"
                      value={partNote}
                      onChange={(e) => setPartNote(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-amber-400 text-sm text-slate-800 transition-colors"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-1">
                <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
                {rem > 0 && (
                  <button
                    onClick={handlePayment}
                    disabled={!partAmt || parseFloat(partAmt) <= 0 || parseFloat(partAmt) > rem}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors"
                  >
                    💰 Record Payment
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── UPI Payment Modal ──────────────────────────────────
function UpiModal({ query, payment, onClose }: { query: Query; payment: PaymentRecord; onClose: () => void; }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<{ upiUri: string; qrDataUrl: string; payeeId: string; payeeName: string; amount: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const due = remaining(payment);
  const amountToPay = due > 0 ? due : payment.amount;

  useEffect(() => {
    let cancelled = false;
    api.post("/payments/upi", {
      amount: amountToPay,
      invoiceNo: payment.invoiceNo,
      customerName: query.name,
    })
      .then((res) => { if (!cancelled) setData(res.data); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.error || "Failed to generate UPI link"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyUri = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.upiUri).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const copyId = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.payeeId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div
      data-testid="upi-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-violet-200 uppercase tracking-widest font-bold">Pay via UPI</p>
            <h2 className="text-white font-bold">{query.name}</h2>
            <p className="text-[10px] text-violet-200 mt-0.5">#{payment.invoiceNo}</p>
          </div>
          <button
            onClick={onClose}
            data-testid="upi-modal-close"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-500 text-white flex items-center justify-center font-bold transition-colors"
          >✕</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <div className="w-8 h-8 border-2 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
              <p className="text-sm text-slate-500">Generating UPI link…</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
              <p className="text-3xl mb-2">⚠️</p>
              <p className="text-sm text-red-600 font-medium" data-testid="upi-error">{error}</p>
            </div>
          ) : data ? (
            <>
              {/* Amount */}
              <div className="text-center bg-violet-50 border border-violet-100 rounded-xl py-4">
                <p className="text-[10px] uppercase tracking-widest text-violet-500 font-bold">Amount to Pay</p>
                <p className="text-3xl font-black text-violet-800 tabular-nums mt-1" data-testid="upi-amount">
                  ₹{data.amount.toLocaleString("en-IN")}
                </p>
                {due === 0 && (
                  <p className="text-[10px] text-emerald-600 font-bold mt-1">(Invoice already marked paid — full project amount)</p>
                )}
              </div>

              {/* QR */}
              <div className="flex flex-col items-center gap-2 py-2">
                <img
                  src={data.qrDataUrl}
                  alt="UPI QR Code"
                  data-testid="upi-qr-image"
                  className="w-56 h-56 rounded-xl border-2 border-slate-200 shadow-sm"
                />
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Scan with any UPI app
                </p>
                <div className="flex items-center gap-2 mt-1">
                  {["GPay", "PhonePe", "Paytm", "BHIM"].map((a) => (
                    <span
                      key={a}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200"
                    >{a}</span>
                  ))}
                </div>
              </div>

              {/* Payee details */}
              <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50">
                  <p className="text-slate-500 font-medium">Pay to</p>
                  <p className="font-bold text-slate-800" data-testid="upi-payee-name">{data.payeeName}</p>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5">
                  <p className="text-slate-500 font-medium">UPI ID</p>
                  <button
                    onClick={copyId}
                    data-testid="upi-copy-id"
                    className="font-mono font-bold text-slate-700 hover:text-violet-600 transition-colors"
                    title="Click to copy"
                  >{data.payeeId} 📋</button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2">
                <a
                  href={data.upiUri}
                  data-testid="upi-open-app-btn"
                  className="block w-full text-center py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white text-sm font-black transition-colors shadow-sm shadow-violet-200"
                >
                  📱 Open in UPI App
                </a>
                <button
                  onClick={copyUri}
                  data-testid="upi-copy-link-btn"
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors"
                >
                  {copied ? "✓ Copied!" : "📋 Copy Payment Link"}
                </button>
                {(() => {
                  const publicUrl = `${window.location.origin}/pay?inv=${encodeURIComponent(payment.invoiceNo)}&amount=${amountToPay}&name=${encodeURIComponent(query.name)}`;
                  const waMsg = encodeURIComponent(
                    `Hi ${query.name}, here is your invoice payment link from Ratandeep Traders:\n\nInvoice: #${payment.invoiceNo}\nAmount: ₹${amountToPay.toLocaleString("en-IN")}\n\n${publicUrl}\n\nOpen this link on your phone to pay via UPI (GPay/PhonePe/Paytm).`
                  );
                  const phone = (query.phone || "").replace(/\D/g, "");
                  const waHref = phone
                    ? `https://wa.me/91${phone}?text=${waMsg}`
                    : `https://wa.me/?text=${waMsg}`;
                  return (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="upi-share-whatsapp-btn"
                      className="w-full text-center py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      💬 Share Pay Link via WhatsApp
                    </a>
                  );
                })()}
              </div>

              <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                Customer can pay by:&nbsp;
                <strong className="text-slate-600">scanning the QR</strong>,&nbsp;
                <strong className="text-slate-600">tapping the link</strong> in WhatsApp/email,&nbsp;or via the&nbsp;
                <strong className="text-slate-600">UPI ID</strong>.
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ── Email Modal ────────────────────────────────────────
function EmailModal({ query, payment, onClose, onSent }: { query: Query; payment: PaymentRecord; onClose: () => void; onSent: () => void; }) {
  const [sending, setSending] = useState(false);
  const [note,    setNote]    = useState("");

  const handleSend = async () => {
    setSending(true);
    try {
      const blob = await buildAndDownloadPDF(query, payment, true) as Blob;
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(blob);
      });
      await api.post("/payments/send-invoice-email", {
        to: query.email, customerName: query.name,
        invoiceNo: payment.invoiceNo, amount: payment.amount, note, pdfBase64: base64,
      });
      onSent();
    } catch {
      const sub  = encodeURIComponent(`Invoice #${payment.invoiceNo} — Ratandeep Traders`);
      const body = encodeURIComponent(`Dear ${query.name},\n\nPlease find your invoice attached.\n\nInvoice: #${payment.invoiceNo}\nAmount: Rs.${payment.amount.toLocaleString("en-IN")}\n\n${note}\n\nRegards,\nRatandeep Traders`);
      window.open(`mailto:${query.email}?subject=${sub}&body=${body}`);
      onSent();
    } finally { setSending(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4" onClick={(e)=>{if(e.target===e.currentTarget)onClose();}}>
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-sky-900 to-blue-800 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-sky-300 uppercase tracking-widest font-bold">Send Invoice via Email</p>
            <h2 className="text-white font-bold">{query.name}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-500 text-white flex items-center justify-center font-bold transition-colors">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="bg-sky-50 border border-sky-100 rounded-xl p-3 text-xs space-y-1">
            <p><span className="font-bold text-sky-800">To:</span> <span className="text-sky-700">{query.email}</span></p>
            <p><span className="font-bold text-sky-800">Invoice:</span> <span className="text-sky-700">#{payment.invoiceNo}</span></p>
            <p><span className="font-bold text-sky-800">Amount:</span> <span className="text-sky-700">Rs.{payment.amount.toLocaleString("en-IN")}</span></p>
            {payment.projectKw > 0 && <p><span className="font-bold text-sky-800">System:</span> <span className="text-sky-700">{payment.projectKw} kW</span></p>}
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Additional Note (optional)</label>
            <textarea rows={2} placeholder="e.g. Please process payment at your earliest convenience." value={note} onChange={(e)=>setNote(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-sky-400 resize-none transition-colors" />
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
            <button onClick={handleSend} disabled={sending} className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2">
              {sending ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Sending…</> : "✉ Send Invoice"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────
export default function AdminPayment() {
  const [queries,      setQueries]    = useState<Query[]>([]);
  const [loading,      setLoading]    = useState(true);
  const [payments,     setPayments]   = useState<Record<string, PaymentRecord>>({});
  const [modalQuery,   setModalQuery] = useState<Query | null>(null);
  const [emailModal,   setEmailModal] = useState<Query | null>(null);
  const [upiModal,     setUpiModal]   = useState<Query | null>(null);
  const [filterStatus, setFilter]     = useState<"all"|"paid"|"partial"|"unpaid">("all");
  const [search,       setSearch]     = useState("");
  const { toast, showToast }          = useToast();

  useEffect(() => {
    api.get("/queries")
      .then((res) => {
        const resolved: Query[] = (res.data.data as Query[]).filter(
          (q) => ["new","resolved","contacted"].includes(q.status.toLowerCase())
        );
        setQueries(resolved);
      })
      .catch(() => showToast("Failed to load queries"))
      .finally(() => setLoading(false));

    const saved = localStorage.getItem("rdt_payments_v3");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Backfill `gstIncluded` flag for older records (default to false = excluded, original behavior)
        const safe: Record<string, PaymentRecord> = {};
        Object.entries(parsed).forEach(([id, rec]: [string, any]) => {
          safe[id] = { ...rec, gstIncluded: rec.gstIncluded ?? false };
        });
        setPayments(safe);
      } catch { /* ignore */ }
    } else {
      // Migrate from old keys
      const oldKey = localStorage.getItem("rdt_payments");
      if (oldKey) {
        try {
          const parsed = JSON.parse(oldKey);
          const migrated: Record<string, PaymentRecord> = {};
          Object.entries(parsed).forEach(([id, rec]: [string, any]) => {
            migrated[id] = {
              queryId:        id,
              amount:         rec.amount ?? 0,
              amountPaid:     rec.amountPaid ?? (rec.paid ? rec.amount : 0),
              paymentHistory: rec.paymentHistory ?? [],
              paid:           rec.paid ?? false,
              paidAt:         rec.paidAt,
              invoiceNo:      rec.invoiceNo ?? `RDT-${Date.now().toString().slice(-6)}`,
              gstRate:        rec.gstRate ?? 8.9,
              gstIncluded:    rec.gstIncluded ?? false,
              projectKw:      rec.projectKw ?? 0,
            };
          });
          setPayments(migrated);
          localStorage.setItem("rdt_payments_v3", JSON.stringify(migrated));
        } catch { /* ignore */ }
      }
    }
  }, []);

  const savePayments = (updated: Record<string, PaymentRecord>) => {
    setPayments(updated);
    localStorage.setItem("rdt_payments_v3", JSON.stringify(updated));
  };

  // Called when modal saves — no auto PDF download anymore
  const handleSave = (query: Query, rec: PaymentRecord) => {
    const updated = { ...payments, [query._id]: rec };
    savePayments(updated);
    setModalQuery(null);
    showToast("Saved ✓");
  };

  const getStatus = (q: Query) => {
    const rec = payments[q._id];
    if (!rec) return "unpaid";
    if (rec.paid || remaining(rec) === 0) return "paid";
    if (rec.amountPaid > 0) return "partial";
    return "unpaid";
  };

  const filtered = queries.filter((q) => {
    const matchSearch = q.name.toLowerCase().includes(search.toLowerCase()) ||
      q.projectType.toLowerCase().includes(search.toLowerCase());
    const s = getStatus(q);
    const matchFilter = filterStatus === "all" || s === filterStatus;
    return matchSearch && matchFilter;
  });

  // Total Project Value = potential revenue (sum of all invoices' grand totals)
  const totalProjectValue = Object.values(payments).reduce((s,p) => s + grandTotal(p), 0);
  const totalPaid         = Object.values(payments).reduce((s,p) => s + p.amountPaid, 0);
  const totalPending      = Object.values(payments).reduce((s,p) => s + remaining(p), 0);
  // "Billed" = invoices where money has actually started coming in
  const billedCount       = Object.values(payments).filter(p => p.amountPaid > 0).length;
  const invoiceCount      = Object.keys(payments).length;

  const STATUS_PILL: Record<string,string> = {
    paid:    "bg-emerald-100 text-emerald-700 border-emerald-200",
    partial: "bg-amber-100 text-amber-700 border-amber-200",
    unpaid:  "bg-slate-100 text-slate-500 border-slate-200",
  };
  const STATUS_DOT: Record<string,string> = {
    paid:"bg-emerald-500", partial:"bg-amber-400", unpaid:"bg-slate-400",
  };

  return (
    <>
      <style>{`
        @keyframes kpi-in { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .kpi-card{animation:kpi-in 0.35s ease both}
        .kpi-card:nth-child(1){animation-delay:.04s}
        .kpi-card:nth-child(2){animation-delay:.08s}
        .kpi-card:nth-child(3){animation-delay:.12s}
        .kpi-card:nth-child(4){animation-delay:.16s}
      `}</style>

      <div className="space-y-5">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label:"Total Project Value", value:`Rs.${totalProjectValue.toLocaleString("en-IN")}`,  icon:"💼", grad:"from-slate-800 to-slate-700",   muted:"text-slate-400"   },
            { label:"Amount Received",     value:`Rs.${totalPaid.toLocaleString("en-IN")}`,    icon:"✅", grad:"from-emerald-600 to-green-500",  muted:"text-emerald-100" },
            { label:"Pending Balance",     value:`Rs.${totalPending.toLocaleString("en-IN")}`, icon:"⏳", grad:"from-amber-500 to-yellow-400",   muted:"text-amber-100"   },
            { label:"Billed (paid started)", value:`${billedCount} / ${invoiceCount}`,        icon:"🧾", grad:"from-sky-600 to-blue-500",       muted:"text-sky-100"     },
          ].map((s) => (
            <div key={s.label} className={`kpi-card relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.grad} p-5 shadow-sm`}>
              <span className="pointer-events-none absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
              <span className="pointer-events-none absolute -bottom-5 -right-1 w-14 h-14 rounded-full bg-white/5" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-extrabold uppercase tracking-[0.18em] ${s.muted}`}>{s.label}</span>
                  <span className="text-xl">{s.icon}</span>
                </div>
                <div className="text-3xl font-black text-white tabular-nums">{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Toolbar */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 flex-wrap">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Payment Transactions</h2>
              <p className="text-xs text-slate-400 mt-0.5">All queries — set project cost, track payments, generate invoices</p>
            </div>
            <div className="ml-auto flex items-center gap-3 flex-wrap">
              <input
                type="text" placeholder="Search name or project…"
                value={search} onChange={(e) => setSearch(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors min-w-[180px]"
              />
              <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                {(["all","paid","partial","unpaid"] as const).map((f) => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all capitalize ${filterStatus===f?"bg-white text-slate-800 shadow-sm":"text-slate-500 hover:text-slate-700"}`}
                  >{f}</button>
                ))}
              </div>
              <span className="text-xs text-slate-400 whitespace-nowrap">{filtered.length} records</span>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-20 gap-2 text-slate-400 text-sm">
              <div className="w-5 h-5 border-2 border-slate-200 border-t-amber-400 rounded-full animate-spin" />Loading…
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-2 text-slate-300">
              <span className="text-4xl">🧾</span>
              <p className="text-sm font-medium">No projects found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                    <th className="px-4 py-3 text-left font-medium">Invoice</th>
                    <th className="px-4 py-3 text-left font-medium">Customer</th>
                    <th className="px-4 py-3 text-left font-medium">Project · kW</th>
                    <th className="px-4 py-3 text-left font-medium">Amount & Progress</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((q) => {
                    const rec    = payments[q._id];
                    const status = getStatus(q);

                    return (
                      <tr key={q._id} className="hover:bg-slate-50/70 transition-colors">

                        {/* Invoice no */}
                        <td className="px-4 py-4">
                          {rec ? (
                            <div>
                              <p className="text-xs font-bold text-slate-600 font-mono">#{rec.invoiceNo}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                {new Date(q.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-300 italic">Not issued</span>
                          )}
                        </td>

                        {/* Customer */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center text-white text-xs font-black">
                              {q.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{q.name}</p>
                              <p className="text-[10px] text-slate-400">{q.email}</p>
                              <p className="text-[10px] text-slate-400">{q.phone}</p>
                            </div>
                          </div>
                        </td>

                        {/* Project + kW */}
                        <td className="px-4 py-4">
                          <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-semibold whitespace-nowrap block w-fit mb-1">
                            {q.projectType}
                          </span>
                          {rec?.projectKw > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              ☀️ {rec.projectKw} kW
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-300 italic">kW not set</span>
                          )}
                        </td>

                        {/* Amount + progress */}
                        <td className="px-4 py-4">
                          {rec ? (
                            <AmountCell rec={rec} />
                          ) : (
                            <button
                              onClick={() => setModalQuery(q)}
                              className="text-xs text-amber-600 font-bold hover:underline"
                            >
                              + Set project cost
                            </button>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border capitalize ${STATUS_PILL[status]}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[status]}`} />
                            {status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1.5">
                            <button
                              onClick={() => setModalQuery(q)}
                              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold transition-colors shadow-sm shadow-amber-100 whitespace-nowrap"
                            >
                              🧾 {rec ? "Manage" : "Generate Invoice"}
                            </button>

                            {rec && (
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => buildAndDownloadPDF(q, rec).catch(()=>showToast("PDF error"))}
                                  className="flex-1 inline-flex items-center justify-center gap-1 text-xs px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold transition-colors whitespace-nowrap"
                                  title="Download PDF"
                                  data-testid={`download-pdf-btn-${q._id}`}
                                >⬇ PDF</button>
                                <button
                                  onClick={() => setEmailModal(q)}
                                  className="flex-1 inline-flex items-center justify-center gap-1 text-xs px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-600 font-semibold transition-colors whitespace-nowrap"
                                  title="Send via email"
                                  data-testid={`email-invoice-btn-${q._id}`}
                                >✉ Email</button>
                                <button
                                  onClick={() => setUpiModal(q)}
                                  className="flex-1 inline-flex items-center justify-center gap-1 text-xs px-2 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-600 font-semibold transition-colors whitespace-nowrap"
                                  title="Pay via UPI"
                                  data-testid={`upi-pay-btn-${q._id}`}
                                >📱 UPI</button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Invoice / Manage Modal */}
      {modalQuery && (
        <InvoiceModal
          query={modalQuery}
          existing={payments[modalQuery._id]}
          onSave={(rec) => handleSave(modalQuery, rec)}
          onClose={() => setModalQuery(null)}
        />
      )}

      {/* Email Modal */}
      {emailModal && payments[emailModal._id] && (
        <EmailModal
          query={emailModal}
          payment={payments[emailModal._id]}
          onClose={() => setEmailModal(null)}
          onSent={() => { setEmailModal(null); showToast("Invoice sent via email ✉"); }}
        />
      )}

      {/* UPI Pay Modal */}
      {upiModal && payments[upiModal._id] && (
        <UpiModal
          query={upiModal}
          payment={payments[upiModal._id]}
          onClose={() => setUpiModal(null)}
        />
      )}

      <Toast message={toast} />
    </>
  );
}