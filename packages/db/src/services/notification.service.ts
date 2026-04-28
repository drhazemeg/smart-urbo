import  { type Notification, type Prisma } from "../../prisma/generated/prisma/client";
import prisma from "../client";
import  {
  type NotificationCreateInput,
  type NotificationListInput,
  type NotificationUpdateInput,
} from "../zod";
import {
  BaseService,
  type GetAllParams,
  type ListParams,
  type PaginatedResult,
} from "./base.service";

/* =========================================================
   STRONGER INPUT TYPES
   ========================================================= */

export type NotificationFilters = Prisma.NotificationWhereInput;

export type NotificationGetAllInput = GetAllParams<NotificationFilters>;

export type NotificationListServiceInput = {} & ListParams<NotificationFilters>;

/* =========================================================
   SAFE SORTABLE FIELDS
   Prevent arbitrary keys from reaching Prisma
   ========================================================= */
const NOTIFICATION_SORT_FIELDS: ReadonlyArray<keyof Prisma.NotificationOrderByWithRelationInput> = [
  "id",
  "title",
  "message",
  "type",
  "createdAt",
] as const;

function getSafeSortField(sortBy?: string): keyof Prisma.NotificationOrderByWithRelationInput {
  if (
    sortBy &&
    NOTIFICATION_SORT_FIELDS.includes(sortBy as keyof Prisma.NotificationOrderByWithRelationInput)
  ) {
    return sortBy as keyof Prisma.NotificationOrderByWithRelationInput;
  }

  return "createdAt";
}

/* =========================================================
   NOTIFICATION SERVICE
   ========================================================= */
export class NotificationService extends BaseService<
  Notification,
  NotificationCreateInput,
  NotificationUpdateInput,
  NotificationListInput,
  NotificationGetAllInput
> {
  /* =====================
	   CREATE
	   ===================== */
  async create(data: NotificationCreateInput): Promise<Notification> {
    return prisma.notification.create({
      data: data as Prisma.NotificationCreateInput,
    });
  }

  /* =====================
	   UPDATE
	   ===================== */
  async update(id: string, data: NotificationUpdateInput): Promise<Notification> {
    this.validateId(id);

    return prisma.notification.update({
      where: { id },
      data: data as Prisma.NotificationUpdateInput,
    });
  }

  /* =====================
	   DELETE
	   Soft delete preferred
	   ===================== */
  async delete(id: string): Promise<Notification> {
    this.validateId(id);

    return prisma.notification.update({
      where: { id },
      data: {
        readAt: new Date(),
      },
    });
  }

  /* =====================
	   GET BY ID
	   ===================== */
  async getById(id: string): Promise<Notification | null> {
    this.validateId(id);

    return prisma.notification.findFirst({
      where: {
        id,
        isDeleted: false,
      },
    });
  }

  /* =====================
	   PAGINATED LIST
	   ===================== */
  async list(params: NotificationListInput): Promise<PaginatedResult<Notification>> {
    const page = Math.max(1, params.pagination?.page ?? 1);

    const limit = Math.max(1, Math.min(params.pagination?.limit ?? 10, 100));

    const skip = (page - 1) * limit;

    const sortBy = getSafeSortField(params.pagination?.sortBy);

    const sortOrder = params.pagination?.sortOrder ?? "desc";

    const search = params.pagination?.search?.trim();

    const filters: Prisma.NotificationWhereInput = {
      ...params.filters,
    };

    /* =====================
		   SEARCH
		   ===================== */
    if (search) {
      filters.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          message: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where: filters,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.notification.count({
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
  async getAll(params: NotificationGetAllInput): Promise<Notification[]> {
    const sortBy = getSafeSortField(params.sortBy);

    const sortOrder = params.sortOrder ?? "asc";

    const where: Prisma.NotificationWhereInput = {
      ...params.filters,
    };

    return prisma.notification.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder,
      },
    });
  }

  /* =====================
	   FIND BY USER
	   ===================== */
  async findByUser(userId: string): Promise<Notification[]> {
    return prisma.notification.findMany({
      where: {
        userId,
        isDeleted: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  /* =====================
	   MARK AS READ
	   ===================== */
  async markAsRead(id: string): Promise<Notification> {
    this.validateId(id);

    return prisma.notification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  /* =====================
	   MARK ALL AS READ FOR USER
	   ===================== */
  async markAllAsRead(userId: string): Promise<number> {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
        isDeleted: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return result.count;
  }
}

/* =========================================================
   SINGLETON EXPORT
   ========================================================= */
export const notificationService = new NotificationService();
