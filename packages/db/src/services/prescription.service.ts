import  { type Prescription, type Prisma } from "../../prisma/generated/prisma/client.ts";
import prisma from "../client";
import  {
  type PrescriptionCreateInput,
  type PrescriptionListInput,
  type PrescriptionUpdateInput,
} from "../zod";
import { BaseService, type GetAllParams, type PaginatedResult } from "./base.service";

export type PrescriptionFilters = Prisma.PrescriptionWhereInput;
export type PrescriptionGetAllInput = GetAllParams<PrescriptionFilters>;

const PRESCRIPTION_SORT_FIELDS: ReadonlyArray<keyof Prisma.PrescriptionOrderByWithRelationInput> = [
  "id",
  "issuedDate",
  "endDate",
  "status",
  "createdAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.PrescriptionOrderByWithRelationInput {
  if (
    sortBy &&
    PRESCRIPTION_SORT_FIELDS.includes(sortBy as keyof Prisma.PrescriptionOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.PrescriptionOrderByWithRelationInput;
  }
  return "createdAt";
}

export class PrescriptionService extends BaseService<
  Prescription,
  PrescriptionCreateInput,
  PrescriptionUpdateInput,
  PrescriptionListInput,
  PrescriptionGetAllInput
> {
  async create(data: PrescriptionCreateInput): Promise<Prescription> {
    return prisma.prescription.create({
      data: data as Prisma.PrescriptionCreateInput,
    });
  }

  async update(id: string, data: PrescriptionUpdateInput): Promise<Prescription> {
    this.validateId(id);
    return prisma.prescription.update({
      where: { id },
      data: data as Prisma.PrescriptionUpdateInput,
    });
  }

  async delete(id: string): Promise<Prescription> {
    this.validateId(id);

    return prisma.prescription.update({
      where: { id },
      data: { status: "CANCELLED" },
    });
  }

  async getById(id: string): Promise<Prescription | null> {
    this.validateId(id);
    return prisma.prescription.findUnique({
      where: { id },
      include: { prescribedItems: true },
    });
  }

  async list(params: PrescriptionListInput): Promise<PaginatedResult<Prescription>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";
    const search = params.pagination?.search?.trim();

    const filters: Prisma.PrescriptionWhereInput = {
      ...params.filters,
    };

    if (search) {
      filters.medicationName = { contains: search, mode: "insensitive" };
    }

    const [items, total] = await Promise.all([
      prisma.prescription.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { patient: true, doctor: true },
      }),
      prisma.prescription.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: PrescriptionGetAllInput): Promise<Prescription[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.prescription.findMany({
      where: params.filters,
      orderBy: { [sortBy]: sortOrder },
    });
  }
}

export const prescriptionService = new PrescriptionService();
