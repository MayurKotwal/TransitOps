import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/utils/cn";

export function KpiCard({ title, value, icon: Icon, tone = "info" }: { title: string; value: string | number; icon: LucideIcon; tone?: "info" | "success" | "warning" | "danger" }) {
  const color = {
    info: "border-l-app-info text-app-info",
    success: "border-l-app-success text-app-success",
    warning: "border-l-app-warning text-app-warning",
    danger: "border-l-app-danger text-app-danger",
  }[tone];
  return (
    <Card className={cn("border-l-4 p-4", color)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-app-muted">{title}</p>
          <p className="mt-2 text-2xl font-bold text-app-text">{value}</p>
        </div>
        <Icon className={cn("h-5 w-5", color.split(" ").at(-1))} />
      </div>
    </Card>
  );
}
