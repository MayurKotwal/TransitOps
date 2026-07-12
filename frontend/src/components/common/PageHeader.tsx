import { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-app-border bg-white px-4 py-3 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs font-medium text-app-muted">TransitOps</p>
        <h1 className="text-lg font-semibold text-app-text">{title}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
