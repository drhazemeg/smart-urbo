import dotenv from "dotenv";

// Load env FIRST, before any other imports
dotenv.config({
  path: "../../apps/web/.env",
});

import prisma from "./client";
import baseSeed from "./seed/seed";
import drugSeed from "./seed/seed-drugs";
import wfaSeed from "./seed/seed-wfa";

export type PrismaSeedClient = typeof prisma;

async function runAllSeeds(prisma: PrismaSeedClient): Promise<void> {
  console.log("🚀 Starting Master Seeding Orchestration...\n");

  const { clinics } = await baseSeed(prisma);
  console.log("✅ Base Data (Clinic / Faker) Seeded");
  console.log("--------------------------------------------------");

  await drugSeed(prisma, clinics);
  console.log("✅ NICU Drug Database Seeded");
  console.log("--------------------------------------------------");

  await wfaSeed(prisma);
  console.log("✅ WHO WFA (JSON) Seeded");
  console.log("--------------------------------------------------");

  console.log("🎉 All seeds completed successfully!");
}

runAllSeeds(prisma)
  .then(async () => {
    console.log("🔌 Database connection closed");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
