import { ORPCError } from "@orpc/server";
import { type DayOfWeek, Prisma } from "@smarts/db";
import { processAppointments } from "@smarts/db/utils/appointment";
import { startOfDay } from "date-fns";
import { z } from "zod";

import { adminProcedure, protectedProcedure, publicProcedure, router } from "..";
import { daysOfWeek } from "../utils";

// Input schemas
const getAllDoctorsInputSchema = z.object({
  page: z.union([z.number(), z.string()]),
  limit: z.union([z.number(), z.string()]).optional(),
  search: z.string().optional(),
});

const getDoctorByIdInputSchema = z.object({
  id: z.string(),
});

export const doctorRouter = router({
  // Returns all doctors - no pagination
  getDoctors: publicProcedure
    .meta({ description: "Get all doctors without pagination" })
    .handler(async ({ context }) => {
      const data = await context.prisma.doctor.findMany();
      return { data };
    }),

  // Paginated & filtered list of doctors
  getAllDoctors: publicProcedure
    .meta({ description: "Get paginated and filtered list of doctors" })
    .input(getAllDoctorsInputSchema)
    .handler(async ({ input, context }) => {
      const PAGE_NUMBER = Number(input.page) <= 0 ? 1 : Number(input.page);
      const LIMIT = Number(input.limit) || 10;
      const SKIP = (PAGE_NUMBER - 1) * LIMIT;
      const search = input.search ?? "";

      const [doctors, totalRecords] = await Promise.all([
        context.prisma.doctor.findMany({
          where: {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { specialty: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
            ],
          },
          include: { workingDays: true },
          skip: SKIP,
          take: LIMIT,
        }),
        context.prisma.doctor.count(),
      ]);

      const totalPages = Math.ceil(totalRecords / LIMIT);

      return {
        data: doctors,
        totalRecords,
        totalPages,
        currentPage: PAGE_NUMBER,
      };
    }),

  // Get doctor dashboard statistics
  getDoctorDashboardStats: adminProcedure
    .meta({ description: "Get statistics for doctor dashboard" })
    .handler(async ({ context }) => {
      const user = context.user;

      // Check if the user is a doctor
      const isDoctor = await context.prisma.doctor.findUnique({
        where: { userId: user?.id ?? "" },
      });

      if (!isDoctor) {
        throw new ORPCError("FORBIDDEN", {
          message: "You are not authorized to view this dashboard.",
        });
      }

      const buildWhereClause = (today: DayOfWeek): Prisma.DoctorWhereInput => {return {
        workingDays: {
          some: {
            day: {
              equals: today,
            },
          },
        },
      }};

      const todayDate = new Date().getDay();
      const today = (daysOfWeek[todayDate] ?? "monday").toUpperCase() as DayOfWeek;
      const whereClause = buildWhereClause(today);

      const [totalPatient, totalNurses, appointments, doctors] = await Promise.all([
        context.prisma.patient.count(),
        context.prisma.staff.count({ where: { role: "STAFF" } }),
        context.prisma.appointment.findMany({
          where: {
            doctorId: user?.id ?? "",
            appointmentDate: {
              gte: startOfDay(new Date()),
            },
          },
          include: {
            patient: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                gender: true,
                dateOfBirth: true,
                colorCode: true,
                image: true,
                user: {
                  select: {
                    image: true,
                  },
                },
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
          },
          orderBy: { appointmentDate: "desc" },
        }),
        context.prisma.doctor.findMany({
          where: whereClause,
          select: {
            id: true,
            name: true,
            specialty: true,
            img: true,
            colorCode: true,
            workingDays: true,
          },
          take: 5,
        }),
      ]);

      const { appointmentCounts, monthlyData } = processAppointments(appointments);
      const last5Records = appointments.slice(0, 5);

      return {
        totalNurses,
        totalPatient,
        appointmentCounts,
        last5Records,
        availableDoctors: doctors,
        totalAppointment: appointments?.length,
        monthlyData,
      };
    }),

  // Get doctor by ID
  getDoctorById: publicProcedure
    .meta({ description: "Get doctor details by ID" })
    .input(getDoctorByIdInputSchema)
    .handler(async ({ input, context }) => {
      const [doctor, totalAppointment] = await Promise.all([
        context.prisma.doctor.findUnique({
          where: { id: input.id },
          include: {
            workingDays: true,
            appointments: {
              include: {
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
                doctor: {
                  select: {
                    name: true,
                    specialty: true,
                    img: true,
                    colorCode: true,
                  },
                },
              },
              orderBy: { appointmentDate: "desc" },
              take: 10,
            },
          },
        }),
        context.prisma.appointment.count({
          where: { doctorId: input.id },
        }),
      ]);

      if (!doctor) {
        throw new ORPCError("NOT_FOUND", {
          message: "Doctor not found",
        });
      }

      return { data: doctor, totalAppointment };
    }),

  // Get available doctors for today
  getAvailableDoctors: publicProcedure
    .meta({ description: "Get doctors available today" })
    .handler(async ({ context }) => {
      const todayDate = new Date().getDay();
      const today = (daysOfWeek[todayDate] ?? "monday").toUpperCase() as DayOfWeek;

      const doctors = await context.prisma.doctor.findMany({
        where: {
          workingDays: {
            some: { day: { equals: today } },
          },
          availabilityStatus: "AVAILABLE",
        },
        select: {
          id: true,
          name: true,
          specialty: true,
          img: true,
          colorCode: true,
          workingDays: true,
        },
        take: 3,
      });

      return { data: doctors };
    }),

  // Optional: Create doctor (admin only)
  createDoctor: adminProcedure
    .meta({ description: "Create a new doctor" })
    .input(
      z.object({
        name: z.string().min(1),
        email: z.email().optional(),
        specialty: z.string(),
        licenseNumber: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        department: z.string().optional(),
        appointmentPrice: z.number().default(0),
        userId: z.string(),
        clinicId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      const doctor = await context.prisma.doctor.create({
        data: {
          ...input,
          appointmentPrice: new Prisma.Decimal(input.appointmentPrice),
        },
      });

      return { data: doctor, message: "Doctor created successfully" };
    }),

  // Optional: Update doctor
  updateDoctor: adminProcedure
    .meta({ description: "Update doctor information" })
    .input(
      z.object({
        id: z.string(),
        data: z.object({
          name: z.string().optional(),
          clinicId: z.string(),
          email: z.email().optional(),
          specialty: z.string().optional(),
          licenseNumber: z.string().optional(),
          phone: z.string().optional(),
          address: z.string().optional(),
          department: z.string().optional(),
          appointmentPrice: z.number().optional(),
          availabilityStatus: z.enum(["AVAILABLE", "UNAVAILABLE"]).optional(),
          isActive: z.boolean().optional(),
        }),
      }),
    )
    .handler(async ({ input, context }) => {
      const { appointmentPrice, clinicId, ...rest } = input.data;

      // 1. Use UncheckedUpdateInput to allow direct assignment of clinicId
      const updateData: Prisma.DoctorUncheckedUpdateInput = {
        ...rest,
        clinicId, // This is now allowed directly
      };

      // 2. Handle the Decimal conversion
      if (appointmentPrice !== undefined) {
        updateData.appointmentPrice = new Prisma.Decimal(appointmentPrice);
      }

      const doctor = await context.prisma.doctor.update({
        where: { id: input.id },
        data: updateData, // Pass the object directly
      });

      return { data: doctor, message: "Doctor updated successfully" };
    }),

  // Optional: Delete doctor (soft delete)
  deleteDoctor: adminProcedure
    .meta({ description: "Soft delete a doctor" })
    .input(z.object({ id: z.string() }))
    .handler(async ({ input, context }) => {
      const doctor = await context.prisma.doctor.update({
        where: { id: input.id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          isActive: false,
        },
      });

      console.log(doctor);
      return { success: true, message: "Doctor deleted successfully" };
    }),

  // Optional: Get doctor's working hours
  getDoctorWorkingHours: protectedProcedure
    .meta({ description: "Get doctor's working hours" })
    .input(z.object({ doctorId: z.string() }))
    .handler(async ({ input, context }) => {
      const workingDays = await context.prisma.workingDays.findMany({
        where: { doctorId: input.doctorId },
        orderBy: { day: "asc" },
      });

      return { data: workingDays };
    }),

  // Optional: Set doctor's working hours
  setDoctorWorkingHours: adminProcedure
    .meta({ description: "Set doctor's working hours" })
    .input(
      z.object({
        doctorId: z.string(),
        workingDays: z.array(
          z.object({
            day: z.string(),
            startTime: z.string(),
            endTime: z.string(),
          }),
        ),
      }),
    )
    .handler(async ({ input, context }) => {
      // Delete existing working days
      await context.prisma.workingDays.deleteMany({
        where: { doctorId: input.doctorId },
      });

      // Create new working days
      const workingDays = await context.prisma.workingDays.createMany({
        data: input.workingDays.map((wd) => {return {
          doctorId: input.doctorId ?? "",
          day: wd.day as DayOfWeek,
          startTime: wd.startTime,
          endTime: wd.endTime,
          clinicId: context.clinicId ?? "",
        }}),
      });

      return { success: true, count: workingDays.count, message: "Working hours updated" };
    }),
});
