import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { prisma } from "@/lib/prisma";

function verifyAlchemySignature(body: string, signature: string): boolean {
  const signingKey = process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;
  if (!signingKey) return false;
  const hmac = createHmac("sha256", signingKey);
  hmac.update(body);
  const digest = hmac.digest("hex");
  return digest === signature;
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-alchemy-signature") || "";

  if (!verifyAlchemySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  const txHash = event?.event?.data?.block?.transactions?.[0]?.hash;

  if (!txHash) return NextResponse.json({ ok: true });

  // Check if it's a donation
  const donation = await prisma.donation.findUnique({ where: { tx_hash: txHash } });
  if (donation && donation.status === "pending") {
    await prisma.donation.update({
      where: { tx_hash: txHash },
      data: { status: "confirmed" },
    });
  }

  // Check if it's a payout
  const payout = await prisma.payout.findUnique({ where: { tx_hash: txHash } });
  if (payout && payout.status === "pending") {
    await prisma.payout.update({
      where: { tx_hash: txHash },
      data: { status: "confirmed" },
    });
  }

  return NextResponse.json({ ok: true });
}
