import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardCopy, ListTodo, Calendar, History, Settings, Users } from "lucide-react";
import { CopyInviteCode } from "@/components/wg/copy-invite-code";

export default async function WgOverviewPage({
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

  const wg = await prisma.wg.findUnique({
    where: { id: wgId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
        },
      },
      tasks: { where: { isActive: true } },
    },
  });

  if (!wg) redirect("/dashboard");

  const isAdmin = member.role === "ADMIN";

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{wg.name}</h1>
          <p className="text-muted-foreground mt-1">
            {wg.members.length} member{wg.members.length !== 1 ? "s" : ""} &middot;{" "}
            {wg.tasks.length} task{wg.tasks.length !== 1 ? "s" : ""}
          </p>
        </div>
        {isAdmin && (
          <Link href={`/wg/${wgId}/settings`}>
            <Button variant="outline" size="sm" className="gap-1">
              <Settings className="h-4 w-4" /> Settings
            </Button>
          </Link>
        )}
      </div>

      {/* Invite Code */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ClipboardCopy className="h-4 w-4" />
            Invite Code
          </CardTitle>
          <CardDescription>
            Share this code with roommates so they can join your WG.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CopyInviteCode code={wg.inviteCode} />
        </CardContent>
      </Card>

      {/* Quick links */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href={`/wg/${wgId}/tasks`}>
          <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
            <CardContent className="flex items-center gap-3 p-4">
              <ListTodo className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Tasks</p>
                <p className="text-xs text-muted-foreground">
                  Manage cleaning tasks
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`/wg/${wgId}/schedule`}>
          <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
            <CardContent className="flex items-center gap-3 p-4">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Schedule</p>
                <p className="text-xs text-muted-foreground">
                  View rotation schedule
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`/wg/${wgId}/history`}>
          <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
            <CardContent className="flex items-center gap-3 p-4">
              <History className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">History</p>
                <p className="text-xs text-muted-foreground">
                  See who did what
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Members */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Users className="h-5 w-5" /> Members
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {wg.members.map((m) => (
            <Card key={m.id}>
              <CardContent className="flex items-center gap-3 p-4">
                {m.user.image ? (
                  <img
                    src={m.user.image}
                    alt=""
                    className="h-10 w-10 rounded-full"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                    {(m.user.name || m.user.email || "?")[0].toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {m.user.name || m.user.email}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {m.user.email}
                  </p>
                </div>
                <Badge variant={m.role === "ADMIN" ? "default" : "secondary"}>
                  {m.role}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
