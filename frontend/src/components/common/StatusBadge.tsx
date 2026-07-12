import { cn } from "@/utils/cn";

const palette: Record<string, string> = {
  AVAILABLE: "bg-app-success text-white",
  COMPLETED: "bg-app-success text-white",
  ON_TRIP: "bg-app-info text-white",
  DISPATCHED: "bg-app-info text-white",
  IN_SHOP: "bg-app-warning text-white",
  IN_PROGRESS: "bg-app-warning text-white",
  DRAFT: "bg-slate-500 text-white",
  OFF_DUTY: "bg-slate-500 text-white",
  RETIRED: "bg-app-danger text-white",
  SUSPENDED: "bg-app-danger text-white",
  CANCELLED: "bg-app-danger text-white",
  OPEN: "bg-app-warning text-white",
};

export function StatusBadge({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("inline-flex min-w-20 items-center justify-center rounded px-2.5 py-1 text-xs font-semibold", palette[value] ?? "bg-slate-100 text-slate-700", className)}>
      {value.replaceAll("_", " ")}
    </span>
  );
}
