import Link from "next/link";
import { prisma } from "../lib/prisma";
import { getPoolUSDCBalance } from "../lib/blockchain";
import { formatUSDC } from "../lib/utils";

async function getStats() {
  try {
    const [totalDonated, fathersHelped, poolBalance] = await Promise.all([
      prisma.donation.aggregate({ where: { status: "confirmed" }, _sum: { amount: true } }),
      prisma.payout.count({ where: { status: "confirmed" } }),
      getPoolUSDCBalance(),
    ]);
    return {
      totalDonated: totalDonated._sum.amount ? parseFloat(totalDonated._sum.amount.toString()) : 0,
      fathersHelped,
      poolBalance,
    };
  } catch {
    return { totalDonated: 0, fathersHelped: 0, poolBalance: 0 };
  }
}

export default async function HomePage() {
  const stats = await getStats();

  return (
    <div>
      {/* Hero */}
      <section className="bg-[#1B4332] text-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block bg-[#52B788]/20 text-[#74C69D] text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
            🌱 Greensboro, NC · Built on Base
          </div>
          <h1 className="text-5xl md:text-6xl font-normal mb-6 leading-tight" style={{ fontFamily: "var(--font-serif, 'DM Serif Display', serif)" }}>
            Help fathers show up<br />for their children.
          </h1>
          <p className="text-xl text-white/70 mb-10 max-w-xl mx-auto">
            A transparent micro-grants fund for first-time fathers. Donations go directly on-chain. Every dollar tracked, every payout verified.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/donate"
              className="bg-[#52B788] hover:bg-[#3d9e6b] text-white font-semibold px-8 py-4 rounded-lg text-base transition-colors"
            >
              Donate USDC
            </Link>
            <Link
              href="/apply"
              className="border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-lg text-base transition-colors"
            >
              Apply for Aid
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#F1FFF6] py-16 px-4 border-b border-[#e2f5e9]">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <StatCard value={formatUSDC(stats.poolBalance)} label="Available in Pool" />
          <StatCard value={String(stats.fathersHelped)} label="Fathers Helped" />
          <StatCard value={formatUSDC(stats.totalDonated)} label="Total Donated" />
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <h2 className="text-4xl text-center mb-12 text-[#1B4332]" style={{ fontFamily: "var(--font-serif, 'DM Serif Display', serif)" }}>
          How It Works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { step: "1", title: "Donate USDC", desc: "Connect your wallet and send any amount to the shared pool on Base." },
            { step: "2", title: "Fathers Apply", desc: "First-time fathers submit a request explaining their need and wallet address." },
            { step: "3", title: "Admins Review", desc: "Our team reviews each request and approves within 24 hours." },
            { step: "4", title: "Funds Sent", desc: "Approved funds are sent directly to the father's wallet. Receipts verified onchain." },
          ].map((item) => (
            <div key={item.step} className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-[#1B4332] text-white flex items-center justify-center text-xl font-bold mb-4">
                {item.step}
              </div>
              <h3 className="text-lg font-semibold text-[#1B4332] mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#1B4332] text-white py-16 px-4 text-center">
        <h2 className="text-3xl mb-4" style={{ fontFamily: "var(--font-serif, 'DM Serif Display', serif)" }}>
          Ready to make a difference?
        </h2>
        <p className="text-white/70 mb-8">Every dollar helps a father be present for his child.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/donate" className="bg-[#52B788] hover:bg-[#3d9e6b] text-white font-semibold px-8 py-3.5 rounded-lg transition-colors">
            Donate Now
          </Link>
          <Link href="/feed" className="border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-3.5 rounded-lg transition-colors">
            See Impact Feed
          </Link>
        </div>
      </section>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-4xl font-bold text-[#1B4332] mb-1">{value}</div>
      <div className="text-sm text-gray-500 uppercase tracking-wide">{label}</div>
    </div>
  );
}
