import  { type TooltipContentProps } from "@radix-ui/react-tooltip";
import { Toggle } from "@smarts/ui/components/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@smarts/ui/components/tooltip";
import { cn } from "@smarts/ui/lib/utils";
import type * as React from "react";

type ToolbarButtonProps = {
  isActive?: boolean;
  tooltip?: string;
  tooltipOptions?: TooltipContentProps;
} & React.ComponentProps<typeof Toggle>;

export const ToolbarButton = ({
  isActive,
  children,
  tooltip,
  className,
  tooltipOptions,
  ...props
}: ToolbarButtonProps) => {
  const toggleButton = (
    <Toggle className={cn({ "bg-accent": isActive }, className)} {...props}>
      {children}
    </Toggle>
  );

  if (!tooltip) {
    return toggleButton;
  }

  return (
    <Tooltip>
      <TooltipTrigger>{toggleButton}</TooltipTrigger>
      <TooltipContent {...tooltipOptions}>
        <div className="flex flex-col items-center text-center">{tooltip}</div>
      </TooltipContent>
    </Tooltip>
  );
};

ToolbarButton.displayName = "ToolbarButton";

export default ToolbarButton;
