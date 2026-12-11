import type { ReactNode } from "react";
import { Compass } from "lucide-react";
import { surfaceMuted } from "@/lib/styles";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={`${surfaceMuted} flex flex-col items-center justify-center px-6 py-14 text-center ${className ?? ""}`}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-steel/25 bg-panel text-steel">
        {icon ?? <Compass className="h-6 w-6" />}
      </div>
      <h3 className="font-display text-2xl font-medium text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
