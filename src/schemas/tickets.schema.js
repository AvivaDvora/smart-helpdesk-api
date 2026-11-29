import { z } from "zod";

export const createTicketSchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(2000),
  categoryId: z.coerce.number().int().positive(),
  priority: z.enum(["low", "medium", "high"]),
  reporterEmail: z.string().email().optional()
});

export const updateTicketStatusSchema = z.object({
  status: z.enum(["open", "in_progress", "resolved"])
});

export const ticketParamSchema = z.object({
  id: z.coerce.number().int().positive()
});
