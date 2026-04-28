export type PaginatedResult<T> = {
  items: T[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
};

export type PaginationParams = {
  limit: number;
  page: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

// Replace `any` with a constrained generic
export type ListParams<TFilters extends Record<string, unknown> = Record<string, unknown>> = {
  filters?: TFilters;
  pagination?: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    search?: string;
  };
};

export type GetAllParams<TFilters extends Record<string, unknown> = Record<string, unknown>> = {
  filters?: TFilters;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export abstract class BaseService<TModel, TCreateInput, TUpdateInput, TListInput, TGetAllInput> {
  abstract create(data: TCreateInput): Promise<TModel>;
  abstract update(id: string, data: TUpdateInput): Promise<TModel>;
  abstract delete(id: string): Promise<TModel>;
  abstract getById(id: string): Promise<TModel | null>;
  abstract list(params: TListInput): Promise<PaginatedResult<TModel>>;
  abstract getAll(params: TGetAllInput): Promise<TModel[]>;

  protected validateId(id: string): void {
    if (!id || id.trim() === "") {
      throw new Error("ID is required");
    }
  }
}
