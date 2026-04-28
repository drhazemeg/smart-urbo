# @smart-clinic/logger — Usage Guide

Built on [LogTape](https://logtape.org), this package provides structured, hierarchical logging for both server and client environments, plus drop-in middleware for Hono and TanStack Start.

---

## Import Map

| Import path                                  | What you get                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| `@smart-clinic/logger`                       | `Logger` type + IP utilities                                                    |
| `@smart-clinic/logger/server`                | `configureLogger`, `getLogger`                                                  |
| `@smart-clinic/logger/client`                | `configureLoggerSync`                                                           |
| `@smart-clinic/logger/server/hono`           | `honoLoggerMiddlewareChain`                                                     |
| `@smart-clinic/logger/server/tanstack-start` | `tanstackStartServerFnLoggerMiddleware`, `tanstackStartRequestLoggerMiddleware` |

---

## 1. Server Setup

Call `configureLogger` **once** at application startup, before any other code runs.

```typescript
// src/index.ts (or server entry point)
import { configureLogger, getLogger } from "@smart-clinic/logger/server";

await configureLogger(); // uses sensible defaults

const logger = getLogger(["server"]);
logger.info("Server started on port {port}", { port: 3000 });
```

### Custom configuration

`configureLogger` deep-merges your config with the defaults, so you only need to specify what you want to change.

```typescript
await configureLogger({
  loggers: [
    // Add a new category
    { category: ["server", "auth"], lowestLevel: "debug", sinks: ["console"] },
    // Quiet down DB logs in production
    { category: ["server", "db"], lowestLevel: "warning", sinks: ["console"] },
  ],
});
```

### Built-in server categories

| Constant                                | Category array        | Default level |
| --------------------------------------- | --------------------- | ------------- |
| `LOGGER_CATEGORIES_SERVER.CATCH_ALL`    | `[]`                  | `debug`       |
| `LOGGER_CATEGORIES_SERVER.LOGTAPE_META` | `["logtape", "meta"]` | `warning`     |
| `LOGGER_CATEGORIES_SERVER.SERVER`       | `["server"]`          | `trace`       |
| `LOGGER_CATEGORIES_SERVER.SERVER_DB`    | `["server", "db"]`    | `debug`       |

---

## 2. Client Setup

Call `configureLoggerSync` in your app entry point or root layout. It is safe to call multiple times — it only configures once.

```typescript
// app/root.tsx or similar
import { configureLoggerSync } from "@smart-clinic/logger/client";

configureLoggerSync(); // uses sensible defaults
```

### Built-in client categories

| Constant                                  | Category array                   |
| ----------------------------------------- | -------------------------------- |
| `LOGGER_CATEGORIES_CLIENT.WEB`            | `["web"]`                        |
| `LOGGER_CATEGORIES_CLIENT.WEB_CLIENT`     | `["web", "client"]`              |
| `LOGGER_CATEGORIES_CLIENT.WEB_SERVER`     | `["web", "server"]`              |
| `LOGGER_CATEGORIES_CLIENT.WEB_SERVER_API` | `["web", "server", "api"]`       |
| `LOGGER_CATEGORIES_CLIENT.WEB_SERVER_FN`  | `["web", "server", "functions"]` |

---

## 3. Getting a Logger

After configuration, get a logger anywhere using `getLogger` from `@logtape/logtape` (re-exported from `@smart-clinic/logger/server`).

```typescript
import { getLogger } from "@smart-clinic/logger/server";

// Match a configured category
const logger = getLogger(["server", "db"]);

// Logs inherit from parent categories — ["server", "db"] inherits from ["server"]
logger.debug("Query executed in {durationMs}ms", { durationMs: 42 });
logger.info("Connected to database {name}", { name: "clinic_db" });
logger.warn("Slow query detected", { query, durationMs });
logger.error("Query failed", { error, query });
```

### Contextual loggers

Use `.with()` to attach persistent context to a logger instance. This is ideal for request-scoped logging.

```typescript
const requestLogger = logger.with({
  requestId: "abc-123",
  userId: "user-456",
  clinicId: "clinic-789",
});

// Every log from requestLogger automatically includes requestId, userId, clinicId
requestLogger.info("Patient record accessed");
requestLogger.warn("Unauthorized field access attempted");
```

---

## 4. Hono Middleware

The middleware chain adds a request ID, logs request/response pairs, and injects a context-aware logger into `c.var.logger`.

```typescript
import { Hono } from "hono";
import { getConnInfo } from "@hono/node-server/conninfo";
import { getLogger } from "@smart-clinic/logger/server";
import { honoLoggerMiddlewareChain } from "@smart-clinic/logger/server/hono";

const app = new Hono();
const logger = getLogger(["server"]);

app.use(
  "*",
  ...honoLoggerMiddlewareChain({
    logger,
    getConnInfoFn: getConnInfo,
    excludePaths: ["/health", "/metrics"], // skip noisy health checks
    excludeIps: ["127.0.0.1"], // skip internal probes
    context: { app: "api", version: "1.0" }, // extra fields on every log
  }),
);

app.get("/api/patients", (c) => {
  // logger is pre-loaded with requestId, ip, method, path, userAgent, etc.
  c.var.logger.info("Fetching patient list");
  return c.json({ patients: [] });
});
```

What gets logged automatically:

- `-->` on request arrival (at `trace` level)
- `<--` on response with status code and duration (at `trace` level)
- All fields: `requestId`, `ip`, `method`, `path`, `routePath`, `userAgent`, `referer`, `query`

---

## 5. TanStack Start Middleware

Two middleware variants are available depending on what you need to intercept.

### Request middleware (HTTP-level)

Logs every incoming HTTP request to the server.

```typescript
// app/middleware.ts
import { getLogger } from "@smart-clinic/logger/server";
import { tanstackStartRequestLoggerMiddleware } from "@smart-clinic/logger/server/tanstack-start";

const logger = getLogger(["server"]);

export const requestLoggerMiddleware = tanstackStartRequestLoggerMiddleware({
  logger,
  excludePaths: ["/favicon.ico", "/_build"],
  context: { app: "web" },
});
```

### Server function middleware

Logs individual server function calls (tRPC-style functions in TanStack Start).

```typescript
// app/middleware.ts
import { getLogger } from "@smart-clinic/logger/server";
import { tanstackStartServerFnLoggerMiddleware } from "@smart-clinic/logger/server/tanstack-start";

const logger = getLogger(["server"]);

export const serverFnLoggerMiddleware = tanstackStartServerFnLoggerMiddleware({
  logger,
  context: { app: "web" },
});
```

### Using the injected logger in server functions

```typescript
import { createServerFn } from "@tanstack/react-start";
import { serverFnLoggerMiddleware } from "~/middleware";

const getPatients = createServerFn()
  .middleware([serverFnLoggerMiddleware])
  .handler(async ({ context }) => {
    context.logger.info("Fetching patients");
    // ...
  });
```

---

## 6. Log Levels

From most to least verbose:

| Level     | When to use                                                |
| --------- | ---------------------------------------------------------- |
| `trace`   | Request/response lifecycle, internal framework events      |
| `debug`   | Detailed flow information useful during development        |
| `info`    | Normal operations worth recording (created, updated, etc.) |
| `warning` | Unexpected but recoverable situations                      |
| `error`   | Failures that need attention                               |
| `fatal`   | Unrecoverable errors that crash the process                |

```typescript
logger.trace("Cache miss for key {key}", { key });
logger.debug("Parsed {count} records", { count });
logger.info("Appointment created", { appointmentId, patientId });
logger.warn("Payment retry attempt {attempt}", { attempt, paymentId });
logger.error("Failed to send notification", { error, userId });
logger.fatal("Database connection lost — shutting down");
```

---

## 7. Structured Logging Patterns

LogTape uses `{placeholder}` syntax in message templates. Always pass data as the second argument — never interpolate directly into the string.

```typescript
// ✅ Correct — structured, queryable
logger.info("Patient {patientId} checked in at {time}", { patientId, time });

// ❌ Avoid — loses structure, can't filter by patientId
logger.info(`Patient ${patientId} checked in at ${time}`);
```

### Service-level pattern

```typescript
// In a service file
import { getLogger } from "@smart-clinic/logger/server";

const logger = getLogger(["server", "db"]);

export class PatientService {
  async getPatient(id: string, clinicId: string) {
    const start = Date.now();
    try {
      const patient = await prisma.patient.findFirst({ where: { id, clinicId } });
      logger.debug("Patient fetched in {durationMs}ms", { id, durationMs: Date.now() - start });
      return patient;
    } catch (error) {
      logger.error("Failed to fetch patient {id}", { id, error });
      throw error;
    }
  }
}
```

---

## 8. Category Hierarchy

LogTape categories are hierarchical. A logger for `["server", "db"]` inherits sink and level configuration from `["server"]` if no specific config exists for `["server", "db"]`.

```
[]                    ← catch-all (everything)
└── ["server"]        ← all server logs
    ├── ["server", "db"]     ← database logs
    └── ["server", "auth"]   ← auth logs (add your own)
```

This means you can silence a whole subtree by configuring the parent:

```typescript
await configureLogger({
  loggers: [
    // Silence all server logs below warning in production
    { category: ["server"], lowestLevel: "warning", sinks: ["console"] },
  ],
});
```

---

## 9. Adding a New Category

1. Add the constant to the appropriate categories object:

```typescript
// In your app code (not the package itself)
import { LOGGER_CATEGORIES_SERVER } from "@smart-clinic/logger/server";

// Or define your own
const MY_CATEGORIES = {
  PAYMENTS: ["server", "payments"],
  IMMUNIZATION: ["server", "immunization"],
} as const;
```

2. Register it in `configureLogger`:

```typescript
await configureLogger({
  loggers: [
    { category: ["server", "payments"], lowestLevel: "debug", sinks: ["console"] },
    { category: ["server", "immunization"], lowestLevel: "info", sinks: ["console"] },
  ],
});
```

3. Use it:

```typescript
const logger = getLogger(["server", "payments"]);
logger.info("Payment processed", { paymentId, amount });
```
