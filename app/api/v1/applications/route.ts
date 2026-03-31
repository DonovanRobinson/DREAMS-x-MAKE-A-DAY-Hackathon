import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "../../../../lib/prisma";

const schema = z.object({
  father_name: z.string().min(2),
  wallet_address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  category: z.enum(["baby_supplies", "rent_utilities", "transportation", "work_tools", "medical_health", "groceries"]),
  amount_requested: z.number().min(25).max(150),
  reason: z.string().min(20).max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const application = await prisma.application.create({
      data: {
        father_name: data.father_name,
        wallet_address: data.wallet_address,
        category: data.category,
        amount_requested: data.amount_requested,
        reason: data.reason,
        status: "pending",
      },
    });

    return NextResponse.json({ id: application.id }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 });
    }
    console.error("POST /applications error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
