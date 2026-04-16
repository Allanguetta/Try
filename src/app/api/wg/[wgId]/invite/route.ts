import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { createId } from "@paralleldrive/cuid2";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ wgId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { wgId } = await params;
  const member = await prisma.wgMember.findUnique({
    where: { userId_wgId: { userId: session.user.id, wgId } },
  });

  if (!member || member.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const wg = await prisma.wg.update({
    where: { id: wgId },
    data: { inviteCode: createId() },
  });

  return NextResponse.json({ inviteCode: wg.inviteCode });
}
