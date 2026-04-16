"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Home, Plus, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AppShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top nav */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            <span className="font-bold">WG Cleaner</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">
              {user.name || user.email}
            </span>
            {user.image && (
              <img
                src={user.image}
                alt=""
                className="h-8 w-8 rounded-full"
              />
            )}
            <form action="/api/auth/signout" method="POST">
              <Button variant="ghost" size="icon" type="submit" title="Sign Out">
                <LogOut className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 container mx-auto px-4 py-6">{children}</main>

      {/* Bottom nav for mobile */}
      <nav className="sticky bottom-0 z-40 border-t border-border bg-background sm:hidden">
        <div className="flex items-center justify-around py-2">
          <NavLink href="/dashboard" icon={<Home className="h-5 w-5" />} label="Home" active={pathname === "/dashboard"} />
          <NavLink href="/wg/create" icon={<Plus className="h-5 w-5" />} label="New WG" active={pathname === "/wg/create"} />
          <NavLink href="/settings" icon={<Settings className="h-5 w-5" />} label="Settings" active={pathname === "/settings"} />
        </div>
      </nav>
    </div>
  );
}

function NavLink({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center gap-1 px-3 py-1 text-xs",
        active ? "text-primary" : "text-muted-foreground"
      )}
    >
      {icon}
      {label}
    </Link>
  );
}
