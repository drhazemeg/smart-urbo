import  { type Prisma, type Staff, type UserRole } from "../../prisma/generated/prisma/client";
import prisma from "../client";
import  { type StaffCreateInput, type StaffListInput, type StaffUpdateInput } from "../zod";
import {
  BaseService,
  type GetAllParams,
  type ListParams,
  type PaginatedResult,
} from "./base.service";

/* =========================================================
   STRONGER INPUT TYPES
   ========================================================= */

export type StaffFilters = Prisma.StaffWhereInput;

export type StaffGetAllInput = GetAllParams<StaffFilters>;

export type StaffListServiceInput = {} & ListParams<StaffFilters>;

/* =========================================================
   SAFE SORTABLE FIELDS
   Prevent arbitrary keys from reaching Prisma
   ========================================================= */
const STAFF_SORT_FIELDS: ReadonlyArray<keyof Prisma.StaffOrderByWithRelationInput> = [
  "id",
  "name",
  "email",
  "phone",
  "role",
  "department",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.StaffOrderByWithRelationInput {
  if (sortBy && STAFF_SORT_FIELDS.includes(sortBy as keyof Prisma.StaffOrderByWithRelationInput)) {
    return sortBy as keyof Prisma.StaffOrderByWithRelationInput;
  }

  return "createdAt";
}

/* =========================================================
   STAFF SERVICE
   ========================================================= */
export class StaffService extends BaseService<
  Staff,
  StaffCreateInput,
  StaffUpdateInput,
  StaffListInput,
  StaffGetAllInput
> {
  /* =====================
	   CREATE
	   ===================== */
  async create(data: StaffCreateInput): Promise<Staff> {
    return prisma.staff.create({
      data: data as Prisma.StaffCreateInput,
    });
  }

  /* =====================
	   UPDATE
	   ===================== */
  async update(id: string, data: StaffUpdateInput): Promise<Staff> {
    this.validateId(id);

    return prisma.staff.update({
      where: { id },
      data: data as Prisma.StaffUpdateInput,
    });
  }

  /* =====================
	   DELETE
	   Soft delete preferred
	   ===================== */
  async delete(id: string): Promise<Staff> {
    this.validateId(id);

    return prisma.staff.update({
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
  async getById(id: string): Promise<Staff | null> {
    this.validateId(id);

    return prisma.staff.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  /* =====================
	   PAGINATED LIST
	   ===================== */
  async list(params: StaffListInput): Promise<PaginatedResult<Staff>> {
    const page = Math.max(1, params.pagination?.page ?? 1);

    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));

    const skip = (page - 1) * limit;

    const sortBy = getSafeSortField(params.pagination?.sortBy);

    const sortOrder = params.pagination?.sortOrder ?? "desc";

    const search = params.pagination?.search?.trim();

    const filters: Prisma.StaffWhereInput = {
      ...params.filters,
    };

    /* =====================
		   SEARCH
		   ===================== */
    if (search) {
      filters.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },

        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          role: search as Prisma.StaffWhereInput["role"],
        },
        {
          department: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.staff.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.staff.count({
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
  async getAll(params: StaffGetAllInput): Promise<Staff[]> {
    const sortBy = getSafeSortField(params.sortBy);

    const sortOrder = params.sortOrder ?? "asc";

    const where: Prisma.StaffWhereInput = {
      ...params.filters,
    };

    return prisma.staff.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder,
      },
    });
  }

  /* =====================
	   FIND BY EMAIL
	   ===================== */
  async findByEmail(email: string): Promise<Staff | null> {
    return prisma.staff.findFirst({
      where: {
        email,
        isDeleted: false,
      },
    });
  }

  /* =====================
	   FIND BY ROLE
	   ===================== */
  async findByRole(role: UserRole): Promise<Staff[]> {
    return prisma.staff.findMany({
      where: {
        role,
        isDeleted: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }
}

/* =========================================================
   SINGLETON EXPORT
   ========================================================= */
export const staffService = new StaffService();
