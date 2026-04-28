// moduleCollection.ts
import { createCollection, localOnlyCollectionOptions } from "@tanstack/react-db";
import z from "zod";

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
} from "../zod/schemas";

// Create all collections
export const accountsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (account) => account.id,
    schema: AccountSchema,
  }),
);

export const appointmentsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (appointment) => appointment.id,
    schema: AppointmentSchema,
  }),
);

export const auditLogsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (log) => log.id,
    schema: AuditLogSchema,
  }),
);

export const clinicMembersCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (member) => member.userId,
    schema: ClinicMemberSchema,
  }),
);

export const clinicsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (clinic) => clinic.id,
    schema: ClinicSchema,
  }),
);

export const clinicSettingsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (setting) => setting.id,
    schema: ClinicSettingSchema,
  }),
);

export const configStoreCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (config) => config.key,
    schema: ConfigStoreSchema,
  }),
);

export const developmentalChecksCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (check) => check.id,
    schema: DevelopmentalCheckSchema,
  }),
);

export const developmentalMilestonesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (milestone) => milestone.id,
    schema: DevelopmentalMilestoneSchema,
  }),
);

export const diagnosesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (diagnosis) => diagnosis.id,
    schema: DiagnosisSchema,
  }),
);

export const doctorsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (doctor) => doctor.id,
    schema: DoctorSchema,
  }),
);

export const doseGuidelinesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (guideline) => guideline.id,
    schema: DoseGuidelineSchema,
  }),
);

export const drugsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (drug) => drug.id,
    schema: DrugSchema,
  }),
);

export const expenseCategoriesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (category) => category.id,
    schema: ExpenseCategorySchema,
  }),
);

export const expensesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (expense) => expense.id,
    schema: ExpenseSchema,
  }),
);

export const expenseSubCategoriesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (subCategory) => subCategory.id,
    schema: ExpenseSubCategorySchema,
  }),
);

export const featuresCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (feature) => feature.id,
    schema: FeatureSchema,
  }),
);

export const feedingLogsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (log) => log.id,
    schema: FeedingLogSchema,
  }),
);

export const filesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (file) => file.id,
    schema: FileSchema,
  }),
);

export const foldersCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (folder) => folder.id,
    schema: FolderSchema,
  }),
);

export const growthRecordsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (record) => record.id,
    schema: GrowthRecordSchema,
  }),
);

export const guardiansCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (guardian) => guardian.id,
    schema: GuardianSchema,
  }),
);

export const immunizationsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (immunization) => immunization.id,
    schema: ImmunizationSchema,
  }),
);

export const labTestsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (test) => test.id,
    schema: LabTestSchema,
  }),
);

export const medicalRecordAccessCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (access) => access.id,
    schema: MedicalRecordAccessSchema,
  }),
);

export const medicalRecordsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (record) => record.id,
    schema: MedicalRecordsSchema,
  }),
);

export const notificationsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (notification) => notification.id,
    schema: NotificationSchema,
  }),
);

export const patientBillsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (bill) => bill.id,
    schema: PatientBillSchema,
  }),
);

export const patientsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (patient) => patient.id,
    schema: PatientSchema,
  }),
);

export const paymentsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (payment) => payment.id,
    schema: PaymentSchema,
  }),
);

export const prescribedItemsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (item) => item.id,
    schema: PrescribedItemSchema,
  }),
);

export const prescriptionsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (prescription) => prescription.id,
    schema: PrescriptionSchema,
  }),
);

export const rateLimitsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (limit) => limit.id,
    schema: RateLimitSchema,
  }),
);

export const ratingsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (rating) => rating.id,
    schema: RatingSchema,
  }),
);

export const remindersCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (reminder) => reminder.id,
    schema: ReminderSchema,
  }),
);

export const servicesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (service) => service.id,
    schema: ServiceSchema,
  }),
);

export const sessionsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (session) => session.id,
    schema: SessionSchema,
  }),
);

export const settingsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (setting) => setting.id,
    schema: SettingsSchema,
  }),
);

export const staffCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (staff) => staff.id,
    schema: StaffSchema,
  }),
);

export const systemSettingsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (setting) => setting.id,
    schema: SystemSettingsSchema,
  }),
);

export const todosCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (todo) => todo.id,
    schema: TodoSchema,
  }),
);

export const userQuotasCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (quota) => quota.userId,
    schema: UserQuotaSchema,
  }),
);

export const usersCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (user) => user.id,
    schema: UserSchema,
  }),
);

export const vaccineSchedulesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (schedule) => schedule.id,
    schema: VaccineScheduleSchema,
  }),
);

export const verificationsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (verification) => verification.id,
    schema: VerificationSchema,
  }),
);

export const vitalSignsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (signs) => signs.id,
    schema: VitalSignsSchema,
  }),
);

export const whoGrowthStandardsCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (standard) => standard.id,
    schema: WHOGrowthStandardSchema,
  }),
);

export const workingDaysCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (day) => day.id,
    schema: WorkingDaysSchema,
  }),
);

const MessageSchema = z.object({
  id: z.number(),
  text: z.string(),
  user: z.string(),
});

export type Message = z.infer<typeof MessageSchema>;

export const messagesCollection = createCollection(
  localOnlyCollectionOptions({
    getKey: (message) => message.id,
    schema: MessageSchema,
  }),
);

// Export all collections as a single object for easy importing
export const collections = {
  accounts: accountsCollection,
  appointments: appointmentsCollection,
  auditLogs: auditLogsCollection,
  clinicMembers: clinicMembersCollection,
  clinics: clinicsCollection,
  clinicSettings: clinicSettingsCollection,
  configStore: configStoreCollection,
  developmentalChecks: developmentalChecksCollection,
  developmentalMilestones: developmentalMilestonesCollection,
  diagnoses: diagnosesCollection,
  doctors: doctorsCollection,
  doseGuidelines: doseGuidelinesCollection,
  drugs: drugsCollection,
  expenseCategories: expenseCategoriesCollection,
  expenses: expensesCollection,
  expenseSubCategories: expenseSubCategoriesCollection,
  features: featuresCollection,
  feedingLogs: feedingLogsCollection,
  files: filesCollection,
  folders: foldersCollection,
  growthRecords: growthRecordsCollection,
  guardians: guardiansCollection,
  immunizations: immunizationsCollection,
  labTests: labTestsCollection,
  medicalRecordAccess: medicalRecordAccessCollection,
  medicalRecords: medicalRecordsCollection,
  notifications: notificationsCollection,
  patientBills: patientBillsCollection,
  patients: patientsCollection,
  payments: paymentsCollection,
  prescribedItems: prescribedItemsCollection,
  prescriptions: prescriptionsCollection,
  rateLimits: rateLimitsCollection,
  ratings: ratingsCollection,
  reminders: remindersCollection,
  services: servicesCollection,
  sessions: sessionsCollection,
  settings: settingsCollection,
  staff: staffCollection,
  systemSettings: systemSettingsCollection,
  todos: todosCollection,
  userQuotas: userQuotasCollection,
  users: usersCollection,
  vaccineSchedules: vaccineSchedulesCollection,
  verifications: verificationsCollection,
  vitalSigns: vitalSignsCollection,
  whoGrowthStandards: whoGrowthStandardsCollection,
  workingDays: workingDaysCollection,
};
