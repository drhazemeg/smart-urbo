import  { type InferRouterInputs, type InferRouterOutputs } from "@orpc/server";

import  { type appRouter } from "../routers";

/**
 * URL Utilities
 */
export function getBaseUrl() {
  if (typeof window !== "undefined") return "";
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function getUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "";
}

/**
 * Transformer Configuration
 * Standard superjson handles Date, BigInt, Map, and Set automatically.
 */

/**
 * oRPC Type Inference
 */
export type RouterInputs = InferRouterInputs<typeof appRouter>;
export type RouterOutputs = InferRouterOutputs<typeof appRouter>;

// Sub-router inputs/outputs
export type AdminInputs = RouterInputs["admin"];
export type AdminOutputs = RouterOutputs["admin"];

export type AppointmentInputs = RouterInputs["appointment"];
export type AppointmentOutputs = RouterOutputs["appointment"];

export type AuthInputs = RouterInputs["auth"];
export type AuthOutputs = RouterOutputs["auth"];

export type DoctorInputs = RouterInputs["doctor"];
export type DoctorOutputs = RouterOutputs["doctor"];

export type MedicalRecordsInputs = RouterInputs["medicalRecord"];
export type MedicalRecordsOutputs = RouterOutputs["medicalRecord"];

export type PatientInputs = RouterInputs["patient"];
export type PatientOutputs = RouterOutputs["patient"];

export type PaymentInputs = RouterInputs["payment"];
export type PaymentOutputs = RouterOutputs["payment"];

export type StaffInputs = RouterInputs["staff"];
export type StaffOutputs = RouterOutputs["staff"];

export type VitalSignsInputs = RouterInputs["vitalSigns"];
export type VitalSignsOutputs = RouterOutputs["vitalSigns"];
