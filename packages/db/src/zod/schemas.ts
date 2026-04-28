/**
 * Prisma Zod Generator - Single File (inlined)
 * Auto-generated. Do not edit.
 */

import Decimal from "decimal.js";
import * as z from "zod";
// File: TransactionIsolationLevel.schema.ts

export const TransactionIsolationLevelSchema = z.enum([
  "ReadUncommitted",
  "ReadCommitted",
  "RepeatableRead",
  "Serializable",
]);

export type TransactionIsolationLevel = z.infer<typeof TransactionIsolationLevelSchema>;

// File: UserScalarFieldEnum.schema.ts

export const UserScalarFieldEnumSchema = z.enum([
  "id",
  "name",
  "email",
  "emailVerified",
  "image",
  "createdAt",
  "updatedAt",
  "role",
  "banned",
  "banReason",
  "banExpires",
  "twoFactorEnabled",
  "deletedAt",
  "clinicId",
  "password",
  "phone",
  "isAdmin",
  "pushNotificationsEnabled",
  "emailNotificationsEnabled",
  "staffId",
  "doctorId",
  "patientAccesses",
]);

export type UserScalarFieldEnum = z.infer<typeof UserScalarFieldEnumSchema>;

// File: SessionScalarFieldEnum.schema.ts

export const SessionScalarFieldEnumSchema = z.enum([
  "id",
  "expiresAt",
  "token",
  "createdAt",
  "updatedAt",
  "ipAddress",
  "userAgent",
  "userId",
  "impersonatedBy",
]);

export type SessionScalarFieldEnum = z.infer<typeof SessionScalarFieldEnumSchema>;

// File: AccountScalarFieldEnum.schema.ts

export const AccountScalarFieldEnumSchema = z.enum([
  "id",
  "accountId",
  "providerId",
  "userId",
  "accessToken",
  "refreshToken",
  "idToken",
  "accessTokenExpiresAt",
  "refreshTokenExpiresAt",
  "scope",
  "password",
  "createdAt",
  "updatedAt",
]);

export type AccountScalarFieldEnum = z.infer<typeof AccountScalarFieldEnumSchema>;

// File: VerificationScalarFieldEnum.schema.ts

export const VerificationScalarFieldEnumSchema = z.enum([
  "id",
  "identifier",
  "value",
  "expiresAt",
  "createdAt",
  "updatedAt",
]);

export type VerificationScalarFieldEnum = z.infer<typeof VerificationScalarFieldEnumSchema>;

// File: RateLimitScalarFieldEnum.schema.ts

export const RateLimitScalarFieldEnumSchema = z.enum(["id", "key", "count", "lastRequest"]);

export type RateLimitScalarFieldEnum = z.infer<typeof RateLimitScalarFieldEnumSchema>;

// File: FeatureScalarFieldEnum.schema.ts

export const FeatureScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "title",
  "description",
  "icon",
  "color",
  "order",
  "isActive",
]);

export type FeatureScalarFieldEnum = z.infer<typeof FeatureScalarFieldEnumSchema>;

// File: FileScalarFieldEnum.schema.ts

export const FileScalarFieldEnumSchema = z.enum([
  "id",
  "slug",
  "userId",
  "folderId",
  "filename",
  "searchText",
  "size",
  "mimeType",
  "createdAt",
  "updatedAt",
]);

export type FileScalarFieldEnum = z.infer<typeof FileScalarFieldEnumSchema>;

// File: FolderScalarFieldEnum.schema.ts

export const FolderScalarFieldEnumSchema = z.enum([
  "id",
  "userId",
  "name",
  "parentId",
  "createdAt",
  "updatedAt",
]);

export type FolderScalarFieldEnum = z.infer<typeof FolderScalarFieldEnumSchema>;

// File: SettingsScalarFieldEnum.schema.ts

export const SettingsScalarFieldEnumSchema = z.enum([
  "id",
  "key",
  "value",
  "createdAt",
  "updatedAt",
]);

export type SettingsScalarFieldEnum = z.infer<typeof SettingsScalarFieldEnumSchema>;

// File: NotificationScalarFieldEnum.schema.ts

export const NotificationScalarFieldEnumSchema = z.enum([
  "id",
  "userId",
  "title",
  "message",
  "type",
  "read",
  "readAt",
  "createdAt",
]);

export type NotificationScalarFieldEnum = z.infer<typeof NotificationScalarFieldEnumSchema>;

// File: AuditLogScalarFieldEnum.schema.ts

export const AuditLogScalarFieldEnumSchema = z.enum([
  "id",
  "userId",
  "action",
  "level",
  "details",
  "resource",
  "resourceId",
  "metadata",
  "ipAddress",
  "userAgent",
  "createdAt",
  "recordId",
  "model",
  "message",
  "timestamp",
  "clinicId",
  "updatedAt",
]);

export type AuditLogScalarFieldEnum = z.infer<typeof AuditLogScalarFieldEnumSchema>;

// File: SystemSettingsScalarFieldEnum.schema.ts

export const SystemSettingsScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "theme",
  "maintenanceMode",
  "maintenanceMessage",
  "maintenanceStartedAt",
  "maintenanceEndTime",
  "updatedAt",
  "updatedBy",
]);

export type SystemSettingsScalarFieldEnum = z.infer<typeof SystemSettingsScalarFieldEnumSchema>;

// File: ClinicScalarFieldEnum.schema.ts

export const ClinicScalarFieldEnumSchema = z.enum([
  "id",
  "name",
  "email",
  "createdAt",
  "updatedAt",
  "timezone",
  "address",
  "phone",
  "deletedAt",
  "isDeleted",
  "logo",
]);

export type ClinicScalarFieldEnum = z.infer<typeof ClinicScalarFieldEnumSchema>;

// File: ClinicMemberScalarFieldEnum.schema.ts

export const ClinicMemberScalarFieldEnumSchema = z.enum([
  "userId",
  "clinicId",
  "createdAt",
  "updatedAt",
  "role",
]);

export type ClinicMemberScalarFieldEnum = z.infer<typeof ClinicMemberScalarFieldEnumSchema>;

// File: DoctorScalarFieldEnum.schema.ts

export const DoctorScalarFieldEnumSchema = z.enum([
  "id",
  "email",
  "name",
  "userId",
  "clinicId",
  "specialty",
  "licenseNumber",
  "phone",
  "address",
  "department",
  "img",
  "colorCode",
  "availabilityStatus",
  "availableFromWeekDay",
  "availableToWeekDay",
  "isActive",
  "status",
  "availableFromTime",
  "availableToTime",
  "type",
  "createdAt",
  "updatedAt",
  "appointmentPrice",
  "role",
  "deletedAt",
  "isDeleted",
]);

export type DoctorScalarFieldEnum = z.infer<typeof DoctorScalarFieldEnumSchema>;

// File: WorkingDaysScalarFieldEnum.schema.ts

export const WorkingDaysScalarFieldEnumSchema = z.enum([
  "id",
  "doctorId",
  "clinicId",
  "day",
  "startTime",
  "endTime",
  "createdAt",
  "updatedAt",
]);

export type WorkingDaysScalarFieldEnum = z.infer<typeof WorkingDaysScalarFieldEnumSchema>;

// File: StaffScalarFieldEnum.schema.ts

export const StaffScalarFieldEnumSchema = z.enum([
  "id",
  "email",
  "name",
  "phone",
  "userId",
  "clinicId",
  "address",
  "department",
  "img",
  "licenseNumber",
  "colorCode",
  "hireDate",
  "salary",
  "role",
  "status",
  "createdAt",
  "updatedAt",
  "deletedAt",
  "isActive",
]);

export type StaffScalarFieldEnum = z.infer<typeof StaffScalarFieldEnumSchema>;

// File: PaymentScalarFieldEnum.schema.ts

export const PaymentScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "billId",
  "patientId",
  "appointmentId",
  "billDate",
  "paymentDate",
  "discount",
  "totalAmount",
  "amountPaid",
  "amount",
  "status",
  "insurance",
  "insuranceId",
  "serviceDate",
  "dueDate",
  "paidDate",
  "notes",
  "deletedAt",
  "isDeleted",
  "paymentMethod",
  "receiptNumber",
  "createdAt",
  "updatedAt",
]);

export type PaymentScalarFieldEnum = z.infer<typeof PaymentScalarFieldEnumSchema>;

// File: ReminderScalarFieldEnum.schema.ts

export const ReminderScalarFieldEnumSchema = z.enum([
  "id",
  "appointmentId",
  "method",
  "sentAt",
  "status",
]);

export type ReminderScalarFieldEnum = z.infer<typeof ReminderScalarFieldEnumSchema>;

// File: PatientBillScalarFieldEnum.schema.ts

export const PatientBillScalarFieldEnumSchema = z.enum([
  "id",
  "billId",
  "serviceId",
  "clinicId",
  "serviceDate",
  "quantity",
  "unitCost",
  "totalCost",
  "createdAt",
  "updatedAt",
]);

export type PatientBillScalarFieldEnum = z.infer<typeof PatientBillScalarFieldEnumSchema>;

// File: ServiceScalarFieldEnum.schema.ts

export const ServiceScalarFieldEnumSchema = z.enum([
  "id",
  "serviceName",
  "description",
  "price",
  "category",
  "duration",
  "isAvailable",
  "clinicId",
  "status",
  "icon",
  "color",
  "createdAt",
  "updatedAt",
  "deletedAt",
  "isDeleted",
]);

export type ServiceScalarFieldEnum = z.infer<typeof ServiceScalarFieldEnumSchema>;

// File: ClinicSettingScalarFieldEnum.schema.ts

export const ClinicSettingScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "openingTime",
  "closingTime",
  "workingDays",
  "defaultAppointmentDuration",
  "requireEmergencyContact",
  "createdAt",
  "updatedAt",
]);

export type ClinicSettingScalarFieldEnum = z.infer<typeof ClinicSettingScalarFieldEnumSchema>;

// File: WHOGrowthStandardScalarFieldEnum.schema.ts

export const WHOGrowthStandardScalarFieldEnumSchema = z.enum([
  "id",
  "ageInMonths",
  "ageDays",
  "gender",
  "chartType",
  "measurementType",
  "lValue",
  "mValue",
  "sValue",
  "sd0",
  "sd1neg",
  "sd1pos",
  "sd2neg",
  "sd2pos",
  "sd3neg",
  "sd3pos",
  "sd4neg",
  "sd4pos",
  "createdAt",
  "updatedAt",
]);

export type WHOGrowthStandardScalarFieldEnum = z.infer<
  typeof WHOGrowthStandardScalarFieldEnumSchema
>;

// File: RatingScalarFieldEnum.schema.ts

export const RatingScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "staffId",
  "patientId",
  "rating",
  "comment",
  "createdAt",
  "updatedAt",
]);

export type RatingScalarFieldEnum = z.infer<typeof RatingScalarFieldEnumSchema>;

// File: PrescriptionScalarFieldEnum.schema.ts

export const PrescriptionScalarFieldEnumSchema = z.enum([
  "id",
  "medicalRecordId",
  "doctorId",
  "patientId",
  "encounterId",
  "medicationName",
  "instructions",
  "issuedDate",
  "endDate",
  "status",
  "clinicId",
  "createdAt",
  "updatedAt",
]);

export type PrescriptionScalarFieldEnum = z.infer<typeof PrescriptionScalarFieldEnumSchema>;

// File: DrugScalarFieldEnum.schema.ts

export const DrugScalarFieldEnumSchema = z.enum([
  "id",
  "name",
  "createdAt",
  "updatedAt",
  "genericName",
  "strength",
  "strengthUnit",
  "form",
  "category",
  "isAvailable",
  "requiresPrescription",
  "isControlled",
]);

export type DrugScalarFieldEnum = z.infer<typeof DrugScalarFieldEnumSchema>;

// File: DoseGuidelineScalarFieldEnum.schema.ts

export const DoseGuidelineScalarFieldEnumSchema = z.enum([
  "id",
  "drugId",
  "route",
  "clinicalIndication",
  "minDosePerKg",
  "maxDosePerKg",
  "doseUnit",
  "frequencyDays",
  "gestationalAgeWeeksMin",
  "gestationalAgeWeeksMax",
  "postNatalAgeDaysMin",
  "postNatalAgeDaysMax",
  "maxDosePer24h",
  "stockConcentrationMgMl",
  "finalConcentrationMgMl",
  "minInfusionTimeMin",
  "compatibilityDiluent",
  "createdAt",
  "updatedAt",
]);

export type DoseGuidelineScalarFieldEnum = z.infer<typeof DoseGuidelineScalarFieldEnumSchema>;

// File: PrescribedItemScalarFieldEnum.schema.ts

export const PrescribedItemScalarFieldEnumSchema = z.enum([
  "id",
  "prescriptionId",
  "drugId",
  "dosageValue",
  "dosageUnit",
  "drugName",
  "frequency",
  "duration",
  "instructions",
  "drugRoute",
  "createdAt",
  "updatedAt",
]);

export type PrescribedItemScalarFieldEnum = z.infer<typeof PrescribedItemScalarFieldEnumSchema>;

// File: GuardianScalarFieldEnum.schema.ts

export const GuardianScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "userId",
  "relation",
  "isPrimary",
  "phone",
  "email",
]);

export type GuardianScalarFieldEnum = z.infer<typeof GuardianScalarFieldEnumSchema>;

// File: PatientScalarFieldEnum.schema.ts

export const PatientScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "userId",
  "email",
  "phone",
  "emergencyContactNumber",
  "firstName",
  "lastName",
  "dateOfBirth",
  "ageMonths",
  "ageDays",
  "gender",
  "maritalStatus",
  "nutritionalStatus",
  "address",
  "emergencyContactName",
  "relation",
  "allergies",
  "medicalConditions",
  "medicalHistory",
  "image",
  "colorCode",
  "role",
  "status",
  "isActive",
  "deletedAt",
  "isDeleted",
  "createdById",
  "updatedById",
  "bloodGroup",
  "createdAt",
  "updatedAt",
]);

export type PatientScalarFieldEnum = z.infer<typeof PatientScalarFieldEnumSchema>;

// File: AppointmentScalarFieldEnum.schema.ts

export const AppointmentScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "doctorId",
  "serviceId",
  "doctorSpecialty",
  "clinicId",
  "appointmentDate",
  "time",
  "appointmentPrice",
  "status",
  "type",
  "note",
  "reason",
  "deletedAt",
  "isDeleted",
  "createdAt",
  "updatedAt",
  "duration",
]);

export type AppointmentScalarFieldEnum = z.infer<typeof AppointmentScalarFieldEnumSchema>;

// File: MedicalRecordsScalarFieldEnum.schema.ts

export const MedicalRecordsScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "appointmentId",
  "doctorId",
  "clinicId",
  "diagnosis",
  "symptoms",
  "treatmentPlan",
  "labRequest",
  "notes",
  "attachments",
  "followUpDate",
  "deletedAt",
  "isDeleted",
  "createdAt",
  "updatedAt",
  "subjective",
  "objective",
  "assessment",
  "plan",
  "isConfidential",
  "accessLevel",
  "lastAccessedAt",
  "lastAccessedBy",
]);

export type MedicalRecordsScalarFieldEnum = z.infer<typeof MedicalRecordsScalarFieldEnumSchema>;

// File: MedicalRecordAccessScalarFieldEnum.schema.ts

export const MedicalRecordAccessScalarFieldEnumSchema = z.enum([
  "id",
  "recordId",
  "userId",
  "accessType",
  "purpose",
  "ipAddress",
  "userAgent",
  "accessedAt",
]);

export type MedicalRecordAccessScalarFieldEnum = z.infer<
  typeof MedicalRecordAccessScalarFieldEnumSchema
>;

// File: DiagnosisScalarFieldEnum.schema.ts

export const DiagnosisScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "doctorId",
  "clinicId",
  "appointmentId",
  "medicalId",
  "date",
  "type",
  "diagnosis",
  "treatment",
  "notes",
  "symptoms",
  "prescribedMedications",
  "followUpPlan",
  "deletedAt",
  "isDeleted",
  "createdAt",
  "updatedAt",
  "status",
  "typeOfEncounter",
]);

export type DiagnosisScalarFieldEnum = z.infer<typeof DiagnosisScalarFieldEnumSchema>;

// File: VitalSignsScalarFieldEnum.schema.ts

export const VitalSignsScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "clinicId",
  "doctorId",
  "medicalId",
  "encounterId",
  "recordedAt",
  "bodyTemperature",
  "systolic",
  "diastolic",
  "heartRate",
  "respiratoryRate",
  "oxygenSaturation",
  "gender",
  "notes",
  "createdAt",
  "updatedAt",
  "ageDays",
  "ageMonths",
]);

export type VitalSignsScalarFieldEnum = z.infer<typeof VitalSignsScalarFieldEnumSchema>;

// File: GrowthRecordScalarFieldEnum.schema.ts

export const GrowthRecordScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "clinicId",
  "gender",
  "medicalId",
  "vitalSignsId",
  "ageDays",
  "ageMonths",
  "ageYears",
  "percentile",
  "zScore",
  "headCircumference",
  "bmi",
  "weightForAgeZ",
  "heightForAgeZ",
  "bmiForAgeZ",
  "hcForAgeZ",
  "weight",
  "height",
  "notes",
  "growthStatus",
  "date",
  "recordedAt",
  "createdAt",
  "updatedAt",
  "classification",
  "deletedAt",
  "measurementType",
  "recordedById",
]);

export type GrowthRecordScalarFieldEnum = z.infer<typeof GrowthRecordScalarFieldEnumSchema>;

// File: ImmunizationScalarFieldEnum.schema.ts

export const ImmunizationScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "clinicId",
  "vaccineScheduleId",
  "vaccine",
  "date",
  "dose",
  "lotNumber",
  "administeredByStaffId",
  "notes",
  "createdAt",
  "deletedAt",
  "isDeleted",
  "status",
  "updatedAt",
  "isOverDue",
  "daysOverDue",
  "medicalRecordsId",
]);

export type ImmunizationScalarFieldEnum = z.infer<typeof ImmunizationScalarFieldEnumSchema>;

// File: ConfigStoreScalarFieldEnum.schema.ts

export const ConfigStoreScalarFieldEnumSchema = z.enum(["key", "value"]);

export type ConfigStoreScalarFieldEnum = z.infer<typeof ConfigStoreScalarFieldEnumSchema>;

// File: UserQuotaScalarFieldEnum.schema.ts

export const UserQuotaScalarFieldEnumSchema = z.enum([
  "userId",
  "quota",
  "usedQuota",
  "fileCount",
  "fileCountQuota",
  "inviteCount",
  "inviteQuota",
  "updatedAt",
]);

export type UserQuotaScalarFieldEnum = z.infer<typeof UserQuotaScalarFieldEnumSchema>;

// File: LabTestScalarFieldEnum.schema.ts

export const LabTestScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "recordId",
  "serviceId",
  "testDate",
  "result",
  "status",
  "notes",
  "createdAt",
  "updatedAt",
]);

export type LabTestScalarFieldEnum = z.infer<typeof LabTestScalarFieldEnumSchema>;

// File: FeedingLogScalarFieldEnum.schema.ts

export const FeedingLogScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "date",
  "type",
  "duration",
  "amount",
  "breast",
  "notes",
]);

export type FeedingLogScalarFieldEnum = z.infer<typeof FeedingLogScalarFieldEnumSchema>;

// File: DevelopmentalMilestoneScalarFieldEnum.schema.ts

export const DevelopmentalMilestoneScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "milestone",
  "ageAchieved",
  "dateRecorded",
  "notes",
  "createdBy",
  "updatedBy",
  "createdAt",
  "updatedAt",
]);

export type DevelopmentalMilestoneScalarFieldEnum = z.infer<
  typeof DevelopmentalMilestoneScalarFieldEnumSchema
>;

// File: DevelopmentalCheckScalarFieldEnum.schema.ts

export const DevelopmentalCheckScalarFieldEnumSchema = z.enum([
  "id",
  "patientId",
  "checkDate",
  "ageMonths",
  "motorSkills",
  "languageSkills",
  "socialSkills",
  "cognitiveSkills",
  "milestonesMet",
  "milestonesPending",
  "concerns",
  "recommendations",
  "createdAt",
  "updatedAt",
]);

export type DevelopmentalCheckScalarFieldEnum = z.infer<
  typeof DevelopmentalCheckScalarFieldEnumSchema
>;

// File: VaccineScheduleScalarFieldEnum.schema.ts

export const VaccineScheduleScalarFieldEnumSchema = z.enum([
  "id",
  "vaccineName",
  "recommendedAge",
  "dosesRequired",
  "minimumInterval",
  "isMandatory",
  "description",
  "createdAt",
  "updatedAt",
  "ageInDaysMin",
  "ageInDaysMax",
]);

export type VaccineScheduleScalarFieldEnum = z.infer<typeof VaccineScheduleScalarFieldEnumSchema>;

// File: ExpenseScalarFieldEnum.schema.ts

export const ExpenseScalarFieldEnumSchema = z.enum([
  "id",
  "clinicId",
  "subCategoryId",
  "amount",
  "date",
  "description",
  "createdAt",
  "updatedAt",
]);

export type ExpenseScalarFieldEnum = z.infer<typeof ExpenseScalarFieldEnumSchema>;

// File: ExpenseCategoryScalarFieldEnum.schema.ts

export const ExpenseCategoryScalarFieldEnumSchema = z.enum(["id", "name", "color"]);

export type ExpenseCategoryScalarFieldEnum = z.infer<typeof ExpenseCategoryScalarFieldEnumSchema>;

// File: ExpenseSubCategoryScalarFieldEnum.schema.ts

export const ExpenseSubCategoryScalarFieldEnumSchema = z.enum([
  "id",
  "name",
  "color",
  "categoryId",
]);

export type ExpenseSubCategoryScalarFieldEnum = z.infer<
  typeof ExpenseSubCategoryScalarFieldEnumSchema
>;

// File: TodoScalarFieldEnum.schema.ts

export const TodoScalarFieldEnumSchema = z.enum(["id", "text", "completed"]);

export type TodoScalarFieldEnum = z.infer<typeof TodoScalarFieldEnumSchema>;

// File: SortOrder.schema.ts

export const SortOrderSchema = z.enum(["asc", "desc"]);

export type SortOrder = z.infer<typeof SortOrderSchema>;

// File: NullableJsonNullValueInput.schema.ts

export const NullableJsonNullValueInputSchema = z.enum(["DbNull", "JsonNull"]);

export type NullableJsonNullValueInput = z.infer<typeof NullableJsonNullValueInputSchema>;

// File: QueryMode.schema.ts

export const QueryModeSchema = z.enum(["default", "insensitive"]);

export type QueryMode = z.infer<typeof QueryModeSchema>;

// File: NullsOrder.schema.ts

export const NullsOrderSchema = z.enum(["first", "last"]);

export type NullsOrder = z.infer<typeof NullsOrderSchema>;

// File: JsonNullValueFilter.schema.ts

export const JsonNullValueFilterSchema = z.enum(["DbNull", "JsonNull", "AnyNull"]);

export type JsonNullValueFilter = z.infer<typeof JsonNullValueFilterSchema>;

// File: UserRole.schema.ts

export const UserRoleSchema = z.enum(["ADMIN", "STAFF", "DOCTOR", "PATIENT"]);

export type UserRole = z.infer<typeof UserRoleSchema>;

// File: AccessLevel.schema.ts

export const AccessLevelSchema = z.enum(["STANDARD", "SENSITIVE", "RESTRICTED"]);

export type AccessLevel = z.infer<typeof AccessLevelSchema>;

// File: AvailabilityStatus.schema.ts

export const AvailabilityStatusSchema = z.enum(["AVAILABLE", "UNAVAILABLE"]);

export type AvailabilityStatus = z.infer<typeof AvailabilityStatusSchema>;

// File: Status.schema.ts

export const StatusSchema = z.enum(["ACTIVE", "INACTIVE", "DORMANT"]);

export type Status = z.infer<typeof StatusSchema>;

// File: JOBTYPE.schema.ts

export const JOBTYPESchema = z.enum(["FULL", "PART"]);

export type JOBTYPE = z.infer<typeof JOBTYPESchema>;

// File: DayOfWeek.schema.ts

export const DayOfWeekSchema = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]);

export type DayOfWeek = z.infer<typeof DayOfWeekSchema>;

// File: PaymentStatus.schema.ts

export const PaymentStatusSchema = z.enum(["PAID", "UNPAID", "PARTIAL", "REFUNDED"]);

export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

// File: PaymentMethod.schema.ts

export const PaymentMethodSchema = z.enum(["CASH", "CARD", "MOBILE"]);

export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

// File: ReminderMethod.schema.ts

export const ReminderMethodSchema = z.enum(["EMAIL", "SMS"]);

export type ReminderMethod = z.infer<typeof ReminderMethodSchema>;

// File: ReminderStatus.schema.ts

export const ReminderStatusSchema = z.enum(["SENT", "FAILED", "PENDING"]);

export type ReminderStatus = z.infer<typeof ReminderStatusSchema>;

// File: ServiceCategory.schema.ts

export const ServiceCategorySchema = z.enum([
  "CONSULTATION",
  "LAB_TEST",
  "VACCINATION",
  "PROCEDURE",
  "PHARMACY",
  "DIAGNOSIS",
  "OTHER",
]);

export type ServiceCategory = z.infer<typeof ServiceCategorySchema>;

// File: Gender.schema.ts

export const GenderSchema = z.enum(["MALE", "FEMALE"]);

export type Gender = z.infer<typeof GenderSchema>;

// File: ChartType.schema.ts

export const ChartTypeSchema = z.enum(["WFA", "HFA", "HcFA"]);

export type ChartType = z.infer<typeof ChartTypeSchema>;

// File: MeasurementType.schema.ts

export const MeasurementTypeSchema = z.enum(["Weight", "Height", "HeadCircumference"]);

export type MeasurementType = z.infer<typeof MeasurementTypeSchema>;

// File: DosageUnit.schema.ts

export const DosageUnitSchema = z.enum([
  "MG",
  "ML",
  "TABLET",
  "MCG",
  "G",
  "IU",
  "DROP",
  "SPRAY",
  "PUFF",
  "UNIT",
]);

export type DosageUnit = z.infer<typeof DosageUnitSchema>;

// File: DrugRoute.schema.ts

export const DrugRouteSchema = z.enum([
  "IV",
  "PO",
  "IM",
  "SC",
  "TOPICAL",
  "INHALED",
  "RECTAL",
  "SUBLINGUAL",
  "BUCCAL",
  "TRANSDERMAL",
]);

export type DrugRoute = z.infer<typeof DrugRouteSchema>;

// File: AppointmentStatus.schema.ts

export const AppointmentStatusSchema = z.enum([
  "PENDING",
  "SCHEDULED",
  "CHECKED_IN",
  "CANCELLED",
  "COMPLETED",
  "NO_SHOW",
]);

export type AppointmentStatus = z.infer<typeof AppointmentStatusSchema>;

// File: AppointmentType.schema.ts

export const AppointmentTypeSchema = z.enum([
  "CONSULTATION",
  "VACCINATION",
  "PROCEDURE",
  "EMERGENCY",
  "CHECKUP",
  "FOLLOW_UP",
  "FEEDING_SESSION",
  "OTHER",
]);

export type AppointmentType = z.infer<typeof AppointmentTypeSchema>;

// File: AccessType.schema.ts

export const AccessTypeSchema = z.enum(["VIEW", "EDIT", "PRINT", "EXPORT"]);

export type AccessType = z.infer<typeof AccessTypeSchema>;

// File: EncounterStatus.schema.ts

export const EncounterStatusSchema = z.enum(["PENDING", "COMPLETED", "CANCELLED"]);

export type EncounterStatus = z.infer<typeof EncounterStatusSchema>;

// File: EncounterType.schema.ts

export const EncounterTypeSchema = z.enum([
  "CONSULTATION",
  "VACCINATION",
  "SCREENING",
  "FOLLOW_UP",
  "NUTRITION",
  "NEWBORN",
  "LACTATION",
  "OTHER",
]);

export type EncounterType = z.infer<typeof EncounterTypeSchema>;

// File: GrowthStatus.schema.ts

export const GrowthStatusSchema = z.enum([
  "NORMAL",
  "OBESE",
  "OVERWEIGHT",
  "UNDERWEIGHT",
  "STUNTED",
]);

export type GrowthStatus = z.infer<typeof GrowthStatusSchema>;

// File: ImmunizationStatus.schema.ts

export const ImmunizationStatusSchema = z.enum([
  "COMPLETED",
  "PENDING",
  "OVERDUE",
  "DELAYED",
  "EXEMPTED",
]);

export type ImmunizationStatus = z.infer<typeof ImmunizationStatusSchema>;

// File: LabStatus.schema.ts

export const LabStatusSchema = z.enum(["PENDING", "COMPLETED", "REVIEWED", "CANCELLED"]);

export type LabStatus = z.infer<typeof LabStatusSchema>;

// File: FeedingType.schema.ts

export const FeedingTypeSchema = z.enum(["BREAST", "FORMULA", "MIXED"]);

export type FeedingType = z.infer<typeof FeedingTypeSchema>;

// File: DevelopmentStatus.schema.ts

export const DevelopmentStatusSchema = z.enum(["NORMAL", "DELAYED", "ADVANCED", "CONCERNING"]);

export type DevelopmentStatus = z.infer<typeof DevelopmentStatusSchema>;

// File: NotificationType.schema.ts

export const NotificationTypeSchema = z.enum([
  "APPOINTMENT_REMINDER",
  "BILLING",
  "GENERAL",
  "SECURITY",
]);

export type NotificationType = z.infer<typeof NotificationTypeSchema>;

// File: SavedFilterType.schema.ts

export const SavedFilterTypeSchema = z.enum([
  "medical_records",
  "patients",
  "appointments",
  "lab_tests",
]);

export type SavedFilterType = z.infer<typeof SavedFilterTypeSchema>;

// File: User.schema.ts

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  image: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
  role: UserRoleSchema.nullish(),
  banned: z.boolean(),
  banReason: z.string().nullish(),
  banExpires: z.date().nullish(),
  twoFactorEnabled: z.boolean(),
  deletedAt: z.date().nullish(),
  clinicId: z.string().nullish(),
  phone: z.string().nullish(),
  isAdmin: z.boolean(),
  pushNotificationsEnabled: z.boolean().default(true),
  emailNotificationsEnabled: z.boolean().default(true),
  staffId: z.string().nullish(),
  doctorId: z.string().nullish(),
  patientAccesses: z.array(AccessLevelSchema),
});

export type UserType = z.infer<typeof UserSchema>;

// File: Session.schema.ts

export const SessionSchema = z.object({
  id: z.string(),
  expiresAt: z.date(),
  token: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  ipAddress: z.string().nullish(),
  userAgent: z.string().nullish(),
  userId: z.string(),
  impersonatedBy: z.string().nullish(),
});

export type SessionType = z.infer<typeof SessionSchema>;

// File: Account.schema.ts

export const AccountSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  providerId: z.string(),
  userId: z.string(),
  accessToken: z.string().nullish(),
  refreshToken: z.string().nullish(),
  idToken: z.string().nullish(),
  accessTokenExpiresAt: z.date().nullish(),
  refreshTokenExpiresAt: z.date().nullish(),
  scope: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type AccountType = z.infer<typeof AccountSchema>;

// File: Verification.schema.ts

export const VerificationSchema = z.object({
  id: z.string(),
  identifier: z.string(),
  value: z.string(),
  expiresAt: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type VerificationType = z.infer<typeof VerificationSchema>;

// File: RateLimit.schema.ts

export const RateLimitSchema = z.object({
  id: z.string(),
  key: z.string(),
  count: z.number().int(),
  lastRequest: z.bigint(),
});

export type RateLimitType = z.infer<typeof RateLimitSchema>;

// File: Feature.schema.ts

export const FeatureSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  title: z.string(),
  description: z.string().nullish(),
  icon: z.string().nullish(),
  color: z.string().nullish(),
  order: z.number().int().nullish(),
  isActive: z.boolean().default(true),
});

export type FeatureType = z.infer<typeof FeatureSchema>;

// File: File.schema.ts

export const FileSchema = z.object({
  id: z.string(),
  slug: z.string(),
  userId: z.string(),
  folderId: z.string().nullish(),
  filename: z.string(),
  searchText: z.string(),
  size: z.number().int(),
  mimeType: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type FileType = z.infer<typeof FileSchema>;

// File: Folder.schema.ts

export const FolderSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  parentId: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type FolderType = z.infer<typeof FolderSchema>;

// File: Settings.schema.ts

export const SettingsSchema = z.object({
  id: z.string(),
  key: z.string(),
  value: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type SettingsType = z.infer<typeof SettingsSchema>;

// File: Notification.schema.ts

export const NotificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  message: z.string(),
  type: z.string().default("info"),
  read: z.boolean(),
  readAt: z.date().nullish(),
  createdAt: z.date(),
});

export type NotificationModel = z.infer<typeof NotificationSchema>;

// File: AuditLog.schema.ts

export const AuditLogSchema = z.object({
  id: z.string(),
  userId: z.string().nullish(),
  action: z.string(),
  level: z.string(),
  details: z.string().nullish(),
  resource: z.string().nullish(),
  resourceId: z.string().nullish(),
  metadata: z
    .unknown()
    .refine((val) => {
      const getDepth = (obj: unknown, depth = 0): number => {
        if (depth > 10) return depth;
        if (obj === null || typeof obj !== "object") return depth;
        const values = Object.values(obj as Record<string, unknown>);
        if (values.length === 0) return depth;
        return Math.max(...values.map((v) => getDepth(v, depth + 1)));
      };
      return getDepth(val) <= 10;
    }, "JSON nesting depth exceeds maximum of 10")
    .nullish(),
  ipAddress: z.string().nullish(),
  userAgent: z.string().nullish(),
  createdAt: z.date(),
  recordId: z.string().nullish(),
  model: z.string(),
  message: z.string().nullish(),
  timestamp: z.date(),
  clinicId: z.string().nullish(),
  updatedAt: z.date(),
});

export type AuditLogType = z.infer<typeof AuditLogSchema>;

// File: SystemSettings.schema.ts

export const SystemSettingsSchema = z.object({
  id: z.string(),
  clinicId: z.string().nullish(),
  theme: z.string().default("default"),
  maintenanceMode: z.boolean(),
  maintenanceMessage: z.string().nullish(),
  maintenanceStartedAt: z.date().nullish(),
  maintenanceEndTime: z.date().nullish(),
  updatedAt: z.date(),
  updatedBy: z.string().nullish(),
});

export type SystemSettingsType = z.infer<typeof SystemSettingsSchema>;

// File: Clinic.schema.ts

export const ClinicSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
  timezone: z.string().default("UTC").nullish(),
  address: z.string().nullish(),
  phone: z.string().nullish(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
  logo: z.string().nullish(),
});

export type ClinicType = z.infer<typeof ClinicSchema>;

// File: ClinicMember.schema.ts

export const ClinicMemberSchema = z.object({
  userId: z.string(),
  clinicId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  role: UserRoleSchema.nullish(),
});

export type ClinicMemberType = z.infer<typeof ClinicMemberSchema>;

// File: Doctor.schema.ts

export const DoctorSchema = z.object({
  id: z.string(),
  email: z.string().nullish(),
  name: z.string(),
  userId: z.string().nullish(),
  clinicId: z.string().nullish(),
  specialty: z.string(),
  licenseNumber: z.string().nullish(),
  phone: z.string().nullish(),
  address: z.string().nullish(),
  department: z.string().nullish(),
  img: z.string().nullish(),
  colorCode: z.string().nullish(),
  availabilityStatus: AvailabilityStatusSchema.nullish(),
  availableFromWeekDay: z.number().int().nullish(),
  availableToWeekDay: z.number().int().nullish(),
  isActive: z.boolean().default(true),
  status: StatusSchema.default("ACTIVE"),
  availableFromTime: z.string().nullish(),
  availableToTime: z.string().nullish(),
  type: JOBTYPESchema.default("FULL"),
  createdAt: z.date(),
  updatedAt: z.date(),
  appointmentPrice: z.instanceof(Decimal, {
    message: "Field 'appointmentPrice' must be a Decimal. Location: ['Models', 'Doctor']",
  }),
  role: UserRoleSchema.nullish(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
});

export type DoctorType = z.infer<typeof DoctorSchema>;

// File: WorkingDays.schema.ts

export const WorkingDaysSchema = z.object({
  id: z.number().int(),
  doctorId: z.string(),
  clinicId: z.string(),
  day: DayOfWeekSchema,
  startTime: z.string(),
  endTime: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type WorkingDaysType = z.infer<typeof WorkingDaysSchema>;

// File: Staff.schema.ts

export const StaffSchema = z.object({
  id: z.string(),
  email: z.string().nullish(),
  name: z.string(),
  phone: z.string().nullish(),
  userId: z.string().nullish(),
  clinicId: z.string().nullish(),
  address: z.string(),
  department: z.string().nullish(),
  img: z.string().nullish(),
  licenseNumber: z.string().nullish(),
  colorCode: z.string().nullish(),
  hireDate: z.date().nullish(),
  salary: z.number().nullish(),
  role: UserRoleSchema,
  status: StatusSchema.default("ACTIVE"),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish(),
  isActive: z.boolean().default(true),
});

export type StaffType = z.infer<typeof StaffSchema>;

// File: Payment.schema.ts

export const PaymentSchema = z.object({
  id: z.string(),
  clinicId: z.string().nullish(),
  billId: z.string().nullish(),
  patientId: z.string().nullish(),
  appointmentId: z.string(),
  billDate: z.date(),
  paymentDate: z.date().nullish(),
  discount: z
    .instanceof(Decimal, {
      message: "Field 'discount' must be a Decimal. Location: ['Models', 'Payment']",
    })
    .nullish(),
  totalAmount: z
    .instanceof(Decimal, {
      message: "Field 'totalAmount' must be a Decimal. Location: ['Models', 'Payment']",
    })
    .nullish(),
  amountPaid: z
    .instanceof(Decimal, {
      message: "Field 'amountPaid' must be a Decimal. Location: ['Models', 'Payment']",
    })
    .nullish(),
  amount: z
    .instanceof(Decimal, {
      message: "Field 'amount' must be a Decimal. Location: ['Models', 'Payment']",
    })
    .nullish(),
  status: PaymentStatusSchema.default("PAID"),
  insurance: z.string().nullish(),
  insuranceId: z.string().nullish(),
  serviceDate: z.date().nullish(),
  dueDate: z.date().nullish(),
  paidDate: z.date().nullish(),
  notes: z.string().nullish(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
  paymentMethod: PaymentMethodSchema.default("CASH"),
  receiptNumber: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PaymentType = z.infer<typeof PaymentSchema>;

// File: Reminder.schema.ts

export const ReminderSchema = z.object({
  id: z.string(),
  appointmentId: z.string(),
  method: ReminderMethodSchema,
  sentAt: z.date(),
  status: ReminderStatusSchema,
});

export type ReminderType = z.infer<typeof ReminderSchema>;

// File: PatientBill.schema.ts

export const PatientBillSchema = z.object({
  id: z.string(),
  billId: z.string(),
  serviceId: z.string(),
  clinicId: z.string().nullish(),
  serviceDate: z.date(),
  quantity: z.number().int(),
  unitCost: z
    .instanceof(Decimal, {
      message: "Field 'unitCost' must be a Decimal. Location: ['Models', 'PatientBill']",
    })
    .nullish(),
  totalCost: z
    .instanceof(Decimal, {
      message: "Field 'totalCost' must be a Decimal. Location: ['Models', 'PatientBill']",
    })
    .nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PatientBillType = z.infer<typeof PatientBillSchema>;

// File: Service.schema.ts

export const ServiceSchema = z.object({
  id: z.string(),
  serviceName: z.string(),
  description: z.string(),
  price: z.instanceof(Decimal, {
    message: "Field 'price' must be a Decimal. Location: ['Models', 'Service']",
  }),
  category: ServiceCategorySchema.nullish(),
  duration: z.number().int().nullish(),
  isAvailable: z.boolean().default(true),
  clinicId: z.string().nullish(),
  status: StatusSchema.default("ACTIVE"),
  icon: z.string().nullish(),
  color: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
});

export type ServiceType = z.infer<typeof ServiceSchema>;

// File: ClinicSetting.schema.ts

export const ClinicSettingSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  openingTime: z.string(),
  closingTime: z.string(),
  workingDays: z.array(DayOfWeekSchema),
  defaultAppointmentDuration: z.number().int().default(30),
  requireEmergencyContact: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ClinicSettingType = z.infer<typeof ClinicSettingSchema>;

// File: WHOGrowthStandard.schema.ts

export const WHOGrowthStandardSchema = z.object({
  id: z.string(),
  ageInMonths: z.number().int().nullish(),
  ageDays: z.number().int(),
  gender: GenderSchema,
  chartType: ChartTypeSchema.nullish(),
  measurementType: MeasurementTypeSchema.nullish(),
  lValue: z.number().nullish(),
  mValue: z.number().nullish(),
  sValue: z.number().nullish(),
  sd0: z.number().nullish(),
  sd1neg: z.number().nullish(),
  sd1pos: z.number().nullish(),
  sd2neg: z.number().nullish(),
  sd2pos: z.number().nullish(),
  sd3neg: z.number().nullish(),
  sd3pos: z.number().nullish(),
  sd4neg: z.number().nullish(),
  sd4pos: z.number().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type WHOGrowthStandardType = z.infer<typeof WHOGrowthStandardSchema>;

// File: Rating.schema.ts

export const RatingSchema = z.object({
  id: z.number().int(),
  clinicId: z.string().nullish(),
  staffId: z.string().nullish(),
  patientId: z.string().nullish(),
  rating: z.number().int(),
  comment: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RatingType = z.infer<typeof RatingSchema>;

// File: Prescription.schema.ts

export const PrescriptionSchema = z.object({
  id: z.string(),
  medicalRecordId: z.string(),
  doctorId: z.string().nullish(),
  patientId: z.string(),
  encounterId: z.string(),
  medicationName: z.string().nullish(),
  instructions: z.string().nullish(),
  issuedDate: z.date(),
  endDate: z.date().nullish(),
  status: z.string().default("active"),
  clinicId: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PrescriptionType = z.infer<typeof PrescriptionSchema>;

// File: Drug.schema.ts

export const DrugSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  genericName: z.string().nullish(),
  strength: z.string().nullish(),
  strengthUnit: z.string().nullish(),
  form: z.string().nullish(),
  category: z.string().nullish(),
  isAvailable: z.boolean().nullish(),
  requiresPrescription: z.boolean().nullish(),
  isControlled: z.boolean().nullish(),
});

export type DrugType = z.infer<typeof DrugSchema>;

// File: DoseGuideline.schema.ts

export const DoseGuidelineSchema = z.object({
  id: z.string(),
  drugId: z.string(),
  route: z.string(),
  clinicalIndication: z.string(),
  minDosePerKg: z.number().nullish(),
  maxDosePerKg: z.number().nullish(),
  doseUnit: z.string().nullish(),
  frequencyDays: z.string().nullish(),
  gestationalAgeWeeksMin: z.number().nullish(),
  gestationalAgeWeeksMax: z.number().nullish(),
  postNatalAgeDaysMin: z.number().nullish(),
  postNatalAgeDaysMax: z.number().nullish(),
  maxDosePer24h: z.number().nullish(),
  stockConcentrationMgMl: z.number().nullish(),
  finalConcentrationMgMl: z.number().nullish(),
  minInfusionTimeMin: z.number().int().nullish(),
  compatibilityDiluent: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type DoseGuidelineType = z.infer<typeof DoseGuidelineSchema>;

// File: PrescribedItem.schema.ts

export const PrescribedItemSchema = z.object({
  id: z.string(),
  prescriptionId: z.string(),
  drugId: z.string(),
  dosageValue: z.number(),
  dosageUnit: DosageUnitSchema,
  drugName: z.string().nullish(),
  frequency: z.string(),
  duration: z.string(),
  instructions: z.string().nullish(),
  drugRoute: DrugRouteSchema.nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PrescribedItemType = z.infer<typeof PrescribedItemSchema>;

// File: Guardian.schema.ts

export const GuardianSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  userId: z.string(),
  relation: z.string(),
  isPrimary: z.boolean(),
  phone: z.string().nullish(),
  email: z.string().nullish(),
});

export type GuardianType = z.infer<typeof GuardianSchema>;

// File: Patient.schema.ts

export const PatientSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  userId: z.string(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  emergencyContactNumber: z.string().nullish(),
  firstName: z.string(),
  lastName: z.string(),
  dateOfBirth: z.date(),
  ageMonths: z.number().int().nullish(),
  ageDays: z.number().int().nullish(),
  gender: GenderSchema.default("MALE"),
  maritalStatus: z.string().nullish(),
  nutritionalStatus: z.string().nullish(),
  address: z.string().nullish(),
  emergencyContactName: z.string().nullish(),
  relation: z.string().nullish(),
  allergies: z.string().nullish(),
  medicalConditions: z.string().nullish(),
  medicalHistory: z.string().nullish(),
  image: z.string().nullish(),
  colorCode: z.string().nullish(),
  role: UserRoleSchema.nullish(),
  status: StatusSchema.default("ACTIVE").nullish(),
  isActive: z.boolean().default(true),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
  createdById: z.string().nullish(),
  updatedById: z.string().nullish(),
  bloodGroup: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PatientType = z.infer<typeof PatientSchema>;

// File: Appointment.schema.ts

export const AppointmentSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  doctorId: z.string(),
  serviceId: z.string().nullish(),
  doctorSpecialty: z.string().nullish(),
  clinicId: z.string(),
  appointmentDate: z.date(),
  time: z.string().nullish(),
  appointmentPrice: z
    .instanceof(Decimal, {
      message: "Field 'appointmentPrice' must be a Decimal. Location: ['Models', 'Appointment']",
    })
    .nullish(),
  status: AppointmentStatusSchema.default("PENDING"),
  type: AppointmentTypeSchema,
  note: z.string().nullish(),
  reason: z.string().nullish(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  duration: z.number().int().nullish(),
});

export type AppointmentModel = z.infer<typeof AppointmentSchema>;

// File: MedicalRecords.schema.ts

export const MedicalRecordsSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  appointmentId: z.string(),
  doctorId: z.string().nullish(),
  clinicId: z.string(),
  diagnosis: z.string().nullish(),
  symptoms: z.string().nullish(),
  treatmentPlan: z.string().nullish(),
  labRequest: z.string().nullish(),
  notes: z.string().nullish(),
  attachments: z.string().nullish(),
  followUpDate: z.date().nullish(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  subjective: z.string().nullish(),
  objective: z.string().nullish(),
  assessment: z.string().nullish(),
  plan: z.string().nullish(),
  isConfidential: z.boolean(),
  accessLevel: AccessLevelSchema.default("STANDARD"),
  lastAccessedAt: z.date().nullish(),
  lastAccessedBy: z.string().nullish(),
});

export type MedicalRecordsType = z.infer<typeof MedicalRecordsSchema>;

// File: MedicalRecordAccess.schema.ts

export const MedicalRecordAccessSchema = z.object({
  id: z.string(),
  recordId: z.string(),
  userId: z.string(),
  accessType: AccessTypeSchema,
  purpose: z.string().nullish(),
  ipAddress: z.string().nullish(),
  userAgent: z.string().nullish(),
  accessedAt: z.date(),
});

export type MedicalRecordAccessType = z.infer<typeof MedicalRecordAccessSchema>;

// File: Diagnosis.schema.ts

export const DiagnosisSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  doctorId: z.string(),
  clinicId: z.string().nullish(),
  appointmentId: z.string().nullish(),
  medicalId: z.string(),
  date: z.date(),
  type: z.string().nullish(),
  diagnosis: z.string().nullish(),
  treatment: z.string().nullish(),
  notes: z.string().nullish(),
  symptoms: z.string(),
  prescribedMedications: z.string().nullish(),
  followUpPlan: z.string().nullish(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  status: EncounterStatusSchema.default("PENDING").nullish(),
  typeOfEncounter: EncounterTypeSchema.default("CONSULTATION").nullish(),
});

export type DiagnosisType = z.infer<typeof DiagnosisSchema>;

// File: VitalSigns.schema.ts

export const VitalSignsSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  clinicId: z.string().nullish(),
  doctorId: z.string().nullish(),
  medicalId: z.string(),
  encounterId: z.string().nullish(),
  recordedAt: z.date(),
  bodyTemperature: z.number().nullish(),
  systolic: z.number().int().nullish(),
  diastolic: z.number().int().nullish(),
  heartRate: z.number().int().nullish(),
  respiratoryRate: z.number().int().nullish(),
  oxygenSaturation: z.number().int().nullish(),
  gender: GenderSchema.nullish(),
  notes: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
  ageDays: z.number().int().nullish(),
  ageMonths: z.number().int().nullish(),
});

export type VitalSignsType = z.infer<typeof VitalSignsSchema>;

// File: GrowthRecord.schema.ts

export const GrowthRecordSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  clinicId: z.string().nullish(),
  gender: GenderSchema.nullish(),
  medicalId: z.string().nullish(),
  vitalSignsId: z.string().nullish(),
  ageDays: z.number().int().nullish(),
  ageMonths: z.number().int().nullish(),
  ageYears: z.number().int().nullish(),
  percentile: z
    .instanceof(Decimal, {
      message: "Field 'percentile' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  zScore: z
    .instanceof(Decimal, {
      message: "Field 'zScore' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  headCircumference: z
    .instanceof(Decimal, {
      message: "Field 'headCircumference' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  bmi: z
    .instanceof(Decimal, {
      message: "Field 'bmi' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  weightForAgeZ: z
    .instanceof(Decimal, {
      message: "Field 'weightForAgeZ' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  heightForAgeZ: z
    .instanceof(Decimal, {
      message: "Field 'heightForAgeZ' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  bmiForAgeZ: z
    .instanceof(Decimal, {
      message: "Field 'bmiForAgeZ' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  hcForAgeZ: z
    .instanceof(Decimal, {
      message: "Field 'hcForAgeZ' must be a Decimal. Location: ['Models', 'GrowthRecord']",
    })
    .nullish(),
  weight: z.number().nullish(),
  height: z.number().nullish(),
  notes: z.string().nullish(),
  growthStatus: GrowthStatusSchema.default("NORMAL").nullish(),
  date: z.date(),
  recordedAt: z.date().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
  classification: z.string().nullish(),
  deletedAt: z.date().nullish(),
  measurementType: MeasurementTypeSchema.nullish(),
  recordedById: z.string().nullish(),
});

export type GrowthRecordType = z.infer<typeof GrowthRecordSchema>;

// File: Immunization.schema.ts

export const ImmunizationSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  clinicId: z.string().nullish(),
  vaccineScheduleId: z.number().int().nullish(),
  vaccine: z.string(),
  date: z.date(),
  dose: z.string().nullish(),
  lotNumber: z.string().nullish(),
  administeredByStaffId: z.string().nullish(),
  notes: z.string().nullish(),
  createdAt: z.date(),
  deletedAt: z.date().nullish(),
  isDeleted: z.boolean(),
  status: ImmunizationStatusSchema.nullish(),
  updatedAt: z.date(),
  isOverDue: z.boolean(),
  daysOverDue: z.number().int().nullish(),
  medicalRecordsId: z.string().nullish(),
});

export type ImmunizationType = z.infer<typeof ImmunizationSchema>;

// File: ConfigStore.schema.ts

export const ConfigStoreSchema = z.object({
  key: z.string(),
  value: z.string(),
});

export type ConfigStoreType = z.infer<typeof ConfigStoreSchema>;

// File: UserQuota.schema.ts

export const UserQuotaSchema = z.object({
  userId: z.string(),
  quota: z.number().int(),
  usedQuota: z.number().int(),
  fileCount: z.number().int(),
  fileCountQuota: z.number().int(),
  inviteCount: z.number().int(),
  inviteQuota: z.number().int(),
  updatedAt: z.date(),
});

export type UserQuotaType = z.infer<typeof UserQuotaSchema>;

// File: LabTest.schema.ts

export const LabTestSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  recordId: z.string(),
  serviceId: z.string(),
  testDate: z.date(),
  result: z.string(),
  status: LabStatusSchema,
  notes: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type LabTestType = z.infer<typeof LabTestSchema>;

// File: FeedingLog.schema.ts

export const FeedingLogSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  date: z.date(),
  type: FeedingTypeSchema,
  duration: z.number().int().nullish(),
  amount: z.number().nullish(),
  breast: z.string().nullish(),
  notes: z.string().nullish(),
});

export type FeedingLogType = z.infer<typeof FeedingLogSchema>;

// File: DevelopmentalMilestone.schema.ts

export const DevelopmentalMilestoneSchema = z.object({
  id: z.number().int(),
  patientId: z.string(),
  milestone: z.string(),
  ageAchieved: z.string(),
  dateRecorded: z.date(),
  notes: z.string().nullish(),
  createdBy: z.string().nullish(),
  updatedBy: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type DevelopmentalMilestoneType = z.infer<typeof DevelopmentalMilestoneSchema>;

// File: DevelopmentalCheck.schema.ts

export const DevelopmentalCheckSchema = z.object({
  id: z.number().int(),
  patientId: z.string(),
  checkDate: z.date(),
  ageMonths: z.number().int(),
  motorSkills: DevelopmentStatusSchema,
  languageSkills: DevelopmentStatusSchema,
  socialSkills: DevelopmentStatusSchema,
  cognitiveSkills: DevelopmentStatusSchema,
  milestonesMet: z.string().nullish(),
  milestonesPending: z.string().nullish(),
  concerns: z.string().nullish(),
  recommendations: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type DevelopmentalCheckType = z.infer<typeof DevelopmentalCheckSchema>;

// File: VaccineSchedule.schema.ts

export const VaccineScheduleSchema = z.object({
  id: z.number().int(),
  vaccineName: z.string(),
  recommendedAge: z.string(),
  dosesRequired: z.number().int(),
  minimumInterval: z.number().int().nullish(),
  isMandatory: z.boolean().default(true),
  description: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
  ageInDaysMin: z.number().int().nullish(),
  ageInDaysMax: z.number().int().nullish(),
});

export type VaccineScheduleType = z.infer<typeof VaccineScheduleSchema>;

// File: Expense.schema.ts

export const ExpenseSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  subCategoryId: z.string(),
  amount: z.instanceof(Decimal, {
    message: "Field 'amount' must be a Decimal. Location: ['Models', 'Expense']",
  }),
  date: z.date(),
  description: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ExpenseType = z.infer<typeof ExpenseSchema>;

// File: ExpenseCategory.schema.ts

export const ExpenseCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string().nullish(),
});

export type ExpenseCategoryType = z.infer<typeof ExpenseCategorySchema>;

// File: ExpenseSubCategory.schema.ts

export const ExpenseSubCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string().nullish(),
  categoryId: z.string(),
});

export type ExpenseSubCategoryType = z.infer<typeof ExpenseSubCategorySchema>;

// File: Todo.schema.ts

export const TodoSchema = z.object({
  id: z.number().int(),
  text: z.string(),
  completed: z.boolean(),
});

export type TodoType = z.infer<typeof TodoSchema>;
