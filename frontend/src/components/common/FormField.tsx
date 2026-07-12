import type { ReactNode } from "react";

export function FormField({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`group block space-y-1 transition-colors focus-within:text-primary ${className}`}>
      <span className="flex items-center gap-1 text-xs font-semibold text-app-muted transition-colors group-focus-within:text-primary"><span>{label}</span>{hint && <span className="font-normal text-app-muted/80">— {hint}</span>}</span>
      {children}
    </label>
  );
}
