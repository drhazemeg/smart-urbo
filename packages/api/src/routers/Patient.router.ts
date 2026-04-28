import { ORPCError } from "@orpc/server";
import  { type DayOfWeek, type Prisma } from "@smarts/db";
import { processAppointments } from "@smarts/db/utils/appointment";
import { PatientSchema } from "@smarts/db/zod/schemas";
import { z } from "zod";

import { protectedProcedure, publicProcedure, router } from "..";
import { daysOfWeek } from "../utils";

// ==================== TYPE DEFINITIONS ====================

type PatientWithAppointments = Prisma.PatientGetPayload<{
  include: {
    _count: { select: { appointments: true } };
    appointments: { select: { appointmentDate: true } };
  };
}>;

// ==================== ROUTER ====================

export const patientRouter = router({
  list: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        cursor: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { limit, cursor } = input;

      const patients = await context.prisma.patient.findMany({
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        where: {
          isDeleted: false,
          ...(context.clinicId ? { clinicId: context.clinicId } : {}),
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      let nextCursor: typeof cursor | undefined;
      if (patients.length > limit) {
        const nextItem = patients.pop();
        nextCursor = nextItem?.id;
      }

      return {
        patients,
        nextCursor,
      };
    }),

  getPatientDashboardStatistics: protectedProcedure
    .input(z.string())
    .handler(async ({ input: id, context }) => {
      if (!id) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Patient ID is required.",
        });
      }

      const todayIndex = new Date().getDay();
      const today = daysOfWeek[todayIndex]?.toUpperCase();

      const [data, appointments, availableDoctor] = await Promise.all([
        context.prisma.patient.findUnique({
          where: { id },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            gender: true,
            image: true,
            colorCode: true,
          },
        }),
        context.prisma.appointment.findMany({
          where: { patientId: id },
          include: {
            doctor: {
              select: {
                id: true,
                name: true,
                img: true,
                specialty: true,
                colorCode: true,
              },
            },
            patient: {
              select: {
                firstName: true,
                lastName: true,
                gender: true,
                dateOfBirth: true,
                image: true,
                colorCode: true,
              },
            },
          },
          orderBy: { appointmentDate: "desc" },
        }),
        context.prisma.doctor.findMany({
          select: {
            id: true,
            name: true,
            specialty: true,
            img: true,
            workingDays: true,
            colorCode: true,
          },
          where: {
            workingDays: {
              some: {
                day: { equals: (today?.toLowerCase() as DayOfWeek) ?? "monday" },
              },
            },
          },
          take: 4,
        }),
      ]);

      if (!data) {
        throw new ORPCError("NOT_FOUND", {
          message: "Patient data not found.",
        });
      }

      const { appointmentCounts, monthlyData } = processAppointments(appointments);
      const last5Records = appointments.slice(0, 5);

      return {
        data,
        appointmentCounts,
        last5Records,
        totalAppointments: appointments.length,
        availableDoctor,
        monthlyData,
      };
    }),

  getPatientById: publicProcedure.input(z.string()).handler(async ({ input: id, context }) => {
    const patient = await context.prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      throw new ORPCError("NOT_FOUND", {
        message: "Patient data not found.",
      });
    }

    return patient;
  }),

  getPatientFullDataById: protectedProcedure
    .input(z.string())
    .handler(async ({ input: id, context }) => {
      const patient = await context.prisma.patient.findFirst({
        where: {
          OR: [{ id }, { email: id }],
        },
        include: {
          _count: { select: { appointments: true } },
          appointments: {
            select: { appointmentDate: true },
            orderBy: { appointmentDate: "desc" },
            take: 1,
          },
        },
      });

      if (!patient) {
        throw new ORPCError("NOT_FOUND", {
          message: "Patient data not found.",
        });
      }

      const p = patient as PatientWithAppointments;
      const lastVisit: Date | null = patient.appointments[0]?.appointmentDate ?? null;

      return {
        ...p,
        totalAppointments: p._count.appointments,
        lastVisit,
      };
    }),

  getAllPatients: protectedProcedure
    .input(
      z.object({
        page: z.union([z.number(), z.string()]),
        limit: z.union([z.number(), z.string()]).optional(),
        search: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const PAGE_NUMBER = Number(input.page) <= 0 ? 1 : Number(input.page);
      const LIMIT = Number(input.limit) || 10;
      const SKIP = (PAGE_NUMBER - 1) * LIMIT;
      const search = input.search ?? "";

      const [patients, totalRecords] = await Promise.all([
        context.prisma.patient.findMany({
          where: {
            OR: [
              { firstName: { contains: search, mode: "insensitive" } },
              { lastName: { contains: search, mode: "insensitive" } },
              { phone: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
            ],
          },
          include: {
            appointments: {
              select: {
                medical: {
                  select: { createdAt: true, treatmentPlan: true },
                  orderBy: { createdAt: "desc" },
                  take: 1,
                },
              },
              orderBy: { appointmentDate: "desc" },
              take: 1,
            },
          },
          skip: SKIP,
          take: LIMIT,
          orderBy: { firstName: "asc" },
        }),
        context.prisma.patient.count(),
      ]);

      const totalPages = Math.ceil(totalRecords / LIMIT);

      return {
        data: patients,
        totalRecords,
        totalPages,
        currentPage: PAGE_NUMBER,
      };
    }),

  getByClinic: publicProcedure.input(z.string()).handler(async ({ input: clinicId, context }) => {
    if (!clinicId) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Clinic ID is required.",
      });
    }

    const patients = await context.prisma.patient.findMany({
      where: { clinicId },
    });

    return patients;
  }),

  getGrowthStatistics: publicProcedure.handler(async ({ context }) => {
    const [statusDistribution, monthlyRecords] = await Promise.all([
      context.prisma.growthRecord.groupBy({
        by: ["growthStatus"],
        _count: { _all: true },
      }),
      context.prisma.growthRecord.findMany({
        select: { date: true },
        orderBy: { date: "asc" },
      }),
    ]);

    const monthlyData = monthlyRecords.reduce((acc: Record<string, number>, curr) => {
      const month = curr.date.toLocaleString("default", { month: "short" });
      acc[month] = (acc[month] ?? 0) + 1;
      return acc;
    }, {});

    return {
      distribution: statusDistribution.map((d) => {return {
        status: d.growthStatus,
        count: d._count._all,
      }}),
      monthlyTrend: Object.entries(monthlyData).map(([month, count]) => {return { month, count }}),
    };
  }),

  createNewPatient: protectedProcedure
    .input(
      z.object({
        data: PatientSchema.extend({ password: z.string().optional() }),
        pid: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { data: patientData, pid } = input;
      let patientId = pid;
      let userId = null;

      try {
        if (pid === "new-patient") {
          // Logic for a truly new patient
          const user = await context.auth?.api.createUser({
            body: {
              email: patientData.email ?? "",
              password: patientData.phone ?? "", // Assuming phone number is used as a temporary password
              name: `${patientData.firstName} ${patientData.lastName}`,
              role: "patient",
            },
          });
          userId = user?.user.id;
          patientId = userId;
        } else {
          // Logic for updating an existing auth user's image
          await context.auth.api.updateUser({
            body: {
              image: patientData.image ?? "",
            },
          });
          userId = pid; // Use pid as the userId for existing patients
        }

        await context.prisma.patient.create({
          data: {
            id: patientId,
            userId,
            firstName: patientData.firstName ?? "",
            lastName: patientData.lastName ?? "",
            dateOfBirth: patientData.dateOfBirth ?? new Date(),
            gender: patientData.gender,
            phone: patientData.phone,
            email: patientData.email,
            address: patientData.address,
            nutritionalStatus: patientData.nutritionalStatus,
            bloodGroup: patientData.bloodGroup ?? null,
            allergies: patientData.allergies ?? null,
            image: patientData.image ?? null,
            medicalHistory: patientData.medicalHistory ?? null,
            clinicId: context.user?.clinic?.id ?? "",
          },
        });

        return { message: "Patient created successfully" };
      } catch (error) {
        console.error(error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to create new patient.",
        });
      }
    }),

  updatePatient: protectedProcedure
    .input(
      z.object({
        data: PatientSchema.partial(), // Corrected to use updateInput for partial updates
        pid: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { data: patientData, pid } = input;

      if (!context.clinicId) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Clinic ID is required to update a patient.",
        });
      }

      try {
        // Prepare data for auth user update
        const authUpdateBody: { id: string; name?: string; image?: string } = { id: pid };
        if (patientData.firstName !== undefined || patientData.lastName !== undefined) {
          // Only update name if at least one part is provided
          authUpdateBody.name =
            `${patientData.firstName ?? ""} ${patientData.lastName ?? ""}`.trim();
        }
        if (patientData.image !== undefined) {
          authUpdateBody.image = patientData.image ?? "";
        }

        // Only call updateUser if there's something to update for the auth user
        if (Object.keys(authUpdateBody).length > 1) {
          // 'id' is always present
          await context.auth.api.updateUser({
            body: authUpdateBody,
          });
        }

        // Filter out undefined values from patientData for Prisma update
        const updateData = Object.entries(patientData).reduce<Prisma.PatientUpdateInput>(
          (acc, [key, value]) => {
            if (value !== undefined) {
              (acc as Record<string, unknown>)[key] = value;
            }
            return acc;
          },
          {},
        );

        await context.prisma.patient.update({
          data: updateData,
          where: { id: pid },
        });

        return { message: "Patient updated successfully" };
      } catch (error) {
        console.error(error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to update patient.",
        });
      }
    }),
});
