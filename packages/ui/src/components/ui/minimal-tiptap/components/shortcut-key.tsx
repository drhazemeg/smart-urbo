import { cn } from "@smarts/ui/lib/utils";
import type * as React from "react";

import { getShortcutKey } from "../utils";

export type ShortcutKeyProps = {
  keys: string[];
} & React.ComponentProps<"span">;

export const ShortcutKey = ({ ref, className, keys, ...props }: ShortcutKeyProps) => {
  const modifiedKeys = keys.map((key) => getShortcutKey(key));
  const ariaLabel = modifiedKeys.map((shortcut) => shortcut.readable).join(" + ");

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      title={ariaLabel}
      {...props}
      ref={ref}
    >
      {modifiedKeys.map((shortcut) => (
        <kbd
          className={cn(
            "inline-block min-w-2.5 text-center align-baseline font-sans text-xs font-medium text-[rgb(156,157,160)] capitalize",

            className,
          )}
          key={shortcut.symbol}
          {...props}
          ref={ref}
        >
          {shortcut.symbol}
        </kbd>
      ))}
    </span>
  );
};

ShortcutKey.displayName = "ShortcutKey";
