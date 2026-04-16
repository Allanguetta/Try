import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { joinWgSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = joinWgSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const wg = await prisma.wg.findUnique({
    where: { inviteCode: parsed.data.code },
  });

  if (!wg) {
    return NextResponse.json(
      { error: "Invalid invite code" },
      { status: 404 }
    );
  }

  // Check if already a member
  const existing = await prisma.wgMember.findUnique({
    where: {
      userId_wgId: {
        userId: session.user.id,
        wgId: wg.id,
      },
    },
  });

  if (existing) {
    return NextResponse.json({ wgId: wg.id, message: "Already a member" });
  }

  await prisma.wgMember.create({
    data: {
      userId: session.user.id,
      wgId: wg.id,
      role: "MEMBER",
    },
  });

  return NextResponse.json({ wgId: wg.id }, { status: 201 });
}
