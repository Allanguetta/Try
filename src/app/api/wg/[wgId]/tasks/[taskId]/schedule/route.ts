import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { setScheduleSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ wgId: string; taskId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { wgId, taskId } = await params;
  const member = await prisma.wgMember.findUnique({
    where: { userId_wgId: { userId: session.user.id, wgId } },
  });
  if (!member) {
    return NextResponse.json({ error: "Not a member" }, { status: 403 });
  }

  const schedule = await prisma.schedule.findUnique({
    where: { taskId },
  });

  return NextResponse.json(schedule);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ wgId: string; taskId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { wgId, taskId } = await params;
  const member = await prisma.wgMember.findUnique({
    where: { userId_wgId: { userId: session.user.id, wgId } },
  });
  if (!member || member.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = setScheduleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const schedule = await prisma.schedule.upsert({
    where: { taskId },
    update: {
      frequency: parsed.data.frequency,
      rotationOrder: parsed.data.rotationOrder,
      startDay: parsed.data.startDay,
    },
    create: {
      taskId,
      wgId,
      frequency: parsed.data.frequency,
      rotationOrder: parsed.data.rotationOrder,
      startDay: parsed.data.startDay,
      anchorDate: new Date(),
    },
  });

  return NextResponse.json(schedule);
}
