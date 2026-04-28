import  { type Session } from "@smarts/auth";

export type UserRoles = "ADMIN" | "PATIENT" | "STAFF" | "DOCTOR";

export const checkRole = (session: Session | null, roleToCheck: UserRoles): boolean =>
  session?.user?.role?.toLowerCase() === roleToCheck.toLowerCase();

// Client-safe utility functions that work with passed session data
export const getRoleFromSession = (session: Session | null): UserRoles => {
  const role = (session?.user?.role?.toUpperCase() as UserRoles) ?? "PATIENT";
  return role;
};

export const getUserFromSession = (session: Session | null) => session?.user ?? null;

export const getUserIdFromSession = (session: Session | null): string | null =>
  session?.user?.id ?? null;

export const getUserEmailFromSession = (session: Session | null): string | null =>
  session?.user?.email ?? null;

export const getUserNameFromSession = (session: Session | null): string | null =>
  session?.user?.name ?? null;

export const getUserRoleFromSession = (session: Session | null): string | null =>
  session?.user?.role ?? null;
