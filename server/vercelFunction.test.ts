import { createServer, type Server } from "node:http";
import { afterAll, describe, expect, it, vi } from "vitest";
import health from "../api/health";
import oauthCallbackHandler from "../vercel-functions/oauth-callback";
import storageHandler from "../vercel-functions/storage";
import trpcHandler from "../vercel-functions/trpc";

type Handler = (req: import("node:http").IncomingMessage, res: import("node:http").ServerResponse) => unknown;

async function startHandler(handler: Handler) {
  const server = createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Expected TCP listener");
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
}

describe("Vercel function entrypoints", () => {
  const servers: Server[] = [];

  afterAll(async () => {
    await Promise.all(servers.map((server) => new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))));
  });

  it("returns the health payload through its explicit handler", async () => {
    const { server, baseUrl } = await startHandler(health);
    servers.push(server);
    const response = await fetch(`${baseUrl}/api/health`);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ service: "roadguard-ai", status: "ok" });
  });

  it("accepts original and rewritten storage paths through its direct Vercel handler", async () => {
    const oauth = await startHandler(oauthCallbackHandler);
    const storage = await startHandler(storageHandler);
    const trpc = await startHandler(trpcHandler);
    servers.push(oauth.server, storage.server, trpc.server);

    expect((await fetch(`${oauth.baseUrl}/api/oauth/callback`)).status).toBe(400);
    expect((await fetch(`${storage.baseUrl}/api/manus-storage/test-object`)).status).not.toBe(404);
    expect((await fetch(`${storage.baseUrl}/manus-storage/test-object`)).status).not.toBe(404);
    expect((await fetch(`${trpc.baseUrl}/api/trpc/live.locations`)).status).toBe(200);
  });

  it("serves public live context through the native Vercel tRPC handler", async () => {
    const originalFetch = globalThis.fetch;
    const providerFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).startsWith("https://api.open-meteo.com/")) {
        return new Response(JSON.stringify({
          current: {
            time: "2026-08-18T13:00",
            temperature_2m: 31,
            apparent_temperature: 33,
            relative_humidity_2m: 56,
            precipitation: 0,
            rain: 0,
            weather_code: 1,
            wind_speed_10m: 12,
          },
        }), { status: 200, headers: { "content-type": "application/json" } });
      }
      return originalFetch(input, init);
    });
    vi.stubGlobal("fetch", providerFetch);

    try {
      const { server, baseUrl } = await startHandler(trpcHandler);
      servers.push(server);
      const input = encodeURIComponent(JSON.stringify({
        json: { latitude: 33.6844, longitude: 73.0479, label: "Islamabad" },
      }));
      const response = await originalFetch(`${baseUrl}/api/trpc/live.context?input=${input}`);
      const responseBody = await response.text();

      expect(response.status, responseBody).toBe(200);
      expect(providerFetch).toHaveBeenCalledWith(
        expect.stringContaining("api.open-meteo.com"),
        expect.anything(),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
