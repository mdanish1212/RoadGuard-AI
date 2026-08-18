import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAnonymousContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("incident routes", () => {
  it("rejects an unauthenticated request before any report is listed", async () => {
    const caller = appRouter.createCaller(createAnonymousContext());
    await expect(caller.incidents.list()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("rejects an unauthenticated status update before a protected report can be changed", async () => {
    const caller = appRouter.createCaller(createAnonymousContext());
    await expect(caller.incidents.updateStatus({ id: 1, status: "reviewed" })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });
});
