import { FormControl, FormItem, FormMessage } from "@smarts/ui/components/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@smarts/ui/components/select";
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

export default function AutoFormEnum({
  label,
  isRequired,
  field,
  fieldConfigItem,
  zodItem,
  fieldProps,
}: AutoFormInputComponentProps) {
  const baseSchema = getBaseSchema(zodItem) as unknown as z.ZodEnum<unknown>;
  const baseValues = getEnumValues(baseSchema);

  let values: [string, string][] = [];
  if (!baseValues || baseValues.length === 0) {
    values = [];
  } else {
    values = baseValues.map((value: string) => [value, value]);
  }

  function findItem(value: unknown) {
    return values.find((item) => item[0] === value);
  }

  // Guard: Ignore empty value changes when a valid value is already set.
  // This prevents Radix Select from resetting the value during controlled value transitions.
  const handleValueChange = (val: string) => {
    if (val === "" && field.value && field.value !== "") {
      return; // Ignore spurious empty value callback
    }
    field.onChange(val);
  };

  return (
    <FormItem>
      <AutoFormLabel isRequired={isRequired} label={fieldConfigItem?.label ?? label} />
      <FormControl>
        <Select onValueChange={handleValueChange} value={field.value ?? ""} {...fieldProps}>
          <SelectTrigger className={fieldProps.className}>
            <SelectValue placeholder={fieldConfigItem.inputProps?.placeholder}>
              {field.value ? findItem(field.value)?.[1] : "Select an option"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {values.map(([value, label]) => (
              <SelectItem key={value} value={label}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormControl>
      <AutoFormTooltip fieldConfigItem={fieldConfigItem} />
      <FormMessage />
    </FormItem>
  );
}
