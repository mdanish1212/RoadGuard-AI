import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const projectRoot = new URL("..", import.meta.url);

describe("Vercel deployment asset and fallback contracts", () => {
  it("keeps public dashboard visual treatments independent of Manus storage URLs", async () => {
    const [home, roadmap] = await Promise.all([
      readFile(new URL("client/src/pages/Home.tsx", projectRoot), "utf8"),
      readFile(new URL("client/src/components/RoadmapViews.tsx", projectRoot), "utf8"),
    ]);

    expect(home).not.toContain("/manus-storage/");
    expect(roadmap).not.toContain("/manus-storage/");
    expect(roadmap).toContain("radial-gradient");
  });

  it("defines an explicit non-500 storage configuration fallback", async () => {
    const storageProxy = await readFile(new URL("server/_core/storageProxy.ts", projectRoot), "utf8");
    expect(storageProxy).toContain('res.status(503).json({ error: "storage_unavailable"');
  });
});
