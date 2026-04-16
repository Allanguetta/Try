import { prisma } from "@/lib/db";
import { getPeriodDates, getAssignedMemberId, advanceIndex } from "@/lib/rotation";
import { NextResponse } from "next/server";

export async function GET() {
  const schedules = await prisma.schedule.findMany({
    include: { task: true },
  });

  let created = 0;

  for (const schedule of schedules) {
    if (schedule.rotationOrder.length === 0) continue;

    const { periodStart, periodEnd } = getPeriodDates(
      schedule.frequency,
      schedule.anchorDate
    );

    // Check if assignment already exists for this period
    const existing = await prisma.taskAssignment.findFirst({
      where: {
        taskId: schedule.taskId,
        periodStart,
        periodEnd,
      },
    });

    if (existing) continue;

    const assignedMemberId = getAssignedMemberId(
      schedule.rotationOrder,
      schedule.currentIndex
    );

    // Verify the member still exists
    const memberExists = await prisma.wgMember.findUnique({
      where: { id: assignedMemberId },
    });

    if (!memberExists) continue;

    await prisma.$transaction([
      prisma.taskAssignment.create({
        data: {
          taskId: schedule.taskId,
          memberId: assignedMemberId,
          periodStart,
          periodEnd,
        },
      }),
      prisma.schedule.update({
        where: { id: schedule.id },
        data: {
          currentIndex: advanceIndex(
            schedule.currentIndex,
            schedule.rotationOrder
          ),
        },
      }),
    ]);

    created++;
  }

  return NextResponse.json({
    success: true,
    assignmentsCreated: created,
    schedulesProcessed: schedules.length,
  });
}
