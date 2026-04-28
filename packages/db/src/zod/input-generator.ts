// src/schemas/crud-generator.ts
import * as z from "zod";

/**
 * Base constraint for model schemas
 */
type ModelSchema = z.ZodObject<z.ZodRawShape>;

/**
 * Default fields to omit for create operations
 */
const defaultOmittedFields = ["id", "createdAt", "updatedAt", "deletedAt", "isDeleted"] as const;

/**
 * Fields to omit for update operations
 */
const UPDATE_OMIT_FIELDS = ["createdAt", "updatedAt", "deletedAt", "isDeleted"] as const;

/**
 * Creates a "Create" input schema
 */
export function createCreateSchema<T extends z.ZodObject<z.ZodRawShape>>(
  schema: T,
  extraOmit?: readonly (keyof z.infer<T>)[],
) {
  const fieldsToOmit = extraOmit ? [...defaultOmittedFields, ...extraOmit] : defaultOmittedFields;

  const omitMap = Object.fromEntries(fieldsToOmit.map((field) => [field, true])) as Record<
    string,
    true
  >;

  // Alternative: use spread syntax
  const remainingShape = Object.fromEntries(
    Object.entries(schema.shape).filter(([key]) => !omitMap[key]),
  );

  const result = z.object(remainingShape);

  // Type assertion to preserve the inferred type after omit
  return result as unknown as z.ZodObject<z.ZodRawShape>;
}
/**
 * Creates an "Update" input schema
 */
export function createUpdateSchema<
  T extends ModelSchema,
  E extends readonly (keyof z.infer<T>)[] = [],
>(schema: T, extraOmit?: E) {
  const fieldsToOmit = extraOmit ? [...UPDATE_OMIT_FIELDS, ...extraOmit] : UPDATE_OMIT_FIELDS;

  const omitMap = Object.fromEntries(fieldsToOmit.map((field) => [field, true])) as Record<
    string,
    true
  >;

  return schema.omit(omitMap).partial().extend({
    id: schema.shape.id,
  });
}

/**
 * Creates a "Delete" input schema
 */
export function createDeleteSchema<T extends ModelSchema>(schema: T) {
  return schema.pick({ id: true });
}

/**
 * Pagination schema
 */
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
  search: z.string().optional(),
});

/**
 * Creates a "List" query schema
 */
export function createListSchema<T extends ModelSchema>(
  schema: T,
  additionalFilters?: z.ZodRawShape,
) {
  const omitMap = Object.fromEntries(defaultOmittedFields.map((field) => [field, true])) as Record<
    string,
    true
  >;

  const baseFilters = schema.omit(omitMap).partial();

  const filterSchema = additionalFilters
    ? z.object({ ...baseFilters.shape, ...additionalFilters })
    : baseFilters;

  return z.object({
    filters: filterSchema.optional(),
    pagination: paginationSchema,
  });
}

/**
 * Creates a "GetAll" schema (no pagination)
 */
export function createGetAllSchema<T extends ModelSchema>(
  schema: T,
  additionalFilters?: z.ZodRawShape,
) {
  const omitMap = Object.fromEntries(defaultOmittedFields.map((field) => [field, true])) as Record<
    string,
    true
  >;

  const baseFilters = schema.omit(omitMap).partial();

  const filterSchema = additionalFilters
    ? z.object({ ...baseFilters.shape, ...additionalFilters })
    : baseFilters;

  return z.object({
    filters: filterSchema.optional(),
    sortBy: z.string().optional(),
    sortOrder: z.enum(["asc", "desc"]).default("asc"),
  });
}

/**
 * Creates a "GetById" input schema
 */
export function createGetByIdSchema<T extends ModelSchema>(schema: T) {
  return schema.pick({ id: true });
}

/**
 * Complete CRUD schema generator
 */
export function generateCRUDSchemas<T extends ModelSchema>(
  baseSchema: T,
  options?: {
    createOmit?: readonly (keyof z.infer<T>)[];
    updateOmit?: readonly (keyof z.infer<T>)[];
    additionalFilters?: z.ZodRawShape;
  },
) {
  return {
    base: baseSchema,
    createInput: createCreateSchema(baseSchema, options?.createOmit),
    updateInput: createUpdateSchema(baseSchema, options?.updateOmit),
    deleteInput: createDeleteSchema(baseSchema),
    getByIdInput: createGetByIdSchema(baseSchema),
    listInput: createListSchema(baseSchema, options?.additionalFilters),
    getAllInput: createGetAllSchema(baseSchema, options?.additionalFilters),
  } as const;
}
