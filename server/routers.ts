import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { createEscalationCaseInput, escalationCaseStatusSchema } from "./caseInput";
import { createIncidentReportInput, incidentStatusSchema } from "./incidentInput";
import { createEscalationCase, createIncidentReport, listEscalationCases, listIncidentReports, listRecentForecasts, listRegisteredCorridors, listRegisteredModelRuns, updateEscalationCaseStatus, updateIncidentReportStatus } from "./db";
import { fetchLivePakistanContext, isWithinPakistanOperationalExtent, PAKISTAN_REFERENCE_LOCATIONS } from "./liveContext";
import { fetchPakistanIncidentContext } from "./tomtomIncidents";
import { PAKISTAN_REFERENCE_CORRIDORS } from "../shared/pakistanCoverage";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      (ctx.res as any).clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  live: router({
    locations: publicProcedure.query(() => PAKISTAN_REFERENCE_LOCATIONS),
    context: publicProcedure
      .input(
        z.object({
          latitude: z.number().min(23.2).max(37.2),
          longitude: z.number().min(60.8).max(77.9),
          label: z.string().trim().max(180).optional(),
        }).refine(value => isWithinPakistanOperationalExtent(value.latitude, value.longitude), {
          message: "Choose a point within the Pakistan operational extent.",
        }),
      )
      .query(({ input }) => fetchLivePakistanContext(input)),
    incidents: publicProcedure
      .input(
        z.object({
          latitude: z.number().min(23.2).max(37.2),
          longitude: z.number().min(60.8).max(77.9),
          label: z.string().trim().max(180).optional(),
        }).refine(value => isWithinPakistanOperationalExtent(value.latitude, value.longitude), {
          message: "Choose a point within the Pakistan operational extent.",
        }),
      )
      .query(({ input }) => fetchPakistanIncidentContext(input)),
  }),
  coverage: router({
    corridors: publicProcedure.query(() => PAKISTAN_REFERENCE_CORRIDORS),
    registeredCorridors: publicProcedure.query(() => listRegisteredCorridors()),
    forecasts: publicProcedure.input(z.object({ corridorCode: z.string().trim().min(1).max(40) })).query(({ input }) => listRecentForecasts(input.corridorCode)),
    modelRuns: publicProcedure.query(() => listRegisteredModelRuns()),
  }),
  cases: router({
    list: protectedProcedure.query(({ ctx }) => listEscalationCases(ctx.user.id)),
    create: protectedProcedure.input(createEscalationCaseInput).mutation(({ ctx, input }) => createEscalationCase(ctx.user.id, input)),
    updateStatus: protectedProcedure
      .input(z.object({ id: z.number().int().positive(), status: escalationCaseStatusSchema }))
      .mutation(({ ctx, input }) => updateEscalationCaseStatus(ctx.user.id, input.id, input.status)),
  }),
  incidents: router({
    list: protectedProcedure.query(({ ctx }) => listIncidentReports(ctx.user.id)),
    create: protectedProcedure.input(createIncidentReportInput).mutation(({ ctx, input }) => createIncidentReport(ctx.user.id, input)),
    updateStatus: protectedProcedure
      .input(z.object({ id: z.number().int().positive(), status: incidentStatusSchema }))
      .mutation(({ ctx, input }) => updateIncidentReportStatus(ctx.user.id, input.id, input.status)),
  }),
});

export type AppRouter = typeof appRouter;
