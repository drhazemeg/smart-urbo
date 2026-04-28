// src/server/api/routers/health.ts

import z from "zod";

import { publicProcedure, router } from "..";

export const healthRouter = router({
  sayHello: publicProcedure
    .meta({ /* 👉 */ description: "This shows in the panel." })
    .input(z.object({ name: z.string() }))
    .handler(({ input }) => {return { greeting: `Hello ${input.name}!` }}),
  healthCheck: publicProcedure.handler(async () => {
    try {
      // Example: check database connection or external services
      const dbStatus = true; // replace with real DB check if needed
      const externalAPIStatus = true; // replace with real API check

      const healthy = dbStatus && externalAPIStatus;

      return {
        healthy,
        services: {
          database: dbStatus ? "ok" : "down",
          externalAPI: externalAPIStatus ? "ok" : "down",
        },
      };
    } catch {
      return {
        healthy: false,
        services: {
          database: "down",
          externalAPI: "down",
        },
      };
    }
  }),
});
