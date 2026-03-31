import { notFound } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { BASESCAN_URL, CATEGORY_LABELS } from "../../../lib/constants";
import { formatUSDC, truncateAddress } from "../../../lib/utils";

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let payout;
  try {
    payout = await prisma.payout.findUnique({
      where: { id },
      include: { application: true },
    });
  } catch {
    return notFound();
  }

  if (!payout) return notFound();

  const app = payout.application;

  return (
    <div className="max-w-lg mx-auto py-16 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-[#e2f5e9] overflow-hidden">
        {/* Header */}
        <div className="bg-[#1B4332] text-white p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🧾</span>
            <h1 className="text-2xl font-normal" style={{ fontFamily: "var(--font-serif, serif)" }}>
              Verified Receipt
            </h1>
          </div>
          <p className="text-white/60 text-sm">Present Fathers Fund · Base Network</p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <Row label="Recipient" value={app.father_name} />
          <Row label="Category" value={CATEGORY_LABELS[app.category] || app.category} />
          <Row label="Amount" value={`${formatUSDC(parseFloat(payout.amount.toString()))} USDC`} />
          <Row label="Date" value={new Date(payout.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} />
          <Row label="Recipient Wallet" value={truncateAddress(payout.recipient_wallet)} mono />

          {payout.tx_hash && (
            <div>
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Transaction</div>
              <a
                href={`${BASESCAN_URL}/tx/${payout.tx_hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#52B788] hover:underline font-mono break-all"
              >
                {payout.tx_hash} ↗
              </a>
            </div>
          )}

          {payout.impact_note && (
            <div className="bg-[#F1FFF6] rounded-lg p-4">
              <div className="text-xs font-semibold text-[#1B4332] uppercase tracking-wide mb-1">Impact Note</div>
              <p className="text-sm text-gray-600 italic">"{payout.impact_note}"</p>
            </div>
          )}

          {/* Verified badge */}
          <div className="flex items-center gap-2 pt-2">
            <div className="w-5 h-5 rounded-full bg-[#52B788] flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-[#1B4332]">Verified on Base Network</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{label}</div>
      <div className={`text-sm text-[#1B4332] font-medium ${mono ? "font-mono" : ""}`}>{value}</div>
    </div>
  );
}
