import { z } from "zod";
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB id");
export const createTicketSchema = z.object({
  body: z.object({
    title: z.string().min(5).max(120),
    description: z.string().min(1),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  }),
});
export const updateTicketSchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      title: z.string().min(5).max(120).optional(),
      description: z.string().min(1).optional(),
      priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
    })
    .refine((v) => Object.keys(v).length > 0, "At least one field is required"),
});
export const statusSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  }),
});
export const assignSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({ assignedTo: objectId.nullable().optional() }),
});
export const commentSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({ text: z.string().trim().min(1).max(2000) }),
});
export const idSchema = z.object({ params: z.object({ id: objectId }) });
