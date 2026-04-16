import { ScheduleFrequency } from "@/generated/prisma";

export function getPeriodDates(
  frequency: ScheduleFrequency,
  anchorDate: Date,
  referenceDate: Date = new Date()
): { periodStart: Date; periodEnd: Date } {
  const anchor = new Date(anchorDate);
  const ref = new Date(referenceDate);

  // Reset times to midnight UTC
  anchor.setUTCHours(0, 0, 0, 0);
  ref.setUTCHours(0, 0, 0, 0);

  const msPerDay = 24 * 60 * 60 * 1000;
  const daysSinceAnchor = Math.floor(
    (ref.getTime() - anchor.getTime()) / msPerDay
  );

  let periodLengthDays: number;
  switch (frequency) {
    case "WEEKLY":
      periodLengthDays = 7;
      break;
    case "BIWEEKLY":
      periodLengthDays = 14;
      break;
    case "MONTHLY":
      periodLengthDays = 30;
      break;
  }

  const periodIndex = Math.floor(daysSinceAnchor / periodLengthDays);
  const periodStart = new Date(
    anchor.getTime() + periodIndex * periodLengthDays * msPerDay
  );
  const periodEnd = new Date(
    periodStart.getTime() + periodLengthDays * msPerDay
  );

  return { periodStart, periodEnd };
}

export function getAssignedMemberId(
  rotationOrder: string[],
  currentIndex: number
): string {
  return rotationOrder[currentIndex % rotationOrder.length];
}

export function advanceIndex(
  currentIndex: number,
  rotationOrder: string[]
): number {
  return (currentIndex + 1) % rotationOrder.length;
}

export function removeMemberFromRotation(
  rotationOrder: string[],
  currentIndex: number,
  memberIdToRemove: string
): { rotationOrder: string[]; currentIndex: number } {
  const idx = rotationOrder.indexOf(memberIdToRemove);
  if (idx === -1) return { rotationOrder, currentIndex };

  const newOrder = rotationOrder.filter((id) => id !== memberIdToRemove);
  let newIndex = currentIndex;

  if (newOrder.length === 0) {
    return { rotationOrder: newOrder, currentIndex: 0 };
  }

  if (idx < currentIndex) {
    newIndex = currentIndex - 1;
  } else if (idx === currentIndex) {
    // The current person was removed; keep the same index (next person slides in)
    newIndex = currentIndex;
  }

  // Wrap around if needed
  newIndex = newIndex % newOrder.length;

  return { rotationOrder: newOrder, currentIndex: newIndex };
}

export function addMemberToRotation(
  rotationOrder: string[],
  newMemberId: string
): string[] {
  return [...rotationOrder, newMemberId];
}
