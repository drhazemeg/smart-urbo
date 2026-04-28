import  { type Appointment, type Prisma } from "../../prisma/generated/prisma/client";
import prisma from "../client";
import  { type AppointmentCreateInput, type AppointmentListInput, type AppointmentUpdateInput } from "../zod";
import {
  BaseService,
  type GetAllParams,
  type ListParams,
  type PaginatedResult,
} from "./base.service";

/* =========================================================
   STRONGER INPUT TYPES
   ========================================================= */

export type AppointmentFilters = Prisma.AppointmentWhereInput;

export type AppointmentGetAllInput = GetAllParams<AppointmentFilters>;

export type AppointmentListServiceInput = {} & ListParams<AppointmentFilters>;

/* =========================================================
   SAFE SORTABLE FIELDS
   ========================================================= */
const APPOINTMENT_SORT_FIELDS: ReadonlyArray<keyof Prisma.AppointmentOrderByWithRelationInput> = [
  "id",
  "appointmentDate",
  "status",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.AppointmentOrderByWithRelationInput {
  if (
    sortBy &&
    APPOINTMENT_SORT_FIELDS.includes(sortBy as keyof Prisma.AppointmentOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.AppointmentOrderByWithRelationInput;
  }

  return "createdAt";
}

/* =========================================================
   APPOINTMENT SERVICE
   ========================================================= */
export class AppointmentService extends BaseService<
  Appointment,
  AppointmentCreateInput,
  AppointmentUpdateInput,
  AppointmentListInput,
  AppointmentGetAllInput
> {
  /* =====================
	   CREATE
	   ===================== */
  async create(data: AppointmentCreateInput): Promise<Appointment> {
    return prisma.appointment.create({
      data: data as Prisma.AppointmentCreateInput,
    });
  }

  /* =====================
	   UPDATE
	   ===================== */
  async update(id: string, data: AppointmentUpdateInput): Promise<Appointment> {
    this.validateId(id);

    return prisma.appointment.update({
      where: { id },
      data: data as Prisma.AppointmentUpdateInput,
    });
  }

  /* =====================
	   DELETE (Soft Delete)
	   ===================== */
  async delete(id: string): Promise<Appointment> {
    this.validateId(id);

    return prisma.appointment.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }

  /* =====================
	   GET BY ID
	   ===================== */
  async getById(id: string): Promise<Appointment | null> {
    this.validateId(id);

    return prisma.appointment.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  /* =====================
	   PAGINATED LIST
	   ===================== */
  async list(params: AppointmentListInput): Promise<PaginatedResult<Appointment>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";

    const filters: Prisma.AppointmentWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    const [items, total] = await Promise.all([
      prisma.appointment.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.appointment.count({
        where: filters,
      }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /* =====================
	   GET ALL
	   ===================== */
  async getAll(params: AppointmentGetAllInput): Promise<Appointment[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.appointment.findMany({
      where: {
        ...params.filters,
        isDeleted: false,
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
    });
  }
}

export const appointmentService = new AppointmentService();
