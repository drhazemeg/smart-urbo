import  { type auth, type Session } from "@smarts/auth";
import { prisma } from "@smarts/db";
import  { type DBClient } from "@smarts/db/client";

// 1. Define AppContext clearly for consumption across the mono-repo
export type AppContext = {
  auth: typeof auth;
  clinicId: string | null; // Explicitly typed for better IDE support
  headers: Headers;
  prisma: DBClient;
  session: Session | null;
  user: Session["user"] | null;
};

export async function createContext({ req }: { req: Request }): Promise<AppContext> {
  // 2. Using dynamic import to avoid eager loading of auth in edge cases/build
  // Note: Ensure @smart-clinic/auth exports 'auth' as a constant
  const { auth: authInstance } = await import("@smarts/auth");

  const session = await authInstance.api.getSession({
    headers: req.headers,
  });

  return {
    session,
    user: session?.user ?? null,
    // 3. Optional Chaining safely extracts clinicId from the extended session user
    clinicId: session?.user.clinic?.id ?? null,
    prisma,
    auth: authInstance,
    headers: req.headers,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
