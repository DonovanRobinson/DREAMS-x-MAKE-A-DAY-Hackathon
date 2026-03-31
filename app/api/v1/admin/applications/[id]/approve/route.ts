import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { sendUSDC, getPoolUSDCBalance, getPoolETHBalance, checkGasAlert } from "@/lib/blockchain";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  const admin = token ? verifyToken(token) : null;
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const application = await prisma.application.findUnique({ where: { id } });
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (application.status !== "pending") {
    return NextResponse.json({ error: "Application is not pending" }, { status: 400 });
  }

  const amount = parseFloat(application.amount_requested.toString());

  // Check pool balance
  const poolBalance = await getPoolUSDCBalance();
  if (poolBalance < amount) {
    return NextResponse.json({ error: `Insufficient pool balance: $${poolBalance.toFixed(2)} available` }, { status: 400 });
  }

  // Gas alert check
  const ethBalance = await getPoolETHBalance();
  checkGasAlert(ethBalance);

  // Update status to approved first
  await prisma.application.update({
    where: { id },
    data: { status: "approved", reviewed_by: admin.email },
  });

  // Send USDC
  let txHash: `0x${string}`;
  try {
    txHash = await sendUSDC(application.wallet_address as `0x${string}`, amount);
  } catch (err) {
    // Revert to pending if TX fails
    await prisma.application.update({ where: { id }, data: { status: "pending" } });
    console.error("sendUSDC error:", err);
    return NextResponse.json({ error: "Failed to send USDC. Check pool wallet balance and ETH for gas." }, { status: 500 });
  }

  // Create payout record
  const payout = await prisma.payout.create({
    data: {
      application_id: id,
      recipient_wallet: application.wallet_address,
      amount: amount,
      tx_hash: txHash,
      status: "pending",
    },
  });

  // Mark application as paid
  await prisma.application.update({ where: { id }, data: { status: "paid" } });

  return NextResponse.json({ payout_id: payout.id, tx_hash: txHash });
}
