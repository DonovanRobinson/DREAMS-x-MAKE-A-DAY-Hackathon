import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "../../../../lib/prisma";

const schema = z.object({
  tx_hash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  amount: z.number().positive(),
  donor_name: z.string().optional(),
  wallet_address: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    let donor = null;
    if (data.wallet_address) {
      donor = await prisma.donor.upsert({
        where: { wallet_address: data.wallet_address },
        update: {
          display_name: data.donor_name || undefined,
          total_donated: { increment: data.amount },
          donation_count: { increment: 1 },
        },
        create: {
          wallet_address: data.wallet_address,
          display_name: data.donor_name,
          total_donated: data.amount,
          donation_count: 1,
        },
      });
    }

    const donation = await prisma.donation.create({
      data: {
        tx_hash: data.tx_hash,
        amount: data.amount,
        donor_id: donor?.id,
        status: "pending",
      },
    });

    return NextResponse.json({ id: donation.id }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 });
    }
    console.error("POST /donations error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
