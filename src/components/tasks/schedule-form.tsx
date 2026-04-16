"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface Member {
  id: string;
  name: string;
  image: string | null;
}

interface ScheduleFormProps {
  wgId: string;
  taskId: string;
  members: Member[];
  currentSchedule?: {
    frequency: string;
    rotationOrder: string[];
  };
}

export function ScheduleForm({
  wgId,
  taskId,
  members,
  currentSchedule,
}: ScheduleFormProps) {
  const router = useRouter();
  const [frequency, setFrequency] = useState(
    currentSchedule?.frequency || "WEEKLY"
  );
  const [rotationOrder, setRotationOrder] = useState<string[]>(
    currentSchedule?.rotationOrder || members.map((m) => m.id)
  );
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function moveUp(index: number) {
    if (index === 0) return;
    const newOrder = [...rotationOrder];
    [newOrder[index - 1], newOrder[index]] = [
      newOrder[index],
      newOrder[index - 1],
    ];
    setRotationOrder(newOrder);
  }

  function moveDown(index: number) {
    if (index === rotationOrder.length - 1) return;
    const newOrder = [...rotationOrder];
    [newOrder[index], newOrder[index + 1]] = [
      newOrder[index + 1],
      newOrder[index],
    ];
    setRotationOrder(newOrder);
  }

  async function handleSave() {
    setLoading(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/wg/${wgId}/tasks/${taskId}/schedule`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frequency, rotationOrder }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Frequency</Label>
        <Select value={frequency} onValueChange={setFrequency}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="WEEKLY">Weekly</SelectItem>
            <SelectItem value="BIWEEKLY">Biweekly</SelectItem>
            <SelectItem value="MONTHLY">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Rotation Order</Label>
        <div className="space-y-2">
          {rotationOrder.map((memberId, index) => {
            const member = members.find((m) => m.id === memberId);
            if (!member) return null;
            return (
              <div
                key={memberId}
                className="flex items-center gap-3 p-2 rounded-md border border-border"
              >
                <span className="text-sm text-muted-foreground w-6 text-center">
                  {index + 1}
                </span>
                {member.image ? (
                  <img
                    src={member.image}
                    alt=""
                    className="h-6 w-6 rounded-full"
                  />
                ) : (
                  <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                    {member.name[0].toUpperCase()}
                  </div>
                )}
                <span className="text-sm flex-1">{member.name}</span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveUp(index)}
                    disabled={index === 0}
                    className="text-xs px-2 py-1 rounded border border-border hover:bg-muted disabled:opacity-30"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    onClick={() => moveDown(index)}
                    disabled={index === rotationOrder.length - 1}
                    className="text-xs px-2 py-1 rounded border border-border hover:bg-muted disabled:opacity-30"
                  >
                    Down
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Button onClick={handleSave} disabled={loading}>
        {saved ? "Saved!" : loading ? "Saving..." : "Save Schedule"}
      </Button>
    </div>
  );
}
