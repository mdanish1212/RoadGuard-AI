import { z } from "zod";

export const incidentCategorySchema = z.enum(["collision", "hazard", "closure", "congestion", "other"]);
export const incidentSeveritySchema = z.enum(["low", "moderate", "high", "critical"]);
export const incidentStatusSchema = z.enum(["reported", "reviewed", "resolved"]);

export const createIncidentReportInput = z.object({
  corridorCode: z.string().trim().min(2).max(40).optional(),
  locationLabel: z.string().trim().min(3).max(180),
  latitude: z.number().min(23.2).max(37.2),
  longitude: z.number().min(60.8).max(77.9),
  category: incidentCategorySchema,
  severity: incidentSeveritySchema,
  occurredAt: z.coerce.date().optional(),
  summary: z.string().trim().min(10).max(1_000),
});

export type CreateIncidentReportInput = z.infer<typeof createIncidentReportInput>;
