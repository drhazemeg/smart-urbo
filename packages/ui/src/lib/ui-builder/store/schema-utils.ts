import * as z from "zod";

// Type definitions for Zod internal structures
type ZodDef = {
  typeName?: string;
  type?: string;
  defaultValue?: unknown | (() => unknown);
  innerType?: z.ZodTypeAny;
  options?: z.ZodTypeAny[];
  element?: z.ZodTypeAny;
  items?: z.ZodTypeAny[];
  value?: unknown;
};

/**
 * Helper to get the Zod v4 def type from a schema.
 */
function getDefType(schema: z.ZodTypeAny): string {
  return (schema._def as ZodDef)?.typeName ?? "";
}

/**
 * Helper to get the def object from a Zod schema.
 */
function getDef(schema: z.ZodTypeAny): ZodDef | undefined {
  return schema._def as ZodDef;
}

/**
 * Generates default props based on the provided Zod schema.
 */
export function getDefaultProps<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
): Record<keyof T, unknown> {
  const shape = schema.shape;
  const defaultProps = {} as Record<keyof T, unknown>;

  for (const key in shape) {
    if (Object.hasOwn(shape, key)) {
      const fieldSchema = shape[key] as z.ZodTypeAny;
      if (fieldSchema) {
        const value = getDefaultValue(fieldSchema, key as string);
        if (value !== undefined) {
          defaultProps[key] = value;
        }
      }
    }
  }

  return defaultProps;
}

/**
 * Determines the default value for a given Zod schema.
 */
function getDefaultValue(schema: z.ZodTypeAny, fieldName: string): unknown {
  const defType = getDefType(schema);
  const def = getDef(schema);

  // Handle ZodDefault to return the specified default value
  if (defType === "ZodDefault" && def) {
    const defaultValue = def.defaultValue;
    if (typeof defaultValue === "function") {
      return defaultValue();
    }
    return defaultValue;
  }

  // Check if schema is optional
  const isOptional =
    "isOptional" in schema && typeof schema.isOptional === "function" ? schema.isOptional() : false;

  if (!isOptional) {
    console.warn(`No default value set for required field "${fieldName}".`);
  }
  return undefined;
}

/**
 * Patches the given Zod object schema by transforming unions of literals to enums,
 * coercing number and date types, and adding an optional `className` property.
 */
export function patchSchema<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
): z.ZodObject<T & { className?: z.ZodOptional<z.ZodString> }> {
  const schemaWithFixedEnums = transformUnionToEnum(schema) as z.ZodObject<T>;
  const schemaWithCoercedTypes = addCoerceToNumberAndDate(schemaWithFixedEnums) as z.ZodObject<T>;
  const schemaWithCommon = addCommon(schemaWithCoercedTypes) as z.ZodObject<
    T & { className?: z.ZodOptional<z.ZodString> }
  >;

  return schemaWithCommon;
}

/**
 * Extends the given Zod object schema by adding an optional `className` property.
 */
function addCommon<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
): z.ZodObject<T & { className?: z.ZodOptional<z.ZodString> }> {
  return schema.extend({
    className: z.string().optional(),
  }) as z.ZodObject<T & { className?: z.ZodOptional<z.ZodString> }>;
}

/**
 * Transforms a ZodUnion of ZodLiterals into a ZodEnum with a default value.
 */
function transformUnionToEnum(schema: z.ZodTypeAny): z.ZodTypeAny {
  const defType = getDefType(schema);
  const def = getDef(schema);

  // Handle ZodUnion of string literals
  if (defType === "ZodUnion" && def?.options) {
    const options = def.options;

    const allStringLiterals = options.every((option) => {
      const optDef = getDef(option);
      return optDef?.typeName === "ZodLiteral" && typeof optDef?.value === "string";
    });

    if (allStringLiterals) {
      const enumValues = options
        .map((option) => {
          const optDef = getDef(option);
          return optDef?.value as string;
        })
        .filter((value): value is string => value !== undefined)
        .toReversed();

      if (enumValues.length === 0) {
        throw new Error("Cannot create enum with no values.");
      }

      const enumSchema = z.enum(enumValues as [string, ...string[]]);
      let transformedSchema: z.ZodTypeAny = enumSchema.default(enumValues[0] ?? "");

      const isNullable = schema.safeParse(null).success;
      const isOptional = schema.safeParse(undefined).success;

      if (isNullable) {
        transformedSchema = transformedSchema.nullable();
      }

      if (isOptional) {
        transformedSchema = transformedSchema.optional();
      }

      return transformedSchema;
    }
  }

  // Recursively handle nullable schemas
  if (defType === "ZodNullable" && def?.innerType) {
    const inner = def.innerType;
    const transformedInner = transformUnionToEnum(inner);
    return transformedInner.nullable();
  }

  // Recursively handle optional schemas
  if (defType === "ZodOptional" && def?.innerType) {
    const inner = def.innerType;
    const transformedInner = transformUnionToEnum(inner);
    return transformedInner.optional();
  }

  // Recursively handle ZodObjects by transforming their shape
  if (defType === "ZodObject") {
    const objSchema = schema as unknown as z.ZodObject<z.ZodRawShape>;
    const shape = objSchema.shape;
    // Create a mutable copy of the shape
    const transformedShape: Record<string, z.ZodTypeAny> = {};
    const shapeEntries = Object.entries(shape);

    for (const [key, value] of shapeEntries) {
      transformedShape[key] = transformUnionToEnum(value as z.ZodTypeAny);
    }

    return z.object(transformedShape as z.ZodRawShape);
  }

  // Handle ZodArrays by transforming their element type
  if (defType === "ZodArray" && def?.element) {
    const transformedElement = transformUnionToEnum(def.element);
    return z.array(transformedElement);
  }

  // Handle ZodTuples by transforming each element type
  if (defType === "ZodTuple" && def?.items) {
    const transformedItems = def.items.map((item: z.ZodTypeAny) => transformUnionToEnum(item));
    return z.tuple(transformedItems as [z.ZodTypeAny, ...z.ZodTypeAny[]]);
  }

  return schema;
}

/**
 * Recursively applies coercion to number and date fields within the given Zod schema.
 */
function addCoerceToNumberAndDate(schema: z.ZodTypeAny): z.ZodTypeAny {
  const defType = getDefType(schema);
  const def = getDef(schema);

  // Handle nullable schemas
  if (defType === "ZodNullable" && def?.innerType) {
    const inner = def.innerType;
    return addCoerceToNumberAndDate(inner).nullable();
  }

  // Handle optional schemas
  if (defType === "ZodOptional" && def?.innerType) {
    const inner = def.innerType;
    return addCoerceToNumberAndDate(inner).optional();
  }

  // Handle objects by recursively applying the transformation to each property
  if (defType === "ZodObject") {
    const objSchema = schema as unknown as z.ZodObject<z.ZodRawShape>;
    const shape = objSchema.shape;
    // Create a mutable copy of the shape
    const transformedShape: Record<string, z.ZodTypeAny> = {};

    for (const [key, value] of Object.entries(shape)) {
      transformedShape[key] = addCoerceToNumberAndDate(value as z.ZodTypeAny);
    }

    return z.object(transformedShape as z.ZodRawShape);
  }

  // Handle arrays by applying the transformation to the array's element type
  if (defType === "ZodArray" && def?.element) {
    const innerType = def.element;
    return z.array(addCoerceToNumberAndDate(innerType));
  }

  // Apply coercion to number fields
  if (defType === "ZodNumber") {
    return z.coerce.number();
  }

  // Apply coercion to date fields
  if (defType === "ZodDate") {
    return z.coerce.date();
  }

  // Handle unions by applying the transformation to each option
  if (defType === "ZodUnion" && def?.options) {
    const transformedOptions = def.options.map((option: z.ZodTypeAny) =>
      addCoerceToNumberAndDate(option),
    );
    return z.union(transformedOptions as [z.ZodTypeAny, z.ZodTypeAny, ...z.ZodTypeAny[]]);
  }

  // Handle enums by returning them as-is
  if (defType === "ZodEnum") {
    return schema;
  }

  return schema;
}

/**
 * Adds default values to schema fields.
 * In Zod 4, creates a new object with updated shape instead of mutating.
 */
export function addDefaultValues<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
  defaultValues: Partial<z.infer<z.ZodObject<T>>>,
): z.ZodObject<T> {
  const shape = schema.shape;
  // Create a mutable copy of the shape
  const updatedShape: Record<string, z.ZodTypeAny> = {};

  // Copy all existing shape properties
  for (const key in shape) {
    if (Object.hasOwn(shape, key)) {
      updatedShape[key] = shape[key] as z.ZodTypeAny;
    }
  }

  // Apply default values
  for (const key in defaultValues) {
    if (key in shape && shape[key]) {
      const fieldSchema = shape[key] as z.ZodTypeAny;
      if (fieldSchema && "default" in fieldSchema && typeof fieldSchema.default === "function") {
        updatedShape[key] = fieldSchema.default(defaultValues[key]);
      }
    } else if (process.env.NODE_ENV !== "production") {
      console.warn(`Key "${key}" does not exist in the schema and will be ignored.`);
    }
  }

  return z.object(updatedShape as z.ZodRawShape) as z.ZodObject<T>;
}
/**
 * Checks if a component schema can accept child components.
 */
export function canComponentAcceptChildren(schema: z.ZodType): boolean {
  const isZodObject = "shape" in schema && typeof schema.shape === "object";

  if (!isZodObject) {
    return false;
  }

  const objectSchema = schema as z.ZodObject<z.ZodRawShape>;
  return hasAnyChildrenField(objectSchema) && !hasChildrenFieldOfTypeString(objectSchema);
}

/**
 * Checks if a Zod schema has a children field of type ANY
 */
export function hasAnyChildrenField(schema: z.ZodObject<z.ZodRawShape>): boolean {
  const shape = schema.shape;
  if (!shape.children) {
    return false;
  }

  let childrenSchema = shape.children as z.ZodTypeAny;
  let childDefType = getDefType(childrenSchema);

  while (childDefType === "ZodOptional" || childDefType === "ZodNullable") {
    const childDef = getDef(childrenSchema);
    if (childDef?.innerType) {
      childrenSchema = childDef.innerType as z.ZodTypeAny;
      childDefType = getDefType(childrenSchema);
    } else {
      break;
    }
  }

  return childDefType === "ZodAny";
}

/**
 * Checks if a Zod schema has a children field of type String
 */
export function hasChildrenFieldOfTypeString(schema: z.ZodObject<z.ZodRawShape>): boolean {
  const shape = schema.shape;
  if (!shape.children) {
    return false;
  }

  let childrenSchema = shape.children as z.ZodTypeAny;
  let childDefType = getDefType(childrenSchema);

  while (childDefType === "ZodOptional" || childDefType === "ZodNullable") {
    const childDef = getDef(childrenSchema);
    if (childDef?.innerType) {
      childrenSchema = childDef.innerType as z.ZodTypeAny;
      childDefType = getDefType(childrenSchema);
    } else {
      break;
    }
  }

  return childDefType === "ZodString";
}

/**
 * Type-safe wrapper for Zod objects with proper inference
 */
export type InferSchema<T extends z.ZodObject<z.ZodRawShape>> = z.infer<T>;

/**
 * Helper to extract the shape type from a Zod object
 */
export type ShapeOf<T extends z.ZodObject<z.ZodRawShape>> =
  T extends z.ZodObject<infer S> ? S : never;
