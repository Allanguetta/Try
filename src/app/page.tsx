import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, CalendarCheck, Users, Bell, RotateCcw } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">WG Cleaner</span>
          </div>
          <Link href="/sign-in">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Fair cleaning schedules
            <br />
            <span className="text-primary">for shared apartments</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            No more arguments about whose turn it is. WG Cleaner automatically
            rotates cleaning tasks, sends reminders, and tracks who did what.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/sign-in">
              <Button size="lg" className="gap-2">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border bg-muted/50 py-24">
          <div className="container mx-auto px-4">
            <h2 className="text-center text-3xl font-bold mb-16">
              How it works
            </h2>
            <div className="grid gap-8 sm:grid-cols-3">
              <FeatureCard
                icon={<RotateCcw className="h-8 w-8 text-primary" />}
                title="Automatic Rotation"
                description="Tasks rotate fairly among all roommates. Weekly, biweekly, or monthly — you choose the schedule."
              />
              <FeatureCard
                icon={<Bell className="h-8 w-8 text-primary" />}
                title="Smart Reminders"
                description="Get notified when it's your turn. Overdue tasks trigger gentle nudges so nothing gets forgotten."
              />
              <FeatureCard
                icon={<Users className="h-8 w-8 text-primary" />}
                title="Easy to Join"
                description="Create your WG, share an invite link, and everyone's set up in seconds. Works on any device."
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <p>WG Cleaner — Keep your shared home clean, together.</p>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center text-center p-6 rounded-lg bg-background border border-border">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}
