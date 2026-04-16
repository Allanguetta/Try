"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export function CompleteButton({
  wgId,
  assignmentId,
}: {
  wgId: string;
  assignmentId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleComplete() {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/wg/${wgId}/assignments/${assignmentId}/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );
      if (res.ok) {
        setDone(true);
        setTimeout(() => router.refresh(), 500);
      }
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <Button variant="outline" size="sm" disabled className="gap-1 text-green-600">
        <Check className="h-4 w-4" /> Done!
      </Button>
    );
  }

  return (
    <Button
      variant="default"
      size="sm"
      onClick={handleComplete}
      disabled={loading}
      className="gap-1"
    >
      <Check className="h-4 w-4" /> {loading ? "Saving..." : "Mark Done"}
    </Button>
  );
}
