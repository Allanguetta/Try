import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/push";
import { NextResponse } from "next/server";

export async function GET() {
  const now = new Date();
  let remindersSent = 0;
  let overdueMarked = 0;

  // Send reminders for pending assignments
  const pendingAssignments = await prisma.taskAssignment.findMany({
    where: { status: "PENDING" },
    include: {
      task: true,
      member: {
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  for (const assignment of pendingAssignments) {
    const periodEnd = new Date(assignment.periodEnd);

    if (periodEnd < now) {
      // Mark as overdue
      await prisma.taskAssignment.update({
        where: { id: assignment.id },
        data: { status: "OVERDUE" },
      });
      overdueMarked++;

      // Send overdue notification
      try {
        await notifyUser(assignment.member.userId, {
          title: "Overdue Task",
          body: `${assignment.task.icon || ""} ${assignment.task.name} cleaning is overdue!`,
          url: "/dashboard",
        });
      } catch {
        // Notification failure is non-critical
      }
    } else {
      // Send reminder if due within 24 hours
      const hoursUntilDue =
        (periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (hoursUntilDue <= 24) {
        try {
          await notifyUser(assignment.member.userId, {
            title: "Cleaning Reminder",
            body: `${assignment.task.icon || ""} ${assignment.task.name} is due today!`,
            url: "/dashboard",
          });
          remindersSent++;
        } catch {
          // Notification failure is non-critical
        }
      }
    }
  }

  return NextResponse.json({
    success: true,
    remindersSent,
    overdueMarked,
  });
}
