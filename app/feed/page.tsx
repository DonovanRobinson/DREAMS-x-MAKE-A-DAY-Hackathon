import { prisma } from "../../lib/prisma";
import { timeAgo, truncateAddress, formatUSDC } from "../../lib/utils";
import { BASESCAN_URL, CATEGORY_LABELS } from "../../lib/constants";

async function getFeedItems() {
  try {
    const [donations, payouts] = await Promise.all([
      prisma.donation.findMany({
        where: { status: "confirmed" },
        include: { donor: true },
        orderBy: { created_at: "desc" },
        take: 50,
      }),
      prisma.payout.findMany({
        where: { status: "confirmed" },
        include: { application: true },
        orderBy: { created_at: "desc" },
        take: 50,
      }),
    ]);

    const items = [
      ...donations.map((d) => ({
        type: "donation" as const,
        id: d.id,
        name: d.donor?.display_name || "Anonymous",
        amount: parseFloat(d.amount.toString()),
        tx_hash: d.tx_hash,
        created_at: d.created_at,
        category: null,
      })),
      ...payouts.map((p) => ({
        type: "payout" as const,
        id: p.id,
        name: p.application.father_name,
        amount: parseFloat(p.amount.toString()),
        tx_hash: p.tx_hash || "",
        created_at: p.created_at,
        category: p.application.category,
      })),
    ].sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

    return items;
  } catch {
    return [];
  }
}

export default async function FeedPage() {
  const items = await getFeedItems();

  return (
    <div className="max-w-2xl mx-auto py-16 px-4">
      <h1 className="text-4xl text-[#1B4332] mb-2" style={{ fontFamily: "var(--font-serif, serif)" }}>
        Impact Feed
      </h1>
      <p className="text-gray-500 mb-10">Every transaction verified onchain on Base.</p>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">🌱</div>
          <p>No activity yet. Be the first to donate!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-[#e2f5e9] p-4 flex items-start gap-4"
            >
              <div className="text-2xl mt-0.5">
                {item.type === "donation" ? "💚" : "➡️"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-semibold text-[#1B4332] text-sm">
                    {item.type === "donation"
                      ? `${item.name} donated ${formatUSDC(item.amount)}`
                      : `${item.name} received ${formatUSDC(item.amount)}`}
                  </span>
                  <span className="text-xs text-gray-400 shrink-0">{timeAgo(item.created_at)}</span>
                </div>
                {item.category && (
                  <span className="text-xs text-[#52B788] font-medium">
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                )}
                {item.tx_hash && (
                  <div className="mt-1">
                    <a
                      href={`${BASESCAN_URL}/tx/${item.tx_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#52B788] hover:underline font-mono"
                    >
                      {truncateAddress(item.tx_hash)} ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
