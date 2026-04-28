import { ORPCError, os } from "@orpc/server";

import  { type Context } from "./context";
export const or = os.$context<Context>();

const timingMiddleware = or.middleware(async ({ path, next }) => {
  const start = Date.now();
  const result = await next();
  const duration = Date.now() - start;

  if (process.env.NODE_ENV !== "production") {
    console.log(`[oRPC] ${path.join(".")} - ${duration}ms`);
  }

  return result;
});
export const publicProcedure = or.use(timingMiddleware);

const sessionMiddleware = or.middleware(async ({ context, next }) => {
  if (!(context.session && context.user)) {
    throw new ORPCError("UNAUTHORIZED", {
      message: "Authentication required. Please sign in.",
    });
  }

  return next({
    context: {
      ...context,
      session: context.session,
      user: context.user,
    } as Context & {
      session: NonNullable<Context["session"]>;
      user: NonNullable<Context["user"]>;
    },
  });
});

export const protectedProcedure = publicProcedure.use(sessionMiddleware);
export const router = or.router;
export const adminProcedure = protectedProcedure.use(sessionMiddleware);

export const clinicProcedure = protectedProcedure.use(sessionMiddleware);

export const doctorProcedure = clinicProcedure.use(sessionMiddleware);

export const staffProcedure = clinicProcedure.use(sessionMiddleware);

export function getClinicId(context: Pick<Context, "user">): string {
  const id = context.user?.clinic?.id;
  if (!id) {
    throw new ORPCError("BAD_REQUEST", { message: "No clinic associated with this account." });
  }
  return id;
}
