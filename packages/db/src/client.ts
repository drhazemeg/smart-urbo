import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "@smarts/env/server";

import { PrismaClient } from "../prisma/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
  // Tune pool settings for performance:
  max: 10, // default in Prisma v7 with pg adapter
  idleTimeoutMillis: 10_000, // default in Prisma v7 with pg adapter
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: [
      { emit: "event", level: "query" },
      { emit: "event", level: "error" },
      { emit: "event", level: "info" },
      { emit: "event", level: "warn" },
    ],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
export const db = prisma;
export type DBClient = typeof prisma;
