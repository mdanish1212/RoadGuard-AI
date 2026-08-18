import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const outputRoot = path.join(projectRoot, "api");

const entries = [
  {
    entry: path.join(projectRoot, "vercel-functions", "trpc.ts"),
    output: path.join(outputRoot, "trpc", "[...path].js"),
  },
  {
    entry: path.join(projectRoot, "vercel-functions", "oauth-callback.ts"),
    output: path.join(outputRoot, "oauth", "callback.js"),
  },
  {
    entry: path.join(projectRoot, "vercel-functions", "storage.ts"),
    output: path.join(outputRoot, "manus-storage", "[...path].js"),
  },
];

await Promise.all(
  entries.map(async ({ entry, output }) => {
    await mkdir(path.dirname(output), { recursive: true });
    await rm(output, { force: true });
    await build({
      entryPoints: [entry],
      outfile: output,
      bundle: true,
      format: "esm",
      platform: "node",
      target: "node22",
      packages: "external",
      legalComments: "none",
      sourcemap: false,
    });
  }),
);

console.log("Bundled self-contained Vercel API functions.");
