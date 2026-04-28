import MultipleSelector, {
  type Option,
} from "@smarts/ui/components/ui/ui-builder/internal/components/multi-select";
import { TAILWIND_CLASSES_WITH_BREAKPOINTS } from "@smarts/ui/components/ui/ui-builder/internal/utils/tailwind-classes";
import type React from "react";
import { useCallback, useMemo } from "react";

const EMPTY_OPTIONS: Option[] = [];

type ClassNameMultiselectProps = {
  onChange: (newClassName: string) => void;
  value: string;
};

const ClassNameMultiselect: React.FC<ClassNameMultiselectProps> = ({ value, onChange }) => {
  const searchClasses = useCallback(
    async (value: string): Promise<Option[]> =>
      new Promise((resolve) => {
        const res = TAILWIND_CLASSES_WITH_BREAKPOINTS.filter((option) => option.includes(value));
        resolve(
          res.map((cls) => {return {
            value: cls,
            label: cls,
          }}),
        );
      }),
    [],
  );

  const handleChange = useCallback(
    (values: Option[]) => {
      const newClassName = values.map((v) => v.value).join(" ");
      onChange(newClassName);
    },
    [onChange],
  );

  const emptyIndicator = useMemo(
    () => (
      <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
        No results found.
      </p>
    ),
    [],
  );

  const loadingIndicator = useMemo(
    () => <p className="py-2 text-center text-lg leading-10 text-muted-foreground">Loading...</p>,
    [],
  );

  const multipleSelectorValues = useMemo(
    () =>
      value
        ?.split(" ")
        .filter((cls) => cls.trim() !== "")
        .map((cls: string) => {return {
          value: cls,
          label: cls,
        }}) || EMPTY_OPTIONS,
    [value],
  );

  return (
    <MultipleSelector
      creatable
      defaultOptions={EMPTY_OPTIONS}
      emptyIndicator={emptyIndicator}
      loadingIndicator={loadingIndicator}
      onChange={handleChange}
      onSearch={searchClasses}
      placeholder="Type class name..."
      value={multipleSelectorValues}
    />
  );
};

export default ClassNameMultiselect;
