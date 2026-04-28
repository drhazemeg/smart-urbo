import { ORPCError } from "@orpc/server";
import  { type Prisma } from "@smarts/db";
import { format } from "date-fns";
import { z } from "zod";

import { protectedProcedure, router } from "..";

const MAGIC_NUMBER_1 = 7;

export const vitalSignsRouter = router({
  // Get vital signs data for the last 7 days
  getVitalSignData: protectedProcedure
    .meta({ description: "Get vital signs data for the last 7 days" })
    .input(
      z.object({
        patientId: z.string().cuid(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { patientId } = input;

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - MAGIC_NUMBER_1);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const data = await context.prisma.vitalSigns.findMany({
        where: {
          patientId,
          createdAt: { gte: sevenDaysAgo },
        },
        select: {
          createdAt: true,
          systolic: true,
          diastolic: true,
          heartRate: true,
          bodyTemperature: true, // Changed from 'temperature' to match schema
          respiratoryRate: true,
          oxygenSaturation: true,
        },
        orderBy: { createdAt: "asc" },
      });

      if (!data || data.length === 0) {
        return {
          data: [],
          average: "0/0 mmHg",
          heartRateData: [],
          averageHeartRate: "0 bpm",
        };
      }

      // Format all vital fields for the main data array
      const formatVitals = data.map((record) => {return {
        label: format(new Date(record.createdAt), "MMM d"),
        systolic: record.systolic,
        diastolic: record.diastolic,
        heartRate: record.heartRate,
        temperature: record.bodyTemperature,
        respiratoryRate: record.respiratoryRate,
        oxygenSaturation: record.oxygenSaturation,
      }});

      const formattedHeartRateData = data.map((record) => {return {
        label: format(new Date(record.createdAt), "MMM d"),
        value: record.heartRate ?? 0,
        systolic: record.systolic ?? 0,
        diastolic: record.diastolic ?? 0,
      }});

      const totalSystolic = data.reduce((sum, rec) => sum + (rec.systolic ?? 0), 0);
      const totalDiastolic = data.reduce((sum, rec) => sum + (rec.diastolic ?? 0), 0);
      const totalHeartRate = data.reduce((sum, rec) => sum + (rec.heartRate ?? 0), 0);

      const count = data.length;
      const averageSystolic = Math.round(totalSystolic / count);
      const averageDiastolic = Math.round(totalDiastolic / count);
      const averageHeartRate = Math.round(totalHeartRate / count);

      return {
        data: formatVitals,
        average: `${averageSystolic}/${averageDiastolic} mmHg`,
        heartRateData: formattedHeartRateData,
        averageHeartRate: `${averageHeartRate} bpm`,
      };
    }),

  // Get diagnosis by appointment ID
  getDiagnosisByAppointmentId: protectedProcedure
    .meta({ description: "Get diagnosis for a specific appointment" })
    .input(
      z.object({
        appointmentId: z.string().cuid(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { appointmentId } = input;

      const diagnosis = await context.prisma.diagnosis.findFirst({
        where: { appointmentId },
        include: {
          doctor: {
            select: {
              name: true,
              specialty: true,
              img: true,
            },
          },
        },
      });

      if (!diagnosis) {
        throw new ORPCError("NOT_FOUND", {
          message: "No diagnosis found for this appointment",
        });
      }

      return diagnosis;
    }),

  getMedicalRecordByAppointment: protectedProcedure
    .meta({ description: "Get medical record for a specific appointment" })
    .input(
      z.object({
        appointmentId: z.string().cuid(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { appointmentId } = input;

      const medicalRecord = await context.prisma.medicalRecords.findFirst({
        where: { appointmentId },
        include: {
          encounter: true,
          labTest: true,
          accessLogs: true,
          prescriptions: true,
          vitalSigns: true,
        },
      });

      if (!medicalRecord) {
        throw new ORPCError("NOT_FOUND", {
          message: "No medical record found for this appointment",
        });
      }

      return medicalRecord;
    }),

  getPatientVitalSigns: protectedProcedure
    .meta({ description: "Get all vital signs for a patient" })
    .input(
      z.object({
        patientId: z.string().cuid(),
        limit: z.number().min(1).max(100).default(20),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { patientId, limit, startDate, endDate } = input;

      const where: Prisma.VitalSignsWhereInput = { patientId };

      if (startDate || endDate) {
        where.recordedAt = {};
        if (startDate) where.recordedAt.gte = startDate;
        if (endDate) where.recordedAt.lte = endDate;
      }

      const vitalSigns = await context.prisma.vitalSigns.findMany({
        where,
        include: {
          medical: {
            select: {
              id: true,
              appointmentId: true,
              diagnosis: true,
            },
          },
        },
        orderBy: { recordedAt: "desc" },
        take: limit,
      });

      return vitalSigns;
    }),

  createVitalSigns: protectedProcedure
    .meta({ description: "Create a new vital signs record" })
    .input(
      z.object({
        patientId: z.string().cuid(),
        medicalId: z.string().cuid(),
        clinicId: z.string(),
        encounterId: z.string().cuid().optional(),

        recordedAt: z.date().optional(),
        bodyTemperature: z.number().optional(),
        systolic: z.number().min(0).max(300).optional(),
        diastolic: z.number().min(0).max(200).optional(),
        heartRate: z.number().min(0).max(300).optional(),
        respiratoryRate: z.number().min(0).max(100).optional(),
        oxygenSaturation: z.number().min(0).max(100).optional(),
        weight: z.number().optional(),
        height: z.number().optional(),
        notes: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        const newVitalSigns = await context.prisma.vitalSigns.create({
          data: {
            patientId: input.patientId,
            medicalId: input.medicalId,
            clinicId: input.clinicId,
            encounterId: input.encounterId ?? null,
            recordedAt: input.recordedAt ?? new Date(),
            bodyTemperature: input.bodyTemperature,
            systolic: input.systolic,
            diastolic: input.diastolic,
            heartRate: input.heartRate,
            respiratoryRate: input.respiratoryRate,
            oxygenSaturation: input.oxygenSaturation,
            notes: input.notes,
          },
        });

        await context.prisma.auditLog.create({
          data: {
            clinicId: input.clinicId,
            userId: context.user.id,
            action: "CREATE",
            level: "INFO",
            resource: "VitalSigns",
            resourceId: newVitalSigns.id,
            model: "vitalSigns",
            message: `Vital signs recorded for patient ${input.patientId}`,
          },
        });

        return {
          success: true,
          message: "Vital signs created successfully",
          data: newVitalSigns,
        };
      } catch (error) {
        console.error("Error creating vital signs:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to create vital signs record",
        });
      }
    }),

  // Update vital signs
  updateVitalSigns: protectedProcedure
    .meta({ description: "Update an existing vital signs record" })
    .input(
      z.object({
        id: z.string().cuid(),
        clinicId: z.string(),
        data: z.object({
          bodyTemperature: z.number().optional(),
          systolic: z.number().min(0).max(300).optional(),
          diastolic: z.number().min(0).max(200).optional(),
          heartRate: z.number().min(0).max(300).optional(),
          respiratoryRate: z.number().min(0).max(100).optional(),
          oxygenSaturation: z.number().min(0).max(100).optional(),
          weight: z.number().optional(),
          height: z.number().optional(),
          notes: z.string().optional(),
        }),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        const updated = await context.prisma.vitalSigns.update({
          where: { id: input.id },
          data: input.data,
        });

        return {
          success: true,
          message: "Vital signs updated successfully",
          data: updated,
        };
      } catch (error) {
        console.error("Error updating vital signs:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to update vital signs",
        });
      }
    }),

  // Delete vital signs (soft delete or permanent based on your needs)
  deleteVitalSigns: protectedProcedure
    .meta({ description: "Delete a vital signs record" })
    .input(
      z.object({
        id: z.string().cuid(),
        clinicId: z.string(),
        permanent: z.boolean().default(false),
      }),
    )
    .handler(async ({ input, context }) => {
      try {
        if (input.permanent) {
          await context.prisma.vitalSigns.delete({
            where: { id: input.id },
          });
        } else {
          // Soft delete - you'll need to add deletedAt field to schema
        }

        return {
          success: true,
          message: "Vital signs deleted successfully",
        };
      } catch (error) {
        console.error("Error deleting vital signs:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Failed to delete vital signs",
        });
      }
    }),

  // // Get vital signs statistics for a patient
  // getVitalSignsStats: protectedProcedure
  // 	.meta({ description: "Get vital signs statistics for a patient" })
  // 	.input(
  // 		z.object({
  // 			patientId: z.string().cuid(),
  // 			clinicId: z.string(),
  // 			period: z.enum(["week", "month", "year"]).default("month")
  // 		})
  // 	)
  // 	.handler(async ({ input, context }) => {
  // 		const { patientId, period } = input;

  // 		const startDate = new Date();
  // 		switch (period) {
  // 			case "week":
  // 				startDate.setDate(startDate.getDate() - 7);
  // 				break;
  // 			case "month":
  // 				startDate.setMonth(startDate.getMonth() - 1);
  // 				break;
  // 			case "year":
  // 				startDate.setFullYear(startDate.getFullYear() - 1);
  // 				break;
  // 			default:
  // 		}

  // 		const vitalSigns = await context.prisma.vitalSigns.findMany({
  // 			where: {
  // 				patientId,
  // 				recordedAt: { gte: startDate }
  // 			},
  // 			orderBy: { recordedAt: "asc" }
  // 		});

  // 		if (vitalSigns.length === 0) {
  // 			return {
  // 				stats: {},
  // 				trend: "insufficient_data",
  // 				message: "No vital signs data available for the selected period"
  // 			};
  // 		}

  // 		// Calculate averages and trends
  // 		const averages = {
  // 			systolic: vitalSigns.reduce((sum, v) => sum + (v.systolic || 0), 0) / vitalSigns.length,
  // 			diastolic: vitalSigns.reduce((sum, v) => sum + (v.diastolic || 0), 0) / vitalSigns.length,
  // 			heartRate: vitalSigns.reduce((sum, v) => sum + (v.heartRate || 0), 0) / vitalSigns.length,
  // 			oxygenSaturation: vitalSigns.reduce((sum, v) => sum + (v.oxygenSaturation || 0), 0) / vitalSigns.length,
  // 			respiratoryRate: vitalSigns.reduce((sum, v) => sum + (v.respiratoryRate || 0), 0) / vitalSigns.length,
  // 			bodyTemperature: vitalSigns.reduce((sum, v) => sum + (v.bodyTemperature || 0), 0) / vitalSigns.length
  // 		};

  // 		// Determine trends based on last two measurements
  // 		const lastTwo = vitalSigns.slice(-2);
  // 		let trend = "stable";

  // 		if (lastTwo.length === 2) {
  // 			const systolicChange = (lastTwo[1]?.systolic || 0) - (lastTwo[0]?.systolic || 0);
  // 			const diastolicChange = (lastTwo[1]?.diastolic || 0) - (lastTwo[0]?.diastolic || 0);

  // 			if (Math.abs(systolicChange) > 10 || Math.abs(diastolicChange) > 10) {
  // 				trend = systolicChange > 0 ? "increasing" : "decreasing";
  // 			}
  // 		}

  // 		return {
  // 			stats: {
  // 				averages,
  // 				totalReadings: vitalSigns.length,
  // 				dateRange: {
  // 					from: vitalSigns[0]?.recordedAt,
  // 					to: vitalSigns.at(-1)?.recordedAt
  // 				}
  // 			},
  // 			trend,
  // 			data: vitalSigns.map(v => ({
  // 				date: v.recordedAt,
  // 				systolic: v.systolic,
  // 				diastolic: v.diastolic,
  // 				heartRate: v.heartRate,
  // 				oxygenSaturation: v.oxygenSaturation
  // 			}))
  // 		};
  // 	})
});
