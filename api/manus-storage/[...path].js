// vercel-functions/storage.ts
import express from "express";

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

// server/_core/storageProxy.ts
async function handleStorageProxy(req, res) {
  const key = req.params[0];
  if (!key) {
    res.status(400).json({ error: "storage_key_missing", message: "Missing storage key" });
    return;
  }
  if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
    res.status(503).json({ error: "storage_unavailable", message: "Storage is not configured in this deployment." });
    return;
  }
  try {
    const forgeUrl = new URL(
      "v1/storage/presign/get",
      ENV.forgeApiUrl.replace(/\/+$/, "") + "/"
    );
    forgeUrl.searchParams.set("path", key);
    const forgeResp = await fetch(forgeUrl, {
      headers: { Authorization: `Bearer ${ENV.forgeApiKey}` }
    });
    if (!forgeResp.ok) {
      const body = await forgeResp.text().catch(() => "");
      console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
      res.status(502).json({ error: "storage_backend_error", message: "Storage backend error" });
      return;
    }
    const { url } = await forgeResp.json();
    if (!url) {
      res.status(502).json({ error: "storage_backend_error", message: "Empty signed URL from backend" });
      return;
    }
    res.set("Cache-Control", "no-store");
    res.redirect(307, url);
  } catch (err) {
    console.error("[StorageProxy] failed:", err);
    res.status(502).json({ error: "storage_backend_error", message: "Storage proxy error" });
  }
}

// vercel-functions/storage.ts
var storageApp = express();
storageApp.get(["/api/manus-storage/*", "/manus-storage/*"], handleStorageProxy);
function storageHandler(req, res) {
  return storageApp(req, res);
}
export {
  storageHandler as default
};
