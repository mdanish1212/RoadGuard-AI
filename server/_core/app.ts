import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";

/**
 * Creates the framework-agnostic RoadGuard HTTP application.
 *
 * Local development wraps this application in an HTTP server so Vite can own
 * HMR. Vercel imports this same application as a serverless function, keeping
 * the authenticated API, OAuth callback, storage proxy, and tRPC contract on
 * the same origin as the Vite client.
 */
export function createRoadGuardApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  app.use((error: unknown, _req: any, res: any, _next: any) => {
    console.error("[RoadGuard] Unhandled request error", error);
    if (res.headersSent) return;
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
