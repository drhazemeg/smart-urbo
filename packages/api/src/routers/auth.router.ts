import { ORPCError } from "@orpc/client";
import { auth } from "@smarts/auth";
import z from "zod";

import { protectedProcedure, publicProcedure, router } from "..";

const roleSchema = z.enum(["patient", "doctor", "admin", "staff"]);

export const authRouter = router({
  // getSession: protectedProcedure.handler(({ context }) => {
  //     const session = context;
  //     const user = context.user;
  //     return { session, user };
  // }),
  getSession: publicProcedure.handler(async ({ context }) => {
    const session = context.session;
    if (!session) return null;

    return {
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        image: session.user.image,
      },
    };
  }),

  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).optional(),
        phone: z.string().optional(),
        timezone: z.string().optional(),
        language: z.string().optional(),
      }),
    )
    .handler(async ({ context, input }) => {
      const userId = context.session?.user.id;

      const updatedUser = await context.prisma.user.update({
        where: { id: userId },
        data: input,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      });

      return updatedUser;
    }),

  changePassword: protectedProcedure
    .input(
      z.object({
        currentPassword: z.string(),
        newPassword: z.string().min(8),
      }),
    )
    .handler(async ({ context, input }) => {
      const { currentPassword, newPassword } = input;

      // Use changePassword - it verifies current password automatically
      const result = await auth.api.changePassword({
        body: {
          currentPassword,
          newPassword,
          revokeOtherSessions: true, // optional - logs out other devices
        },
        headers: context.headers, // Pass session cookies from the request
      });

      // Handle errors
      if (!result) {
        throw new ORPCError("BAD_REQUEST", { message: "Failed to change password" });
      }

      return { success: true };
    }),
  getUserRole: protectedProcedure.handler(async ({ context }) => {
    const user = await context.prisma.user.findUnique({
      where: { id: context.session?.user.id },
      select: { role: true, isAdmin: true },
    });

    return {
      role: user?.role ?? "STAFF",
      isAdmin: user?.isAdmin,
    };
  }),

  // Get current user role as lowercase string, default to "patient"
  getRole: protectedProcedure.handler(({ context }) => {
    const role = context.user?.role?.toLowerCase() ?? "patient";
    return role;
  }),

  // Check if current user has a specific role
  checkRole: protectedProcedure.input(roleSchema).handler(({ input: role, context }) => {
    const userRole = context.user?.role?.toLowerCase();
    return userRole === role.toLowerCase();
  }),
  selectClinic: protectedProcedure
    .input(z.object({ clinicId: z.string() }))
    .handler(async ({ context, input }) => {
      const userId = context.session?.user.id;

      if (!userId) {
        throw new ORPCError("UNAUTHORIZED", { message: "User not authenticated" });
      }

      const membership = await context.prisma.clinicMember.findFirst({
        where: {
          userId,
          clinicId: input.clinicId,
        },
      });

      if (!membership) {
        throw new ORPCError("FORBIDDEN", {
          message: "You are not a member of this clinic.",
        });
      }

      // Update clinicId directly via Prisma — Better Auth's updateUser only
      // accepts fields declared in additionalFields, not raw schema columns
      await context.prisma.user.update({
        where: { id: userId },
        data: { clinicId: input.clinicId },
      });

      return {
        success: true,
        clinicId: input.clinicId,
      };
    }),
  getUserClinics: protectedProcedure.handler(async ({ context }) => {
    const userId = context.session?.user.id;

    const clinics = await context.prisma.clinicMember.findMany({
      where: {
        userId,
      },
      select: {
        clinic: true,
      },
    });

    return clinics;
  }),
  createClinic: protectedProcedure
    .input(
      z.object({
        name: z.string().min(3),
        description: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.email().optional(),
      }),
    )
    .handler(async ({ context, input }) => {
      const userId = context.session?.user.id;

      // FIX: Guard against missing userId early
      if (!userId) {
        throw new ORPCError("UNAUTHORIZED", { message: "User not authenticated" });
      }

      try {
        const result = await context.prisma.$transaction(async (tx) => {
          // FIX: Include userId in clinic.create (required field from schema)
          const clinic = await tx.clinic.create({
            data: {
              ...input,
              users: {
                connect: {
                  id: userId,
                },
              },
            },
          });

          await tx.user.update({
            where: { id: userId },
            data: { role: "ADMIN" },
          });

          await tx.clinicMember.create({
            data: {
              userId,
              clinicId: clinic.id,
              role: "ADMIN",
            },
          });
          return clinic;
        });

        return { success: true, clinic: result };
      } catch (error) {
        console.error("Failed to create clinic:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "Failed to create clinic" });
      }
    }),
});
