import { useMutation, useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { KpiCard } from "@/components/common/KpiCard";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dataService } from "@/services/dataService";
import { apiErrorMessage } from "@/utils/apiError";

export function ReportsPage() {
  const reports = useQuery({ queryKey: ["reports"], queryFn: dataService.reports });
  const exportCsv = useMutation({
    mutationFn: dataService.downloadVehicleUtilization,
    onSuccess: (response) => {
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "vehicle-utilization.csv";
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Vehicle utilization CSV downloaded");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "CSV export failed")),
  });
  const data = reports.data;

  return (
    <>
      <PageHeader title="Reports & Analytics">
        <Button onClick={() => exportCsv.mutate()} disabled={exportCsv.isPending}><Download className="h-4 w-4" /> CSV Export</Button>
      </PageHeader>
      <section className="space-y-4 p-4">
        {reports.isLoading ? <SkeletonBlock /> : reports.isError ? <p className="text-sm text-app-danger">Analytics could not be loaded. Please try again.</p> : <>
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
                {data?.monthlyRevenue.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={data.monthlyRevenue}><CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" /><XAxis dataKey="label" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} /><Tooltip /><Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer> : <p className="pt-24 text-center text-sm text-app-muted">No completed trips yet. Revenue will appear here once trips are completed.</p>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Top Costliest Vehicles</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {data?.topCostliestVehicles.length ? data.topCostliestVehicles.map((vehicle) => <div key={vehicle.vehicleName}><div className="mb-1 flex justify-between text-xs font-medium text-app-muted"><span>{vehicle.vehicleName}</span><span>₹{vehicle.cost.toLocaleString()}</span></div><div className="h-3 rounded bg-app-background"><div className="h-3 rounded bg-primary" style={{ width: `${(vehicle.cost / (data.topCostliestVehicles[0]?.cost || 1)) * 100}%` }} /></div></div>) : <p className="text-sm text-app-muted">No operating costs recorded yet.</p>}
              </CardContent>
            </Card>
          </div>
        </>}
      </section>
    </>
  );
}
