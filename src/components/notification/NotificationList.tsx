import Link from "next/link";
import { cn, formatDate } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

export interface NotificationData {
  id: string;
  type: string;
  message: string;
  link: string | null;
  read: boolean;
  postId: string | null;
  createdAt: Date | string;
}

interface NotificationListProps {
  notifications: NotificationData[];
  className?: string;
}

// ── Notification type config ─────────────────────────────────────────────────

const NOTIFICATION_ICONS: Record<
  string,
  {
    icon: React.ReactNode;
    bgClass: string;
    textClass: string;
  }
> = {
  like: {
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
    ),
    bgClass: "bg-rose-100 dark:bg-rose-900/40",
    textClass: "text-rose-600 dark:text-rose-400",
  },
  comment: {
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z"
        />
      </svg>
    ),
    bgClass: "bg-blue-100 dark:bg-blue-900/40",
    textClass: "text-blue-600 dark:text-blue-400",
  },
  reply: {
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
        />
      </svg>
    ),
    bgClass: "bg-indigo-100 dark:bg-indigo-900/40",
    textClass: "text-indigo-600 dark:text-indigo-400",
  },
  favorite: {
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
        />
      </svg>
    ),
    bgClass: "bg-amber-100 dark:bg-amber-900/40",
    textClass: "text-amber-600 dark:text-amber-400",
  },
  follow: {
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
        />
      </svg>
    ),
    bgClass: "bg-green-100 dark:bg-green-900/40",
    textClass: "text-green-600 dark:text-green-400",
  },
  system: {
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
        />
      </svg>
    ),
    bgClass: "bg-zinc-100 dark:bg-zinc-800",
    textClass: "text-zinc-600 dark:text-zinc-400",
  },
};

const DEFAULT_ICON = NOTIFICATION_ICONS.system;

// ── NotificationList ─────────────────────────────────────────────────────────

export function NotificationList({
  notifications,
  className,
}: NotificationListProps) {
  if (!notifications || notifications.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center py-10 text-center",
          className
        )}
      >
        <svg
          className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mb-3"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
          />
        </svg>
        <p className="text-sm font-medium text-zinc-400 dark:text-zinc-500">
          暂无通知
        </p>
      </div>
    );
  }

  return (
    <div className={cn("divide-y divide-zinc-100 dark:divide-zinc-800", className)}>
      {notifications.map((notification) => {
        const config = NOTIFICATION_ICONS[notification.type] || DEFAULT_ICON;

        const content = (
          <div
            className={cn(
              "flex items-start gap-3 px-4 py-3 transition-colors",
              "hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
              !notification.read && "bg-blue-50/40 dark:bg-blue-950/20"
            )}
          >
            {/* Icon */}
            <span
              className={cn(
                "flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full",
                config.bgClass,
                config.textClass
              )}
            >
              {config.icon}
            </span>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "text-sm leading-relaxed",
                  notification.read
                    ? "text-zinc-600 dark:text-zinc-400"
                    : "text-zinc-900 dark:text-zinc-100 font-medium"
                )}
              >
                {notification.message}
              </p>
              <span className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 block">
                {formatDate(notification.createdAt)}
              </span>
            </div>

            {/* Unread indicator */}
            {!notification.read && (
              <span className="flex-shrink-0 mt-1.5 h-2 w-2 rounded-full bg-blue-500 dark:bg-blue-400" />
            )}
          </div>
        );

        if (notification.link) {
          return (
            <Link
              key={notification.id}
              href={notification.link}
              className="block"
            >
              {content}
            </Link>
          );
        }

        return <div key={notification.id}>{content}</div>;
      })}
    </div>
  );
}
