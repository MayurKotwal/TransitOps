import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KpiCard } from "@/components/common/KpiCard";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dataService } from "@/services/dataService";

export function ReportsPage() {
  const { data } = useQuery({ queryKey: ["reports"], queryFn: dataService.reports });
  const chart = [
    { label: "Mon", value: 16 },
    { label: "Tue", value: 21 },
    { label: "Wed", value: 19 },
    { label: "Thu", value: 27 },
    { label: "Fri", value: 25 },
    { label: "Sat", value: 34 },
    { label: "Sun", value: 30 },
  ];

  return (
    <>
      <PageHeader title="Reports & Analytics">
        <a href="/api/reports/vehicle-utilization.csv"><Button><Download className="h-4 w-4" /> CSV Export</Button></a>
      </PageHeader>
      <section className="space-y-4 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <KpiCard title="Fuel Efficiency" value={`${data?.fuelEfficiency ?? 0} km/l`} icon={Download} tone="info" />
          <KpiCard title="Fleet Utilization" value={`${data?.fleetUtilization ?? 0}%`} icon={Download} tone="success" />
          <KpiCard title="Operational Cost" value={`₹${(data?.operationalCost ?? 0).toLocaleString()}`} icon={Download} tone="warning" />
          <KpiCard title="Vehicle ROI" value={`${data?.vehicleRoi ?? 0}%`} icon={Download} tone="success" />
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
          <Card>
            <CardHeader><CardTitle>Monthly Revenue</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Top Costliest Vehicles</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[["Truck-12", 96, "#DC3545"], ["Alex-03", 52, "#F4A100"], ["Van-05", 28, "#3B82F6"]].map(([name, width, color]) => (
                <div key={name as string}>
                  <div className="mb-1 text-xs font-medium text-app-muted">{name}</div>
                  <div className="h-3 rounded bg-app-background"><div className="h-3 rounded" style={{ width: `${width}%`, background: color as string }} /></div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
