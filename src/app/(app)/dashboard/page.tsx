import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowRight, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { PushPrompt } from "@/components/notifications/push-prompt";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const memberships = await prisma.wgMember.findMany({
    where: { userId: session.user.id },
    include: {
      wg: true,
      assignments: {
        where: { status: { in: ["PENDING", "OVERDUE"] } },
        include: { task: true },
        orderBy: { periodEnd: "asc" },
      },
    },
  });

  const allAssignments = memberships.flatMap((m) => m.assignments);
  const pendingCount = allAssignments.filter((a) => a.status === "PENDING").length;
  const overdueCount = allAssignments.filter((a) => a.status === "OVERDUE").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {session.user.name?.split(" ")[0] || "there"}!
        </p>
      </div>

      <PushPrompt />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Clock className="h-5 w-5 text-blue-500" />}
          label="Pending Tasks"
          value={pendingCount}
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5 text-yellow-500" />}
          label="Overdue"
          value={overdueCount}
        />
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-green-500" />}
          label="My WGs"
          value={memberships.length}
        />
      </div>

      {/* Current Tasks */}
      {allAssignments.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Current Tasks</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {allAssignments.map((assignment) => {
              const wg = memberships.find((m) =>
                m.assignments.some((a) => a.id === assignment.id)
              )?.wg;
              return (
                <Card key={assignment.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">
                        {assignment.task.icon && (
                          <span className="mr-2">{assignment.task.icon}</span>
                        )}
                        {assignment.task.name}
                      </CardTitle>
                      <Badge
                        variant={
                          assignment.status === "OVERDUE"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {assignment.status}
                      </Badge>
                    </div>
                    <CardDescription>
                      {wg?.name} &middot; Due{" "}
                      {new Date(assignment.periodEnd).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href={`/wg/${wg?.id}/tasks`}>
                      <Button variant="outline" size="sm" className="gap-1">
                        View <ArrowRight className="h-3 w-3" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ) : memberships.length > 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No tasks assigned right now. Enjoy your free time!
          </CardContent>
        </Card>
      ) : null}

      {/* My WGs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">My WGs</h2>
          <div className="flex gap-2">
            <Link href="/wg/join">
              <Button variant="outline" size="sm">
                Join WG
              </Button>
            </Link>
            <Link href="/wg/create">
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" /> New WG
              </Button>
            </Link>
          </div>
        </div>
        {memberships.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {memberships.map((membership) => (
              <Link key={membership.wg.id} href={`/wg/${membership.wg.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardHeader>
                    <CardTitle className="text-base">
                      {membership.wg.name}
                    </CardTitle>
                    <CardDescription>
                      {membership.role === "ADMIN" ? "Admin" : "Member"}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              You haven&apos;t joined any WGs yet. Create one or join with an
              invite code!
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        {icon}
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
