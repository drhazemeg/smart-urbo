import  { type FieldValues, type UseFormWatch } from "react-hook-form";
import type * as z from "zod";

import  { type Dependency, type EnumValues } from "./types";

export default function resolveDependencies<
  SchemaType extends z.infer<z.ZodObject<unknown, unknown>>,
>(
  dependencies: Dependency<SchemaType>[],
  currentFieldName: keyof SchemaType,
  watch: UseFormWatch<FieldValues>,
) {
  let isDisabled = false;
  let isHidden = false;
  let isRequired = false;
  let overrideOptions: EnumValues | undefined;

  const currentFieldValue = watch(currentFieldName as string);

  const currentFieldDependencies = dependencies.filter(
    (dependency) => dependency.targetField === currentFieldName,
  );
  for (const dependency of currentFieldDependencies) {
    const watchedValue = watch(dependency.sourceField as string);

    const conditionMet = dependency.when(watchedValue, currentFieldValue);

    switch (dependency.type) {
      case 0: // DependencyType.DISABLES
        if (conditionMet) {
          isDisabled = true;
        }
        break;
      case 1: // DependencyType.REQUIRES
        if (conditionMet) {
          isRequired = true;
        }
        break;
      case 2: // DependencyType.HIDES
        if (conditionMet) {
          isHidden = true;
        }
        break;

      case 3: // DependencyType.SETS_OPTIONS
        if (conditionMet && "options" in dependency) {
          overrideOptions = dependency.options;
        }
        break;
      default:
        break;
    }
  }

  return {
    isDisabled,
    isHidden,
    isRequired,
    overrideOptions,
  };
}
