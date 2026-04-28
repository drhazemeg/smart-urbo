// types.ts - Shared types
import  { type auth } from "./index";

export type Session = typeof auth.$Infer.Session;
export type User = Session["user"];
export type UserRole = User["role"];
