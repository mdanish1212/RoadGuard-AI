import type { IncomingMessage, ServerResponse } from "node:http";

/** A credential-free health endpoint for Vercel routing checks. */
export default function health(_req: IncomingMessage, res: ServerResponse) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ service: "roadguard-ai", status: "ok" }));
}
