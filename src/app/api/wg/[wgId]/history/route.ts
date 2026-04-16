import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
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
  if (!member) {
    return NextResponse.json({ error: "Not a member" }, { status: 403 });
  }

  const url = new URL(req.url);
  const memberId = url.searchParams.get("memberId");
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  const completions = await prisma.taskCompletion.findMany({
    where: {
      assignment: {
        task: { wgId },
        ...(memberId ? { memberId } : {}),
      },
      ...(from || to
        ? {
            completedAt: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    },
    include: {
      user: { select: { id: true, name: true, image: true } },
      assignment: {
        include: { task: { select: { name: true, icon: true } } },
      },
    },
    orderBy: { completedAt: "desc" },
    take: 50,
  });

  return NextResponse.json(completions);
}
