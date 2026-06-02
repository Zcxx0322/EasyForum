"use client";

import { cn } from "@/lib/utils";

interface TagProps {
  children: React.ReactNode;
  variant?: "default" | "blue" | "green" | "red" | "yellow";
  size?: "sm" | "md";
  onClick?: () => void;
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
}

const variantClasses: Record<NonNullable<TagProps["variant"]>, string> = {
  default:
    "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300",
  blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  green:
    "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
  red: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
  yellow:
    "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300",
};

const sizeClasses: Record<NonNullable<TagProps["size"]>, string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
};

function Tag({
  children,
  variant = "default",
  size = "sm",
  onClick,
  removable = false,
  onRemove,
  className,
}: TagProps) {
  const isInteractive = !!onClick || removable;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium transition-colors",
        variantClasses[variant],
        sizeClasses[size],
        isInteractive && !onClick && "pr-1",
        isInteractive && !!onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {children}
      {removable && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="inline-flex h-4 w-4 items-center justify-center rounded-full opacity-60 transition-opacity hover:opacity-100 focus:outline-none"
          aria-label="移除"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </span>
  );
}

Tag.displayName = "Tag";

export { Tag };
export type { TagProps };
