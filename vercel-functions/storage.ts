import type { IncomingMessage, ServerResponse } from "node:http";
import express from "express";
import { handleStorageProxy } from "../server/_core/storageProxy";

const storageApp = express();
storageApp.get(["/api/manus-storage/*", "/manus-storage/*"], handleStorageProxy);

// This entry is bundled into api/manus-storage/[...path].js before Vercel packages it.
export default function storageHandler(req: IncomingMessage, res: ServerResponse) {
  return storageApp(req as any, res as any);
}
