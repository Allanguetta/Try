import { CalendarCheck, WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <WifiOff className="h-16 w-16 text-muted-foreground mb-6" />
      <h1 className="text-2xl font-bold mb-2">You&apos;re offline</h1>
      <p className="text-muted-foreground max-w-sm">
        Your tasks will sync when you reconnect. Check your internet connection
        and try again.
      </p>
      <div className="mt-8 flex items-center gap-2 text-muted-foreground">
        <CalendarCheck className="h-5 w-5" />
        <span className="font-semibold">WG Cleaner</span>
      </div>
    </div>
  );
}
