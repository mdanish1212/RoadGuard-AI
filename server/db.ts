import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { escalationCases, incidentReports, InsertUser, modelRuns, monitoredCorridors, riskForecasts, users } from "../drizzle/schema";
import type { CreateEscalationCaseInput } from "./caseInput";
import type { CreateIncidentReportInput } from "./incidentInput";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createEscalationCase(ownerId: number, input: CreateEscalationCaseInput) {
  const db = await getDb();
  if (!db) throw new Error("Operational records are temporarily unavailable.");

  await db.insert(escalationCases).values({
    ownerId,
    locationLabel: input.locationLabel,
    latitude: input.latitude,
    longitude: input.longitude,
    priority: input.priority,
    summary: input.summary,
    evidenceSnapshot: input.evidenceSnapshot,
  });

  const created = await db.select().from(escalationCases).where(eq(escalationCases.ownerId, ownerId)).orderBy(desc(escalationCases.id)).limit(1);
  if (!created[0]) throw new Error("Operational record could not be created.");
  return created[0];
}

export async function listEscalationCases(ownerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Operational records are temporarily unavailable.");
  return db.select().from(escalationCases).where(eq(escalationCases.ownerId, ownerId)).orderBy(desc(escalationCases.updatedAt)).limit(50);
}

export async function updateEscalationCaseStatus(ownerId: number, id: number, status: "open" | "assigned" | "documented" | "closed") {
  const db = await getDb();
  if (!db) throw new Error("Operational records are temporarily unavailable.");
  await db.update(escalationCases).set({ status }).where(and(eq(escalationCases.id, id), eq(escalationCases.ownerId, ownerId)));
  const updated = await db.select().from(escalationCases).where(and(eq(escalationCases.id, id), eq(escalationCases.ownerId, ownerId))).limit(1);
  if (!updated[0]) throw new Error("Operational record was not found.");
  return updated[0];
}

/** Registry reads remain empty until approved operational records are ingested. */
export async function listRegisteredCorridors() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(monitoredCorridors).where(eq(monitoredCorridors.isActive, true)).orderBy(monitoredCorridors.province, monitoredCorridors.city).limit(500);
}

export async function listRecentForecasts(corridorCode: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(riskForecasts).where(eq(riskForecasts.corridorCode, corridorCode)).orderBy(desc(riskForecasts.createdAt)).limit(50);
}

export async function listRegisteredModelRuns() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(modelRuns).orderBy(desc(modelRuns.createdAt)).limit(50);
}

export async function createIncidentReport(ownerId: number, input: CreateIncidentReportInput) {
  const db = await getDb();
  if (!db) throw new Error("Incident records are temporarily unavailable.");

  await db.insert(incidentReports).values({
    ownerId,
    corridorCode: input.corridorCode,
    locationLabel: input.locationLabel,
    latitude: input.latitude,
    longitude: input.longitude,
    category: input.category,
    severity: input.severity,
    occurredAt: input.occurredAt,
    summary: input.summary,
  });

  const created = await db.select().from(incidentReports).where(eq(incidentReports.ownerId, ownerId)).orderBy(desc(incidentReports.id)).limit(1);
  if (!created[0]) throw new Error("Incident report could not be created.");
  return created[0];
}

export async function listIncidentReports(ownerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Incident records are temporarily unavailable.");
  return db.select().from(incidentReports).where(eq(incidentReports.ownerId, ownerId)).orderBy(desc(incidentReports.updatedAt)).limit(100);
}

export async function updateIncidentReportStatus(ownerId: number, id: number, status: "reported" | "reviewed" | "resolved") {
  const db = await getDb();
  if (!db) throw new Error("Incident records are temporarily unavailable.");
  await db.update(incidentReports).set({ status }).where(and(eq(incidentReports.id, id), eq(incidentReports.ownerId, ownerId)));
  const updated = await db.select().from(incidentReports).where(and(eq(incidentReports.id, id), eq(incidentReports.ownerId, ownerId))).limit(1);
  if (!updated[0]) throw new Error("Incident report was not found.");
  return updated[0];
}
