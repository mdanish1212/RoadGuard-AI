import { ENV } from "./env";

export async function handleStorageProxy(req: any, res: any) {
  const key = (req.params as Record<string, string>)[0];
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
      ENV.forgeApiUrl.replace(/\/+$/, "") + "/",
    );
    forgeUrl.searchParams.set("path", key);

    const forgeResp = await fetch(forgeUrl, {
      headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
    });

    if (!forgeResp.ok) {
      const body = await forgeResp.text().catch(() => "");
      console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
      res.status(502).json({ error: "storage_backend_error", message: "Storage backend error" });
      return;
    }

    const { url } = (await forgeResp.json()) as { url: string };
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

export function registerStorageProxy(app: any) {
  app.get(["/manus-storage/*", "/api/manus-storage/*"], handleStorageProxy);
}
