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
  const status = url.searchParams.get("status");
  const memberId = url.searchParams.get("memberId");

  const assignments = await prisma.taskAssignment.findMany({
    where: {
      task: { wgId },
      ...(status ? { status: status as "PENDING" | "COMPLETED" | "OVERDUE" | "SKIPPED" } : {}),
      ...(memberId ? { memberId } : {}),
    },
    include: {
      task: true,
      member: {
        include: { user: { select: { id: true, name: true, image: true } } },
      },
      completion: true,
    },
    orderBy: { periodStart: "desc" },
  });

  return NextResponse.json(assignments);
}
