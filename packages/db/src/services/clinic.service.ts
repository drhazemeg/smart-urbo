// src/services/clinic.service.ts
import  { type Clinic, type Prisma } from "../../prisma/generated/prisma/client";
import prisma from "../client";
import  { type ClinicCreateInput, type ClinicListInput, type ClinicUpdateInput } from "../zod";
import {
  BaseService,
  type GetAllParams,
  type ListParams,
  type PaginatedResult,
} from "./base.service";

export type ClinicFilters = Prisma.ClinicWhereInput;
export type ClinicGetAllInput = GetAllParams<ClinicFilters>;
export type ClinicListServiceInput = {} & ListParams<ClinicFilters>;

const CLINIC_SORT_FIELDS: ReadonlyArray<keyof Prisma.ClinicOrderByWithRelationInput> = [
  "id",
  "name",
  "email",
  "phone",
  "address",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.ClinicOrderByWithRelationInput {
  if (
    sortBy &&
    CLINIC_SORT_FIELDS.includes(sortBy as keyof Prisma.ClinicOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.ClinicOrderByWithRelationInput;
  }
  return "createdAt";
}

export class ClinicService extends BaseService<
  Clinic,
  ClinicCreateInput,
  ClinicUpdateInput,
  ClinicListInput,
  ClinicGetAllInput
> {
  async create(data: ClinicCreateInput): Promise<Clinic> {
    return prisma.clinic.create({
      data: data as Prisma.ClinicCreateInput,
    });
  }

  async update(id: string, data: ClinicUpdateInput): Promise<Clinic> {
    this.validateId(id);
    return prisma.clinic.update({
      where: { id },
      data: data as Prisma.ClinicUpdateInput,
    });
  }

  async delete(id: string): Promise<Clinic> {
    this.validateId(id);
    return prisma.clinic.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }

  async getById(id: string): Promise<Clinic | null> {
    this.validateId(id);
    return prisma.clinic.findFirst({
      where: { id, isDeleted: false },
      include: {
        clinicMembers: true,
        clinicSettings: true,
      },
    });
  }

  async list(params: ClinicListInput): Promise<PaginatedResult<Clinic>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";
    const search = params.pagination?.search?.trim();

    const filters: Prisma.ClinicWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    if (search) {
      filters.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.clinic.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          clinicMembers: { take: 5 },
          clinicSettings: true,
        },
      }),
      prisma.clinic.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: ClinicGetAllInput): Promise<Clinic[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";
    const where: Prisma.ClinicWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    return prisma.clinic.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      include: {
        clinicMembers: true,
        clinicSettings: true,
      },
    });
  }

  async getByOwnerId(id: string): Promise<Clinic | null> {
    return prisma.clinic.findFirst({
      where: { id, isDeleted: false },
      include: {
        clinicMembers: true,
        clinicSettings: true,
      },
    });
  }
}

export const clinicService = new ClinicService();
