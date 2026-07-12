import { useQuery } from "@tanstack/react-query";
import { Activity, CarFront, CircleGauge, Fuel, Route, Users, Wrench } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DataTable } from "@/components/common/DataTable";
import { KpiCard } from "@/components/common/KpiCard";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Trip } from "@/types/transit";

export function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: dataService.dashboard });

  if (isLoading || !data) {
    return <div className="p-4"><SkeletonBlock lines={8} /></div>;
  }

  const distribution = Object.entries(data.vehicleStatusDistribution).map(([name, value]) => ({ name, value }));
  const colors = ["#28A745", "#3B82F6", "#F4A100", "#DC3545"];

  return (
    <>
      <PageHeader title="Dashboard">
        <Select className="w-36"><option>Vehicle Type: All</option></Select>
        <Select className="w-32"><option>Status: All</option></Select>
        <Select className="w-32"><option>Region: All</option></Select>
      </PageHeader>
      <section className="space-y-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
          <KpiCard title="Active Vehicles" value={data.activeVehicles} icon={CarFront} tone="info" />
          <KpiCard title="Available Vehicles" value={data.availableVehicles} icon={CircleGauge} tone="success" />
          <KpiCard title="Vehicles In Maintenance" value={data.vehiclesInMaintenance} icon={Wrench} tone="warning" />
          <KpiCard title="Active Trips" value={data.activeTrips} icon={Route} tone="info" />
          <KpiCard title="Pending Trips" value={data.pendingTrips} icon={Activity} tone="warning" />
          <KpiCard title="Drivers On Duty" value={data.driversOnDuty} icon={Users} tone="info" />
          <KpiCard title="Fleet Utilization" value={`${data.fleetUtilization}%`} icon={Fuel} tone="success" />
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardHeader><CardTitle>Recent Trips</CardTitle></CardHeader>
            <CardContent>
              <DataTable<Trip>
                data={data.recentTrips}
                columns={[
                  { key: "trip", header: "Trip", render: (row) => row.tripNumber },
                  { key: "vehicle", header: "Vehicle", render: (row) => row.vehicleName },
                  { key: "driver", header: "Driver", render: (row) => row.driverName },
                  { key: "status", header: "Status", render: (row) => <StatusBadge value={row.tripStatus} /> },
                  { key: "eta", header: "ETA", render: (row) => row.tripStatus === "DISPATCHED" ? "45 min" : "-" },
                ]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Vehicle Status</CardTitle></CardHeader>
            <CardContent className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78}>
                      {distribution.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {distribution.map((item, index) => (
                  <div key={item.name}>
                    <div className="mb-1 flex justify-between text-xs text-app-muted"><span>{item.name.replaceAll("_", " ")}</span><span>{item.value}</span></div>
                    <div className="h-2 rounded bg-app-background"><div className="h-2 rounded" style={{ width: `${Math.min(item.value, 100)}%`, background: colors[index % colors.length] }} /></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Fuel Trends</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.fuelTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#017E84" fill="#017E84" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Latest Maintenance</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.latestMaintenance.map((m) => ({ name: m.vehicleName, cost: Number(m.cost) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="cost" fill="#714B67" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
