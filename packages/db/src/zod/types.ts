// src/types/generated-types.ts
import type * as z from "zod";

import type * as schemas from "./inputs";

// Account types
export type AccountCreateInput = z.infer<typeof schemas.accountSchemas.createInput>;
export type AccountUpdateInput = z.infer<typeof schemas.accountSchemas.updateInput>;
export type AccountDeleteInput = z.infer<typeof schemas.accountSchemas.deleteInput>;
export type AccountGetByIdInput = z.infer<typeof schemas.accountSchemas.getByIdInput>;
export type AccountListInput = z.infer<typeof schemas.accountSchemas.listInput>;
export type Account = z.infer<typeof schemas.accountSchemas.base>;

// Appointment types
export type AppointmentCreateInput = z.infer<typeof schemas.appointmentSchemas.createInput>;
export type AppointmentUpdateInput = z.infer<typeof schemas.appointmentSchemas.updateInput>;
export type AppointmentDeleteInput = z.infer<typeof schemas.appointmentSchemas.deleteInput>;
export type AppointmentGetByIdInput = z.infer<typeof schemas.appointmentSchemas.getByIdInput>;
export type AppointmentListInput = z.infer<typeof schemas.appointmentSchemas.listInput>;
export type Appointment = z.infer<typeof schemas.appointmentSchemas.base>;

// Patient types
export type PatientCreateInput = z.infer<typeof schemas.patientSchemas.createInput>;
export type PatientUpdateInput = z.infer<typeof schemas.patientSchemas.updateInput>;
export type PatientDeleteInput = z.infer<typeof schemas.patientSchemas.deleteInput>;
export type PatientGetByIdInput = z.infer<typeof schemas.patientSchemas.getByIdInput>;
export type PatientListInput = z.infer<typeof schemas.patientSchemas.listInput>;
export type Patient = z.infer<typeof schemas.patientSchemas.base>;

// AuditLog types
export type AuditLogCreateInput = z.infer<typeof schemas.auditLogSchemas.createInput>;
export type AuditLogUpdateInput = z.infer<typeof schemas.auditLogSchemas.updateInput>;
export type AuditLogDeleteInput = z.infer<typeof schemas.auditLogSchemas.deleteInput>;
export type AuditLogGetByIdInput = z.infer<typeof schemas.auditLogSchemas.getByIdInput>;
export type AuditLogListInput = z.infer<typeof schemas.auditLogSchemas.listInput>;
export type AuditLog = z.infer<typeof schemas.auditLogSchemas.base>;

// ClinicMember types
export type ClinicMemberCreateInput = z.infer<typeof schemas.clinicMemberSchemas.createInput>;
export type ClinicMemberUpdateInput = z.infer<typeof schemas.clinicMemberSchemas.updateInput>;
export type ClinicMemberDeleteInput = z.infer<typeof schemas.clinicMemberSchemas.deleteInput>;
export type ClinicMemberGetByIdInput = z.infer<typeof schemas.clinicMemberSchemas.getByIdInput>;
export type ClinicMemberListInput = z.infer<typeof schemas.clinicMemberSchemas.listInput>;
export type ClinicMember = z.infer<typeof schemas.clinicMemberSchemas.base>;

// Clinic types
export type ClinicCreateInput = z.infer<typeof schemas.clinicSchemas.createInput>;
export type ClinicUpdateInput = z.infer<typeof schemas.clinicSchemas.updateInput>;
export type ClinicDeleteInput = z.infer<typeof schemas.clinicSchemas.deleteInput>;
export type ClinicGetByIdInput = z.infer<typeof schemas.clinicSchemas.getByIdInput>;
export type ClinicListInput = z.infer<typeof schemas.clinicSchemas.listInput>;
export type Clinic = z.infer<typeof schemas.clinicSchemas.base>;

// ClinicSetting types
export type ClinicSettingCreateInput = z.infer<typeof schemas.clinicSettingSchemas.createInput>;
export type ClinicSettingUpdateInput = z.infer<typeof schemas.clinicSettingSchemas.updateInput>;
export type ClinicSettingDeleteInput = z.infer<typeof schemas.clinicSettingSchemas.deleteInput>;
export type ClinicSettingGetByIdInput = z.infer<typeof schemas.clinicSettingSchemas.getByIdInput>;
export type ClinicSettingListInput = z.infer<typeof schemas.clinicSettingSchemas.listInput>;
export type ClinicSetting = z.infer<typeof schemas.clinicSettingSchemas.base>;

// ConfigStore types
export type ConfigStoreCreateInput = z.infer<typeof schemas.configStoreSchemas.createInput>;
export type ConfigStoreUpdateInput = z.infer<typeof schemas.configStoreSchemas.updateInput>;
export type ConfigStoreDeleteInput = z.infer<typeof schemas.configStoreSchemas.deleteInput>;
export type ConfigStoreGetByIdInput = z.infer<typeof schemas.configStoreSchemas.getByIdInput>;
export type ConfigStoreListInput = z.infer<typeof schemas.configStoreSchemas.listInput>;
export type ConfigStore = z.infer<typeof schemas.configStoreSchemas.base>;

// DevelopmentalCheck types
export type DevelopmentalCheckCreateInput = z.infer<
  typeof schemas.developmentalCheckSchemas.createInput
>;
export type DevelopmentalCheckUpdateInput = z.infer<
  typeof schemas.developmentalCheckSchemas.updateInput
>;
export type DevelopmentalCheckDeleteInput = z.infer<
  typeof schemas.developmentalCheckSchemas.deleteInput
>;
export type DevelopmentalCheckGetByIdInput = z.infer<
  typeof schemas.developmentalCheckSchemas.getByIdInput
>;
export type DevelopmentalCheckListInput = z.infer<
  typeof schemas.developmentalCheckSchemas.listInput
>;
export type DevelopmentalCheck = z.infer<typeof schemas.developmentalCheckSchemas.base>;

// DevelopmentalMilestone types
export type DevelopmentalMilestoneCreateInput = z.infer<
  typeof schemas.developmentalMilestoneSchemas.createInput
>;
export type DevelopmentalMilestoneUpdateInput = z.infer<
  typeof schemas.developmentalMilestoneSchemas.updateInput
>;
export type DevelopmentalMilestoneDeleteInput = z.infer<
  typeof schemas.developmentalMilestoneSchemas.deleteInput
>;
export type DevelopmentalMilestoneGetByIdInput = z.infer<
  typeof schemas.developmentalMilestoneSchemas.getByIdInput
>;
export type DevelopmentalMilestoneListInput = z.infer<
  typeof schemas.developmentalMilestoneSchemas.listInput
>;
export type DevelopmentalMilestone = z.infer<typeof schemas.developmentalMilestoneSchemas.base>;

// Diagnosis types
export type DiagnosisCreateInput = z.infer<typeof schemas.diagnosisSchemas.createInput>;
export type DiagnosisUpdateInput = z.infer<typeof schemas.diagnosisSchemas.updateInput>;
export type DiagnosisDeleteInput = z.infer<typeof schemas.diagnosisSchemas.deleteInput>;
export type DiagnosisGetByIdInput = z.infer<typeof schemas.diagnosisSchemas.getByIdInput>;
export type DiagnosisListInput = z.infer<typeof schemas.diagnosisSchemas.listInput>;
export type Diagnosis = z.infer<typeof schemas.diagnosisSchemas.base>;

// Doctor types
export type DoctorCreateInput = z.infer<typeof schemas.doctorSchemas.createInput>;
export type DoctorUpdateInput = z.infer<typeof schemas.doctorSchemas.updateInput>;
export type DoctorDeleteInput = z.infer<typeof schemas.doctorSchemas.deleteInput>;
export type DoctorGetByIdInput = z.infer<typeof schemas.doctorSchemas.getByIdInput>;
export type DoctorListInput = z.infer<typeof schemas.doctorSchemas.listInput>;
export type Doctor = z.infer<typeof schemas.doctorSchemas.base>;

// DoseGuideline types
export type DoseGuidelineCreateInput = z.infer<typeof schemas.doseGuidelineSchemas.createInput>;
export type DoseGuidelineUpdateInput = z.infer<typeof schemas.doseGuidelineSchemas.updateInput>;
export type DoseGuidelineDeleteInput = z.infer<typeof schemas.doseGuidelineSchemas.deleteInput>;
export type DoseGuidelineGetByIdInput = z.infer<typeof schemas.doseGuidelineSchemas.getByIdInput>;
export type DoseGuidelineListInput = z.infer<typeof schemas.doseGuidelineSchemas.listInput>;
export type DoseGuideline = z.infer<typeof schemas.doseGuidelineSchemas.base>;

// Drug types
export type DrugCreateInput = z.infer<typeof schemas.drugSchemas.createInput>;
export type DrugUpdateInput = z.infer<typeof schemas.drugSchemas.updateInput>;
export type DrugDeleteInput = z.infer<typeof schemas.drugSchemas.deleteInput>;
export type DrugGetByIdInput = z.infer<typeof schemas.drugSchemas.getByIdInput>;
export type DrugListInput = z.infer<typeof schemas.drugSchemas.listInput>;
export type Drug = z.infer<typeof schemas.drugSchemas.base>;

// Expense types
export type ExpenseCreateInput = z.infer<typeof schemas.expenseSchemas.createInput>;
export type ExpenseUpdateInput = z.infer<typeof schemas.expenseSchemas.updateInput>;
export type ExpenseDeleteInput = z.infer<typeof schemas.expenseSchemas.deleteInput>;
export type ExpenseGetByIdInput = z.infer<typeof schemas.expenseSchemas.getByIdInput>;
export type ExpenseListInput = z.infer<typeof schemas.expenseSchemas.listInput>;
export type Expense = z.infer<typeof schemas.expenseSchemas.base>;

// FeedingLog types
export type FeedingLogCreateInput = z.infer<typeof schemas.feedingLogSchemas.createInput>;
export type FeedingLogUpdateInput = z.infer<typeof schemas.feedingLogSchemas.updateInput>;
export type FeedingLogDeleteInput = z.infer<typeof schemas.feedingLogSchemas.deleteInput>;
export type FeedingLogGetByIdInput = z.infer<typeof schemas.feedingLogSchemas.getByIdInput>;
export type FeedingLogListInput = z.infer<typeof schemas.feedingLogSchemas.listInput>;
export type FeedingLog = z.infer<typeof schemas.feedingLogSchemas.base>;

// File types
export type FileCreateInput = z.infer<typeof schemas.fileSchemas.createInput>;
export type FileUpdateInput = z.infer<typeof schemas.fileSchemas.updateInput>;
export type FileDeleteInput = z.infer<typeof schemas.fileSchemas.deleteInput>;
export type FileGetByIdInput = z.infer<typeof schemas.fileSchemas.getByIdInput>;
export type FileListInput = z.infer<typeof schemas.fileSchemas.listInput>;
export type File = z.infer<typeof schemas.fileSchemas.base>;

// GrowthRecord types
export type GrowthRecordCreateInput = z.infer<typeof schemas.growthRecordSchemas.createInput>;
export type GrowthRecordUpdateInput = z.infer<typeof schemas.growthRecordSchemas.updateInput>;
export type GrowthRecordDeleteInput = z.infer<typeof schemas.growthRecordSchemas.deleteInput>;
export type GrowthRecordGetByIdInput = z.infer<typeof schemas.growthRecordSchemas.getByIdInput>;
export type GrowthRecordListInput = z.infer<typeof schemas.growthRecordSchemas.listInput>;
export type GrowthRecord = z.infer<typeof schemas.growthRecordSchemas.base>;

// Immunization types
export type ImmunizationCreateInput = z.infer<typeof schemas.immunizationSchemas.createInput>;
export type ImmunizationUpdateInput = z.infer<typeof schemas.immunizationSchemas.updateInput>;
export type ImmunizationDeleteInput = z.infer<typeof schemas.immunizationSchemas.deleteInput>;
export type ImmunizationGetByIdInput = z.infer<typeof schemas.immunizationSchemas.getByIdInput>;
export type ImmunizationListInput = z.infer<typeof schemas.immunizationSchemas.listInput>;
export type Immunization = z.infer<typeof schemas.immunizationSchemas.base>;

// LabTest types
export type LabTestCreateInput = z.infer<typeof schemas.labTestSchemas.createInput>;
export type LabTestUpdateInput = z.infer<typeof schemas.labTestSchemas.updateInput>;
export type LabTestDeleteInput = z.infer<typeof schemas.labTestSchemas.deleteInput>;
export type LabTestGetByIdInput = z.infer<typeof schemas.labTestSchemas.getByIdInput>;
export type LabTestListInput = z.infer<typeof schemas.labTestSchemas.listInput>;
export type LabTest = z.infer<typeof schemas.labTestSchemas.base>;

// MedicalRecords types
export type MedicalRecordsCreateInput = z.infer<typeof schemas.medicalRecordsSchemas.createInput>;
export type MedicalRecordsUpdateInput = z.infer<typeof schemas.medicalRecordsSchemas.updateInput>;
export type MedicalRecordsDeleteInput = z.infer<typeof schemas.medicalRecordsSchemas.deleteInput>;
export type MedicalRecordsGetByIdInput = z.infer<typeof schemas.medicalRecordsSchemas.getByIdInput>;
export type MedicalRecordsListInput = z.infer<typeof schemas.medicalRecordsSchemas.listInput>;
export type MedicalRecords = z.infer<typeof schemas.medicalRecordsSchemas.base>;

// Notification types
export type NotificationCreateInput = z.infer<typeof schemas.notificationSchemas.createInput>;
export type NotificationUpdateInput = z.infer<typeof schemas.notificationSchemas.updateInput>;
export type NotificationDeleteInput = z.infer<typeof schemas.notificationSchemas.deleteInput>;
export type NotificationGetByIdInput = z.infer<typeof schemas.notificationSchemas.getByIdInput>;
export type NotificationListInput = z.infer<typeof schemas.notificationSchemas.listInput>;
export type Notification = z.infer<typeof schemas.notificationSchemas.base>;

// Payment types
export type PaymentCreateInput = z.infer<typeof schemas.paymentSchemas.createInput>;
export type PaymentUpdateInput = z.infer<typeof schemas.paymentSchemas.updateInput>;
export type PaymentDeleteInput = z.infer<typeof schemas.paymentSchemas.deleteInput>;
export type PaymentGetByIdInput = z.infer<typeof schemas.paymentSchemas.getByIdInput>;
export type PaymentListInput = z.infer<typeof schemas.paymentSchemas.listInput>;
export type Payment = z.infer<typeof schemas.paymentSchemas.base>;

// Prescription types
export type PrescriptionCreateInput = z.infer<typeof schemas.prescriptionSchemas.createInput>;
export type PrescriptionUpdateInput = z.infer<typeof schemas.prescriptionSchemas.updateInput>;
export type PrescriptionDeleteInput = z.infer<typeof schemas.prescriptionSchemas.deleteInput>;
export type PrescriptionGetByIdInput = z.infer<typeof schemas.prescriptionSchemas.getByIdInput>;
export type PrescriptionListInput = z.infer<typeof schemas.prescriptionSchemas.listInput>;
export type Prescription = z.infer<typeof schemas.prescriptionSchemas.base>;

// Reminder types
export type ReminderCreateInput = z.infer<typeof schemas.reminderSchemas.createInput>;
export type ReminderUpdateInput = z.infer<typeof schemas.reminderSchemas.updateInput>;
export type ReminderDeleteInput = z.infer<typeof schemas.reminderSchemas.deleteInput>;
export type ReminderGetByIdInput = z.infer<typeof schemas.reminderSchemas.getByIdInput>;
export type ReminderListInput = z.infer<typeof schemas.reminderSchemas.listInput>;
export type Reminder = z.infer<typeof schemas.reminderSchemas.base>;

// Service types
export type ServiceCreateInput = z.infer<typeof schemas.serviceSchemas.createInput>;
export type ServiceUpdateInput = z.infer<typeof schemas.serviceSchemas.updateInput>;
export type ServiceDeleteInput = z.infer<typeof schemas.serviceSchemas.deleteInput>;
export type ServiceGetByIdInput = z.infer<typeof schemas.serviceSchemas.getByIdInput>;
export type ServiceListInput = z.infer<typeof schemas.serviceSchemas.listInput>;
export type Service = z.infer<typeof schemas.serviceSchemas.base>;

// Staff types
export type StaffCreateInput = z.infer<typeof schemas.staffSchemas.createInput>;
export type StaffUpdateInput = z.infer<typeof schemas.staffSchemas.updateInput>;
export type StaffDeleteInput = z.infer<typeof schemas.staffSchemas.deleteInput>;
export type StaffGetByIdInput = z.infer<typeof schemas.staffSchemas.getByIdInput>;
export type StaffListInput = z.infer<typeof schemas.staffSchemas.listInput>;
export type Staff = z.infer<typeof schemas.staffSchemas.base>;

// Todo types
export type TodoCreateInput = z.infer<typeof schemas.todoSchemas.createInput>;
export type TodoUpdateInput = z.infer<typeof schemas.todoSchemas.updateInput>;
export type TodoDeleteInput = z.infer<typeof schemas.todoSchemas.deleteInput>;
export type TodoGetByIdInput = z.infer<typeof schemas.todoSchemas.getByIdInput>;
export type TodoListInput = z.infer<typeof schemas.todoSchemas.listInput>;
export type Todo = z.infer<typeof schemas.todoSchemas.base>;

// User types
export type UserCreateInput = z.infer<typeof schemas.userSchemas.createInput>;
export type UserUpdateInput = z.infer<typeof schemas.userSchemas.updateInput>;
export type UserDeleteInput = z.infer<typeof schemas.userSchemas.deleteInput>;
export type UserGetByIdInput = z.infer<typeof schemas.userSchemas.getByIdInput>;
export type UserListInput = z.infer<typeof schemas.userSchemas.listInput>;
export type User = z.infer<typeof schemas.userSchemas.base>;

// VaccineSchedule types
export type VaccineScheduleCreateInput = z.infer<typeof schemas.vaccineScheduleSchemas.createInput>;
export type VaccineScheduleUpdateInput = z.infer<typeof schemas.vaccineScheduleSchemas.updateInput>;
export type VaccineScheduleDeleteInput = z.infer<typeof schemas.vaccineScheduleSchemas.deleteInput>;
export type VaccineScheduleGetByIdInput = z.infer<
  typeof schemas.vaccineScheduleSchemas.getByIdInput
>;
export type VaccineScheduleListInput = z.infer<typeof schemas.vaccineScheduleSchemas.listInput>;
export type VaccineSchedule = z.infer<typeof schemas.vaccineScheduleSchemas.base>;

// VitalSigns types
export type VitalSignsCreateInput = z.infer<typeof schemas.vitalSignsSchemas.createInput>;
export type VitalSignsUpdateInput = z.infer<typeof schemas.vitalSignsSchemas.updateInput>;
export type VitalSignsDeleteInput = z.infer<typeof schemas.vitalSignsSchemas.deleteInput>;
export type VitalSignsGetByIdInput = z.infer<typeof schemas.vitalSignsSchemas.getByIdInput>;
export type VitalSignsListInput = z.infer<typeof schemas.vitalSignsSchemas.listInput>;
export type VitalSigns = z.infer<typeof schemas.vitalSignsSchemas.base>;

// WHOGrowthStandard types
export type WHOGrowthStandardCreateInput = z.infer<
  typeof schemas.whoGrowthStandardSchemas.createInput
>;
export type WHOGrowthStandardUpdateInput = z.infer<
  typeof schemas.whoGrowthStandardSchemas.updateInput
>;
export type WHOGrowthStandardDeleteInput = z.infer<
  typeof schemas.whoGrowthStandardSchemas.deleteInput
>;
export type WHOGrowthStandardGetByIdInput = z.infer<
  typeof schemas.whoGrowthStandardSchemas.getByIdInput
>;
export type WHOGrowthStandardListInput = z.infer<typeof schemas.whoGrowthStandardSchemas.listInput>;
export type WHOGrowthStandard = z.infer<typeof schemas.whoGrowthStandardSchemas.base>;

// WorkingDays types
export type WorkingDaysCreateInput = z.infer<typeof schemas.workingDaysSchemas.createInput>;
export type WorkingDaysUpdateInput = z.infer<typeof schemas.workingDaysSchemas.updateInput>;
export type WorkingDaysDeleteInput = z.infer<typeof schemas.workingDaysSchemas.deleteInput>;
export type WorkingDaysGetByIdInput = z.infer<typeof schemas.workingDaysSchemas.getByIdInput>;
export type WorkingDaysListInput = z.infer<typeof schemas.workingDaysSchemas.listInput>;
export type WorkingDays = z.infer<typeof schemas.workingDaysSchemas.base>;

// ExpenseCategory types
export type ExpenseCategoryCreateInput = z.infer<typeof schemas.expenseCategorySchemas.createInput>;
export type ExpenseCategoryUpdateInput = z.infer<typeof schemas.expenseCategorySchemas.updateInput>;
export type ExpenseCategoryDeleteInput = z.infer<typeof schemas.expenseCategorySchemas.deleteInput>;
export type ExpenseCategoryGetByIdInput = z.infer<
  typeof schemas.expenseCategorySchemas.getByIdInput
>;
export type ExpenseCategoryListInput = z.infer<typeof schemas.expenseCategorySchemas.listInput>;
export type ExpenseCategory = z.infer<typeof schemas.expenseCategorySchemas.base>;
