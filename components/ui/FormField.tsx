import { AlertCircle } from "lucide-react";

export function FormField({
  label,
  htmlFor,
  children,
  hint,
  error,
  currency,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  hint?: string;
  error?: string;
  currency?: boolean;
}) {
  return (
    <div className="form-control w-full">
      <label htmlFor={htmlFor} className="label py-1">
        <span className="label-text font-medium">{label}</span>
      </label>
      {currency ? (
        <label
          className={`input input-bordered input-md w-full flex items-center gap-2 focus-ring ${error ? "input-error" : ""}`}
        >
          <span className="text-base-content/50 font-medium">$</span>
          {children}
        </label>
      ) : (
        <div
          className={
            error
              ? "[&_input]:input-error [&_textarea]:textarea-error [&_select]:select-error"
              : ""
          }
        >
          {children}
        </div>
      )}
      {hint && !error && (
        <p className="text-xs text-base-content/60 mt-1">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-error mt-1 flex items-center gap-1">
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
