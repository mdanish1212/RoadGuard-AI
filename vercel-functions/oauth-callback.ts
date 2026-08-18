import type { IncomingMessage, ServerResponse } from "node:http";
import express from "express";
import { handleOAuthCallback } from "../server/_core/oauth";

const callbackApp = express();
callbackApp.get("/api/oauth/callback", handleOAuthCallback);

// This entry is bundled into api/oauth/callback.js before Vercel packages it.
export default function oauthCallbackHandler(req: IncomingMessage, res: ServerResponse) {
  return callbackApp(req as any, res as any);
}
