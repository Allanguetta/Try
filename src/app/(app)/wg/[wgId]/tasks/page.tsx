import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddTaskForm } from "@/components/tasks/add-task-form";
import { CompleteButton } from "@/components/tasks/complete-button";

export default async function TasksPage({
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
    include: {
      schedule: true,
      assignments: {
        where: { status: { in: ["PENDING", "OVERDUE"] } },
        include: {
          member: {
            include: {
              user: { select: { id: true, name: true, image: true } },
            },
          },
        },
        orderBy: { periodStart: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Tasks</h1>
        <p className="text-muted-foreground mt-1">
          Cleaning tasks for this WG
        </p>
      </div>

      {isAdmin && <AddTaskForm wgId={wgId} />}

      {tasks.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {tasks.map((task) => {
            const currentAssignment = task.assignments[0];
            const assignedUser = currentAssignment?.member?.user;
            const isMyTurn = currentAssignment?.member.userId === session.user!.id;

            return (
              <Card key={task.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      {task.icon && <span className="mr-2">{task.icon}</span>}
                      {task.name}
                    </CardTitle>
                    {task.schedule && (
                      <Badge variant="outline" className="text-xs">
                        {task.schedule.frequency}
                      </Badge>
                    )}
                  </div>
                  {task.description && (
                    <p className="text-sm text-muted-foreground">
                      {task.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  {currentAssignment ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {assignedUser?.image ? (
                          <img
                            src={assignedUser.image}
                            alt=""
                            className="h-6 w-6 rounded-full"
                          />
                        ) : (
                          <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                            {(assignedUser?.name || "?")[0].toUpperCase()}
                          </div>
                        )}
                        <span className="text-sm">
                          {isMyTurn ? "Your turn" : assignedUser?.name}
                        </span>
                        {currentAssignment.status === "OVERDUE" && (
                          <Badge variant="destructive" className="text-xs">
                            Overdue
                          </Badge>
                        )}
                      </div>
                      {isMyTurn && (
                        <CompleteButton
                          wgId={wgId}
                          assignmentId={currentAssignment.id}
                        />
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {task.schedule
                        ? "No current assignment"
                        : "No schedule set"}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No tasks yet.{" "}
            {isAdmin
              ? "Add your first cleaning task above!"
              : "Ask your WG admin to add tasks."}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
