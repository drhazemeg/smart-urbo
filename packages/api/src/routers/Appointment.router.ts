import { ORPCError } from "@orpc/server";
import { AppointmentStatus, type Prisma } from "@smarts/db";
import { appointmentSchemas, vitalSignsSchemas } from "@smarts/db/zod/inputs";
import { z } from "zod";

import { protectedProcedure, publicProcedure, router } from "..";

// Import from your oRPC config file

const buildQuery = (id?: string, search?: string) => {
  const searchConditions: Prisma.AppointmentWhereInput = search
    ? {
        OR: [
          { patient: { firstName: { contains: search, mode: "insensitive" } } },
          { patient: { lastName: { contains: search, mode: "insensitive" } } },
          { doctor: { name: { contains: search, mode: "insensitive" } } },
        ],
      }
    : {};

  const idConditions: Prisma.AppointmentWhereInput = id
    ? { OR: [{ patientId: id }, { doctorId: id }] }
    : {};

  return id || search
    ? {
        AND: [
          ...(Object.keys(searchConditions).length > 0 ? [searchConditions] : []),
          ...(Object.keys(idConditions).length > 0 ? [idConditions] : []),
        ],
      }
    : {};
};

const allAppointmentsInputSchema = z.object({
  page: z.union([z.number(), z.string()]),
  limit: z.union([z.number(), z.string()]).optional(),
  search: z.string().optional(),
  id: z.string().optional(),
});

export const appointmentRouter = router({
  getAppointmentById: protectedProcedure
    .input(z.string())
    .handler(async ({ input: id, context }) => {
      if (!id) {
        throw new ORPCError("BAD_REQUEST", { message: "Appointment ID is required." });
      }

      const data = await context.prisma.appointment.findUnique({
        where: { id },
        include: {
          doctor: { select: { id: true, name: true, specialty: true, img: true } },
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
            },
          },
        },
      });

      if (!data) {
        throw new ORPCError("NOT_FOUND", { message: "Appointment data not found." });
      }

      return data;
    }),

  getVitalSigns: protectedProcedure.input(z.string()).handler(async ({ input: id, context }) => {
    if (!id) {
      throw new ORPCError("BAD_REQUEST", { message: "Appointment ID is required." });
    }

    return await context.prisma.vitalSigns.findMany({
      where: { medical: { appointmentId: id } },
      orderBy: { recordedAt: "desc" },
    });
  }),

  getPatientAppointments: protectedProcedure
    .input(allAppointmentsInputSchema)
    .handler(async ({ input, context }) => {
      const PAGE_NUMBER = Number(input.page) <= 0 ? 1 : Number(input.page);
      const LIMIT = Number(input.limit) || 10;
      const SKIP = (PAGE_NUMBER - 1) * LIMIT;

      const [data, totalRecord] = await Promise.all([
        context.prisma.appointment.findMany({
          where: buildQuery(input.id, input.search),
          skip: SKIP,
          take: LIMIT,
          select: {
            id: true,
            patientId: true,
            doctorId: true,
            type: true,
            appointmentDate: true,
            time: true,
            status: true,
            patient: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
                gender: true,
                image: true,
                dateOfBirth: true,
                colorCode: true,
              },
            },
            doctor: {
              select: { id: true, name: true, specialty: true, colorCode: true, img: true },
            },
          },
          orderBy: { appointmentDate: "desc" },
        }),
        context.prisma.appointment.count({ where: buildQuery(input.id, input.search) }),
      ]);

      if (!data) {
        throw new ORPCError("NOT_FOUND", { message: "Appointment data not found." });
      }

      return {
        data,
        totalPages: Math.ceil(totalRecord / LIMIT),
        currentPage: PAGE_NUMBER,
        totalRecord,
      };
    }),

  getTodaysAppointments: protectedProcedure.handler(async ({ context }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const data = await context.prisma.appointment.findMany({
      where: {
        appointmentDate: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      select: {
        id: true,
        appointmentDate: true,
        appointmentPrice: true,
        time: true,
        type: true,
        doctor: {
          select: {
            id: true,
            name: true,
            specialty: true,
            colorCode: true,
            img: true,
          },
        },
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            gender: true,
            image: true,
            colorCode: true,
          },
        },
        status: true,
        note: true,
      },
      orderBy: {
        time: "asc",
      },
    });

    if (!data) {
      throw new ORPCError("NOT_FOUND", { message: "No appointments found for today." });
    }

    return data;
  }),

  getAppointmentWithMedicalRecordsById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .handler(async ({ input, context }) => {
      const data = await context.prisma.appointment.findUnique({
        where: { id: input.id },
        include: {
          patient: true,
          doctor: true,
          bills: true,
          medical: { include: { encounter: true, labTest: true, vitalSigns: true } },
        },
      });

      if (!data) {
        throw new ORPCError("NOT_FOUND", { message: "Appointment data not found." });
      }
      return data;
    }),

  createNewAppointment: publicProcedure
    .input(appointmentSchemas.createInput)
    .handler(async ({ input, context }) => {
      const { patientId, doctorId, type, appointmentDate, time, note } = input;

      try {
        const newAppointment = await context.prisma.appointment.create({
          data: {
            patientId: patientId ?? "",
            doctorId: doctorId ?? "",
            clinicId: context.clinicId ?? "",
            type: type ?? "CONSULTATION",
            appointmentDate: appointmentDate ?? new Date(),
            time,
            note: note ?? null,
          },
        });

        return { message: "Appointment created successfully", data: newAppointment };
      } catch (error) {
        console.error("Error creating appointment:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "Failed to create appointment." });
      }
    }),

  appointmentAction: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(AppointmentStatus),
        reason: z.string().optional().default(""),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        await context.prisma.appointment.update({
          where: { id: input.id },
          data: { status: input.status, reason: input.reason },
        });

        return {
          success: true,
          msg: `Appointment ${input.status.toLowerCase()} successfully`,
        };
      } catch (error) {
        console.error("Error updating appointment:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "Failed to update appointment" });
      }
    }),

  createVitalSigns: protectedProcedure
    .input(vitalSignsSchemas.createInput)
    .handler(async ({ input, context }) => {
      try {
        // Destructure out any relation fields the schema may include —
        // Prisma create only accepts scalar IDs, not nested relation objects
        const {
          patient: _patient,
          medical: _medical,
          encounter: _encounter,
          growthRecords: _gr,
          ...scalars
        } = input as typeof input & {
          patient?: unknown;
          medical?: unknown;
          encounter?: unknown;
          growthRecords?: unknown;
        };

        const newVitalSigns = await context.prisma.vitalSigns.create({
          // Cast needed: generated input schema marks required FK fields as optional,
          // but Prisma's create type requires them. Runtime will enforce presence.
          data: {
            ...scalars,
            clinicId: input.clinicId ?? context.user?.clinic?.id ?? "",
            patientId: input.patientId ?? "",
            medicalId: input.medicalId ?? "",
            encounterId: input.encounterId ?? null,
            recordedAt: input.recordedAt ?? new Date(),
          } as Parameters<typeof context.prisma.vitalSigns.create>[0]["data"],
        });

        return { message: "Vital signs created successfully", success: true, data: newVitalSigns };
      } catch (error) {
        console.error("Error creating vital signs:", error);
        return { message: "Failed to create vital signs", success: false };
      }
    }),

  getPatientVitalSigns: protectedProcedure
    .input(z.string())
    .handler(async ({ input: patientId, context }) => {
      if (!patientId) {
        throw new ORPCError("BAD_REQUEST", { message: "Patient ID is required." });
      }

      return await context.prisma.vitalSigns.findMany({
        where: { patientId },
        orderBy: { recordedAt: "desc" },
      });
    }),
  getStats: protectedProcedure.handler(async ({ context }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const data = await context.prisma.appointment.findMany({
      where: {
        appointmentDate: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
        clinicId: context.clinicId ?? "",
      },
      select: { status: true },
    });

    const total = data.length;
    const completed = data.filter((a) => a.status === "COMPLETED").length;
    const pending = data.filter((a) => a.status === "PENDING" || a.status === "SCHEDULED").length;
    const cancelled = data.filter((a) => a.status === "CANCELLED").length;

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayCount = await context.prisma.appointment.count({
      where: {
        appointmentDate: { gte: yesterday, lt: today },
        clinicId: context.clinicId ?? "",
      },
    });

    const trend = yesterdayCount === 0 ? 0 : ((total - yesterdayCount) / yesterdayCount) * 100;

    return {
      total,
      completed,
      pending,
      cancelled,
      trend: Math.round(trend * 10) / 10,
    };
  }),
  listAppointments: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(10),
        search: z.string().optional(),
        status: z.enum(AppointmentStatus).optional(),
        clinicId: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { page, limit, search, status } = input;
      const skip = (page - 1) * limit;
      const clinicId = input.clinicId ?? context.clinicId;

      const where = {
        ...(clinicId ? { clinicId } : {}),
        ...(status ? { status } : {}),
        ...buildQuery(undefined, search),
      } satisfies Prisma.AppointmentWhereInput;

      const [data, total] = await Promise.all([
        context.prisma.appointment.findMany({
          where,
          skip,
          take: limit,
          include: {
            patient: { select: { firstName: true, lastName: true, image: true, colorCode: true } },
            doctor: { select: { name: true, specialty: true, img: true, colorCode: true } },
            service: { select: { serviceName: true, price: true } },
          },
          orderBy: { appointmentDate: "desc" },
        }),
        context.prisma.appointment.count({ where }),
      ]);

      return {
        data,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      };
    }),
});
