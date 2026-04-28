import  { type Payment, type Prisma } from "../../prisma/generated/prisma/client.ts";
import prisma from "../client";
import  { type PaymentCreateInput, type PaymentListInput, type PaymentUpdateInput } from "../zod";
import { BaseService, type GetAllParams, type PaginatedResult } from "./base.service";

export type PaymentFilters = Prisma.PaymentWhereInput;
export type PaymentGetAllInput = GetAllParams<PaymentFilters>;

const PAYMENT_SORT_FIELDS: ReadonlyArray<keyof Prisma.PaymentOrderByWithRelationInput> = [
  "id",
  "billDate",
  "paymentDate",
  "totalAmount",
  "status",
  "createdAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.PaymentOrderByWithRelationInput {
  if (
    sortBy &&
    PAYMENT_SORT_FIELDS.includes(sortBy as keyof Prisma.PaymentOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.PaymentOrderByWithRelationInput;
  }
  return "createdAt";
}

export class PaymentService extends BaseService<
  Payment,
  PaymentCreateInput,
  PaymentUpdateInput,
  PaymentListInput,
  PaymentGetAllInput
> {
  async create(data: PaymentCreateInput): Promise<Payment> {
    return prisma.payment.create({
      data: data as Prisma.PaymentCreateInput,
    });
  }

  async update(id: string, data: PaymentUpdateInput): Promise<Payment> {
    this.validateId(id);
    return prisma.payment.update({
      where: { id },
      data: data as Prisma.PaymentUpdateInput,
    });
  }

  async delete(id: string): Promise<Payment> {
    this.validateId(id);
    return prisma.payment.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }

  async getById(id: string): Promise<Payment | null> {
    this.validateId(id);
    return prisma.payment.findFirst({
      where: { id, isDeleted: false },
    });
  }

  async list(params: PaymentListInput): Promise<PaginatedResult<Payment>> {
    const page = Math.max(1, params.pagination?.page ?? 1);
    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));
    const skip = (page - 1) * limit;
    const sortBy = getSafeSortField(params.pagination?.sortBy);
    const sortOrder = params.pagination?.sortOrder ?? "desc";

    const filters: Prisma.PaymentWhereInput = {
      ...params.filters,
      isDeleted: false,
    };

    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.payment.count({ where: filters }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAll(params: PaymentGetAllInput): Promise<Payment[]> {
    const sortBy = getSafeSortField(params.sortBy);
    const sortOrder = params.sortOrder ?? "asc";

    return prisma.payment.findMany({
      where: {
        ...params.filters,
        isDeleted: false,
      },
      orderBy: { [sortBy]: sortOrder },
    });
  }
}

export const paymentService = new PaymentService();
