// src/schemas/generated-inputs.ts

import z from "zod";

import { generateCRUDSchemas } from "./input-generator";
import {
  AccountSchema,
  AppointmentSchema,
  AuditLogSchema,
  ClinicMemberSchema,
  ClinicSchema,
  ClinicSettingSchema,
  ConfigStoreSchema,
  DevelopmentalCheckSchema,
  DevelopmentalMilestoneSchema,
  DiagnosisSchema,
  DoctorSchema,
  DoseGuidelineSchema,
  DrugSchema,
  ExpenseCategorySchema,
  ExpenseSchema,
  ExpenseSubCategorySchema,
  FeatureSchema,
  FeedingLogSchema,
  FileSchema,
  FolderSchema,
  GrowthRecordSchema,
  GuardianSchema,
  ImmunizationSchema,
  LabTestSchema,
  MedicalRecordAccessSchema,
  MedicalRecordsSchema,
  NotificationSchema,
  PatientBillSchema,
  PatientSchema,
  PaymentSchema,
  PrescribedItemSchema,
  PrescriptionSchema,
  RateLimitSchema,
  RatingSchema,
  ReminderSchema,
  ServiceSchema,
  SessionSchema,
  SettingsSchema,
  StaffSchema,
  SystemSettingsSchema,
  TodoSchema,
  UserQuotaSchema,
  UserSchema,
  VaccineScheduleSchema,
  VerificationSchema,
  VitalSignsSchema,
  WHOGrowthStandardSchema,
  WorkingDaysSchema,
} from "./models";

// Generate CRUD schemas for each model
export const accountSchemas = generateCRUDSchemas(AccountSchema);
export const appointmentSchemas = generateCRUDSchemas(AppointmentSchema);
export const auditLogSchemas = generateCRUDSchemas(AuditLogSchema);
export const clinicMemberSchemas = generateCRUDSchemas(ClinicMemberSchema);
export const clinicSchemas = generateCRUDSchemas(ClinicSchema);
export const clinicSettingSchemas = generateCRUDSchemas(ClinicSettingSchema);
export const configStoreSchemas = generateCRUDSchemas(ConfigStoreSchema);
export const developmentalCheckSchemas = generateCRUDSchemas(DevelopmentalCheckSchema);
export const developmentalMilestoneSchemas = generateCRUDSchemas(DevelopmentalMilestoneSchema);
export const diagnosisSchemas = generateCRUDSchemas(DiagnosisSchema);
export const doctorSchemas = generateCRUDSchemas(DoctorSchema);
export const doseGuidelineSchemas = generateCRUDSchemas(DoseGuidelineSchema);
export const drugSchemas = generateCRUDSchemas(DrugSchema);
export const expenseCategorySchemas = generateCRUDSchemas(ExpenseCategorySchema);
export const expenseSchemas = generateCRUDSchemas(ExpenseSchema);
export const expenseSubCategorySchemas = generateCRUDSchemas(ExpenseSubCategorySchema);
export const featureSchemas = generateCRUDSchemas(FeatureSchema);
export const feedingLogSchemas = generateCRUDSchemas(FeedingLogSchema);
export const fileSchemas = generateCRUDSchemas(FileSchema);
export const folderSchemas = generateCRUDSchemas(FolderSchema);
export const growthRecordSchemas = generateCRUDSchemas(GrowthRecordSchema);
export const guardianSchemas = generateCRUDSchemas(GuardianSchema);
export const immunizationSchemas = generateCRUDSchemas(ImmunizationSchema);
export const labTestSchemas = generateCRUDSchemas(LabTestSchema);
export const medicalRecordAccessSchemas = generateCRUDSchemas(MedicalRecordAccessSchema);
export const medicalRecordsSchemas = generateCRUDSchemas(MedicalRecordsSchema);
export const notificationSchemas = generateCRUDSchemas(NotificationSchema);
export const patientBillSchemas = generateCRUDSchemas(PatientBillSchema);
export const patientSchemas = generateCRUDSchemas(PatientSchema, {
  createOmit: ["userId"],
  updateOmit: ["userId"],
  additionalFilters: {
    minAge: z.number().optional(),
    maxAge: z.number().optional(),
  },
});
export const paymentSchemas = generateCRUDSchemas(PaymentSchema);
export const prescribedItemSchemas = generateCRUDSchemas(PrescribedItemSchema);
export const prescriptionSchemas = generateCRUDSchemas(PrescriptionSchema);
export const rateLimitSchemas = generateCRUDSchemas(RateLimitSchema);
export const ratingSchemas = generateCRUDSchemas(RatingSchema);
export const reminderSchemas = generateCRUDSchemas(ReminderSchema);
export const serviceSchemas = generateCRUDSchemas(ServiceSchema);
export const sessionSchemas = generateCRUDSchemas(SessionSchema);
export const settingsSchemas = generateCRUDSchemas(SettingsSchema);
export const staffSchemas = generateCRUDSchemas(StaffSchema);
export const systemSettingsSchemas = generateCRUDSchemas(SystemSettingsSchema);
export const todoSchemas = generateCRUDSchemas(TodoSchema);
export const userQuotaSchemas = generateCRUDSchemas(UserQuotaSchema);
export const userSchemas = generateCRUDSchemas(UserSchema);
export const vaccineScheduleSchemas = generateCRUDSchemas(VaccineScheduleSchema);
export const verificationSchemas = generateCRUDSchemas(VerificationSchema);
export const vitalSignsSchemas = generateCRUDSchemas(VitalSignsSchema);
export const whoGrowthStandardSchemas = generateCRUDSchemas(WHOGrowthStandardSchema);
export const workingDaysSchemas = generateCRUDSchemas(WorkingDaysSchema);
