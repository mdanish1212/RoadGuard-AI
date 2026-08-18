import { z } from "zod";

export const escalationCaseStatusSchema = z.enum(["open", "assigned", "documented", "closed"]);

export const createEscalationCaseInput = z.object({
  locationLabel: z.string().trim().min(2).max(180),
  latitude: z.number().min(23.2).max(37.2),
  longitude: z.number().min(60.8).max(77.9),
  priority: z.enum(["watch", "elevated", "critical"]),
  summary: z.string().trim().min(10).max(2_000),
  evidenceSnapshot: z.record(z.string(), z.unknown()).optional(),
});

export type CreateEscalationCaseInput = z.infer<typeof createEscalationCaseInput>;
