// packages/database/src/index.ts

// Export all generated types and utilities (server-side)
export * from "../prisma/generated/prisma/client";

// Export the PrismaClient instance (server-side only)

export { db, default as prisma } from "./client";
