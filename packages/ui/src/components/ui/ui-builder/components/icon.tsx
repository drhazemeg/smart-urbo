// components/ui/icon.tsx
import { cn } from "@smarts/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import dynamicIconImports from "lucide-react/dynamicIconImports";
import * as React from "react";
import { lazy } from "react";
export type LucideIconName = keyof typeof dynamicIconImports;

const iconVariants = cva("inline-flex shrink-0", {
  variants: {
    size: {
      xs: "h-3 w-3",
      sm: "h-4 w-4",
      md: "h-5 w-5",
      lg: "h-6 w-6",
      xl: "h-8 w-8",
      "2xl": "h-10 w-10",
      "3xl": "h-12 w-12",
    },
    color: {
      accent: "text-accent",
      accentForeground: "text-accent-foreground",
      primary: "text-primary",
      primaryForeground: "text-primary-foreground",
      secondary: "text-secondary",
      secondaryForeground: "text-secondary-foreground",
      destructive: "text-destructive",
      destructiveForeground: "text-destructive-foreground",
      muted: "text-muted",
      mutedForeground: "text-muted-foreground",
      background: "text-background",
      foreground: "text-foreground",
      current: "text-current",
      inherit: "text-inherit",
    },
    rotate: {
      none: "rotate-0",
      "90": "rotate-90",
      "180": "rotate-180",
      "270": "rotate-270",
    },
    animation: {
      none: "",
      spin: "animate-spin",
      pulse: "animate-pulse",
      bounce: "animate-bounce",
    },
  },
  defaultVariants: {
    size: "md",
    color: "current",
    rotate: "none",
    animation: "none",
  },
});

export type IconProps = {
  iconName: LucideIconName;
  ref?: React.Ref<SVGSVGElement>;
} & Omit<React.SVGAttributes<SVGSVGElement>, "color" | "ref" | "rotate"> &
  VariantProps<typeof iconVariants>;

/**
 * Icon component that supports all Lucide icons
 * Used in TanStack app (non-Next.js environment)
 */
const Icon = ({
  className,
  iconName,
  size,
  color,
  rotate,
  animation,
  ref,
  ...props
}: IconProps & { ref?: React.RefObject<SVGSVGElement | null> }) => {
  const IconComponent = React.useMemo(() => lazy(dynamicIconImports[iconName]), [iconName]);

  return (
    <React.Suspense
      fallback={<div className={cn(iconVariants({ size, color, rotate, animation, className }))} />}
    >
      <IconComponent
        aria-hidden="true"
        className={cn(iconVariants({ size, color, rotate, animation, className }))}
        ref={ref}
        {...props}
      />
    </React.Suspense>
  );
};

Icon.displayName = "Icon";

// Helper component for consistent icon sizing with labels
export const IconWithText = ({
  icon,
  children,
  iconPosition = "left",
  gap = "gap-2",
  iconSize = "sm",
  className,
  ref,
}: {
  icon: LucideIconName;
  children: React.ReactNode;
  iconPosition?: "left" | "right";
  gap?: "gap-1" | "gap-2" | "gap-3";
  iconSize?: IconProps["size"];
  className?: string;
  ref?: React.RefObject<HTMLSpanElement | null>;
}) => {
  const iconElement = <Icon iconName={icon} size={iconSize} />;

  return (
    <span className={cn("inline-flex items-center", gap, className)} ref={ref}>
      {iconPosition === "left" && iconElement}
      {children}
      {iconPosition === "right" && iconElement}
    </span>
  );
};

IconWithText.displayName = "IconWithText";

// Export all icon names for type safety
export const iconNames = Object.keys(dynamicIconImports) as LucideIconName[];

export { Icon };

// Export types
export type IconVariantProps = VariantProps<typeof iconVariants>;

// Export the icon variants for use in other components
export { iconVariants };
