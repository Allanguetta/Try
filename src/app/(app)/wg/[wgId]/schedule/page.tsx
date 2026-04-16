import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScheduleForm } from "@/components/tasks/schedule-form";

export default async function SchedulePage({
  params,
}: {
  params: Promise<{ wgId: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const { wgId } = await params;

  const member = await prisma.wgMember.findUnique({
    where: { userId_wgId: { userId: session.user.id, wgId } },
  });
  if (!member) redirect("/dashboard");

  const isAdmin = member.role === "ADMIN";

  const tasks = await prisma.task.findMany({
    where: { wgId, isActive: true },
    include: { schedule: true },
    orderBy: { createdAt: "asc" },
  });

  const members = await prisma.wgMember.findMany({
    where: { wgId },
    include: {
      user: { select: { id: true, name: true, image: true } },
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Schedule</h1>
        <p className="text-muted-foreground mt-1">
          Configure rotation schedules for each task
        </p>
      </div>

      {tasks.length > 0 ? (
        <div className="space-y-6">
          {tasks.map((task) => (
            <Card key={task.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    {task.icon && <span className="mr-2">{task.icon}</span>}
                    {task.name}
                  </CardTitle>
                  {task.schedule ? (
                    <Badge variant="success">{task.schedule.frequency}</Badge>
                  ) : (
                    <Badge variant="outline">No schedule</Badge>
                  )}
                </div>
                {task.description && (
                  <CardDescription>{task.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {isAdmin ? (
                  <ScheduleForm
                    wgId={wgId}
                    taskId={task.id}
                    members={members.map((m) => ({
                      id: m.id,
                      name: m.user.name || m.user.id,
                      image: m.user.image,
                    }))}
                    currentSchedule={
                      task.schedule
                        ? {
                            frequency: task.schedule.frequency,
                            rotationOrder: task.schedule.rotationOrder,
                          }
                        : undefined
                    }
                  />
                ) : task.schedule ? (
                  <div className="text-sm text-muted-foreground">
                    Rotation: {task.schedule.frequency.toLowerCase()} among{" "}
                    {task.schedule.rotationOrder.length} members
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Ask your WG admin to set up a schedule.
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No tasks yet. Add tasks first, then configure their schedules.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
