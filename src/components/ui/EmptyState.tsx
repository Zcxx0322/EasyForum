import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 text-center text-zinc-500 dark:text-zinc-400",
        className
      )}
    >
      {icon && (
        <div className="mb-4 text-zinc-300 dark:text-zinc-600">{icon}</div>
      )}
      <h3 className="text-base font-medium text-zinc-700 dark:text-zinc-300">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

EmptyState.displayName = "EmptyState";

export { EmptyState };
export type { EmptyStateProps };
