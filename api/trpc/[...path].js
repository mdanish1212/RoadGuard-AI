// vercel-functions/trpc.ts
import { createHTTPHandler } from "@trpc/server/adapters/standalone";

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
var decodeOAuthState = (state) => {
  let decoded;
  try {
    decoded = atob(state);
  } catch {
    return { redirectUri: "" };
  }
  try {
    const parsed = JSON.parse(decoded);
    if (parsed && typeof parsed.redirectUri === "string") return parsed;
  } catch {
  }
  return { redirectUri: decoded };
};

// server/routers.ts
import { z as z4 } from "zod";

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
import { TRPCError } from "@trpc/server";

// server/_core/env.ts
var ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  tomtomApiKey: process.env.TOMTOM_API_KEY ?? ""
};

// server/_core/notification.ts
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/caseInput.ts
import { z as z2 } from "zod";
var escalationCaseStatusSchema = z2.enum(["open", "assigned", "documented", "closed"]);
var createEscalationCaseInput = z2.object({
  locationLabel: z2.string().trim().min(2).max(180),
  latitude: z2.number().min(23.2).max(37.2),
  longitude: z2.number().min(60.8).max(77.9),
  priority: z2.enum(["watch", "elevated", "critical"]),
  summary: z2.string().trim().min(10).max(2e3),
  evidenceSnapshot: z2.record(z2.string(), z2.unknown()).optional()
});

// server/incidentInput.ts
import { z as z3 } from "zod";
var incidentCategorySchema = z3.enum(["collision", "hazard", "closure", "congestion", "other"]);
var incidentSeveritySchema = z3.enum(["low", "moderate", "high", "critical"]);
var incidentStatusSchema = z3.enum(["reported", "reviewed", "resolved"]);
var createIncidentReportInput = z3.object({
  corridorCode: z3.string().trim().min(2).max(40).optional(),
  locationLabel: z3.string().trim().min(3).max(180),
  latitude: z3.number().min(23.2).max(37.2),
  longitude: z3.number().min(60.8).max(77.9),
  category: incidentCategorySchema,
  severity: incidentSeveritySchema,
  occurredAt: z3.coerce.date().optional(),
  summary: z3.string().trim().min(10).max(1e3)
});

// server/db.ts
import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";

// drizzle/schema.ts
import { boolean, double, int, json, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
var users = mysqlTable("users", {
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
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull()
});
var monitoredLocations = mysqlTable(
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
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
  },
  (table) => [uniqueIndex("monitored_locations_code_unique").on(table.code)]
);
var liveContextSnapshots = mysqlTable("live_context_snapshots", {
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
  sourcePayload: json("sourcePayload")
});
var escalationCases = mysqlTable("escalation_cases", {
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
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
var incidentReports = mysqlTable("incident_reports", {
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
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
var monitoredCorridors = mysqlTable(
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
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
  },
  (table) => [uniqueIndex("monitored_corridors_code_unique").on(table.code)]
);
var modelRuns = mysqlTable("model_runs", {
  id: int("id").autoincrement().primaryKey(),
  version: varchar("version", { length: 80 }).notNull(),
  mode: mysqlEnum("mode", ["rules_based", "validated_ml"]).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "retired"]).notNull().default("pending"),
  dataAsOf: timestamp("dataAsOf"),
  validatedAt: timestamp("validatedAt"),
  metrics: json("metrics"),
  createdAt: timestamp("createdAt").defaultNow().notNull()
});
var riskForecasts = mysqlTable("risk_forecasts", {
  id: int("id").autoincrement().primaryKey(),
  corridorCode: varchar("corridorCode", { length: 40 }).notNull(),
  modelRunId: int("modelRunId"),
  status: mysqlEnum("status", ["unavailable", "rules_based", "validated"]).notNull().default("unavailable"),
  riskScore: double("riskScore"),
  confidence: double("confidence"),
  forecastStart: timestamp("forecastStart").notNull(),
  forecastEnd: timestamp("forecastEnd").notNull(),
  sourceContext: json("sourceContext"),
  createdAt: timestamp("createdAt").defaultNow().notNull()
});

// server/db.ts
var _db = null;
async function getDb() {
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
async function upsertUser(user) {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values = {
      openId: user.openId
    };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = /* @__PURE__ */ new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return void 0;
  }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function createEscalationCase(ownerId, input) {
  const db = await getDb();
  if (!db) throw new Error("Operational records are temporarily unavailable.");
  await db.insert(escalationCases).values({
    ownerId,
    locationLabel: input.locationLabel,
    latitude: input.latitude,
    longitude: input.longitude,
    priority: input.priority,
    summary: input.summary,
    evidenceSnapshot: input.evidenceSnapshot
  });
  const created = await db.select().from(escalationCases).where(eq(escalationCases.ownerId, ownerId)).orderBy(desc(escalationCases.id)).limit(1);
  if (!created[0]) throw new Error("Operational record could not be created.");
  return created[0];
}
async function listEscalationCases(ownerId) {
  const db = await getDb();
  if (!db) throw new Error("Operational records are temporarily unavailable.");
  return db.select().from(escalationCases).where(eq(escalationCases.ownerId, ownerId)).orderBy(desc(escalationCases.updatedAt)).limit(50);
}
async function updateEscalationCaseStatus(ownerId, id, status) {
  const db = await getDb();
  if (!db) throw new Error("Operational records are temporarily unavailable.");
  await db.update(escalationCases).set({ status }).where(and(eq(escalationCases.id, id), eq(escalationCases.ownerId, ownerId)));
  const updated = await db.select().from(escalationCases).where(and(eq(escalationCases.id, id), eq(escalationCases.ownerId, ownerId))).limit(1);
  if (!updated[0]) throw new Error("Operational record was not found.");
  return updated[0];
}
async function listRegisteredCorridors() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(monitoredCorridors).where(eq(monitoredCorridors.isActive, true)).orderBy(monitoredCorridors.province, monitoredCorridors.city).limit(500);
}
async function listRecentForecasts(corridorCode) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(riskForecasts).where(eq(riskForecasts.corridorCode, corridorCode)).orderBy(desc(riskForecasts.createdAt)).limit(50);
}
async function listRegisteredModelRuns() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(modelRuns).orderBy(desc(modelRuns.createdAt)).limit(50);
}
async function createIncidentReport(ownerId, input) {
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
    summary: input.summary
  });
  const created = await db.select().from(incidentReports).where(eq(incidentReports.ownerId, ownerId)).orderBy(desc(incidentReports.id)).limit(1);
  if (!created[0]) throw new Error("Incident report could not be created.");
  return created[0];
}
async function listIncidentReports(ownerId) {
  const db = await getDb();
  if (!db) throw new Error("Incident records are temporarily unavailable.");
  return db.select().from(incidentReports).where(eq(incidentReports.ownerId, ownerId)).orderBy(desc(incidentReports.updatedAt)).limit(100);
}
async function updateIncidentReportStatus(ownerId, id, status) {
  const db = await getDb();
  if (!db) throw new Error("Incident records are temporarily unavailable.");
  await db.update(incidentReports).set({ status }).where(and(eq(incidentReports.id, id), eq(incidentReports.ownerId, ownerId)));
  const updated = await db.select().from(incidentReports).where(and(eq(incidentReports.id, id), eq(incidentReports.ownerId, ownerId))).limit(1);
  if (!updated[0]) throw new Error("Incident report was not found.");
  return updated[0];
}

// shared/pakistanCoverage.ts
var PAKISTAN_REFERENCE_LOCATIONS = [
  { code: "PK-ISB", name: "Islamabad", province: "Islamabad Capital Territory", latitude: 33.6844, longitude: 73.0479 },
  { code: "PK-LHE", name: "Lahore", province: "Punjab", latitude: 31.5204, longitude: 74.3587 },
  { code: "PK-KHI", name: "Karachi", province: "Sindh", latitude: 24.8607, longitude: 67.0011 },
  { code: "PK-PEW", name: "Peshawar", province: "Khyber Pakhtunkhwa", latitude: 34.0151, longitude: 71.5249 },
  { code: "PK-QUE", name: "Quetta", province: "Balochistan", latitude: 30.1798, longitude: 66.975 },
  { code: "PK-MUX", name: "Multan", province: "Punjab", latitude: 30.1575, longitude: 71.5249 },
  { code: "PK-FSD", name: "Faisalabad", province: "Punjab", latitude: 31.4504, longitude: 73.135 },
  { code: "PK-GLT", name: "Gilgit", province: "Gilgit-Baltistan", latitude: 35.9208, longitude: 74.3145 },
  { code: "PK-MZF", name: "Muzaffarabad", province: "Azad Jammu and Kashmir", latitude: 34.37, longitude: 73.4711 }
];
var PAKISTAN_REFERENCE_CORRIDORS = [
  { code: "PK-ISB-ZP", name: "Islamabad Expressway / Zero Point", city: "Islamabad", province: "Islamabad Capital Territory", roadClass: "urban arterial", latitude: 33.6844, longitude: 73.0479 },
  { code: "PK-LHE-BS", name: "Lahore Ring Road / Babu Sabu", city: "Lahore", province: "Punjab", roadClass: "ring road", latitude: 31.5585, longitude: 74.3016 },
  { code: "PK-KHI-SG", name: "Karachi M-9 / Sohrab Goth", city: "Karachi", province: "Sindh", roadClass: "motorway approach", latitude: 24.946, longitude: 67.104 },
  { code: "PK-PEW-HB", name: "Peshawar Ring Road / Hayatabad", city: "Peshawar", province: "Khyber Pakhtunkhwa", roadClass: "ring road", latitude: 33.9898, longitude: 71.4461 },
  { code: "PK-QUE-WB", name: "Quetta Western Bypass", city: "Quetta", province: "Balochistan", roadClass: "bypass", latitude: 30.1501, longitude: 66.9041 }
];

// server/liveContext.ts
function isCompleteCurrentObservation(value) {
  if (!value || typeof value !== "object") return false;
  const current = value;
  return typeof current.time === "string" && [
    "temperature_2m",
    "apparent_temperature",
    "precipitation",
    "rain",
    "weather_code",
    "wind_speed_10m"
  ].every((field) => typeof current[field] === "number" && Number.isFinite(current[field]));
}
var contextCache = /* @__PURE__ */ new Map();
var CACHE_TTL_MS = 5 * 60 * 1e3;
function isWithinPakistanOperationalExtent(latitude, longitude) {
  return latitude >= 23.2 && latitude <= 37.2 && longitude >= 60.8 && longitude <= 77.9;
}
function describeWeatherCode(code) {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Cloud cover";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather observation";
}
function calculateWeatherExposure(current) {
  const precipitationContribution = Math.min(48, current.precipitation * 12 + current.rain * 7);
  const windContribution = Math.min(22, Math.max(0, current.wind_speed_10m - 18) * 0.9);
  const heatContribution = Math.min(24, Math.max(0, current.apparent_temperature - 32) * 2);
  const weatherCodeContribution = [95, 96, 99].includes(current.weather_code) ? 20 : [61, 63, 65, 66, 67, 80, 81, 82].includes(current.weather_code) ? 10 : [45, 48].includes(current.weather_code) ? 8 : 0;
  const score = Math.round(Math.min(100, 8 + precipitationContribution + windContribution + heatContribution + weatherCodeContribution));
  const exposureBand = score >= 70 ? "High" : score >= 45 ? "Elevated" : score >= 25 ? "Moderate" : "Low";
  return { score, exposureBand, precipitationContribution, windContribution, heatContribution };
}
async function fetchLivePakistanContext(input) {
  if (!isWithinPakistanOperationalExtent(input.latitude, input.longitude)) {
    throw new Error("RoadGuard live context currently accepts coordinates within the Pakistan operational extent only.");
  }
  const key = `${input.latitude.toFixed(3)}:${input.longitude.toFixed(3)}`;
  const cached = contextCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const params = new URLSearchParams({
    latitude: String(input.latitude),
    longitude: String(input.longitude),
    current: "temperature_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m",
    timezone: "Asia/Karachi"
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12e3)
  });
  if (!response.ok) throw new Error(`Live weather source returned ${response.status}.`);
  const payload = await response.json();
  if (!isCompleteCurrentObservation(payload.current)) {
    throw new Error("Live weather source returned an incomplete current observation.");
  }
  const current = payload.current;
  const exposure = calculateWeatherExposure(current);
  const value = {
    source: "Open-Meteo",
    sourceStatus: "live",
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
    observedAt: current.time,
    timezone: payload.timezone || "Asia/Karachi",
    location: {
      label: input.label?.trim() || `${input.latitude.toFixed(4)}, ${input.longitude.toFixed(4)}`,
      latitude: input.latitude,
      longitude: input.longitude
    },
    weather: {
      temperatureC: current.temperature_2m,
      apparentTemperatureC: current.apparent_temperature,
      precipitationMm: current.precipitation,
      rainMm: current.rain,
      windSpeedKph: current.wind_speed_10m,
      weatherCode: current.weather_code,
      summary: describeWeatherCode(current.weather_code)
    },
    weatherExposureIndex: exposure.score,
    exposureBand: exposure.exposureBand,
    factors: [
      { label: "Precipitation", value: Math.round(exposure.precipitationContribution / 48 * 100), description: `${current.precipitation.toFixed(1)} mm current`, tone: current.precipitation > 0 ? "coral" : "cyan" },
      { label: "Wind speed", value: Math.round(exposure.windContribution / 22 * 100), description: `${current.wind_speed_10m.toFixed(1)} km/h`, tone: current.wind_speed_10m >= 28 ? "amber" : "cyan" },
      { label: "Apparent heat", value: Math.round(exposure.heatContribution / 24 * 100), description: `${current.apparent_temperature.toFixed(1)} \xB0C`, tone: current.apparent_temperature >= 38 ? "amber" : "cyan" }
    ],
    advisory: "This is a transparent rules-based weather exposure index from live conditions. It is not a validated crash-prediction model or incident feed."
  };
  contextCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
}

// server/tomtomIncidents.ts
var incidentCache = /* @__PURE__ */ new Map();
var CACHE_TTL_MS2 = 2 * 60 * 1e3;
var QUERY_LATITUDE_SPAN = 0.12;
var QUERY_LONGITUDE_SPAN = 0.16;
function round(value) {
  return Number(value.toFixed(5));
}
function getPakistanIncidentQueryBounds(latitude, longitude) {
  if (!isWithinPakistanOperationalExtent(latitude, longitude)) {
    throw new Error("RoadGuard incident context currently accepts coordinates within the Pakistan operational extent only.");
  }
  const minLongitude = Math.max(60.8, longitude - QUERY_LONGITUDE_SPAN);
  const minLatitude = Math.max(23.2, latitude - QUERY_LATITUDE_SPAN);
  const maxLongitude = Math.min(77.9, longitude + QUERY_LONGITUDE_SPAN);
  const maxLatitude = Math.min(37.2, latitude + QUERY_LATITUDE_SPAN);
  return [round(minLongitude), round(minLatitude), round(maxLongitude), round(maxLatitude)];
}
function normalizeTomTomIncidents(incidents = []) {
  return incidents.slice(0, 50).map((incident) => {
    const properties = incident.properties ?? {};
    const coordinates = incident.geometry?.coordinates;
    const event = properties.events?.find((item) => item.description) ?? properties.events?.[0];
    return {
      providerId: properties.id ?? null,
      category: event?.iconCategory ?? properties.iconCategory ?? null,
      delaySeconds: properties.magnitudeOfDelay ?? null,
      description: event?.description?.trim() || "Provider-reported traffic incident",
      from: properties.from?.trim() || null,
      to: properties.to?.trim() || null,
      latitude: Array.isArray(coordinates) && Number.isFinite(coordinates[1]) ? coordinates[1] : null,
      longitude: Array.isArray(coordinates) && Number.isFinite(coordinates[0]) ? coordinates[0] : null,
      startTime: properties.startTime ?? null,
      endTime: properties.endTime ?? null
    };
  });
}
async function fetchPakistanIncidentContext(input) {
  const bbox = getPakistanIncidentQueryBounds(input.latitude, input.longitude);
  const unavailable = (reason) => ({
    source: "TomTom Traffic Incidents",
    sourceStatus: "unavailable",
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
    unavailableReason: reason,
    location: { label: input.label?.trim() || `${input.latitude.toFixed(4)}, ${input.longitude.toFixed(4)}`, latitude: input.latitude, longitude: input.longitude },
    query: { bbox, scope: "selected-location", coverageNote: "TomTom incident context is currently unavailable for this selected area. This does not establish nationwide incident completeness." },
    incidents: []
  });
  if (!ENV.tomtomApiKey) return unavailable("TomTom is not configured in this deployment.");
  const cacheKey = `${input.latitude.toFixed(3)}:${input.longitude.toFixed(3)}`;
  const cached = incidentCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const url = new URL("https://api.tomtom.com/traffic/services/5/incidentDetails");
  url.searchParams.set("key", ENV.tomtomApiKey);
  url.searchParams.set("bbox", bbox.join(","));
  url.searchParams.set("timeValidityFilter", "present");
  url.searchParams.set("language", "en-GB");
  let payload;
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12e3) });
    if (!response.ok) return unavailable(`TomTom returned ${response.status} for this selected-area query.`);
    payload = await response.json();
  } catch {
    return unavailable("TomTom could not be reached for this selected-area query.");
  }
  const value = {
    source: "TomTom Traffic Incidents",
    sourceStatus: "live",
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
    location: {
      label: input.label?.trim() || `${input.latitude.toFixed(4)}, ${input.longitude.toFixed(4)}`,
      latitude: input.latitude,
      longitude: input.longitude
    },
    query: {
      bbox,
      scope: "selected-location",
      coverageNote: "This provider response covers only the queried area around the selected Pakistan location. It does not establish nationwide incident completeness."
    },
    incidents: normalizeTomTomIncidents(payload.incidents)
  };
  incidentCache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL_MS2 });
  return value;
}

// server/routers.ts
var appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true
      };
    })
  }),
  live: router({
    locations: publicProcedure.query(() => PAKISTAN_REFERENCE_LOCATIONS),
    context: publicProcedure.input(
      z4.object({
        latitude: z4.number().min(23.2).max(37.2),
        longitude: z4.number().min(60.8).max(77.9),
        label: z4.string().trim().max(180).optional()
      }).refine((value) => isWithinPakistanOperationalExtent(value.latitude, value.longitude), {
        message: "Choose a point within the Pakistan operational extent."
      })
    ).query(({ input }) => fetchLivePakistanContext(input)),
    incidents: publicProcedure.input(
      z4.object({
        latitude: z4.number().min(23.2).max(37.2),
        longitude: z4.number().min(60.8).max(77.9),
        label: z4.string().trim().max(180).optional()
      }).refine((value) => isWithinPakistanOperationalExtent(value.latitude, value.longitude), {
        message: "Choose a point within the Pakistan operational extent."
      })
    ).query(({ input }) => fetchPakistanIncidentContext(input))
  }),
  coverage: router({
    corridors: publicProcedure.query(() => PAKISTAN_REFERENCE_CORRIDORS),
    registeredCorridors: publicProcedure.query(() => listRegisteredCorridors()),
    forecasts: publicProcedure.input(z4.object({ corridorCode: z4.string().trim().min(1).max(40) })).query(({ input }) => listRecentForecasts(input.corridorCode)),
    modelRuns: publicProcedure.query(() => listRegisteredModelRuns())
  }),
  cases: router({
    list: protectedProcedure.query(({ ctx }) => listEscalationCases(ctx.user.id)),
    create: protectedProcedure.input(createEscalationCaseInput).mutation(({ ctx, input }) => createEscalationCase(ctx.user.id, input)),
    updateStatus: protectedProcedure.input(z4.object({ id: z4.number().int().positive(), status: escalationCaseStatusSchema })).mutation(({ ctx, input }) => updateEscalationCaseStatus(ctx.user.id, input.id, input.status))
  }),
  incidents: router({
    list: protectedProcedure.query(({ ctx }) => listIncidentReports(ctx.user.id)),
    create: protectedProcedure.input(createIncidentReportInput).mutation(({ ctx, input }) => createIncidentReport(ctx.user.id, input)),
    updateStatus: protectedProcedure.input(z4.object({ id: z4.number().int().positive(), status: incidentStatusSchema })).mutation(({ ctx, input }) => updateIncidentReportStatus(ctx.user.id, input.id, input.status))
  })
});

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
var isNonEmptyString2 = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
      );
    }
  }
  decodeState(state) {
    return decodeOAuthState(state).redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(openId, options = {}) {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString2(openId) || !isNonEmptyString2(appId) || !isNonEmptyString2(name)) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    let sessionToken = cookies.get(COOKIE_NAME);
    if (!sessionToken) {
      const authHeader = req.headers.authorization;
      if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
        sessionToken = authHeader.slice(7);
      }
    }
    const session = await this.verifySession(sessionToken);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    if (session.openId.startsWith(CRON_OPEN_ID_PREFIX)) {
      const userInfo = await this.getUserInfoWithJwt(sessionToken ?? "");
      const taskUid = userInfo.taskUid ?? null;
      if (!taskUid) {
        throw ForbiddenError("Cron session missing task_uid");
      }
      return buildCronUser(userInfo);
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUserByOpenId(sessionUserId);
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionToken ?? "");
        await upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt
        });
        user = await getUserByOpenId(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    await upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt
    });
    return user;
  }
};
var CRON_OPEN_ID_PREFIX = "cron_";
function buildCronUser(userInfo) {
  const now = /* @__PURE__ */ new Date();
  return {
    id: -1,
    openId: userInfo.openId,
    name: userInfo.name || "Manus Scheduled Task",
    email: null,
    loginMethod: null,
    role: "user",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
    taskUid: userInfo.taskUid ?? void 0,
    isCron: true
  };
}
var sdk = new SDKServer();

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// vercel-functions/trpc.ts
var trpc_default = createHTTPHandler({
  router: appRouter,
  createContext: async (opts) => createContext(opts),
  basePath: "/api/trpc/"
});
export {
  trpc_default as default
};
