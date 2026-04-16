import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

export default async function HistoryPage({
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

  const completions = await prisma.taskCompletion.findMany({
    where: {
      assignment: { task: { wgId } },
    },
    include: {
      user: { select: { id: true, name: true, image: true } },
      assignment: {
        include: {
          task: { select: { name: true, icon: true } },
        },
      },
    },
    orderBy: { completedAt: "desc" },
    take: 50,
  });

  // Stats: count completions per user
  const stats = completions.reduce<Record<string, { name: string; image: string | null; count: number }>>(
    (acc, c) => {
      const key = c.user.id;
      if (!acc[key]) {
        acc[key] = { name: c.user.name || "Unknown", image: c.user.image, count: 0 };
      }
      acc[key].count++;
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">History</h1>
        <p className="text-muted-foreground mt-1">
          Completed cleaning tasks
        </p>
      </div>

      {/* Stats */}
      {Object.keys(stats).length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {Object.values(stats)
            .sort((a, b) => b.count - a.count)
            .map((s) => (
              <Card key={s.name}>
                <CardContent className="flex items-center gap-3 p-4">
                  {s.image ? (
                    <img src={s.image} alt="" className="h-8 w-8 rounded-full" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                      {s.name[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.count} task{s.count !== 1 ? "s" : ""} completed
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* Timeline */}
      {completions.length > 0 ? (
        <div className="space-y-3">
          {completions.map((c) => (
            <Card key={c.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{c.user.name}</span> completed{" "}
                    <span className="font-medium">
                      {c.assignment.task.icon && (
                        <span className="mr-1">{c.assignment.task.icon}</span>
                      )}
                      {c.assignment.task.name}
                    </span>
                  </p>
                  {c.note && (
                    <p className="text-xs text-muted-foreground mt-1">
                      &quot;{c.note}&quot;
                    </p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground shrink-0">
                  {new Date(c.completedAt).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No completed tasks yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
