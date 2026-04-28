"use client";

import { Badge } from "@smarts/ui/components/badge";
import { Command, CommandGroup, CommandItem, CommandList } from "@smarts/ui/components/command";
import { useDebounce } from "@smarts/ui/hooks/use-debounce";
import { cn } from "@smarts/ui/lib/utils";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { X } from "lucide-react";
import * as React from "react";
import { useCallback, useEffect, useMemo } from "react";

const EMPTY_ARRAY: unknown[] = [];

export type Option = {
  disable?: boolean;
  /** fixed option that can't be removed. */
  fixed?: boolean;
  label: string;
  value: string;
  /** Group the options by providing key. */
  [key: string]: string | boolean | undefined;
};
type GroupOption = Record<string, Option[]>;

type MultipleSelectorProps = {
  badgeClassName?: string;
  className?: string;
  /** Props of `Command` */
  commandProps?: React.ComponentPropsWithoutRef<typeof Command>;
  /** Allow user to create option when there is no option matched. */
  creatable?: boolean;
  defaultOptions?: Option[];
  /** Debounce time for async search. Only work with `onSearch`. */
  delay?: number;
  disabled?: boolean;
  /** Empty component. */
  emptyIndicator?: React.ReactNode;
  /** Group the options base on provided key. */
  groupBy?: string;
  /** hide the clear all button. */
  hideClearAllButton?: boolean;
  /** Hide the placeholder when there are options selected. */
  hidePlaceholderWhenSelected?: boolean;
  /** Props of `CommandInput` */
  inputProps?: Omit<
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>,
    "value" | "placeholder" | "disabled"
  >;
  /** Loading component. */
  loadingIndicator?: React.ReactNode;
  /** Limit the maximum number of selected options. */
  maxSelected?: number;
  onChange?: (options: Option[]) => void;
  /** When the number of selected options exceeds the limit, the onMaxSelected will be called. */
  onMaxSelected?: (maxLimit: number) => void;
  /** async search */
  onSearch?: (value: string) => Promise<Option[]>;
  /**
   * sync search. This search will not showing loadingIndicator.
   * The rest props are the same as async search.
   * i.e.: creatable, groupBy, delay.
   */
  onSearchSync?: (value: string) => Option[];
  /** manually controlled options */
  options?: Option[];
  placeholder?: string;
  /**
   * First item selected is a default behavior by cmdk. That is why the default is true.
   * This is a workaround solution by add a dummy item.
   *
   * @reference: https://github.com/pacocoursey/cmdk/issues/171
   */
  selectFirstItem?: boolean;
  /**
   * Only work with `onSearch` prop. Trigger search when `onFocus`.
   * For example, when user click on the input, it will trigger the search to get initial options.
   */
  triggerSearchOnFocus?: boolean;
  value?: Option[];
};

export type MultipleSelectorRef = {
  focus: () => void;
  input: HTMLInputElement;
  reset: () => void;
  selectedValue: Option[];
};

function transToGroupOption(options: Option[], groupBy?: string) {
  if (options.length === 0) {
    return {};
  }
  if (!groupBy) {
    return {
      "": options,
    };
  }

  const groupOption: GroupOption = {};
  for (const option of options) {
    const key = (option[groupBy] as string) || "";
    groupOption[key] ??= [];
    const group = groupOption[key];
    if (group) {
      group.push(option);
    }
  }
  return groupOption;
}

function removePickedOption(groupOption: GroupOption, picked: Option[]) {
  const cloneOption = JSON.parse(JSON.stringify(groupOption)) as GroupOption;

  for (const [key, value] of Object.entries(cloneOption)) {
    cloneOption[key] = value.filter((val) => !picked.find((p) => p.value === val.value));
  }
  return cloneOption;
}

function isOptionsExist(groupOption: GroupOption, targetOption: Option[]) {
  for (const [, value] of Object.entries(groupOption)) {
    if (value.some((option) => targetOption.find((p) => p.value === option.value))) {
      return true;
    }
  }
  return false;
}

/**
 * The `CommandEmpty` of shadcn/ui will cause the cmdk empty not rendering correctly.
 * So we create one and copy the `Empty` implementation from `cmdk`.
 *
 * @reference: https://github.com/hsuanyi-chou/shadcn-ui-expansions/issues/34#issuecomment-1949561607
 */
const CommandEmpty = ({
  className,
  ref: forwardedRef,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty> & {
  ref?: React.RefObject<HTMLDivElement | null>;
}) => {
  const render = useCommandState((state) => state.filtered.count === 0);

  if (!render) return null;

  return (
    <div
      className={cn("py-6 text-center text-sm", className)}
      cmdk-empty=""
      ref={forwardedRef}
      role="presentation"
      {...props}
    />
  );
};

CommandEmpty.displayName = "CommandEmpty";

export const CreatableItem = ({
  creatable,
  options,
  targetOption,
  selected,
  inputValue,
  onSearch,
  isLoading,
  debouncedSearchTerm,
  onMouseDown,
  onSelect,
}: {
  creatable: boolean;
  options: GroupOption;
  targetOption: Option[];
  selected: Option[];
  inputValue: string;
  onSearch?: (value: string) => Promise<Option[]>;
  isLoading: boolean;
  debouncedSearchTerm: string;
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  onSelect: (value: string) => void;
}) => {
  if (!creatable) return null;
  if (isOptionsExist(options, targetOption) || selected.find((s) => s.value === inputValue)) {
    return null;
  }

  const Item = (
    <CommandItem
      className="cursor-pointer"
      onMouseDown={onMouseDown}
      onSelect={onSelect}
      value={inputValue}
    >
      {`Create "${inputValue}"`}
    </CommandItem>
  );

  // For normal creatable
  if (!onSearch && inputValue.length > 0) {
    return Item;
  }

  // For async search creatable. avoid showing creatable item before loading at first.
  if (onSearch && debouncedSearchTerm.length > 0 && !isLoading) {
    return Item;
  }

  return null;
};

export const EmptyItem = ({
  emptyIndicator,
  onSearch,
  creatable,
  options,
}: {
  emptyIndicator?: React.ReactNode;
  onSearch?: (value: string) => Promise<Option[]>;
  creatable: boolean;
  options: GroupOption;
}) => {
  if (!emptyIndicator) return null;

  // For async search that showing emptyIndicator
  if (onSearch && !creatable && Object.keys(options).length === 0) {
    return (
      <CommandItem disabled value="-">
        {emptyIndicator}
      </CommandItem>
    );
  }

  return <CommandEmpty>{emptyIndicator}</CommandEmpty>;
};

const CommandGroupItem = ({
  option,
  onSelect,
  onMouseDown,
}: {
  option: Option;
  onSelect: (option: Option) => void;
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
}) => (
  <CommandItem
    className={cn("cursor-pointer", option.disable && "cursor-default text-muted-foreground")}
    disabled={option.disable}
    onMouseDown={onMouseDown}
    onSelect={() => onSelect(option)}
    value={option.value}
  >
    {option.label}
  </CommandItem>
);

const MultipleSelector = ({
  value,
  onChange,
  placeholder,
  defaultOptions: arrayDefaultOptions = EMPTY_ARRAY,
  options: arrayOptions,
  delay,
  onSearch,
  onSearchSync,
  loadingIndicator,
  emptyIndicator,
  maxSelected = Number.MAX_SAFE_INTEGER,
  onMaxSelected,
  hidePlaceholderWhenSelected,
  disabled,
  groupBy,
  className,
  badgeClassName,
  selectFirstItem = true,
  creatable = false,
  triggerSearchOnFocus = false,
  commandProps,
  inputProps,
  hideClearAllButton = false,
  ref,
}: MultipleSelectorProps & {
  ref?: React.Ref<MultipleSelectorRef>;
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [onScrollbar, setOnScrollbar] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null); // Added this

  const [selected, setSelected] = React.useState<Option[]>(value ?? EMPTY_ARRAY);
  const [options, setOptions] = React.useState<GroupOption>(
    transToGroupOption(arrayDefaultOptions, groupBy),
  );
  const [inputValue, setInputValue] = React.useState("");
  const debouncedSearchTerm = useDebounce(inputValue, delay ?? 500);

  const selectedValue = useMemo(
    () => {return {
      selectedValue: [...selected],
      input: inputRef.current as HTMLInputElement,
      focus: () => inputRef?.current?.focus(),
      reset: () => setSelected([]),
    }},
    [selected],
  );

  React.useImperativeHandle(ref, () => selectedValue, [selectedValue]);

  // const _handleClickOutside = (event: MouseEvent | TouchEvent) => {
  // 	if (
  // 		dropdownRef.current &&
  // 		!dropdownRef.current.contains(event.target as Node) &&
  // 		inputRef.current &&
  // 		!inputRef.current.contains(event.target as Node)
  // 	) {
  // 		setOpen(false);
  // 		inputRef.current.blur();
  // 	}
  // };

  const handleUnselect = React.useCallback(
    (option: Option) => {
      const newOptions = selected.filter((s) => s.value !== option.value);
      setSelected(newOptions);
      onChange?.(newOptions);
    },
    [onChange, selected],
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const input = inputRef.current;
      if (input) {
        if (
          (e.key === "Delete" || e.key === "Backspace") &&
          input.value === "" &&
          selected.length > 0
        ) {
          const lastSelectOption = selected.at(-1);
          // If last item is fixed, we should not remove it.
          if (lastSelectOption && !lastSelectOption.fixed) {
            handleUnselect(lastSelectOption);
          }
        }
        // This is not a default behavior of the <input /> field
        if (e.key === "Escape") {
          input.blur();
        }
      }
    },
    [handleUnselect, selected],
  );

  useEffect(() => {
    if (value) {
      setSelected(value);
    }
  }, [value]);

  useEffect(() => {
    /** If `onSearch` is provided, do not trigger options updated. */
    if (!arrayOptions || onSearch) {
      return;
    }
    const newOption = transToGroupOption(arrayOptions || EMPTY_ARRAY, groupBy);
    if (JSON.stringify(newOption) !== JSON.stringify(options)) {
      setOptions(newOption);
    }
  }, [arrayOptions, groupBy, onSearch, options]);

  useEffect(() => {
    /** sync search */

    const doSearchSync = () => {
      const res = onSearchSync?.(debouncedSearchTerm);
      setOptions(transToGroupOption(res ?? [], groupBy));
    };

    const exec = async () => {
      if (!(onSearchSync && open)) return;

      if (triggerSearchOnFocus) {
        doSearchSync();
      }

      if (debouncedSearchTerm) {
        doSearchSync();
      }
    };

    void exec();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTerm, groupBy, open, triggerSearchOnFocus, onSearchSync]);

  useEffect(() => {
    /** async search */

    const doSearch = async () => {
      setIsLoading(true);
      const res = await onSearch?.(debouncedSearchTerm);
      setOptions(transToGroupOption(res ?? [], groupBy));
      setIsLoading(false);
    };

    const exec = async () => {
      if (!(onSearch && open)) return;

      if (triggerSearchOnFocus) {
        await doSearch();
      }

      if (debouncedSearchTerm) {
        await doSearch();
      }
    };

    void exec();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTerm, groupBy, open, triggerSearchOnFocus, onSearch]);

  const handleCommandKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      handleKeyDown(e);
      commandProps?.onKeyDown?.(e);
    },
    [handleKeyDown, commandProps],
  );

  // const _handleBadgeGroupClick = useCallback(() => {
  // 	if (disabled) return;
  // 	inputRef?.current?.focus();
  // }, [disabled]);

  const targetOption = useMemo(() => [{ value: inputValue, label: inputValue }], [inputValue]);

  const handleCommandItemMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleCommandItemSelect = useCallback(
    (value: string) => {
      if (selected.length >= maxSelected) {
        onMaxSelected?.(selected.length);
        return;
      }
      setInputValue("");
      const newOptions = [...selected, { value, label: value }];
      setSelected(newOptions);
      onChange?.(newOptions);
    },
    [maxSelected, onMaxSelected, selected, onChange],
  );

  //  const _EmptyItem = React.useCallback(() => {
  // 	if (!emptyIndicator) return undefined;

  // 	// For async search that showing emptyIndicator
  // 	if (onSearch && !creatable && Object.keys(options).length === 0) {
  // 		return (
  // 			<CommandItem
  // 				disabled
  // 				value='-'
  // 			>
  // 				{emptyIndicator}
  // 			</CommandItem>
  // 		);
  // 	}

  // 	return <CommandEmpty>{emptyIndicator}</CommandEmpty>;
  // }, [creatable, emptyIndicator, onSearch, options]);

  const selectables = React.useMemo<GroupOption>(
    () => removePickedOption(options, selected),
    [options, selected],
  );

  /** Avoid Creatable Selector freezing or lagging when paste a long string. */
  const commandFilter = React.useCallback(() => {
    if (commandProps?.filter) {
      return commandProps.filter;
    }

    if (creatable) {
      return (value: string, search: string) =>
        value.toLowerCase().includes(search.toLowerCase()) ? 1 : -1;
    }
    // Using default filter in `cmdk`. We don't have to provide it.
    return undefined;
  }, [creatable, commandProps?.filter]);

  const handlePrimitiveInputValueChange = useCallback(
    (value: string) => {
      setInputValue(value);
      inputProps?.onValueChange?.(value);
    },
    [inputProps],
  );

  const handlePrimitiveInputBlur = useCallback(
    (event: React.FocusEvent<HTMLInputElement, Element>) => {
      if (!onScrollbar) {
        setOpen(false);
      }
      inputProps?.onBlur?.(event);
    },
    [onScrollbar, inputProps],
  );

  const handlePrimitiveInputFocus = useCallback(
    (event: React.FocusEvent<HTMLInputElement, Element>) => {
      setOpen(true);
      if (triggerSearchOnFocus) {
        onSearch?.(debouncedSearchTerm);
      }
      inputProps?.onFocus?.(event);
    },
    [triggerSearchOnFocus, debouncedSearchTerm, inputProps, onSearch],
  );

  const handleClearAllButtonClick = useCallback(() => {
    setSelected(selected.filter((s) => s.fixed));
    onChange?.(selected.filter((s) => s.fixed));
  }, [selected, onChange]);

  const handleCommandListMouseLeave = useCallback(() => {
    setOnScrollbar(false);
  }, []);

  const handleCommandListMouseEnter = useCallback(() => {
    setOnScrollbar(true);
  }, []);

  const handleCommandListMouseUp = useCallback(() => {
    inputRef?.current?.focus();
  }, []);

  const handleCommandGroupItemMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleCommandGroupItemSelect = useCallback(
    (option: Option) => {
      if (selected.length >= maxSelected) {
        onMaxSelected?.(selected.length);
        return;
      }
      setInputValue("");
      const newOptions = [...selected, option];
      setSelected(newOptions);
      onChange?.(newOptions);
    },
    [maxSelected, onMaxSelected, selected, onChange],
  );

  return (
    <Command
      ref={dropdownRef}
      {...commandProps}
      className={cn("h-auto overflow-visible bg-transparent", commandProps?.className)}
      filter={commandFilter()}
      onKeyDown={handleCommandKeyDown}
      shouldFilter={commandProps?.shouldFilter ?? !onSearch} // When onSearch is provided, we don't want to filter the options. You can still override it.
    >
      <div
        className={cn(
          "min-h-10 rounded-md border border-input text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          {
            "px-3 py-2": selected.length > 0,
            "cursor-text": !disabled && selected.length > 0,
          },
          className,
        )}
      >
        <div className="relative flex flex-wrap gap-1">
          {selected.map((option) => (
            <OptionBadge
              badgeClassName={badgeClassName}
              disabled={disabled}
              key={option.value}
              onUnselect={handleUnselect}
              option={option}
            />
          ))}
          {/* Avoid having the "Search" Icon */}
          <CommandPrimitive.Input
            {...inputProps}
            className={cn(
              "flex-1 bg-transparent outline-none placeholder:text-muted-foreground",
              {
                "w-full": hidePlaceholderWhenSelected,
                "px-3 py-2": selected.length === 0,
                "ml-1": selected.length > 0,
              },
              inputProps?.className,
            )}
            disabled={disabled}
            onBlur={handlePrimitiveInputBlur}
            onFocus={handlePrimitiveInputFocus}
            onValueChange={handlePrimitiveInputValueChange}
            placeholder={hidePlaceholderWhenSelected && selected.length > 0 ? "" : placeholder}
            ref={inputRef}
            value={inputValue}
          />
          <button
            className={cn(
              "absolute inset-e-0 h-6 w-6 p-0",
              (hideClearAllButton ||
                (disabled ?? selected.length === 0) ||
                selected.filter((s) => s.fixed).length === selected.length) &&
                "hidden",
            )}
            onClick={handleClearAllButtonClick}
            type="button"
          >
            <X />
          </button>
        </div>
      </div>
      <div className="relative">
        {open && (
          <CommandList
            className="absolute top-1 z-10 w-full animate-in rounded-md border bg-popover text-popover-foreground shadow-md outline-none"
            onMouseEnter={handleCommandListMouseEnter}
            onMouseLeave={handleCommandListMouseLeave}
            onMouseUp={handleCommandListMouseUp}
          >
            {isLoading ? (
              loadingIndicator
            ) : (
              <>
                <EmptyItemComponent
                  creatable={creatable}
                  emptyIndicator={emptyIndicator}
                  onSearch={onSearch}
                  options={options}
                />
                <CreatableItemComponent
                  creatable={creatable}
                  debouncedSearchTerm={debouncedSearchTerm}
                  inputValue={inputValue}
                  isLoading={isLoading}
                  onMouseDown={handleCommandItemMouseDown}
                  onSearch={onSearch}
                  onSelect={handleCommandItemSelect}
                  options={options}
                  selected={selected}
                  targetOption={targetOption}
                />
                {!selectFirstItem && <CommandItem className="hidden" value="-" />}
                {Object.entries(selectables).map(([key, dropdowns]) => (
                  <CommandGroup className="h-full overflow-auto" heading={key} key={key}>
                    {dropdowns.map((option) => (
                      <CommandGroupItem
                        key={option.value}
                        onMouseDown={handleCommandGroupItemMouseDown}
                        onSelect={handleCommandGroupItemSelect}
                        option={option}
                      />
                    ))}
                  </CommandGroup>
                ))}
              </>
            )}
          </CommandList>
        )}
      </div>
    </Command>
  );
};

MultipleSelector.displayName = "MultipleSelector";

const EmptyItemComponent = ({
  emptyIndicator,
  onSearch,
  creatable,
  options,
}: {
  emptyIndicator?: React.ReactNode;
  onSearch?: (value: string) => Promise<Option[]>;
  creatable: boolean;
  options: GroupOption;
}) => {
  if (!emptyIndicator) return null;

  // For async search that showing emptyIndicator
  if (onSearch && !creatable && Object.keys(options).length === 0) {
    return (
      <CommandItem disabled value="-">
        {emptyIndicator}
      </CommandItem>
    );
  }

  return <CommandEmpty>{emptyIndicator}</CommandEmpty>;
};

const CreatableItemComponent = ({
  creatable,
  options,
  targetOption,
  selected,
  inputValue,
  onSearch,
  isLoading,
  debouncedSearchTerm,
  onMouseDown,
  onSelect,
}: {
  creatable: boolean;
  options: GroupOption;
  targetOption: Option[];
  selected: Option[];
  inputValue: string;
  onSearch?: (value: string) => Promise<Option[]>;
  isLoading: boolean;
  debouncedSearchTerm: string;
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  onSelect: (value: string) => void;
}) => {
  if (!creatable) return null;
  if (isOptionsExist(options, targetOption) || selected.find((s) => s.value === inputValue)) {
    return null;
  }

  const Item = (
    <CommandItem
      className="cursor-pointer"
      onMouseDown={onMouseDown}
      onSelect={onSelect}
      value={inputValue}
    >
      {`Create "${inputValue}"`}
    </CommandItem>
  );

  if (!onSearch && inputValue.length > 0) {
    return Item;
  }

  if (onSearch && debouncedSearchTerm.length > 0 && !isLoading) {
    return Item;
  }
  return null;
};

export default MultipleSelector;

const OptionBadge = ({
  option,
  onUnselect,
  badgeClassName,
  disabled,
}: {
  option: Option;
  onUnselect: (option: Option) => void;
  badgeClassName?: string;
  disabled?: boolean;
}) => {
  const handleUnselect = useCallback(() => {
    onUnselect(option);
  }, [onUnselect, option]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "Enter") {
        onUnselect(option);
      }
    },
    [onUnselect, option],
  );

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  return (
    <Badge
      className={cn(
        "data-disabled:bg-muted-foreground data-disabled:text-muted data-disabled:hover:bg-muted-foreground",
        "data-fixed:bg-muted-foreground data-fixed:text-muted data-fixed:hover:bg-muted-foreground",
        badgeClassName,
      )}
      data-disabled={disabled ?? undefined}
      data-fixed={option.fixed}
      key={option.value}
    >
      {option.label}
      <button
        className={cn(
          "ms-1 rounded-full ring-offset-background outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          (disabled ?? option.fixed) && "hidden",
        )}
        onClick={handleUnselect}
        onKeyDown={handleKeyDown}
        onMouseDown={handleMouseDown}
        type="button"
      >
        <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
      </button>
    </Badge>
  );
};
