import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const limit = 20;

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
        type: "donation",
        id: d.id,
        name: d.donor?.display_name || "Anonymous",
        amount: parseFloat(d.amount.toString()),
        tx_hash: d.tx_hash,
        created_at: d.created_at.toISOString(),
      })),
      ...payouts.map((p) => ({
        type: "payout",
        id: p.id,
        name: p.application.father_name,
        amount: parseFloat(p.amount.toString()),
        tx_hash: p.tx_hash || "",
        category: p.application.category,
        receipt_id: p.id,
        created_at: p.created_at.toISOString(),
      })),
    ]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit);

    return NextResponse.json({ items, cursor: null });
  } catch (err) {
    console.error("GET /feed error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
