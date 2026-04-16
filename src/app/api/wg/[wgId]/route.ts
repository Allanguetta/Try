import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

async function requireMembership(wgId: string, userId: string) {
  const member = await prisma.wgMember.findUnique({
    where: { userId_wgId: { userId, wgId } },
  });
  return member;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ wgId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { wgId } = await params;
  const member = await requireMembership(wgId, session.user.id);
  if (!member) {
    return NextResponse.json({ error: "Not a member" }, { status: 403 });
  }

  const wg = await prisma.wg.findUnique({
    where: { id: wgId },
    include: {
      members: { include: { user: { select: { id: true, name: true, email: true, image: true } } } },
      tasks: { where: { isActive: true }, include: { schedule: true } },
    },
  });

  return NextResponse.json(wg);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ wgId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { wgId } = await params;
  const member = await requireMembership(wgId, session.user.id);
  if (!member || member.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const wg = await prisma.wg.update({
    where: { id: wgId },
    data: { name: body.name },
  });

  return NextResponse.json(wg);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ wgId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { wgId } = await params;
  const member = await requireMembership(wgId, session.user.id);
  if (!member || member.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  await prisma.wg.delete({ where: { id: wgId } });
  return NextResponse.json({ success: true });
}
