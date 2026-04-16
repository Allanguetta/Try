import { z } from "zod";

export const createWgSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
});

export const createTaskSchema = z.object({
  name: z.string().min(1, "Task name is required").max(100),
  description: z.string().max(500).optional(),
  icon: z.string().max(10).optional(),
});

export const updateTaskSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  icon: z.string().max(10).optional(),
  isActive: z.boolean().optional(),
});

export const setScheduleSchema = z.object({
  frequency: z.enum(["WEEKLY", "BIWEEKLY", "MONTHLY"]),
  rotationOrder: z.array(z.string()).min(1, "At least one member required"),
  startDay: z.number().int().min(1).max(31).optional().default(1),
});

export const completeTaskSchema = z.object({
  note: z.string().max(500).optional(),
});

export const joinWgSchema = z.object({
  code: z.string().min(1, "Invite code is required"),
});
