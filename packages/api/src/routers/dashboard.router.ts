// server/api/routers/dashboard.ts

import { ORPCError } from "@orpc/server";
import  { type AppointmentStatus } from "@smarts/db";
import { z } from "zod";

import { protectedProcedure, router } from "..";
import { toNumber } from "../utils";

const getStatsSchema = z.object({
  clinicId: z.string(),
});

export const dashboardRouter = router({
  // Get patient growth data
  getPatientGrowthData: protectedProcedure
    .input(z.object({ patientId: z.string() }))
    .handler(async ({ input, context }) => {
      const { patientId } = input;

      const growthData = await context.prisma.growthRecord.findMany({
        where: { patientId },
        orderBy: { date: "asc" },
        select: {
          date: true,
          weight: true,
          height: true,
        },
      });

      return growthData;
    }),

  getStats: protectedProcedure.input(getStatsSchema).handler(async ({ input }) => {
    try {
      // TODO: Implement dashboard stats logic or call a service
      return {
        clinicId: input.clinicId,
        message: "Stats logic to be implemented",
      };
    } catch (error) {
      console.error("Error in getStats:", error);
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "Failed to fetch dashboard statistics",
      });
    }
  }),

  // Get patient statistics
  getPatientStats: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ input, context }) => {
      const { clinicId } = input;
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      const [total, newThisMonth, lastMonthTotal] = await Promise.all([
        context.prisma.patient.count({ where: { clinicId, isDeleted: false } }),
        context.prisma.patient.count({
          where: { clinicId, isDeleted: false, createdAt: { gte: firstDayOfMonth } },
        }),
        context.prisma.patient.count({
          where: {
            clinicId,
            isDeleted: false,
            createdAt: { lt: firstDayOfMonth, gte: lastMonth },
          },
        }),
      ]);

      const growth =
        lastMonthTotal === 0 ? 0 : ((newThisMonth - lastMonthTotal) / lastMonthTotal) * 100;

      return {
        total,
        newThisMonth,
        growth: Math.round(growth * 10) / 10,
      };
    }),

  // Get patient details
  getPatientDetails: protectedProcedure
    .input(z.object({ patientId: z.string() }))
    .handler(async ({ input, context }) => {
      const { patientId } = input;

      const patient = await context.prisma.patient.findUnique({
        where: { id: patientId },
      });

      if (!patient) {
        throw new ORPCError("NOT_FOUND", { message: "Patient not found" });
      }

      return patient;
    }),

  // Get appointment statistics
  getAppointmentStats: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ input, context }) => {
      const { clinicId } = input;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [todayAppointments, completedToday] = await Promise.all([
        context.prisma.appointment.findMany({
          where: { clinicId, appointmentDate: { gte: today, lt: tomorrow }, isDeleted: false },
          select: { status: true },
        }),
        context.prisma.appointment.count({
          where: {
            clinicId,
            appointmentDate: { gte: today, lt: tomorrow },
            status: "COMPLETED",
            isDeleted: false,
          },
        }),
      ]);

      const remaining = todayAppointments.filter(
        (a) => a.status === "SCHEDULED" || a.status === "PENDING",
      ).length;

      // Calculate trend
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayCount = await context.prisma.appointment.count({
        where: { clinicId, appointmentDate: { gte: yesterday, lt: today }, isDeleted: false },
      });

      const trend =
        yesterdayCount === 0
          ? 0
          : ((todayAppointments.length - yesterdayCount) / yesterdayCount) * 100;

      return {
        today: todayAppointments.length,
        remaining,
        completed: completedToday,
        trend: Math.round(trend * 10) / 10,
      };
    }),

  // Get today's schedule
  getTodaySchedule: protectedProcedure
    .input(
      z.object({
        clinicId: z.string(),
        date: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { clinicId, date } = input;
      const targetDate = date ? new Date(date) : new Date();
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      const appointments = await context.prisma.appointment.findMany({
        where: {
          clinicId,
          appointmentDate: { gte: targetDate, lt: nextDay },
          isDeleted: false,
        },
        include: {
          patient: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              dateOfBirth: true,
              image: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
              specialty: true,
            },
          },
          service: {
            select: {
              serviceName: true,
              duration: true,
            },
          },
        },
        orderBy: { appointmentDate: "asc" },
      });

      return appointments.map((apt) => {return {
        id: apt.id,
        time:
          apt.time ??
          apt.appointmentDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        duration: apt.service?.duration ?? 30,
        patient: {
          id: apt.patient.id,
          firstName: apt.patient.firstName,
          lastName: apt.patient.lastName,
          dateOfBirth: apt.patient.dateOfBirth.toISOString(),
          image: apt.patient.image,
        },
        doctor: {
          id: apt.doctor.id,
          name: apt.doctor.name,
          specialty: apt.doctor.specialty,
        },
        type: apt.type,
        status: apt.status,
        isVirtual: apt.type === "CONSULTATION",
        notes: apt.note,
      }});
    }),

  // Get recent patients
  getRecentPatients: protectedProcedure
    .input(
      z.object({
        clinicId: z.string(),
        search: z.string().optional(),
        status: z.string().optional(),
        limit: z.number().min(1).max(50).default(5),
      }),
    )
    .handler(async ({ input, context }) => {
      const { clinicId, limit, search, status } = input;

      const patients = await context.prisma.patient.findMany({
        where: {
          clinicId,
          ...(search && {
            OR: [
              { firstName: { contains: search, mode: "insensitive" } },
              { lastName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { phone: { contains: search, mode: "insensitive" } },
            ],
          }),
          ...(status && {
            appointments: {
              some: {
                status: status as AppointmentStatus,
              },
            },
          }),
          isDeleted: false,
        },
        include: {
          appointments: {
            orderBy: { appointmentDate: "desc" },
            take: 1,
            select: { appointmentDate: true },
          },
          growthRecords: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              weight: true,
              height: true,
              growthStatus: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      });

      return patients.map((patient) => {return {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        dateOfBirth: patient.dateOfBirth.toISOString(),
        image: patient.image,
        lastVisit: patient.appointments?.[0]?.appointmentDate?.toISOString() ?? null,
        latestMeasurement: patient.growthRecords?.[0]
          ? {
              weight: patient.growthRecords[0].weight,
              height: patient.growthRecords[0].height,
              growthStatus: patient.growthRecords[0].growthStatus ?? null,
            }
          : null,
      }});
    }),

  // Get doctor statistics
  getDoctorStats: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ input, context }) => {
      const { clinicId } = input;

      const [active, onLeave] = await Promise.all([
        context.prisma.doctor.count({ where: { clinicId, isActive: true, isDeleted: false } }),
        context.prisma.doctor.count({
          where: {
            clinicId,
            isActive: false,
            isDeleted: false,
            availabilityStatus: "UNAVAILABLE",
          },
        }),
      ]);

      return { active, onLeave };
    }),

  // Get prescription statistics
  getPrescriptionStats: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ input, context }) => {
      const { clinicId } = input;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [pending, approvedToday] = await Promise.all([
        context.prisma.prescription.count({ where: { clinicId, status: "ACTIVE" } }),
        context.prisma.prescription.count({ where: { clinicId, createdAt: { gte: today } } }),
      ]);

      return { pending, approvedToday, trend: 5 }; // Example trend calculation
    }),

  // Get revenue statistics
  getRevenueStats: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ input, context }) => {
      const { clinicId } = input;
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [monthlyRevenue, lastMonthRevenue, todayRevenue] = await Promise.all([
        context.prisma.payment.aggregate({
          where: { clinicId, paymentDate: { gte: firstDayOfMonth }, status: "PAID" },
          _sum: { totalAmount: true },
        }),
        context.prisma.payment.aggregate({
          where: {
            clinicId,
            paymentDate: { gte: firstDayOfLastMonth, lt: firstDayOfMonth },
            status: "PAID",
          },
          _sum: { totalAmount: true },
        }),
        context.prisma.payment.aggregate({
          where: { clinicId, paymentDate: { gte: today }, status: "PAID" },
          _sum: { totalAmount: true },
        }),
      ]);

      const monthly = monthlyRevenue._sum.totalAmount ?? 0;
      const lastMonth = lastMonthRevenue._sum.totalAmount ?? 0;
      const growth =
        lastMonth === 0
          ? 0
          : ((toNumber(monthly) - toNumber(lastMonth)) / toNumber(lastMonth)) * 100;

      return {
        monthly: Number(monthly),
        daily: Number(todayRevenue._sum.totalAmount ?? 0),
        growth: Math.round(growth * 10) / 10,
      };
    }),

  // Get growth statistics
  getGrowthStats: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ input, context }) => {
      const { clinicId } = input;
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const [totalGrowthRecords, thisMonthRecords, atRiskPatients] = await Promise.all([
        context.prisma.growthRecord.count({ where: { patient: { clinicId } } }),
        context.prisma.growthRecord.count({
          where: { patient: { clinicId }, date: { gte: firstDayOfMonth } },
        }),
        context.prisma.growthRecord.count({
          where: {
            patient: { clinicId },
            OR: [
              { weightForAgeZ: { lt: -2 } },
              { heightForAgeZ: { lt: -2 } },
              { bmiForAgeZ: { gt: 2 } },
            ],
          },
        }),
      ]);

      const growth =
        thisMonthRecords === 0
          ? 0
          : ((thisMonthRecords - totalGrowthRecords / 12) / (totalGrowthRecords / 12)) * 100;

      return {
        total: totalGrowthRecords,
        thisMonth: thisMonthRecords,
        atRisk: atRiskPatients,
        growth: Math.round(growth * 10) / 10,
      };
    }),

  // Get growth statistics with distribution
  getGrowthStatistics: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ input, context }) => {
      const { clinicId } = input;

      const [statusDistribution, monthlyRecords] = await Promise.all([
        context.prisma.growthRecord.groupBy({
          by: ["growthStatus"],
          where: { patient: { clinicId } },
          _count: { _all: true },
        }),
        context.prisma.growthRecord.findMany({
          where: { patient: { clinicId } },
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

  // Update patient status (mutation)
  updatePatientStatus: protectedProcedure
    .input(
      z.object({
        patientId: z.string(),
        status: z.enum(["PENDING", "SCHEDULED", "CHECKED_IN", "CANCELLED", "COMPLETED", "NO_SHOW"]),
      }),
    )
    .handler(async ({ input, context }) => {
      const { patientId, status } = input;

      // Find the most recent appointment for this patient to update its status
      const latestAppointment = await context.prisma.appointment.findFirst({
        where: { patientId, isDeleted: false },
        orderBy: { appointmentDate: "desc" },
      });

      if (!latestAppointment) {
        throw new ORPCError("NOT_FOUND", { message: "No appointment found for this patient" });
      }

      const updatedAppointment = await context.prisma.appointment.update({
        where: { id: latestAppointment.id },
        data: { status },
      });

      return updatedAppointment;
    }),
});
