import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { DataOrigin } from "@/types";
import { OriginBadge } from "./OriginBadge";

interface PanelProps {
  title?: string;
  description?: string;
  origin?: DataOrigin;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/** Standard card used on every page: title row, optional data-origin badge, body. */
export function Panel({ title, description, origin, action, className, bodyClassName, children }: PanelProps) {
  return (
    <section className={cn("min-w-0 rounded-lg border bg-card text-card-foreground shadow-card", className)}>
      {(title || action || origin) && (
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 border-b px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title && <h2 className="text-sm font-semibold tracking-tight">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {origin && <OriginBadge origin={origin} />}
            {action}
          </div>
        </header>
      )}
      <div className={cn("p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
