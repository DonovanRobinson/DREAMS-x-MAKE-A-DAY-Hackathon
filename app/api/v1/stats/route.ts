import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getPoolUSDCBalance } from "../../../../lib/blockchain";

export async function GET() {
  try {
    const [totalDonated, fathersHelped, totalDeployed, poolBalance] = await Promise.all([
      prisma.donation.aggregate({ where: { status: "confirmed" }, _sum: { amount: true } }),
      prisma.payout.count({ where: { status: "confirmed" } }),
      prisma.payout.aggregate({ where: { status: "confirmed" }, _sum: { amount: true } }),
      getPoolUSDCBalance(),
    ]);

    return NextResponse.json({
      pool_balance: poolBalance,
      total_donated: totalDonated._sum.amount ? parseFloat(totalDonated._sum.amount.toString()) : 0,
      fathers_helped: fathersHelped,
      total_deployed: totalDeployed._sum.amount ? parseFloat(totalDeployed._sum.amount.toString()) : 0,
    });
  } catch (err) {
    console.error("GET /stats error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
