import { Music2 } from "lucide-react";

export function EmptyState({
  message,
  action,
  compact = false,
}: {
  message: string;
  action?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`app-card ${compact ? "" : "shadow-md"}`}>
      <div
        className={`card-body items-center text-center ${compact ? "py-8" : "py-12"}`}
      >
        <div className="rounded-full bg-primary/10 p-5 empty-icon-pulse">
          <Music2 className="h-10 w-10 text-primary" aria-hidden />
        </div>
        <p className="text-base-content/80 max-w-md mt-4 leading-relaxed">
          {message}
        </p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}
