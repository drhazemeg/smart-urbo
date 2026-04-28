import  { type Prisma, type Service } from "../../prisma/generated/prisma/client.ts";
import prisma from "../client";
import  { type ServiceCreateInput, type ServiceListInput, type ServiceUpdateInput } from "../zod";
import { BaseService, type GetAllParams, type PaginatedResult } from "./base.service";

export type ServiceFilters = Prisma.ServiceWhereInput;
export type ServiceGetAllInput = GetAllParams<ServiceFilters>;

const SERVICE_SORT_FIELDS: ReadonlyArray<keyof Prisma.ServiceOrderByWithRelationInput> = [
  "id",
  "serviceName",
  "price",
  "status",
  "createdAt",
  "updatedAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.ServiceOrderByWithRelationInput {
  if (
    sortBy &&
    SERVICE_SORT_FIELDS.includes(sortBy as keyof Prisma.ServiceOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.ServiceOrderByWithRelationInput;
  }
  return "createdAt";
}

export class ServiceService extends BaseService<
  Service,
  ServiceCreateInput,
  ServiceUpdateInput,
  ServiceListInput,
  ServiceGetAllInput
> {
  async create(data: ServiceCreateInput): Promise<Service> {
    return prisma.service.create({
      data: data as Prisma.ServiceCreateInput,
    });
  }

  async update(id: string, data: ServiceUpdateInput): Promise<Service> {
    this.validateId(id);
    return prisma.service.update({
      where: { id },
      data: data as Prisma.ServiceUpdateInput,
    });
  }

  async delete(id: string): Promise<Service> {
    this.validateId(id);
    return prisma.service.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }

  async getById(id: string): Promise<Service | null> {
    this.validateId(id);
    return prisma.service.findFirst({
      where: { id, isDeleted: false },
    });
  }

  async list(params: ServiceListInput): Promise<PaginatedResult<Service>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";
    const search = params.pagination?.search?.trim();

    const filters: Prisma.ServiceWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    if (search) {
      filters.OR = [
        { serviceName: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.service.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.service.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: ServiceGetAllInput): Promise<Service[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.service.findMany({
      where: {
        ...params.filters,
        isDeleted: false,
      },
      orderBy: { [sortBy]: sortOrder },
    });
  }
}

export const serviceService = new ServiceService();
