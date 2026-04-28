import { FormControl, FormItem, FormLabel, FormMessage } from "@smarts/ui/components/form";
import { RadioGroup, RadioGroupItem } from "@smarts/ui/components/radio-group";
import type * as z from "zod";

import AutoFormLabel from "../common/label";
import AutoFormTooltip from "../common/tooltip";
import { getBaseSchema } from "../helpers";
import  { type AutoFormInputComponentProps } from "../types";

/**
 * Get enum values from a ZodEnum schema.
 * In Zod v4, enum values are accessed via the .options property or .enum property.
 */
function getEnumValues(schema: z.ZodEnum<unknown>): string[] {
  // Zod v4: use .options or .enum to get the array of enum values
  if (Array.isArray((schema as unknown).options)) {
    return (schema as unknown).options;
  }
  // Fallback: try the .enum property which contains {value: value} entries
  if ((schema as unknown).enum) {
    return Object.values((schema as unknown).enum);
  }
  // Last resort: check _zod.def.entries
  const def = (schema as unknown)._zod?.def;
  if (def?.entries) {
    return Object.values(def.entries);
  }
  return [];
}

export default function AutoFormRadioGroup({
  label,
  isRequired,
  field,
  zodItem,
  fieldProps,
  fieldConfigItem,
}: AutoFormInputComponentProps) {
  const baseSchema = getBaseSchema(zodItem) as unknown as z.ZodEnum<unknown>;
  const values = getEnumValues(baseSchema);

  return (
    <div>
      <FormItem>
        <AutoFormLabel isRequired={isRequired} label={fieldConfigItem?.label ?? label} />
        <FormControl>
          <RadioGroup defaultValue={field.value} onValueChange={field.onChange} {...fieldProps}>
            {values?.map((value: string) => (
              <FormItem className="mb-2 flex items-center gap-3 space-y-0" key={value}>
                <FormControl>
                  <RadioGroupItem value={value} />
                </FormControl>
                <FormLabel className="font-normal">{value}</FormLabel>
              </FormItem>
            ))}
          </RadioGroup>
        </FormControl>
        <FormMessage />
      </FormItem>
      <AutoFormTooltip fieldConfigItem={fieldConfigItem} />
    </div>
  );
}
