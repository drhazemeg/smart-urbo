import { ORPCError } from "@orpc/server";
import  { type Prisma } from "@smarts/db";
import { z } from "zod";

import { protectedProcedure, router } from "../";

// Constants
const DEFAULT_PAGE_SIZE = 10;
const SUCCESS_STATUS = 200;
// const ERROR_STATUS = 500;

// Input schemas
const paginationInputSchema = z.object({
  page: z.union([z.number(), z.string()]).transform((val) => {
    const num = Number(val);
    return Number.isNaN(num) || num <= 0 ? 1 : num;
  }),
  limit: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => {
      if (!val) return DEFAULT_PAGE_SIZE;
      const num = Number(val);
      return Number.isNaN(num) || num <= 0 ? DEFAULT_PAGE_SIZE : num;
    }),
  search: z.string().optional(),
  patientId: z.string().optional(),
});

const medicalRecordInputSchema = z.object({
  patientId: z.string(),
  appointmentId: z.string(),
  doctorId: z.string().optional(),
  diagnosis: z.string().optional(),
  symptoms: z.string().optional(),
  treatmentPlan: z.string().optional(),
  notes: z.string().optional(),
  subjective: z.string().optional(),
  objective: z.string().optional(),
  assessment: z.string().optional(),
  plan: z.string().optional(),
  isConfidential: z.boolean().default(false),
});

const updateMedicalRecordSchema = z.object({
  id: z.string(),
  data: z.object({
    diagnosis: z.string().optional(),
    symptoms: z.string().optional(),
    treatmentPlan: z.string().optional(),
    notes: z.string().optional(),
    subjective: z.string().optional(),
    objective: z.string().optional(),
    assessment: z.string().optional(),
    plan: z.string().optional(),
    followUpDate: z.date().optional(),
  }),
});

// Helper function to build search query
const buildSearchQuery = (search?: string, patientId?: string): Prisma.MedicalRecordsWhereInput => {
  const conditions: Prisma.MedicalRecordsWhereInput[] = [];

  if (search) {
    conditions.push({
      OR: [
        {
          patient: {
            firstName: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
        {
          patient: {
            lastName: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
        {
          patientId: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          diagnosis: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          treatmentPlan: {
            contains: search,
            mode: "insensitive",
          },
        },
      ],
    });
  }

  if (patientId) {
    conditions.push({ patientId });
  }

  return conditions.length > 0 ? { AND: conditions } : {};
};

export const medicalRecordsRouter = router({
  // Get medical records with pagination
  list: protectedProcedure
    .meta({
      description: "Get paginated list of medical records with search and filters",
    })
    .input(paginationInputSchema)
    .handler(async ({ input, context }) => {
      try {
        const { page, limit, search, patientId } = input;
        const skip = (page - 1) * limit;

        const where = buildSearchQuery(search, patientId);

        const [data, totalRecords] = await Promise.all([
          context.prisma.medicalRecords.findMany({
            where,
            include: {
              patient: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  dateOfBirth: true,
                  image: true,
                  colorCode: true,
                  gender: true,
                  phone: true,
                  email: true,
                },
              },
              doctor: {
                select: {
                  id: true,
                  name: true,
                  specialty: true,
                  img: true,
                  colorCode: true,
                },
              },
              appointment: {
                select: {
                  id: true,
                  appointmentDate: true,
                  time: true,
                  status: true,
                  type: true,
                },
              },
              encounter: {
                include: {
                  doctor: {
                    select: {
                      name: true,
                      specialty: true,
                      img: true,
                      colorCode: true,
                    },
                  },
                },
              },
              labTest: {
                orderBy: { testDate: "desc" },
              },
              vitalSigns: true,
              prescriptions: {
                orderBy: { issuedDate: "desc" },
                take: 3,
              },
              immunizations: true,
              growthRecords: true,
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
          }),
          context.prisma.medicalRecords.count({ where }),
        ]);

        const totalPages = Math.ceil(totalRecords / limit);

        return {
          success: true,
          data,
          pagination: {
            totalRecords,
            totalPages,
            currentPage: page,
            pageSize: limit,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
          },
          status: SUCCESS_STATUS,
        };
      } catch (error) {
        console.error("Error fetching medical records:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to fetch medical records",
          cause: error,
        });
      }
    }),

  // Get single medical record by ID
  getById: protectedProcedure
    .meta({ description: "Get detailed medical record by ID" })
    .input(z.object({ id: z.string() }))
    .handler(async ({ input, context }) => {
      if (!input.id) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Medical record ID is required",
        });
      }

      const record = await context.prisma.medicalRecords.findUnique({
        where: { id: input.id },
        include: {
          patient: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              dateOfBirth: true,
              gender: true,
              image: true,
              address: true,
              phone: true,
              email: true,
              bloodGroup: true,
              allergies: true,
              medicalConditions: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
              specialty: true,
              img: true,
              colorCode: true,
              phone: true,
              email: true,
            },
          },
          appointment: {
            include: {
              service: true,
            },
          },
          encounter: {
            include: {
              doctor: {
                select: {
                  name: true,
                  specialty: true,
                },
              },
            },
          },
          vitalSigns: true,
          labTest: {
            include: {
              service: true,
            },
            orderBy: { testDate: "desc" },
          },
          prescriptions: {
            include: {
              prescribedItems: {
                include: {
                  drug: true,
                },
              },
            },
            orderBy: { issuedDate: "desc" },
          },
          immunizations: {
            orderBy: { date: "desc" },
          },
          growthRecords: true,
          accessLogs: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
            orderBy: { accessedAt: "desc" },
            take: 10,
          },
        },
      });

      if (!record) {
        throw new ORPCError("NOT_FOUND", {
          message: "Medical record not found",
        });
      }

      // Log access for audit trail
      await context.prisma.medicalRecordAccess.create({
        data: {
          clinicId: context.clinicId ?? "",
          recordId: record.id,
          userId: context.user.id,
          accessType: "VIEW",
          purpose: "Medical record retrieval",
        },
      });

      return record;
    }),

  // Get medical records for a specific patient
  getByPatientId: protectedProcedure
    .meta({ description: "Get all medical records for a specific patient" })
    .input(
      z.object({
        patientId: z.string(),
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { patientId, limit, cursor } = input;

      const records = await context.prisma.medicalRecords.findMany({
        where: {
          patientId,
          isDeleted: false,
        },
        include: {
          doctor: {
            select: {
              name: true,
              specialty: true,
            },
          },
          appointment: {
            select: {
              appointmentDate: true,
              type: true,
            },
          },
          encounter: true,
          vitalSigns: true,
          prescriptions: {
            orderBy: { issuedDate: "desc" },
            take: 3,
          },
        },
        cursor: cursor ? { id: cursor } : undefined,
        take: limit + 1,
        orderBy: { createdAt: "desc" },
      });

      let nextCursor: string | undefined;
      if (records.length > limit) {
        const nextItem = records.pop();
        nextCursor = nextItem?.id;
      }

      return {
        records,
        nextCursor,
        hasMore: !!nextCursor,
      };
    }),

  // Create new medical record
  create: protectedProcedure
    .meta({ description: "Create a new medical record" })
    .input(medicalRecordInputSchema)
    .handler(async ({ input, context }) => {
      const { patientId, appointmentId, doctorId, ...data } = input;

      // Verify patient exists and belongs to same clinic
      const patient = await context.prisma.patient.findFirst({
        where: {
          id: patientId,
          clinicId: context.clinicId ?? "",
        },
      });

      if (!patient) {
        throw new ORPCError("NOT_FOUND", {
          message: "Patient not found or access denied",
        });
      }

      // Verify appointment exists
      const appointment = await context.prisma.appointment.findFirst({
        where: {
          id: appointmentId,
          clinicId: context.clinicId ?? "",
        },
      });

      if (!appointment) {
        throw new ORPCError("NOT_FOUND", {
          message: "Appointment not found",
        });
      }

      // Create medical record
      const record = await context.prisma.medicalRecords.create({
        data: {
          ...data,
          patientId,
          appointmentId,
          doctorId: doctorId ?? context.user.id,
          clinicId: context.clinicId ?? "",
        },
        include: {
          patient: true,
          doctor: true,
        },
      });

      // Create associated diagnosis if provided
      if (data.diagnosis) {
        await context.prisma.diagnosis.create({
          data: {
            clinicId: context.clinicId ?? "",
            patientId,
            doctorId: doctorId ?? context.user.id,
            appointmentId,
            medicalId: record.id,
            diagnosis: data.diagnosis,
            symptoms: data.symptoms ?? "",
            treatment: data.treatmentPlan,
            notes: data.notes,
            status: "COMPLETED",
            typeOfEncounter: "CONSULTATION",
          },
        });
      }

      // Log audit
      await context.prisma.auditLog.create({
        data: {
          clinicId: context.clinicId ?? "",
          userId: context.user.id,
          action: "CREATE",
          level: "INFO",
          resource: "MedicalRecords",
          resourceId: record.id,
          model: "medical_records",
          message: `Medical record created for patient ${patient.firstName} ${patient.lastName}`,
        },
      });

      return {
        success: true,
        message: "Medical record created successfully",
        data: record,
      };
    }),

  // Update medical record
  update: protectedProcedure
    .meta({ description: "Update an existing medical record" })
    .input(updateMedicalRecordSchema)
    .handler(async ({ input, context }) => {
      const { id, data } = input;

      // Check if record exists and user has access
      const existingRecord = await context.prisma.medicalRecords.findFirst({
        where: {
          id,
          clinicId: context.clinicId ?? "",
        },
      });

      if (!existingRecord) {
        throw new ORPCError("NOT_FOUND", {
          message: "Medical record not found or access denied",
        });
      }

      const updatedRecord = await context.prisma.medicalRecords.update({
        where: { id },
        data,
        include: {
          patient: true,
          doctor: true,
        },
      });

      // Log audit
      await context.prisma.auditLog.create({
        data: {
          clinicId: context.clinicId ?? "",
          userId: context.user.id,
          action: "UPDATE",
          level: "INFO",
          resource: "MedicalRecords",
          resourceId: id,
          model: "medical_records",
          message: `Medical record updated for patient ${updatedRecord.patient.firstName} ${updatedRecord.patient.lastName}`,
        },
      });

      return {
        success: true,
        message: "Medical record updated successfully",
        data: updatedRecord,
      };
    }),

  // Soft delete medical record
  delete: protectedProcedure
    .meta({ description: "Soft delete a medical record" })
    .input(z.object({ id: z.string(), reason: z.string().optional() }))
    .handler(async ({ input, context }) => {
      const { id, reason } = input;

      const record = await context.prisma.medicalRecords.findFirst({
        where: {
          id,
          clinicId: context.clinicId ?? "",
        },
        include: {
          patient: true,
        },
      });

      if (!record) {
        throw new ORPCError("NOT_FOUND", {
          message: "Medical record not found or access denied",
        });
      }

      const deletedRecord = await context.prisma.medicalRecords.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          notes: reason ? `${record.notes}\n\nDeletion reason: ${reason}` : record.notes,
        },
      });

      // Log audit
      await context.prisma.auditLog.create({
        data: {
          clinicId: context.clinicId ?? "",
          userId: context.user.id,
          action: "DELETE",
          level: "WARNING",
          resource: "MedicalRecords",
          resourceId: id,
          model: "medical_records",
          message: `Medical record deleted for patient ${record.patient.firstName} ${record.patient.lastName}. Reason: ${reason ?? "Not specified"}`,
        },
      });

      return {
        success: true,
        message: "Medical record deleted successfully",
        data: { id: deletedRecord.id, deletedAt: deletedRecord.deletedAt },
      };
    }),

  // Get medical records summary for dashboard
  getSummary: protectedProcedure
    .meta({ description: "Get medical records summary statistics" })
    .input(
      z.object({
        clinicId: z.string(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { clinicId, startDate, endDate } = input;

      const where: Prisma.MedicalRecordsWhereInput = {
        clinicId,
        isDeleted: false,
        ...(startDate && { createdAt: { gte: startDate } }),
        ...(endDate && { createdAt: { lte: endDate } }),
      };

      const [totalRecords, recordsByDoctor, commonDiagnoses, recentRecords] = await Promise.all([
        context.prisma.medicalRecords.count({ where }),
        context.prisma.medicalRecords.groupBy({
          by: ["doctorId"],
          where,
          _count: true,
        }),
        context.prisma.diagnosis.groupBy({
          by: ["diagnosis"],
          where: {
            clinicId,
            createdAt: {
              gte: startDate ?? new Date(new Date().setMonth(new Date().getMonth() - 3)),
            },
          },
          _count: true,
          orderBy: { _count: { diagnosis: "desc" } },
          take: 10,
        }),
        context.prisma.medicalRecords.findMany({
          where,
          include: {
            patient: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            doctor: {
              select: {
                name: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ]);

      // Get doctor names for the records by doctor
      const doctorIds = recordsByDoctor.map((r) => r.doctorId).filter(Boolean);
      const doctors = await context.prisma.doctor.findMany({
        where: { id: { in: doctorIds as string[] } },
        select: { id: true, name: true },
      });

      const doctorMap = new Map(doctors.map((d) => [d.id, d.name]));

      return {
        totalRecords,
        recordsByDoctor: recordsByDoctor.map((r) => {return {
          doctorId: r.doctorId,
          doctorName: doctorMap.get(r.doctorId ?? "") ?? "Unknown",
          count: r._count,
        }}),
        commonDiagnoses: commonDiagnoses.map((d) => {return {
          diagnosis: d.diagnosis,
          count: d._count,
        }}),
        recentRecords,
      };
    }),
});
