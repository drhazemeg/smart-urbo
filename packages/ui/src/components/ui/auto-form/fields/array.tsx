import { AccordionContent, AccordionItem, AccordionTrigger } from "@smarts/ui/components/accordion";
import { Button } from "@smarts/ui/components/button";
import { Separator } from "@smarts/ui/components/separator";
import { Plus, Trash } from "lucide-react";
import { useFieldArray, type useForm } from "react-hook-form";
import type * as z from "zod";

import { beautifyObjectName } from "../helpers";
import AutoFormObject from "./object";

/**
 * Get the def type from a Zod schema (Zod v4 compatible).
 */
function getDefType(schema: z.ZodType): string {
  return (schema as unknown)._zod?.def?.type ?? "";
}

/**
 * Get the element type from an array or wrapped array schema.
 * Handles: array, optional array, default array, nullable array
 * In Zod v4, array element type is at _zod.def.element
 */
function getArrayElementType(item: z.ZodType): z.ZodType | null {
  const def = (item as unknown)._zod?.def;
  const defType = getDefType(item);

  // Direct array
  if (defType === "array") {
    return def?.element ?? null;
  }

  // Wrapped types (default, optional, nullable) - unwrap and recurse
  if (["default", "optional", "nullable"].includes(defType)) {
    const innerType = def?.innerType;
    if (innerType) {
      return getArrayElementType(innerType);
    }
  }

  return null;
}

export default function AutoFormArray({
  name,
  item,
  form,
  path = [],
  fieldConfig,
}: {
  name: string;
  item: z.ZodArray<unknown> | z.ZodDefault<unknown>;
  form: ReturnType<typeof useForm>;
  path?: string[];
  fieldConfig?: unknown;
}) {
  // The full path for useFieldArray - path already includes the array name
  const fieldPath = path.join(".");

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: fieldPath,
  });
  const title = fieldConfig?.label ?? beautifyObjectName(name);

  const itemDefType = getArrayElementType(item);

  return (
    <AccordionItem className="border-none" value={name}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>
        {fields.map((_field, index) => {
          const key = _field.id;
          return (
            <div className="mt-4 flex flex-col" key={`${key}`}>
              <AutoFormObject
                fieldConfig={fieldConfig}
                form={form}
                path={[...path, index.toString()]}
                schema={itemDefType as z.ZodObject<unknown, unknown>}
              />
              <div className="my-4 flex justify-end">
                <Button
                  className="hover:bg-zinc-300 hover:text-black focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-white dark:text-black dark:hover:bg-zinc-300 dark:hover:text-black dark:hover:ring-0 dark:hover:ring-offset-0 dark:focus-visible:ring-0 dark:focus-visible:ring-offset-0"
                  onClick={() => remove(index)}
                  size="icon"
                  type="button"
                  variant="secondary"
                >
                  <Trash className="size-4" />
                </Button>
              </div>

              <Separator />
            </div>
          );
        })}
        <Button
          className="mt-4 flex items-center"
          onClick={() => append({})}
          type="button"
          variant="secondary"
        >
          <Plus className="me-2" size={16} />
          Add
        </Button>
      </AccordionContent>
    </AccordionItem>
  );
}
