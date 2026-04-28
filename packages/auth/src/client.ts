import { env } from "@smarts/env/web";
import { adminClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import  { type auth } from "./";
import { ac, roles } from "./roles";

export const authClient = createAuthClient({
  baseURL: env.VITE_WEB_URL,
  plugins: [
    adminClient({
      ac,
      roles,
    }),
    inferAdditionalFields<typeof auth>(),
  ],
});

export type Session = typeof authClient.$Infer.Session;

export const { signIn, signOut, useSession } = authClient;
