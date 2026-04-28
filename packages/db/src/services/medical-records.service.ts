import  { type MedicalRecords, type Prisma } from "../../prisma/generated/prisma/client.ts";
import prisma from "../client";
import  {
  type MedicalRecordsCreateInput,
  type MedicalRecordsListInput,
  type MedicalRecordsUpdateInput,
} from "../zod";
import { BaseService, type GetAllParams, type PaginatedResult } from "./base.service";

export type MedicalRecordsFilters = Prisma.MedicalRecordsWhereInput;
export type MedicalRecordsGetAllInput = GetAllParams<MedicalRecordsFilters>;

const MEDICAL_RECORDS_SORT_FIELDS: ReadonlyArray<
  keyof Prisma.MedicalRecordsOrderByWithRelationInput
> = ["id", "createdAt", "updatedAt", "followUpDate", "lastAccessedAt"] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.MedicalRecordsOrderByWithRelationInput {
  if (
    sortBy &&
    MEDICAL_RECORDS_SORT_FIELDS.includes(
      sortBy as keyof Prisma.MedicalRecordsOrderByWithRelationInput,
    )
  ) {
    return sortBy as keyof Prisma.MedicalRecordsOrderByWithRelationInput;
  }
  return "createdAt";
}

export class MedicalRecordsService extends BaseService<
  MedicalRecords,
  MedicalRecordsCreateInput,
  MedicalRecordsUpdateInput,
  MedicalRecordsListInput,
  MedicalRecordsGetAllInput
> {
  async create(data: MedicalRecordsCreateInput): Promise<MedicalRecords> {
    return prisma.medicalRecords.create({
      data: data as Prisma.MedicalRecordsCreateInput,
    });
  }

  async update(id: string, data: MedicalRecordsUpdateInput): Promise<MedicalRecords> {
    this.validateId(id);
    return prisma.medicalRecords.update({
      where: { id },
      data: data as Prisma.MedicalRecordsUpdateInput,
    });
  }

  async delete(id: string): Promise<MedicalRecords> {
    this.validateId(id);
    return prisma.medicalRecords.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }

  async getById(id: string): Promise<MedicalRecords | null> {
    this.validateId(id);
    return prisma.medicalRecords.findFirst({
      where: { id, isDeleted: false },
      include: { vitalSigns: true, encounter: true, prescriptions: true },
    });
  }

  async list(params: MedicalRecordsListInput): Promise<PaginatedResult<MedicalRecords>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";
    const search = params.pagination?.search?.trim();

    const filters: Prisma.MedicalRecordsWhereInput = {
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
      prisma.medicalRecords.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { patient: true, doctor: true },
      }),
      prisma.medicalRecords.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: MedicalRecordsGetAllInput): Promise<MedicalRecords[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.medicalRecords.findMany({
      where: {
        ...params.filters,
        isDeleted: false,
      },
      orderBy: { [sortBy]: sortOrder },
    });
  }
}

export const medicalRecordsService = new MedicalRecordsService();
