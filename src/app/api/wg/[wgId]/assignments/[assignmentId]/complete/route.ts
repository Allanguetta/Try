import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { completeTaskSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ wgId: string; assignmentId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { wgId, assignmentId } = await params;
  const member = await prisma.wgMember.findUnique({
    where: { userId_wgId: { userId: session.user.id, wgId } },
  });
  if (!member) {
    return NextResponse.json({ error: "Not a member" }, { status: 403 });
  }

  const assignment = await prisma.taskAssignment.findUnique({
    where: { id: assignmentId },
    include: { task: true },
  });

  if (!assignment || assignment.task.wgId !== wgId) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  if (assignment.status === "COMPLETED") {
    return NextResponse.json({ error: "Already completed" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = completeTaskSchema.safeParse(body);

  const [updatedAssignment] = await prisma.$transaction([
    prisma.taskAssignment.update({
      where: { id: assignmentId },
      data: { status: "COMPLETED" },
    }),
    prisma.taskCompletion.create({
      data: {
        assignmentId,
        userId: session.user.id,
        note: parsed.success ? parsed.data.note : undefined,
      },
    }),
  ]);

  return NextResponse.json(updatedAssignment);
}
