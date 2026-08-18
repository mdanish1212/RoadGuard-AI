import { createHTTPHandler } from "@trpc/server/adapters/standalone";
import { appRouter } from "../server/routers";
import { createContext } from "../server/_core/context";

// This entry is bundled into api/trpc/[...path].js before Vercel packages it.
// Keeping it outside api prevents Vercel from deploying the unbundled TypeScript
// source that has relative imports into the project server directory.
export default createHTTPHandler({
  router: appRouter,
  createContext: async (opts) => createContext(opts as never),
  basePath: "/api/trpc/",
});
