import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const payout = await prisma.payout.findUnique({
      where: { id },
      include: { application: true },
    });
    if (!payout) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(payout);
  } catch (err) {
    console.error("GET /receipts error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
