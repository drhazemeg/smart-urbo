import  { type Doctor, type Prisma } from "../../prisma/generated/prisma/client";
import prisma from "../client";
import  { type DoctorCreateInput, type DoctorListInput, type DoctorUpdateInput } from "../zod";
import {
  BaseService,
  type GetAllParams,
  type ListParams,
  type PaginatedResult,
} from "./base.service";

/* =========================================================
   STRONGER INPUT TYPES
   ========================================================= */

export type DoctorFilters = Prisma.DoctorWhereInput;

export type DoctorGetAllInput = GetAllParams<DoctorFilters>;

export type DoctorListServiceInput = {} & ListParams<DoctorFilters>;

/* =========================================================
   SAFE SORTABLE FIELDS
   ========================================================= */
const DOCTOR_SORT_FIELDS: ReadonlyArray<keyof Prisma.DoctorOrderByWithRelationInput> = [
  "id",
  "name",
  "specialty",
  "phone",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.DoctorOrderByWithRelationInput {
  if (
    sortBy &&
    DOCTOR_SORT_FIELDS.includes(sortBy as keyof Prisma.DoctorOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.DoctorOrderByWithRelationInput;
  }

  return "createdAt";
}

/* =========================================================
   DOCTOR SERVICE
   ========================================================= */
export class DoctorService extends BaseService<
  Doctor,
  DoctorCreateInput,
  DoctorUpdateInput,
  DoctorListInput,
  DoctorGetAllInput
> {
  /* =====================
	   CREATE
	   ===================== */
  async create(data: DoctorCreateInput): Promise<Doctor> {
    return prisma.doctor.create({
      data: data as Prisma.DoctorCreateInput,
    });
  }

  /* =====================
	   UPDATE
	   ===================== */
  async update(id: string, data: DoctorUpdateInput): Promise<Doctor> {
    this.validateId(id);

    return prisma.doctor.update({
      where: { id },
      data: data as Prisma.DoctorUpdateInput,
    });
  }

  /* =====================
	   DELETE (Soft Delete)
	   ===================== */
  async delete(id: string): Promise<Doctor> {
    this.validateId(id);

    return prisma.doctor.update({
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
  async getById(id: string): Promise<Doctor | null> {
    this.validateId(id);

    return prisma.doctor.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  /* =====================
	   PAGINATED LIST
	   ===================== */
  async list(params: DoctorListInput): Promise<PaginatedResult<Doctor>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";
    const search = params.pagination?.search?.trim();

    const filters: Prisma.DoctorWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    if (search) {
      filters.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { specialty: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.doctor.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.doctor.count({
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
  async getAll(params: DoctorGetAllInput): Promise<Doctor[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.doctor.findMany({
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

export const doctorService = new DoctorService();
