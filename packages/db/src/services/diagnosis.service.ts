import  { type Diagnosis, type Prisma } from "../../prisma/generated/prisma/client.ts";
import prisma from "../client";
import  { type DiagnosisCreateInput, type DiagnosisListInput, type DiagnosisUpdateInput } from "../zod";
import { BaseService, type GetAllParams, type PaginatedResult } from "./base.service";

export type DiagnosisFilters = Prisma.DiagnosisWhereInput;
export type DiagnosisGetAllInput = GetAllParams<DiagnosisFilters>;

const DIAGNOSIS_SORT_FIELDS: ReadonlyArray<keyof Prisma.DiagnosisOrderByWithRelationInput> = [
  "id",
  "date",
  "status",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.DiagnosisOrderByWithRelationInput {
  if (
    sortBy &&
    DIAGNOSIS_SORT_FIELDS.includes(sortBy as keyof Prisma.DiagnosisOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.DiagnosisOrderByWithRelationInput;
  }
  return "date";
}

export class DiagnosisService extends BaseService<
  Diagnosis,
  DiagnosisCreateInput,
  DiagnosisUpdateInput,
  DiagnosisListInput,
  DiagnosisGetAllInput
> {
  async create(data: DiagnosisCreateInput): Promise<Diagnosis> {
    return prisma.diagnosis.create({
      data: data as Prisma.DiagnosisCreateInput,
    });
  }

  async update(id: string, data: DiagnosisUpdateInput): Promise<Diagnosis> {
    this.validateId(id);
    return prisma.diagnosis.update({
      where: { id },
      data: data as Prisma.DiagnosisUpdateInput,
    });
  }

  async delete(id: string): Promise<Diagnosis> {
    this.validateId(id);
    return prisma.diagnosis.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }

  async getById(id: string): Promise<Diagnosis | null> {
    this.validateId(id);
    return prisma.diagnosis.findFirst({
      where: { id, isDeleted: false },
      include: { medical: true, vitalSigns: true, prescriptions: true },
    });
  }

  async list(params: DiagnosisListInput): Promise<PaginatedResult<Diagnosis>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";
    const search = params.pagination?.search?.trim();

    const filters: Prisma.DiagnosisWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    if (search) {
      filters.OR = [
        { diagnosis: { contains: search, mode: "insensitive" } },
        { symptoms: { contains: search, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.diagnosis.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { patient: true, doctor: true },
      }),
      prisma.diagnosis.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: DiagnosisGetAllInput): Promise<Diagnosis[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.diagnosis.findMany({
      where: {
        ...params.filters,
        isDeleted: false,
      },
      orderBy: { [sortBy]: sortOrder },
    });
  }
}

export const diagnosisService = new DiagnosisService();
