import  { type Prisma, type VitalSigns } from "../../prisma/generated/prisma/client.ts";
import prisma from "../client";
import  { type VitalSignsCreateInput, type VitalSignsListInput, type VitalSignsUpdateInput } from "../zod";
import { BaseService, type GetAllParams, type PaginatedResult } from "./base.service";

export type VitalSignsFilters = Prisma.VitalSignsWhereInput;
export type VitalSignsGetAllInput = GetAllParams<VitalSignsFilters>;

const VITAL_SIGNS_SORT_FIELDS: ReadonlyArray<keyof Prisma.VitalSignsOrderByWithRelationInput> = [
  "id",
  "recordedAt",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.VitalSignsOrderByWithRelationInput {
  if (
    sortBy &&
    VITAL_SIGNS_SORT_FIELDS.includes(sortBy as keyof Prisma.VitalSignsOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.VitalSignsOrderByWithRelationInput;
  }
  return "recordedAt";
}

export class VitalSignsService extends BaseService<
  VitalSigns,
  VitalSignsCreateInput,
  VitalSignsUpdateInput,
  VitalSignsListInput,
  VitalSignsGetAllInput
> {
  async create(data: VitalSignsCreateInput): Promise<VitalSigns> {
    return prisma.vitalSigns.create({
      data: data as Prisma.VitalSignsCreateInput,
    });
  }

  async update(id: string, data: VitalSignsUpdateInput): Promise<VitalSigns> {
    this.validateId(id);
    return prisma.vitalSigns.update({
      where: { id },
      data: data as Prisma.VitalSignsUpdateInput,
    });
  }

  async delete(id: string): Promise<VitalSigns> {
    this.validateId(id);
    return prisma.vitalSigns.delete({ where: { id } });
  }

  async getById(id: string): Promise<VitalSigns | null> {
    this.validateId(id);
    return prisma.vitalSigns.findUnique({
      where: { id },
    });
  }

  async list(params: VitalSignsListInput): Promise<PaginatedResult<VitalSigns>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";

    const filters: Prisma.VitalSignsWhereInput = {
      ...params.filters,
    };

    const [items, total] = await Promise.all([
      prisma.vitalSigns.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { patient: true },
      }),
      prisma.vitalSigns.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: VitalSignsGetAllInput): Promise<VitalSigns[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.vitalSigns.findMany({
      where: params.filters,
      orderBy: { [sortBy]: sortOrder },
    });
  }
}

export const vitalSignsService = new VitalSignsService();
