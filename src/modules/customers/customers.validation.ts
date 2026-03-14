import { z } from "zod";

export const createCustomerSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
  company: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const updateCustomerSchema = z.object({
  company: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
