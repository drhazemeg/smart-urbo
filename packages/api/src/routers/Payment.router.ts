import { ORPCError } from "@orpc/server";
import  { type Prisma } from "@smarts/db";
import {
  DiagnosisSchema,
  PatientBillSchema,
  PaymentSchema,
  type PaymentType,
} from "@smarts/db/zod/schemas";
import { z } from "zod";

import { adminProcedure, protectedProcedure, router } from "../";

export const paymentsRouter = router({
  getPatientById: protectedProcedure.input(z.string()).handler(async ({ input: id, context }) => {
    if (!id) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Patient ID is required.",
      });
    }

    const patient = await context.prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      throw new ORPCError("NOT_FOUND", {
        message: "Patient not found.",
      });
    }

    return patient;
  }),

  getDiagnosis: protectedProcedure.input(z.string()).handler(
    async ({ input: id, context }) =>
      await context.prisma.diagnosis.findMany({
        where: { medicalId: id },
        include: { doctor: true },
      }),
  ),

  getPatientDiagnoses: protectedProcedure.input(z.string()).handler(
    async ({ input: id, context }) =>
      await context.prisma.diagnosis.findMany({
        where: { patientId: id },
        include: { doctor: true },
      }),
  ),

  getPaymentRecords: adminProcedure
    .input(
      z.object({
        page: z.union([z.number(), z.string()]),
        limit: z.union([z.number(), z.string()]).optional(),
        search: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        const PAGE_NUMBER = Number(input.page) <= 0 ? 1 : Number(input.page);
        const LIMIT = Number(input.limit) || 10;
        const SKIP = (PAGE_NUMBER - 1) * LIMIT;
        const search = input.search ?? "";

        const where: Prisma.PaymentWhereInput = {
          OR: [
            {
              patient: {
                firstName: { contains: search, mode: "insensitive" },
              },
            },
            {
              patient: {
                lastName: { contains: search, mode: "insensitive" },
              },
            },
            { patientId: { contains: search, mode: "insensitive" } },
          ],
        };

        const [data, totalRecords] = await Promise.all([
          context.prisma.payment.findMany({
            where,
            include: {
              patient: {
                select: {
                  firstName: true,
                  lastName: true,
                  dateOfBirth: true,
                  image: true,
                  colorCode: true,
                  gender: true,
                },
              },
            },
            skip: SKIP,
            take: LIMIT,
            orderBy: { createdAt: "desc" },
          }),
          context.prisma.payment.count({ where }),
        ]);

        const totalPages = Math.ceil(totalRecords / LIMIT);

        return {
          data,
          totalRecords,
          totalPages,
          currentPage: PAGE_NUMBER,
        };
      } catch (error) {
        console.error(error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to retrieve payment records.",
        });
      }
    }),

  addDiagnosis: protectedProcedure
    .input(DiagnosisSchema.omit({ id: true }))
    .handler(async ({ input, context }) => {
      const {
        appointmentId,
        medicalId,
        patientId,
        doctorId,
        symptoms,
        diagnosis,
        notes,
        prescribedMedications,
      } = input;
      let finalMedicalRecordId: string;

      // Ensure clinicId is present from context, as it's required for many operations.
      // If context.clinicId is not set, it indicates an authentication/authorization issue or misconfiguration.
      if (!context.clinicId) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Clinic ID is required for this operation.",
        });
      }

      // If medicalId is not provided in the input, create a new medical record.
      // The original code had `if (!validatedData)` which was always false.
      // This logic correctly checks for the absence of medicalId.
      if (medicalId) {
        finalMedicalRecordId = medicalId;
      } else {
        // MedicalRecords.create requires patientId, appointmentId, clinicId. doctorId is optional.
        // All these are available from the input or context.
        const newMedicalRecord = await context.prisma.medicalRecords.create({
          data: {
            patientId, // Required by AddDiagnosisInputSchema
            appointmentId: appointmentId ?? "", // Required by AddDiagnosisInputSchema
            clinicId: context.clinicId, // Ensured to be present above
            doctorId, // Required by AddDiagnosisInputSchema, but optional in MedicalRecordsSchema
            diagnosis, // Optional from input
            symptoms, // Required by AddDiagnosisInputSchema, but optional in MedicalRecordsSchema
            treatmentPlan: prescribedMedications, // Optional from input, used as treatmentPlan
            notes, // Optional from input
          },
        });
        finalMedicalRecordId = newMedicalRecord.id;
      }

      // Now create the diagnosis record
      await context.prisma.diagnosis.create({
        data: {
          type: "DIAGNOSIS", // Hardcoded type
          medicalId: finalMedicalRecordId, // This is now guaranteed to be a string
          patientId, // Required by AddDiagnosisInputSchema
          clinicId: context.clinicId, // Ensured to be present above
          doctorId, // Required by AddDiagnosisInputSchema
          symptoms, // Required by AddDiagnosisInputSchema
          diagnosis, // Optional from input
          notes: input.notes ?? null,
          treatment: input.prescribedMedications ?? null,
        },
      });

      return {
        success: true,
        message: "Diagnosis added successfully",
      };
    }),

  addNewBill: protectedProcedure
    .input(
      PaymentSchema.extend(
        PatientBillSchema.pick({
          serviceId: true,
          serviceDate: true,
          quantity: true,
          unitCost: true,
          totalCost: true,
        }).shape,
      ),
    )
    .handler(async ({ input, context }) => {
      let billInfo: PaymentType | null | undefined = null;

      // If no billId is provided, find or create one
      if (input.billId === undefined || input.billId === null) {
        const info = await context.prisma.appointment.findUnique({
          where: { id: input.appointmentId },
          select: {
            id: true,
            patientId: true,
            bills: true,
          },
        });

        if (!info?.patientId) {
          throw new ORPCError("NOT_FOUND", {
            message: "Appointment or patient not found for billing.",
          });
        }

        if (info.bills) {
          billInfo = info.bills;
        } else {
          billInfo = await context.prisma.payment.create({
            data: {
              billId: info.id,
              appointmentId: info.id,
              patientId: info.patientId,
              billDate: new Date(),
              paymentDate: new Date(),
              discount: 0.0,
              amountPaid: 0.0,
              totalAmount: 0.0,
            },
          });
        }
      } else {
        billInfo = await context.prisma.payment.findUnique({
          where: { id: input.billId },
        });
      }

      if (!billInfo) {
        throw new ORPCError("NOT_FOUND", {
          message: "Existing bill not found with provided ID.",
        });
      }

      await context.prisma.patientBill.create({
        data: {
          clinicId: context.user?.clinic?.id ?? "",
          billId: billInfo.id,
          serviceId: input.serviceId ?? "",
          serviceDate: input.serviceDate ? new Date(input.serviceDate) : new Date(),
          quantity: Number(input.quantity ?? 1),
          unitCost: Number(input.unitCost ?? 0),
          totalCost: Number(input.totalCost ?? 0),
        },
      });

      return {
        success: true,
        message: "Bill added successfully",
      };
    }),

  generateBill: protectedProcedure.input(PaymentSchema).handler(async ({ input, context }) => {
    const discountAmount = (Number(input.discount) / 100) * Number(input.totalAmount);

    const res = await context.prisma.payment.update({
      data: {
        billDate: input.billDate,
        discount: discountAmount,
        totalAmount: Number(input.totalAmount),
      },
      where: { id: input.clinicId ?? "" },
    });

    await context.prisma.appointment.update({
      data: {
        status: "COMPLETED",
      },
      where: { id: res.appointmentId },
    });

    return { message: "Bill generated successfully" };
  }),
});
