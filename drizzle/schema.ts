import { boolean, double, int, json, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Reference locations made available in the Pakistan-wide live-context selector.
 * Live map clicks do not require a stored location record; these rows support
 * consistent operational labels and future saved-monitoring workflows.
 */
export const monitoredLocations = mysqlTable(
  "monitored_locations",
  {
    id: int("id").autoincrement().primaryKey(),
    code: varchar("code", { length: 32 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    province: varchar("province", { length: 120 }).notNull(),
    countryCode: varchar("countryCode", { length: 2 }).notNull().default("PK"),
    latitude: double("latitude").notNull(),
    longitude: double("longitude").notNull(),
    isActive: boolean("isActive").notNull().default(true),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [uniqueIndex("monitored_locations_code_unique").on(table.code)],
);

/**
 * Auditable snapshot metadata for a live context response when an authenticated
 * operator chooses to archive it in a future workflow.
 */
export const liveContextSnapshots = mysqlTable("live_context_snapshots", {
  id: int("id").autoincrement().primaryKey(),
  locationCode: varchar("locationCode", { length: 64 }).notNull(),
  source: varchar("source", { length: 80 }).notNull(),
  sourceStatus: mysqlEnum("sourceStatus", ["live", "unavailable"]).notNull(),
  observedAt: timestamp("observedAt"),
  fetchedAt: timestamp("fetchedAt").defaultNow().notNull(),
  temperatureC: double("temperatureC"),
  apparentTemperatureC: double("apparentTemperatureC"),
  precipitationMm: double("precipitationMm"),
  rainMm: double("rainMm"),
  weatherCode: int("weatherCode"),
  windSpeedKph: double("windSpeedKph"),
  sourcePayload: json("sourcePayload"),
});

/**
 * Persistent, user-owned decision-support cases. This stores the operational
 * review record, not a claim that a model outcome is a causal safety finding.
 */
export const escalationCases = mysqlTable("escalation_cases", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  locationLabel: varchar("locationLabel", { length: 180 }).notNull(),
  latitude: double("latitude").notNull(),
  longitude: double("longitude").notNull(),
  priority: mysqlEnum("priority", ["watch", "elevated", "critical"]).notNull().default("watch"),
  status: mysqlEnum("status", ["open", "assigned", "documented", "closed"]).notNull().default("open"),
  summary: text("summary").notNull(),
  evidenceSnapshot: json("evidenceSnapshot"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * First-party operational incident reports submitted by authenticated RoadGuard
 * users. These records are explicitly separate from a verified nationwide
 * external incident feed and remain attributable to their submitting workspace.
 */
export const incidentReports = mysqlTable("incident_reports", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  corridorCode: varchar("corridorCode", { length: 40 }),
  locationLabel: varchar("locationLabel", { length: 180 }).notNull(),
  latitude: double("latitude").notNull(),
  longitude: double("longitude").notNull(),
  category: mysqlEnum("category", ["collision", "hazard", "closure", "congestion", "other"]).notNull(),
  severity: mysqlEnum("severity", ["low", "moderate", "high", "critical"]).notNull().default("moderate"),
  status: mysqlEnum("status", ["reported", "reviewed", "resolved"]).notNull().default("reported"),
  occurredAt: timestamp("occurredAt"),
  summary: text("summary").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Stable, operator-visible road segments available for nationwide filtering. */
export const monitoredCorridors = mysqlTable(
  "monitored_corridors",
  {
    id: int("id").autoincrement().primaryKey(),
    code: varchar("code", { length: 40 }).notNull(),
    name: varchar("name", { length: 220 }).notNull(),
    city: varchar("city", { length: 120 }).notNull(),
    province: varchar("province", { length: 120 }).notNull(),
    roadClass: varchar("roadClass", { length: 80 }).notNull(),
    latitude: double("latitude").notNull(),
    longitude: double("longitude").notNull(),
    isActive: boolean("isActive").notNull().default(true),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [uniqueIndex("monitored_corridors_code_unique").on(table.code)],
);

/** Registered execution metadata for a rules-based or validated ML risk model. */
export const modelRuns = mysqlTable("model_runs", {
  id: int("id").autoincrement().primaryKey(),
  version: varchar("version", { length: 80 }).notNull(),
  mode: mysqlEnum("mode", ["rules_based", "validated_ml"]).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "retired"]).notNull().default("pending"),
  dataAsOf: timestamp("dataAsOf"),
  validatedAt: timestamp("validatedAt"),
  metrics: json("metrics"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** Time-bounded forecast outputs. A live source does not imply a validated model. */
export const riskForecasts = mysqlTable("risk_forecasts", {
  id: int("id").autoincrement().primaryKey(),
  corridorCode: varchar("corridorCode", { length: 40 }).notNull(),
  modelRunId: int("modelRunId"),
  status: mysqlEnum("status", ["unavailable", "rules_based", "validated"]).notNull().default("unavailable"),
  riskScore: double("riskScore"),
  confidence: double("confidence"),
  forecastStart: timestamp("forecastStart").notNull(),
  forecastEnd: timestamp("forecastEnd").notNull(),
  sourceContext: json("sourceContext"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MonitoredLocation = typeof monitoredLocations.$inferSelect;
export type LiveContextSnapshot = typeof liveContextSnapshots.$inferSelect;
export type EscalationCase = typeof escalationCases.$inferSelect;
export type IncidentReport = typeof incidentReports.$inferSelect;
export type MonitoredCorridor = typeof monitoredCorridors.$inferSelect;
export type ModelRun = typeof modelRuns.$inferSelect;
export type RiskForecast = typeof riskForecasts.$inferSelect;
