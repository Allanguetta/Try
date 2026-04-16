import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyInviteCode } from "@/components/wg/copy-invite-code";
import { WgSettingsForm } from "@/components/wg/wg-settings-form";

export default async function WgSettingsPage({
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
  if (!member || member.role !== "ADMIN") redirect(`/wg/${wgId}`);

  const wg = await prisma.wg.findUnique({
    where: { id: wgId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
        },
      },
    },
  });

  if (!wg) redirect("/dashboard");

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">WG Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your WG</p>
      </div>

      {/* Edit WG name */}
      <WgSettingsForm wgId={wgId} currentName={wg.name} />

      {/* Invite code */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Invite Code</CardTitle>
          <CardDescription>
            Share this code with new roommates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CopyInviteCode code={wg.inviteCode} />
        </CardContent>
      </Card>

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Members</CardTitle>
          <CardDescription>
            {wg.members.length} member{wg.members.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {wg.members.map((m) => (
            <div key={m.id} className="flex items-center gap-3">
              {m.user.image ? (
                <img
                  src={m.user.image}
                  alt=""
                  className="h-8 w-8 rounded-full"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                  {(m.user.name || m.user.email || "?")[0].toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {m.user.name || m.user.email}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {m.user.email}
                </p>
              </div>
              <Badge variant={m.role === "ADMIN" ? "default" : "secondary"}>
                {m.role}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
