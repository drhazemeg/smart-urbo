import  { type FieldConfigItem } from "@smarts/ui/components/ui/auto-form/types";
import  { type ComponentType as ReactComponentType, type ReactNode } from "react";
import  { type ZodObject, type ZodSchema, type ZodTuple } from "zod";

export type {
  AutoFormInputComponentProps,
  FieldConfigItem,
} from "@smarts/ui/components/ui/auto-form/types";

// Enhanced prop value types that can accommodate React props, variables, and common data types
export type PropValue =
  | ReactNode
  | VariableReference
  | Record<string, unknown>
  | unknown[]
  | string
  | number
  | boolean
  | null
  | undefined;

// Generic component props that allow for flexible but safer typing
export type ComponentProps<TProps extends Record<string, PropValue> = Record<string, PropValue>> =
  TProps;

// Enhanced ComponentLayer with generic prop typing
// Children can be:
// - ComponentLayer[] for nested components
// - string for text content
// - VariableReference for dynamic text content bound to a variable
export type ComponentLayer<TProps extends Record<string, PropValue> = Record<string, PropValue>> = {
  children: ComponentLayer[] | string | VariableReference;
  id: string;
  name?: string;
  props: ComponentProps<TProps>;
  type: string;
};

// Variable value types - more specific than before
// 'function' type variables reference a key in the FunctionRegistry
export type VariableValueType = "string" | "number" | "boolean" | "function";

// Type-safe variable values based on their type
// For function type, the value is the FunctionRegistry key
export type VariableValue<T extends VariableValueType> = T extends "string"
  ? string
  : T extends "number"
    ? number
    : T extends "boolean"
      ? boolean
      : T extends "function"
        ? string
        : // References functionRegistry key
          never;

// Enhanced Variable interface with generic typing
export type Variable<T extends VariableValueType = VariableValueType> = {
  defaultValue: VariableValue<T>;
  id: string;
  name: string;
  type: T;
};

// Variable reference marker for props
export type VariableReference = {
  __variableRef: string;
};

// Default variable binding configuration
export type DefaultVariableBinding = {
  immutable?: boolean;
  propName: string;
  variableId: string;
};

// Enhanced registry entry with better component typing
export type RegistryEntry<T extends ReactComponentType<unknown>> = {
  /**
   * If defined, this component can only be added as a child of the specified parent types.
   * Used to filter component options in the add popover and validate drag-and-drop.
   * Example: TabsTrigger has childOf: ["TabsList"]
   */
  childOf?: string[];
  component?: T;
  defaultChildren?: ComponentLayer[] | string | VariableReference;
  defaultVariableBindings?: DefaultVariableBinding[];
  fieldOverrides?: Record<string, FieldConfigFunction>;
  from?: string;
  isFromDefaultExport?: boolean;
  schema: ZodObject<unknown> | ZodSchema<unknown>;
};

// Improved field config function type
export type FieldConfigFunction = (
  layer: ComponentLayer,
  allowVariableBinding?: boolean,
) => FieldConfigItem;

// Enhanced ComponentRegistry with better typing
export type ComponentRegistry = Record<string, RegistryEntry<ReactComponentType<unknown>>>;

// Type-safe layer change handler with registry awareness
export type LayerChangeHandler<TRegistry extends ComponentRegistry = ComponentRegistry> = (
  layers: Array<
    ComponentLayer & {
      type: keyof TRegistry;
    }
  >,
) => void;

// Type-safe variable change handler
export type VariableChangeHandler = (variables: Variable[]) => void;

// Helper types for extracting component props from registry
export type ExtractComponentProps<
  TRegistry extends ComponentRegistry,
  TComponentName extends keyof TRegistry,
> =
  TRegistry[TComponentName] extends RegistryEntry<ReactComponentType<infer TProps>>
    ? TProps
    : never;

// Type-safe layer change handler with registry awareness
export type TypedLayerChangeHandler<TRegistry extends ComponentRegistry> = (
  layers: Array<
    ComponentLayer & {
      type: keyof TRegistry;
    }
  >,
) => void;

// Utility function types for creating variables
export type CreateVariable = <T extends VariableValueType>(
  id: string,
  name: string,
  type: T,
  defaultValue: VariableValue<T>,
) => Variable<T>;

// Utility to check if a value is a variable reference
export function isVariableReference(value: unknown): value is VariableReference {
  return typeof value === "object" && value !== null && "__variableRef" in value;
}

// Type-safe variable creation helper
export const createVariable: CreateVariable = <T extends VariableValueType>(
  id: string,
  name: string,
  type: T,
  defaultValue: VariableValue<T>,
): Variable<T> => {return {
  id,
  name,
  type,
  defaultValue,
}};

/**
 * Block definition for UI Builder.
 * Blocks are pre-built component compositions that can be inserted as templates.
 */
export type BlockDefinition = {
  /** Block category for grouping in UI, e.g., "login", "sidebar", "chart" */
  category: string;
  /** Human-readable description */
  description?: string;
  /** Unique block name, e.g., "login-01" */
  name: string;
  /** Required shadcn components for this block */
  requiredComponents?: string[];
  /** The ComponentLayer tree to insert when this block is selected */
  template: ComponentLayer;
  /** Optional preview image URL */
  thumbnail?: string;
};

/**
 * Block registry type - a record of block name to block definition
 */
export type BlockRegistry = Record<string, BlockDefinition>;

/**
 * Function definition for the function registry.
 * Describes a function that can be bound to component event handlers.
 */
export type FunctionDefinition = {
  /** Optional description shown in the UI */
  description?: string;
  /** The actual function to call at runtime */
  fn: (...args: any[]) => unknown;
  /** Human-readable name for the function */
  name: string;
  /** Zod schema describing the function parameters (use z.tuple for ordered args, z.object for named params) */
  schema: ZodTuple<unknown, unknown> | ZodObject<unknown> | ZodSchema<unknown>;
  /**
   * Optional TypeScript type signature for code generation.
   * Use this when the Zod schema uses z.custom<T>() or other types
   * that can't be automatically inferred at runtime.
   * @example "(e: React.FormEvent<HTMLFormElement>) => void"
   * @example "(data: { name: string; email: string }) => Promise<void>"
   */
  typeSignature?: string;
};

/**
 * Function registry type - a record of function ID to function definition.
 * Used to provide callable functions that can be bound to component event handlers.
 */
export type FunctionRegistry = Record<string, FunctionDefinition>;
