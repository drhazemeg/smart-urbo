// src/server/api/routers/staff.ts
import { ORPCError } from "@orpc/server";
import { Prisma } from "@smarts/db";
import { z } from "zod";

import { protectedProcedure, router } from "../";

const DEFAULT_LIMIT = 10;
const SUCCESS_STATUS_CODE = 200;

const getAllStaffInputSchema = z.object({
  page: z.union([z.string(), z.number()]).default(1),
  limit: z.union([z.string(), z.number()]).optional(),
  search: z.string().optional(),
});

const createStaffInputSchema = z.object({
  name: z.string().min(1),
  email: z.email().optional(),
  phone: z.string().optional(),
  address: z.string(),
  department: z.string().optional(),
  role: z.enum(["ADMIN", "STAFF", "DOCTOR", "PATIENT"]),
  salary: z.number().optional(),
  hireDate: z.date().optional(),
  clinicId: z.string(),
});

const updateStaffInputSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  email: z.email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  department: z.string().optional(),
  role: z.enum(["ADMIN", "STAFF", "DOCTOR", "PATIENT"]).optional(),
  salary: z.number().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "DORMANT"]).optional(),
});

export const staffRouter = router({
  // Get all staff with pagination and search
  getAllStaff: protectedProcedure
    .meta({ description: "Get all staff members with pagination" })
    .input(getAllStaffInputSchema)
    .handler(async ({ input, context }) => {
      try {
        const PAGE_NUMBER = Number(input.page) <= 0 ? 1 : Number(input.page);
        const LIMIT = Number(input.limit) || DEFAULT_LIMIT;
        const SKIP = (PAGE_NUMBER - 1) * LIMIT;

        const whereClause = input.search
          ? {
              OR: [
                { name: { contains: input.search, mode: Prisma.QueryMode.insensitive } },
                { phone: { contains: input.search, mode: Prisma.QueryMode.insensitive } },
                { email: { contains: input.search, mode: Prisma.QueryMode.insensitive } },
              ],
            }
          : {};

        // Add clinic filter for multi-tenancy
        const clinicFilter = context.clinicId ? { clinicId: context.clinicId } : {};

        const [staff, totalRecords] = await Promise.all([
          context.prisma.staff.findMany({
            where: { ...whereClause, ...clinicFilter },
            skip: SKIP,
            take: LIMIT,
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  name: true,
                  image: true,
                },
              },
              clinic: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
            orderBy: { createdAt: "desc" },
          }),
          context.prisma.staff.count({
            where: { ...whereClause, ...clinicFilter },
          }),
        ]);

        const totalPages = Math.ceil(totalRecords / LIMIT);

        return {
          success: true,
          data: staff,
          totalRecords,
          totalPages,
          currentPage: PAGE_NUMBER,
          status: SUCCESS_STATUS_CODE,
        };
      } catch (error) {
        console.error("❌ getAllStaff error:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to retrieve staff members",
          cause: error,
        });
      }
    }),

  // Get single staff by ID
  getStaffById: protectedProcedure
    .meta({ description: "Get staff member by ID" })
    .input(z.string())
    .handler(async ({ input: id, context }) => {
      if (!id) {
        throw new ORPCError("BAD_REQUEST", { message: "Staff ID is required" });
      }

      const staff = await context.prisma.staff.findFirst({
        where: {
          id,
          ...(context.clinicId && { clinicId: context.clinicId }),
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              image: true,
              role: true,
            },
          },
          clinic: true,
          growthRecords: {
            orderBy: { date: "desc" },
            take: 10,
          },
          immunizations: {
            orderBy: { date: "desc" },
            take: 10,
          },
        },
      });

      if (!staff) {
        throw new ORPCError("NOT_FOUND", { message: "Staff member not found" });
      }

      return staff;
    }),

  // Create new staff member
  createStaff: protectedProcedure
    .meta({ description: "Create a new staff member" })
    .input(createStaffInputSchema)
    .handler(async ({ input, context }) => {
      // Check if user has admin权限
      if (context.user?.role !== "ADMIN") {
        throw new ORPCError("FORBIDDEN", {
          message: "Only administrators can create staff members",
        });
      }

      // Check if email already exists
      if (input.email) {
        const existingStaff = await context.prisma.staff.findFirst({
          where: { email: input.email },
        });
        if (existingStaff) {
          throw new ORPCError("CONFLICT", {
            message: "Staff member with this email already exists",
          });
        }
      }

      try {
        const newStaff = await context.prisma.staff.create({
          data: {
            ...input,
            clinicId: input.clinicId || context?.clinicId,
            status: "ACTIVE",
            createdAt: new Date(),
          },
          include: {
            user: true,
            clinic: true,
          },
        });

        // Create audit log
        await context.prisma.auditLog.create({
          data: {
            clinicId: newStaff.clinicId ?? "",
            userId: context.user.id,
            action: "CREATE",
            level: "INFO",
            resource: "Staff",
            resourceId: newStaff.id,
            model: "staff",
            message: `Staff member ${newStaff.name} created`,
          },
        });

        return {
          success: true,
          message: "Staff member created successfully",
          data: newStaff,
        };
      } catch (error) {
        console.error("Error creating staff:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to create staff member",
        });
      }
    }),

  // Update staff member
  updateStaff: protectedProcedure
    .meta({ description: "Update staff member information" })
    .input(updateStaffInputSchema)
    .handler(async ({ input, context }) => {
      // Check if user has admin权限 or is updating themselves
      const isAdmin = context.user?.role === "ADMIN";

      if (!isAdmin) {
        throw new ORPCError("FORBIDDEN", {
          message: "You don't have permission to update this staff member",
        });
      }

      const existingStaff = await context.prisma.staff.findFirst({
        where: {
          id: input.id,
          ...(!isAdmin && context.clinicId ? { clinicId: context.clinicId } : {}),
        },
      });

      if (!existingStaff) {
        throw new ORPCError("NOT_FOUND", { message: "Staff member not found" });
      }

      try {
        const updatedStaff = await context.prisma.staff.update({
          where: { id: input.id },
          data: {
            ...input,
            updatedAt: new Date(),
          },
          include: {
            user: true,
            clinic: true,
          },
        });

        // Create audit log
        await context.prisma.auditLog.create({
          data: {
            clinicId: updatedStaff.clinicId ?? "",
            userId: context.user.id,
            action: "UPDATE",
            level: "INFO",
            resource: "Staff",
            resourceId: updatedStaff.id,
            model: "staff",
            message: `Staff member ${updatedStaff.name} updated`,
          },
        });

        return {
          success: true,
          message: "Staff member updated successfully",
          data: updatedStaff,
        };
      } catch (error) {
        console.error("Error updating staff:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to update staff member",
        });
      }
    }),

  // Delete (soft delete) staff member
  deleteStaff: protectedProcedure
    .meta({ description: "Soft delete a staff member" })
    .input(z.object({ id: z.string() }))
    .handler(async ({ input, context }) => {
      // Only admins can delete staff
      if (context.user?.role !== "ADMIN") {
        throw new ORPCError("FORBIDDEN", {
          message: "Only administrators can delete staff members",
        });
      }

      const existingStaff = await context.prisma.staff.findFirst({
        where: {
          id: input.id,
          clinicId: context?.clinicId,
        },
      });

      if (!existingStaff) {
        throw new ORPCError("NOT_FOUND", { message: "Staff member not found" });
      }

      try {
        const deletedStaff = await context.prisma.staff.update({
          where: { id: input.id },
          data: {
            deletedAt: new Date(),
            status: "INACTIVE",
            isActive: false,
          },
        });

        // Create audit log
        await context.prisma.auditLog.create({
          data: {
            clinicId: deletedStaff.clinicId ?? "",
            userId: context.user.id,
            action: "DELETE",
            level: "WARN",
            resource: "Staff",
            resourceId: deletedStaff.id,
            model: "staff",
            message: `Staff member ${deletedStaff.name} deleted`,
          },
        });

        return {
          success: true,
          message: "Staff member deleted successfully",
        };
      } catch (error) {
        console.error("Error deleting staff:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to delete staff member",
        });
      }
    }),

  // Get staff statistics
  getStaffStats: protectedProcedure
    .meta({ description: "Get staff statistics for dashboard" })
    .input(z.object({ clinicId: z.string().optional() }).optional())
    .handler(async ({ input, context }) => {
      const clinicId = input?.clinicId ?? context?.clinicId;

      if (!clinicId) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Clinic ID is required",
        });
      }

      const [totalStaff, byRole, activeStaff, doctors] = await Promise.all([
        context.prisma.staff.count({
          where: { clinicId, deletedAt: null },
        }),
        context.prisma.staff.groupBy({
          by: ["role"],
          where: { clinicId, deletedAt: null },
          _count: true,
        }),
        context.prisma.staff.count({
          where: { clinicId, status: "ACTIVE", deletedAt: null },
        }),
        context.prisma.doctor.count({
          where: { clinicId, isDeleted: false },
        }),
      ]);

      return {
        totalStaff,
        activeStaff,
        inactiveStaff: totalStaff - activeStaff,
        doctors,
        byRole: byRole.reduce(
          (acc, curr) => {
            acc[curr.role] = curr._count;
            return acc;
          },
          {} as Record<string, number>,
        ),
      };
    }),

  // Bulk import staff (admin only)
  bulkImportStaff: protectedProcedure
    .meta({ description: "Bulk import staff members" })
    .input(
      z.object({
        staff: z.array(createStaffInputSchema),
        clinicId: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      if (context.user?.role !== "ADMIN") {
        throw new ORPCError("FORBIDDEN", {
          message: "Only administrators can bulk import staff",
        });
      }

      try {
        const createdStaff = await context.prisma.$transaction(
          input.staff.map((staff) =>
            context.prisma.staff.create({
              data: {
                ...staff,
                clinicId: input.clinicId,
                status: "ACTIVE",
              },
            }),
          ),
        );

        return {
          success: true,
          message: `Successfully imported ${createdStaff.length} staff members`,
          count: createdStaff.length,
        };
      } catch (error) {
        console.error("Error bulk importing staff:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to bulk import staff members",
        });
      }
    }),
});
