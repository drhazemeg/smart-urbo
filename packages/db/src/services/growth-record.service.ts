import  { type GrowthRecord, type Prisma } from "../../prisma/generated/prisma/client.ts";
import prisma from "../client";
import  {
  type GrowthRecordCreateInput,
  type GrowthRecordListInput,
  type GrowthRecordUpdateInput,
} from "../zod";
import { BaseService, type GetAllParams, type PaginatedResult } from "./base.service";

export type GrowthRecordFilters = Prisma.GrowthRecordWhereInput;
export type GrowthRecordGetAllInput = GetAllParams<GrowthRecordFilters>;

const GROWTH_RECORD_SORT_FIELDS: ReadonlyArray<keyof Prisma.GrowthRecordOrderByWithRelationInput> =
  ["id", "date", "ageMonths", "weight", "height", "createdAt"] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.GrowthRecordOrderByWithRelationInput {
  if (
    sortBy &&
    GROWTH_RECORD_SORT_FIELDS.includes(sortBy as keyof Prisma.GrowthRecordOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.GrowthRecordOrderByWithRelationInput;
  }
  return "date";
}

export class GrowthRecordService extends BaseService<
  GrowthRecord,
  GrowthRecordCreateInput,
  GrowthRecordUpdateInput,
  GrowthRecordListInput,
  GrowthRecordGetAllInput
> {
  async create(data: GrowthRecordCreateInput): Promise<GrowthRecord> {
    return prisma.growthRecord.create({
      data: data as Prisma.GrowthRecordCreateInput,
    });
  }

  async update(id: string, data: GrowthRecordUpdateInput): Promise<GrowthRecord> {
    this.validateId(id);
    return prisma.growthRecord.update({
      where: { id },
      data: data as Prisma.GrowthRecordUpdateInput,
    });
  }

  async delete(id: string): Promise<GrowthRecord> {
    this.validateId(id);
    return prisma.growthRecord.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async getById(id: string): Promise<GrowthRecord | null> {
    this.validateId(id);
    return prisma.growthRecord.findFirst({
      where: { id, deletedAt: null },
    });
  }

  async list(params: GrowthRecordListInput): Promise<PaginatedResult<GrowthRecord>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";

    const filters: Prisma.GrowthRecordWhereInput = {
      ...params.filters,
      deletedAt: null,
    };

    const [items, total] = await Promise.all([
      prisma.growthRecord.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { patient: true },
      }),
      prisma.growthRecord.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: GrowthRecordGetAllInput): Promise<GrowthRecord[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.growthRecord.findMany({
      where: {
        ...params.filters,
        deletedAt: null,
      },
      orderBy: { [sortBy]: sortOrder },
    });
  }
}

export const growthRecordService = new GrowthRecordService();
