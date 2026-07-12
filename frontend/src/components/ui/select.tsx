import * as React from "react";
import { cn } from "@/utils/cn";

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-erp border border-app-border bg-white px-3 text-sm text-app-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
