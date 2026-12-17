"use client";

import {
  BellIcon,
  CheckCheckIcon,
  ClipboardCheckIcon,
  ClockIcon,
  GraduationCapIcon,
  MegaphoneIcon,
  SettingsIcon,
  WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { headerControlBorder } from "@/components/layout/header-control";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { notificationsAsOf } from "@/mocks/notification.mock";
import { useNotifications } from "../hooks/use-notifications";
import type { AppNotification, NotificationKind } from "../types/notification";
import { formatNotificationTime, isSameDay } from "../utils/notification-time";

const kindStyles: Record<NotificationKind, { icon: React.ReactNode; className: string }> = {
  approval: { icon: <ClipboardCheckIcon />, className: "bg-primary/10 text-primary" },
  announcement: {
    icon: <MegaphoneIcon />,
    className: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  learning: {
    icon: <GraduationCapIcon />,
    className: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  finance: {
    icon: <WalletIcon />,
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  attendance: {
    icon: <ClockIcon />,
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  system: { icon: <SettingsIcon />, className: "bg-muted text-muted-foreground" },
};

type Filter = "all" | "unread";

function NotificationRow({
  item,
  onSelect,
}: {
  item: AppNotification;
  onSelect: (id: string) => void;
}) {
  const kind = kindStyles[item.kind];

  return (
    <li>
      <Link
        href={item.href}
        onClick={() => onSelect(item.id)}
        className="flex gap-3 rounded-md px-3 py-2.5 outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4",
            kind.className,
          )}
        >
          {kind.icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 text-sm leading-snug",
                item.read ? "text-foreground/80" : "font-medium text-foreground",
              )}
            >
              {item.title}
            </span>
            {!item.read && (
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                <span className="sr-only">Unread</span>
              </span>
            )}
          </span>
          <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
            {item.description}
          </span>
          <span className="mt-1 block text-[0.6875rem] text-muted-foreground">
            {item.module} · {formatNotificationTime(item.createdAt, notificationsAsOf)}
          </span>
        </span>
      </Link>
    </li>
  );
}

function NotificationGroup({
  label,
  items,
  onSelect,
}: {
  label: string;
  items: AppNotification[];
  onSelect: (id: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-label={label} className="py-1">
      <h3 className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{label}</h3>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => (
          <NotificationRow key={item.id} item={item} onSelect={onSelect} />
        ))}
      </ul>
    </section>
  );
}

/** Tombol lonceng di header + panel daftar notifikasi. */
export function NotificationCenter() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  // Fokus awal ke judul panel, bukan tab pertama (hindari ring fokus saat dibuka).
  const titleRef = useRef<HTMLHeadingElement>(null);

  const visible =
    filter === "unread" ? notifications.filter((item) => !item.read) : notifications;
  const today = visible.filter((item) => isSameDay(item.createdAt, notificationsAsOf));
  const earlier = visible.filter((item) => !isSameDay(item.createdAt, notificationsAsOf));
  const badge = unreadCount > 99 ? "99+" : String(unreadCount);

  function select(id: string) {
    markRead(id);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={cn("relative", headerControlBorder)}
            aria-label={
              unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"
            }
            title="Notifications"
          />
        }
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-destructive px-[3px] text-[0.5625rem] leading-none font-semibold text-white tabular-nums ring-[1.5px] ring-(--header-surface)"
          >
            {badge}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        initialFocus={titleRef}
        className="w-[min(24rem,calc(100vw-1rem))] gap-0 p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b px-4 pt-3">
          <div className="flex flex-col gap-2">
            <h2 ref={titleRef} tabIndex={-1} className="text-sm font-semibold outline-none">
              Notifications
            </h2>
            <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
              <TabsList variant="line" className="h-8 p-0">
                <TabsTrigger value="all" className="px-1">
                  All
                </TabsTrigger>
                <TabsTrigger value="unread" className="gap-1.5 px-1">
                  Unread
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-muted px-1.5 text-[0.6875rem] tabular-nums text-muted-foreground">
                      {unreadCount}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="self-start text-xs"
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            <CheckCheckIcon />
            Mark all as read
          </Button>
        </div>

        <div className="max-h-[min(28rem,calc(100dvh-8rem))] overflow-y-auto overscroll-contain px-1 pb-1">
          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <CheckCheckIcon className="size-5" />
              </span>
              <p className="text-sm font-medium">You&apos;re all caught up</p>
              <p className="text-xs text-muted-foreground">
                New approvals, reminders, and announcements will show up here.
              </p>
            </div>
          ) : (
            <>
              <NotificationGroup label="Today" items={today} onSelect={select} />
              <NotificationGroup label="Earlier" items={earlier} onSelect={select} />
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
