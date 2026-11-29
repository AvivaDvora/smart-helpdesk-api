import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(50)
});

export const categoryParamSchema = z.object({
  id: z.coerce.number().int().positive()
});
