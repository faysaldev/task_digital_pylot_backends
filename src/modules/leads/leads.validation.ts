import { z } from "zod";

export const createLeadSchema = z.object({
  title: z.string().min(2, "Title is required"),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  status: z.enum(["new", "contacted", "qualified", "lost", "won"]).optional().default("new"),
  assignedTo: z.string().uuid().optional(),
  notes: z.string().optional(),
});

export const updateLeadSchema = z.object({
  title: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  status: z.enum(["new", "contacted", "qualified", "lost", "won"]).optional(),
  assignedTo: z.string().uuid().optional().nullable(),
  notes: z.string().optional(),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
