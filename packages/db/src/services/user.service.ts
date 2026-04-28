import  { type Prisma, type User } from "../../prisma/generated/prisma/client";
import prisma from "../client";
import  { type UserCreateInput, type UserListInput, type UserUpdateInput } from "../zod";
import {
  BaseService,
  type GetAllParams,
  type ListParams,
  type PaginatedResult,
} from "./base.service";

/* =========================================================
   STRONGER INPUT TYPES
   ========================================================= */

export type UserFilters = Prisma.UserWhereInput;

export type UserGetAllInput = GetAllParams<UserFilters>;

export type UserListServiceInput = {} & ListParams<UserFilters>;

/* =========================================================
   SAFE SORTABLE FIELDS
   Prevent arbitrary keys from reaching Prisma
   ========================================================= */
const USER_SORT_FIELDS: ReadonlyArray<keyof Prisma.UserOrderByWithRelationInput> = [
  "id",
  "name",
  "email",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.UserOrderByWithRelationInput {
  if (sortBy && USER_SORT_FIELDS.includes(sortBy as keyof Prisma.UserOrderByWithRelationInput)) {
    return sortBy as keyof Prisma.UserOrderByWithRelationInput;
  }

  return "createdAt";
}

/* =========================================================
   USER SERVICE
   ========================================================= */
export class UserService extends BaseService<
  User,
  UserCreateInput,
  UserUpdateInput,
  UserListInput,
  UserGetAllInput
> {
  /* =====================
	   CREATE
	   ===================== */
  async create(data: UserCreateInput): Promise<User> {
    return prisma.user.create({
      data: data as Prisma.UserCreateInput,
    });
  }

  /* =====================
	   UPDATE
	   ===================== */
  async update(id: string, data: UserUpdateInput): Promise<User> {
    this.validateId(id);

    return prisma.user.update({
      where: { id },
      data: data as Prisma.UserUpdateInput,
    });
  }

  /* =====================
	   DELETE
	   Soft delete preferred
	   ===================== */
  async delete(id: string): Promise<User> {
    this.validateId(id);

    return prisma.user.update({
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
  async getById(id: string): Promise<User | null> {
    this.validateId(id);

    return prisma.user.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  /* =====================
	   PAGINATED LIST
	   ===================== */
  async list(params: UserListInput): Promise<PaginatedResult<User>> {
    const page = Math.max(1, params.pagination?.page ?? 1);

    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));

    const skip = (page - 1) * limit;

    const sortBy = getSafeSortField(params.pagination?.sortBy);

    const sortOrder = params.pagination?.sortOrder ?? "desc";

    const search = params.pagination?.search?.trim();

    const filters: Prisma.UserWhereInput = {
      ...params.filters,
    };

    /* =====================
		   SEARCH
		   ===================== */
    if (search) {
      filters.OR = [
        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.user.count({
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
  async getAll(params: UserGetAllInput): Promise<User[]> {
    const sortBy = getSafeSortField(params.sortBy);

    const sortOrder = params.sortOrder ?? "asc";

    const where: Prisma.UserWhereInput = {
      ...params.filters,
    };

    return prisma.user.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder,
      },
    });
  }

  /* =====================
	   FIND BY EMAIL
	   ===================== */
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        email,
        isDeleted: false,
      },
    });
  }
}

/* =========================================================
   SINGLETON EXPORT
   ========================================================= */
export const userService = new UserService();
