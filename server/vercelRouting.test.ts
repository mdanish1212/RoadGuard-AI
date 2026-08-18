import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createRoadGuardApp } from "./_core/app";

let server: Server;
let baseUrl = "";

beforeAll(async () => {
  server = createServer(createRoadGuardApp());
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Expected TCP listener");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

describe("Vercel routing contract", () => {
  it("keeps OAuth and the storage proxy behind the /api function surface", async () => {
    const oauth = await fetch(`${baseUrl}/api/oauth/callback`);
    const storage = await fetch(`${baseUrl}/api/manus-storage/test-object`);

    expect(oauth.status).toBe(400);
    // A configured Forge backend may return a redirect or an authorization
    // response; the route contract only requires that Vercel reaches Express
    // rather than treating this server path as a static-file 404.
    expect(storage.status).not.toBe(404);
  });

  it("rewrites the browser storage URL into the API function and reserves SPA fallback for non-server routes", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
      rewrites: Array<{ source: string; destination: string }>;
    };

    expect(config.rewrites).toContainEqual({
      source: "/manus-storage/:path*",
      destination: "/api/manus-storage/:path*",
    });
    expect(config.rewrites).toContainEqual({
      source: "/:path((?!api/|manus-storage/).*)",
      destination: "/index.html",
    });
  });
});
