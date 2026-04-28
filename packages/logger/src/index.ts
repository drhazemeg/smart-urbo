import { randomUUID } from "node:crypto";

import { QueryClient } from "@tanstack/react-query";
import pino, { type Logger as PinoLogger } from "pino";

/* =========================================================
   ENV DETECTION
   ========================================================= */

const isDev = process.env.NODE_ENV !== "production";

const isCLI =
  process.argv.some((arg) =>
    ["auth", "prisma", "migrate", "seed", "generate"].some((cmd) => arg.includes(cmd)),
  ) || process.env.BUN_INSTALL === "1";

/* =========================================================
   SAFE SERIALIZER
   ========================================================= */

function safeSerialize(value: unknown): unknown {
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: isDev ? value.stack : undefined,
    };
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return String(value);
  }
}

/* =========================================================
   COMPAT LOGGER ARG NORMALIZER
   Supports BOTH:
   logger.error("msg", { error })
   logger.error({ error }, "msg")
   ========================================================= */

type LogPayload = Record<string, unknown>;

function normalizeArgs(
  arg1?: string | LogPayload,
  arg2?: string | LogPayload,
): [LogPayload, string] {
  if (typeof arg1 === "string") {
    return [typeof arg2 === "object" && arg2 !== null ? arg2 : {}, arg1];
  }

  if (typeof arg1 === "object" && arg1 !== null) {
    return [arg1, typeof arg2 === "string" ? arg2 : ""];
  }

  return [{}, ""];
}

/* =========================================================
   BASE LOGGER
   ========================================================= */

const baseLogger = pino({
  level: process.env.LOG_LEVEL ?? (isDev ? "debug" : "info"),
  transport:
    isDev && !isCLI
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
            singleLine: false,
          },
        }
      : undefined,
  formatters: {
    level: (label) => {return { level: label }},
    bindings: (bindings) => {return {
      pid: bindings.pid,
      host: bindings.hostname,
      env: process.env.NODE_ENV,
    }},
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/* =========================================================
   WRAPPED LOGGER
   ========================================================= */

function createCompatLogger(loggerInstance: PinoLogger) {
  return {
    child(context: Record<string, unknown>) {
      return createCompatLogger(
        loggerInstance.child({
          ...context,
        }),
      );
    },

    debug(arg1?: string | LogPayload, arg2?: string | LogPayload) {
      const [obj, msg] = normalizeArgs(arg1, arg2);
      loggerInstance.debug(safeSerialize(obj), msg);
    },

    info(arg1?: string | LogPayload, arg2?: string | LogPayload) {
      const [obj, msg] = normalizeArgs(arg1, arg2);
      loggerInstance.info(safeSerialize(obj), msg);
    },

    warn(arg1?: string | LogPayload, arg2?: string | LogPayload) {
      const [obj, msg] = normalizeArgs(arg1, arg2);
      loggerInstance.warn(safeSerialize(obj), msg);
    },

    error(arg1?: string | LogPayload, arg2?: string | LogPayload) {
      const [obj, msg] = normalizeArgs(arg1, arg2);
      loggerInstance.error(safeSerialize(obj), msg);
    },
  };
}

export const logger = createCompatLogger(baseLogger);

/* =========================================================
   REQUEST CONTEXT
   ========================================================= */

export function createRequestContext(userId?: string, clinicId?: string) {
  return {
    requestId: randomUUID(),
    userId,
    clinicId,
  };
}

export function createChildLogger(context: Record<string, unknown> = {}) {
  return logger.child({
    requestId: context.requestId ?? randomUUID(),
    ...context,
  });
}

/* =========================================================
   DURATION WRAPPER
   ========================================================= */

export async function withDuration<T>(
  operation: () => Promise<T>,
  log: ReturnType<typeof createCompatLogger>,
  operationName: string,
  metadata: Record<string, unknown> = {},
): Promise<T> {
  const start = performance.now();

  try {
    const result = await operation();

    log.info(
      {
        operationName,
        durationMs: Math.round(performance.now() - start),
        ...metadata,
      },
      `${operationName} completed`,
    );

    return result;
  } catch (error) {
    log.error(
      {
        operationName,
        durationMs: Math.round(performance.now() - start),
        error: safeSerialize(error),
        ...metadata,
      },
      `${operationName} failed`,
    );

    throw error;
  }
}

/* =========================================================
   PRISMA LOGGER
   ========================================================= */

export function attachPrismaLogger(prisma: {
  $on: (
    event: string,
    callback: (e: {
      query?: string;
      params?: string;
      duration?: number;
      target?: string;
      message?: string;
    }) => void,
  ) => void;
}) {
  prisma.$on("query", (e) => {
    logger.debug(
      {
        type: "prisma.query",
        query: e.query,
        params: e.params,
        durationMs: e.duration,
        target: e.target,
      },
      "Prisma query executed",
    );
  });

  prisma.$on("error", (e) => {
    logger.error(
      {
        type: "prisma.error",
        message: e.message,
        target: e.target,
      },
      "Prisma error",
    );
  });

  prisma.$on("warn", (e) => {
    logger.warn(
      {
        type: "prisma.warn",
        message: e.message,
      },
      "Prisma warning",
    );
  });
}

/* =========================================================
   ORPC LOGGER
   ========================================================= */

export async function withORPCLogging<T>(
  procedureName: string,
  context: Record<string, unknown>,
  fn: () => Promise<T>,
): Promise<T> {
  return withDuration(
    fn,
    createChildLogger({
      type: "orpc.procedure",
      procedure: procedureName,
      ...context,
    }),
    procedureName,
  );
}

/* =========================================================
   TANSTACK QUERY LOGGER
   ========================================================= */

export function createTanStackQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 60_000,
      },
    },
  });
}

export const tanStackLogger = {
  log: (...args: unknown[]) =>
    logger.info(
      {
        type: "tanstack.query",
        args: args.map(safeSerialize),
      },
      "TanStack Query log",
    ),

  warn: (...args: unknown[]) =>
    logger.warn(
      {
        type: "tanstack.query",
        args: args.map(safeSerialize),
      },
      "TanStack Query warning",
    ),

  error: (...args: unknown[]) =>
    logger.error(
      {
        type: "tanstack.query",
        args: args.map(safeSerialize),
      },
      "TanStack Query error",
    ),
};

/* =========================================================
   QUERY HELPERS
   ========================================================= */

export function createLoggedQueryOptions<TData, TVariables = void>(
  queryKey: string[],
  queryFn: (variables?: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData) => void;
    onError?: (error: Error) => void;
  },
) {
  return {
    queryKey,

    queryFn: async (variables?: TVariables) => {
      const start = performance.now();

      try {
        const result = await queryFn(variables);

        logger.info(
          {
            type: "query.custom",
            queryKey,
            durationMs: Math.round(performance.now() - start),
          },
          "Query succeeded",
        );

        options?.onSuccess?.(result);

        return result;
      } catch (error) {
        logger.error(
          {
            type: "query.custom",
            queryKey,
            durationMs: Math.round(performance.now() - start),
            error: safeSerialize(error),
          },
          "Query failed",
        );

        options?.onError?.(error as Error);

        throw error;
      }
    },
  };
}

export type { Logger } from "./types/index";
export { getRealIpFromHeaders, normalizeIp } from "./utils/index";
/**
 * @smarts/logger
 *
 * Main entry point. Re-exports everything consumers need.
 *
 * Import paths:
 *   - `@smarts/logger`                          → types + utilities
 *   - `@smarts/logger/server`                   → server setup (configureLogger, getLogger)
 *   - `@smarts/logger/client`                   → client setup (configureLoggerSync)
 *   - `@smarts/logger/server/hono`              → Hono middleware
 *   - `@smarts/logger/server/tanstack-start`    → TanStack Start middleware
 */
