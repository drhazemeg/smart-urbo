import  { type Patient, type Prisma } from "../../prisma/generated/prisma/client";
import prisma from "../client";
import  { type PatientCreateInput, type PatientListInput, type PatientUpdateInput } from "../zod";
import {
  BaseService,
  type GetAllParams,
  type ListParams,
  type PaginatedResult,
} from "./base.service";

/* =========================================================
   STRONGER INPUT TYPES
   ========================================================= */

export type PatientFilters = Prisma.PatientWhereInput;

export type PatientGetAllInput = GetAllParams<PatientFilters>;

export type PatientListServiceInput = {} & ListParams<PatientFilters>;

/* =========================================================
   SAFE SORTABLE FIELDS
   ========================================================= */
const PATIENT_SORT_FIELDS: ReadonlyArray<keyof Prisma.PatientOrderByWithRelationInput> = [
  "id",
  "firstName",
  "lastName",
  "dateOfBirth",
  "email",
  "phone",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.PatientOrderByWithRelationInput {
  if (
    sortBy &&
    PATIENT_SORT_FIELDS.includes(sortBy as keyof Prisma.PatientOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.PatientOrderByWithRelationInput;
  }

  return "createdAt";
}

/* =========================================================
   PATIENT SERVICE
   ========================================================= */
export class PatientService extends BaseService<
  Patient,
  PatientCreateInput,
  PatientUpdateInput,
  PatientListInput,
  PatientGetAllInput
> {
  /* =====================
	   CREATE
	   ===================== */
  async create(data: PatientCreateInput): Promise<Patient> {
    return prisma.patient.create({
      data: data as Prisma.PatientCreateInput,
    });
  }

  /* =====================
	   UPDATE
	   ===================== */
  async update(id: string, data: PatientUpdateInput): Promise<Patient> {
    this.validateId(id);

    return prisma.patient.update({
      where: { id },
      data: data as Prisma.PatientUpdateInput,
    });
  }

  /* =====================
	   DELETE (Soft Delete)
	   ===================== */
  async delete(id: string): Promise<Patient> {
    this.validateId(id);

    return prisma.patient.update({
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
  async getById(id: string): Promise<Patient | null> {
    this.validateId(id);

    return prisma.patient.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  /* =====================
	   PAGINATED LIST
	   ===================== */
  async list(params: PatientListInput): Promise<PaginatedResult<Patient>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";
    const search = params.pagination?.search?.trim();

    const filters: Prisma.PatientWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    if (search) {
      filters.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.patient.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.patient.count({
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
  async getAll(params: PatientGetAllInput): Promise<Patient[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.patient.findMany({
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

export const patientService = new PatientService();
