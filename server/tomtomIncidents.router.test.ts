import { afterEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAnonymousContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("live incidents route", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns a bounded TomTom provider contract without implying nationwide completeness", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({
      incidents: [{ geometry: { coordinates: [73.0479, 33.6844] }, properties: { id: "provider-test-1", events: [{ description: "Road works", iconCategory: 8 }] } }],
    }), { status: 200, headers: { "Content-Type": "application/json" } }));

    const caller = appRouter.createCaller(createAnonymousContext());
    const result = await caller.live.incidents({ latitude: 33.6844, longitude: 73.0479, label: "Islamabad, Pakistan" });

    expect(result.source).toBe("TomTom Traffic Incidents");
    expect(result.sourceStatus).toBe("live");
    expect(result.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(result.query.scope).toBe("selected-location");
    expect(result.query.coverageNote).toContain("does not establish nationwide incident completeness");
    expect(result.incidents).toHaveLength(1);
    expect(result.incidents[0]).toMatchObject({ providerId: "provider-test-1", description: "Road works" });
  });
});
