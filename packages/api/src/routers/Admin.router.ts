import { ORPCError } from "@orpc/server";
import { auth } from "@smarts/auth";
import { type DayOfWeek, Prisma } from "@smarts/db";
import z from "zod";

import { adminProcedure, getClinicId, publicProcedure, router } from "../";
import { generateRandomColor } from "../utils";

// ─── Inline schemas (replace with @/lib/schema once that module exists) ───────

const workingDaySchema = z.object({
  day: z.enum(["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]),
  startTime: z.string(),
  endTime: z.string(),
});

const StaffAuthSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  phone: z.string().optional(),
  address: z.string().min(1),
  department: z.string().optional(),
  licenseNumber: z.string().optional(),
  hireDate: z.coerce.date().optional(),
  salary: z.number().optional(),
  password: z.string().min(6).optional(),
});

const DoctorAuthSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  specialty: z.string().min(1),
  licenseNumber: z.string().optional(),
  department: z.string().optional(),
  appointmentPrice: z.number().min(0),
  password: z.string().min(6),
});

const ServicesSchema = z.object({
  serviceName: z.string().min(1),
  description: z.string().min(1),
  price: z.union([z.string(), z.number()]),
  category: z
    .enum([
      "CONSULTATION",
      "LAB_TEST",
      "VACCINATION",
      "PROCEDURE",
      "PHARMACY",
      "DIAGNOSIS",
      "OTHER",
    ])
    .optional(),
  duration: z.number().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
});

const CreateNewDoctorInputSchema = DoctorAuthSchema.extend({
  workSchedule: z.array(workingDaySchema),
});

const deleteInputSchema = z.object({
  id: z.string(),
  deleteType: z.enum(["doctor", "staff", "patient", "payment", "bill", "service"]),
});

// ─── Router ───────────────────────────────────────────────────────────────────

export const adminRouter = router({
  // ── Dashboard stats ────────────────────────────────────────────────────────
  getAdminDashboardStats: adminProcedure.handler(async ({ context }) => {
    const clinicId = getClinicId(context);

    const [totalPatient, totalDoctors, appointments] = await Promise.all([
      context.prisma.patient.count({ where: { clinicId, isDeleted: false } }),
      context.prisma.doctor.count({ where: { clinicId, isDeleted: false } }),
      context.prisma.appointment.findMany({
        where: { clinicId },
        include: {
          patient: {
            select: {
              id: true,
              lastName: true,
              firstName: true,
              image: true,
              colorCode: true,
              gender: true,
              dateOfBirth: true,
            },
          },
          doctor: {
            select: {
              name: true,
              img: true,
              colorCode: true,
              specialty: true,
            },
          },
        },
        orderBy: { appointmentDate: "desc" },
      }),
    ]);

    // Monthly breakdown
    const monthlyData = appointments.reduce<Record<string, number>>((acc, appt) => {
      const month = appt.appointmentDate.toLocaleString("default", { month: "short" });
      acc[month] = (acc[month] ?? 0) + 1;
      return acc;
    }, {});

    const appointmentCounts = {
      total: appointments.length,
      completed: appointments.filter((a) => a.status === "COMPLETED").length,
      pending: appointments.filter((a) => a.status === "PENDING").length,
      cancelled: appointments.filter((a) => a.status === "CANCELLED").length,
    };

    return {
      totalPatient,
      totalDoctors,
      appointmentCounts,
      monthlyData,
      last5Records: appointments.slice(0, 5),
      totalAppointments: appointments.length,
    };
  }),

  // ── Services ───────────────────────────────────────────────────────────────
  getServices: publicProcedure.handler(async ({ context }) => {
    const clinicId = context.user?.clinic?.id ?? undefined;
    return context.prisma.service.findMany({
      where: clinicId ? { clinicId, isDeleted: false } : { isDeleted: false },
      orderBy: { serviceName: "asc" },
    });
  }),

  // ── Create staff ───────────────────────────────────────────────────────────
  createNewStaff: adminProcedure.input(StaffAuthSchema).handler(async ({ input, context }) => {
    const { password, ...staffData } = input;
    const clinicId = getClinicId(context);

    const user = await auth.api.createUser({
      body: {
        email: staffData.email,
        password: password ?? "",
        name: staffData.name,
        role: "staff",
      },
    });

    const staff = await context.prisma.staff.create({
      data: {
        ...staffData,
        userId: user.user.id,
        name: user.user.name,
        id: user.user.id,
        clinicId,
        img: user.user.image ?? "",
        colorCode: generateRandomColor(),
        status: "ACTIVE",
        licenseNumber: staffData.licenseNumber ?? "",
        hireDate: staffData.hireDate ?? new Date(),
        salary: staffData.salary ?? 0,
        department: staffData.department ?? "nurse",
        role: "STAFF",
      },
    });

    await context.prisma.auditLog.create({
      data: {
        userId: context.user.id,
        clinicId,
        action: "CREATE_STAFF",
        resource: "Staff",
        resourceId: staff.id,
        details: `Created staff member: ${staff.name}`,
        model: "Staff",
        level: "info",
      },
    });

    return {
      success: true,
      message: "Staff member added successfully",
      data: { id: staff.id, name: staff.name },
    };
  }),

  // ── Create doctor ──────────────────────────────────────────────────────────
  createNewDoctor: adminProcedure
    .input(CreateNewDoctorInputSchema)
    .handler(async ({ input, context }) => {
      const { password, name, workSchedule, ...doctorData } = input;
      const clinicId = getClinicId(context);

      const user = await auth.api.createUser({
        body: { email: doctorData.email, password, name, role: "doctor" },
      });

      const doctor = await context.prisma.doctor.create({
        data: {
          ...doctorData,
          id: user.user.id,
          userId: user.user.id,
          clinicId,
          name,
          img: user.user.image ?? "",
          colorCode: generateRandomColor(),
          status: "ACTIVE",
          isActive: true,
        },
      });

      if (workSchedule.length > 0) {
        await context.prisma.workingDays.createMany({
          data: workSchedule.map((ws) => {return {
            day: ws.day as DayOfWeek,
            startTime: ws.startTime,
            endTime: ws.endTime,
            doctorId: doctor.id,
            clinicId,
          }}),
        });
      }

      await context.prisma.auditLog.create({
        data: {
          userId: context.user.id,
          clinicId,
          action: "CREATE_DOCTOR",
          resource: "Doctor",
          resourceId: doctor.id,
          details: `Created doctor: ${doctor.name}`,
          model: "Doctor",
          level: "info",
        },
      });

      return {
        success: true,
        message: "Doctor added successfully",
        data: { id: doctor.id, name: doctor.name },
      };
    }),

  // ── Add service ────────────────────────────────────────────────────────────
  addNewService: adminProcedure.input(ServicesSchema).handler(async ({ input, context }) => {
    const clinicId = getClinicId(context);

    const service = await context.prisma.service.create({
      data: { ...input, price: Number(input.price), clinicId },
    });

    await context.prisma.auditLog.create({
      data: {
        userId: context.user.id,
        clinicId,
        action: "CREATE_SERVICE",
        resource: "Service",
        resourceId: service.id,
        details: `Created service: ${service.serviceName}`,
        model: "Service",
        level: "info",
      },
    });

    return {
      success: true,
      message: "Service added successfully",
      data: { id: service.id, name: service.serviceName },
    };
  }),

  // ── Delete by id ───────────────────────────────────────────────────────────
  deleteDataById: adminProcedure.input(deleteInputSchema).handler(async ({ input, context }) => {
    const { id, deleteType } = input;
    const clinicId = getClinicId(context);
    const userId = context.user.id;

    let deletedItem: { id: string } | null = null;
    const resourceName = deleteType.charAt(0).toUpperCase() + deleteType.slice(1);

    switch (deleteType) {
      case "doctor":
        deletedItem = await context.prisma.doctor.findUnique({ where: { id } });
        await context.prisma.doctor.delete({ where: { id } });
        break;
      case "staff":
        deletedItem = await context.prisma.staff.findUnique({ where: { id } });
        await context.prisma.staff.delete({ where: { id } });
        break;
      case "patient":
        deletedItem = await context.prisma.patient.findUnique({ where: { id } });
        await context.prisma.patient.delete({ where: { id } });
        break;
      case "payment":
        deletedItem = await context.prisma.payment.findUnique({ where: { id } });
        await context.prisma.payment.delete({ where: { id } });
        break;
      case "bill":
        deletedItem = await context.prisma.patientBill.findUnique({ where: { id } });
        await context.prisma.patientBill.delete({ where: { id } });
        break;
      case "service":
        deletedItem = await context.prisma.service.findUnique({ where: { id } });
        await context.prisma.service.delete({ where: { id } });
        break;
      default:
        throw new ORPCError("BAD_REQUEST", { message: "Invalid delete type." });
    }

    // Remove from auth system for user-linked entities
    if (["staff", "doctor", "patient"].includes(deleteType) && deletedItem?.id) {
      try {
        await auth.api.removeUser({ body: { userId: deletedItem.id } });
      } catch {
        // Non-fatal — user may not exist in auth system
      }
    }

    await context.prisma.auditLog.create({
      data: {
        userId,
        clinicId,
        action: `DELETE_${deleteType.toUpperCase()}`,
        resource: resourceName,
        resourceId: id,
        details: `Deleted ${deleteType}: ${id}`,
        model: resourceName,
        level: "info",
        metadata: { deletedItem },
      },
    });

    return { success: true, message: `${resourceName} deleted successfully` };
  }),
  listData: adminProcedure
    .input(z.enum(["doctor", "staff", "patient", "service"]))
    .handler(async ({ input, context }) => {
      const clinicId = getClinicId(context);

      switch (input) {
        case "doctor":
          return context.prisma.doctor.findMany({
            where: { clinicId, isDeleted: false },
            orderBy: { name: "asc" },
          });
        case "staff":
          return context.prisma.staff.findMany({
            where: { clinicId, deletedAt: null },
            orderBy: { name: "asc" },
          });
        case "patient":
          return context.prisma.patient.findMany({
            where: { clinicId, isDeleted: false },
            orderBy: { firstName: "asc" },
          });
        case "service":
          return context.prisma.service.findMany({
            where: { clinicId, isDeleted: false },
            orderBy: { serviceName: "asc" },
          });
        default:
          throw new ORPCError("BAD_REQUEST", { message: "Invalid list type." });
      }
    }),

  // ── Paginated doctors ──────────────────────────────────────────────────────
  getPaginatedDoctors: adminProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(10),
        search: z.string().optional(),
        specialty: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { page, limit, search, specialty } = input;
      const clinicId = getClinicId(context);
      const skip = (page - 1) * limit;

      const where = {
        clinicId,
        isDeleted: false,
        ...(search && {
          OR: [
            { name: { contains: search, mode: Prisma.QueryMode.insensitive } },
            { email: { contains: search, mode: Prisma.QueryMode.insensitive } },
            { specialty: { contains: search, mode: Prisma.QueryMode.insensitive } },
          ],
        }),
        ...(specialty && { specialty }),
      } satisfies Prisma.DoctorWhereInput;

      const [doctors, total] = await Promise.all([
        context.prisma.doctor.findMany({
          where,
          include: {
            workingDays: true,
            _count: { select: { appointments: { where: { status: "COMPLETED" } } } },
          },
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
        }),
        context.prisma.doctor.count({ where }),
      ]);

      return {
        doctors,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1,
        },
      };
    }),

  // ── Bulk create doctors ────────────────────────────────────────────────────
  bulkCreateDoctors: adminProcedure
    .input(z.array(CreateNewDoctorInputSchema))
    .handler(async ({ input, context }) => {
      const clinicId = getClinicId(context);
      const userId = context.user.id;
      const results: Array<{
        success: boolean;
        data?: { id: string };
        error?: string;
        email?: string;
      }> = [];

      for (const doctorData of input) {
        try {
          const result = await context.prisma.$transaction(async (tx) => {
            const user = await auth.api.createUser({
              body: {
                email: doctorData.email,
                password: doctorData.password,
                name: doctorData.name,
                role: "doctor",
              },
            });

            const doctor = await tx.doctor.create({
              data: {
                ...doctorData,
                id: user.user.id,
                userId: user.user.id,
                clinicId,
                name: doctorData.name,
                img: user.user.image ?? "",
                colorCode: generateRandomColor(),
                status: "ACTIVE",
                isActive: true,
              },
            });

            if (doctorData.workSchedule.length > 0) {
              await tx.workingDays.createMany({
                data: doctorData.workSchedule.map((ws) => {return {
                  day: ws.day as DayOfWeek,
                  startTime: ws.startTime,
                  endTime: ws.endTime,
                  doctorId: doctor.id,
                  clinicId,
                }}),
              });
            }

            return doctor;
          });

          results.push({ success: true, data: { id: result.id } });
        } catch (error) {
          results.push({
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
            email: doctorData.email,
          });
        }
      }

      const successCount = results.filter((r) => r.success).length;

      await context.prisma.auditLog.create({
        data: {
          userId,
          clinicId,
          action: "BULK_CREATE_DOCTORS",
          resource: "Doctor",
          details: `Bulk created ${successCount}/${input.length} doctors`,
          model: "Doctor",
          level: "info",
          metadata: { results },
        },
      });

      return { success: true, message: `Created ${successCount} doctors successfully`, results };
    }),

  // ── Get clinic by id ───────────────────────────────────────────────────────
  getClinicById: publicProcedure.input(z.string()).handler(async ({ input: id, context }) => {
    const clinic = await context.prisma.clinic.findUnique({
      where: { id },
      include: {
        features: true,
        services: { where: { isDeleted: false } },
      },
    });

    if (!clinic) throw new ORPCError("NOT_FOUND", { message: "Clinic not found." });
    return clinic;
  }),
});
