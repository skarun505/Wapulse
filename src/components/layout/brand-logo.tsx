"use client";

import { cn } from "@/lib/utils";

interface BrandLogoProps {
  collapsed?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ICON_SIZES = {
  sm: "h-7 w-7",
  md: "h-8 w-8",
  lg: "h-10 w-10",
};

const TEXT_SIZES = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
};

export function BrandLogo({
  collapsed = false,
  size = "md",
  className,
}: BrandLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm shadow-emerald-500/25 ring-1 ring-white/15",
          ICON_SIZES[size],
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-[62%] w-[62%]"
          aria-hidden="true"
        >
          <path
            d="M4.5 6.5C4.5 5.12 5.62 4 7 4H17C18.38 4 19.5 5.12 19.5 6.5V14.5C19.5 15.88 18.38 17 17 17H10.2L5.8 19.8C5.15 20.21 4.5 19.74 4.5 18.97V6.5Z"
            fill="white"
            fillOpacity="0.16"
            stroke="white"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 10.75H9.4L10.8 8L12.9 13.5L14.4 9.75L15.4 10.75H16.8"
            stroke="white"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span
            className={cn(
              "font-heading font-bold tracking-tight text-foreground truncate",
              TEXT_SIZES[size],
            )}
          >
            Wa<span className="text-primary">Pulse</span>
          </span>
        </div>
      )}
    </div>
  );
}
