import { useMemo, useState } from "react";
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
import type { Trip, VehicleStatus } from "@/types/transit";

const vehicleStatuses: VehicleStatus[] = ["AVAILABLE", "ON_TRIP", "IN_SHOP", "RETIRED"];

export function DashboardPage() {
  const [vehicleType, setVehicleType] = useState("ALL");
  const [vehicleStatus, setVehicleStatus] = useState("ALL");
  const [tripStatus, setTripStatus] = useState("ALL");
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: dataService.dashboard });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });
  const trips = useQuery({ queryKey: ["trips"], queryFn: dataService.trips });
  const fuelLogs = useQuery({ queryKey: ["fuel"], queryFn: dataService.fuelLogs });

  const view = useMemo(() => {
    const filteredVehicles = (vehicles.data ?? []).filter((vehicle) =>
      (vehicleType === "ALL" || vehicle.vehicleType === vehicleType) &&
      (vehicleStatus === "ALL" || vehicle.vehicleStatus === vehicleStatus),
    );
    const vehicleIds = new Set(filteredVehicles.map((vehicle) => vehicle.id));
    const filteredTrips = (trips.data ?? []).filter((trip) =>
      vehicleIds.has(trip.vehicleId) && (tripStatus === "ALL" || trip.tripStatus === tripStatus),
    );
    const activeVehicles = filteredVehicles.filter((vehicle) => vehicle.vehicleStatus !== "RETIRED");
    const activeTrips = filteredTrips.filter((trip) => trip.tripStatus === "DISPATCHED");
    const distribution = vehicleStatuses.map((status) => ({ name: status, value: filteredVehicles.filter((vehicle) => vehicle.vehicleStatus === status).length }));
    const maintenance = (dashboard.data?.latestMaintenance ?? []).filter((record) => vehicleIds.has(record.vehicleId));
    const fuelTrends = (fuelLogs.data ?? []).filter((log) => vehicleIds.has(log.vehicleId)).slice(0, 8).reverse().map((log) => ({ label: log.date, value: log.fuelCost }));
    return {
      trips: filteredTrips.slice(0, 8), maintenance, distribution, fuelTrends,
      activeVehicles: activeVehicles.length,
      availableVehicles: filteredVehicles.filter((vehicle) => vehicle.vehicleStatus === "AVAILABLE").length,
      vehiclesInMaintenance: filteredVehicles.filter((vehicle) => vehicle.vehicleStatus === "IN_SHOP").length,
      activeTrips: activeTrips.length,
      pendingTrips: filteredTrips.filter((trip) => trip.tripStatus === "DRAFT").length,
      driversOnDuty: new Set(activeTrips.map((trip) => trip.driverId)).size,
      utilization: activeVehicles.length ? Math.round((activeTrips.length / activeVehicles.length) * 1000) / 10 : 0,
    };
  }, [dashboard.data, fuelLogs.data, tripStatus, trips.data, vehicleStatus, vehicleType, vehicles.data]);

  if (dashboard.isLoading || vehicles.isLoading || trips.isLoading) return <div className="p-4"><SkeletonBlock lines={8} /></div>;
  const colors = ["#28A745", "#3B82F6", "#F4A100", "#DC3545"];

  return <>
    <PageHeader title="Dashboard">
      <Select className="w-36" value={vehicleType} onChange={(event) => setVehicleType(event.target.value)}><option value="ALL">Vehicle Type: All</option><option value="VAN">Van</option><option value="TRUCK">Truck</option><option value="MINI_TRUCK">Mini Truck</option><option value="BUS">Bus</option></Select>
      <Select className="w-32" value={vehicleStatus} onChange={(event) => setVehicleStatus(event.target.value)}><option value="ALL">Status: All</option>{vehicleStatuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</Select>
      <Select className="w-36" value={tripStatus} onChange={(event) => setTripStatus(event.target.value)}><option value="ALL">Trip Status: All</option><option value="DRAFT">Draft</option><option value="DISPATCHED">Dispatched</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></Select>
    </PageHeader>
    <section className="space-y-4 p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7"><KpiCard title="Active Vehicles" value={view.activeVehicles} icon={CarFront} tone="info" /><KpiCard title="Available Vehicles" value={view.availableVehicles} icon={CircleGauge} tone="success" /><KpiCard title="Vehicles In Maintenance" value={view.vehiclesInMaintenance} icon={Wrench} tone="warning" /><KpiCard title="Active Trips" value={view.activeTrips} icon={Route} tone="info" /><KpiCard title="Pending Trips" value={view.pendingTrips} icon={Activity} tone="warning" /><KpiCard title="Drivers On Duty" value={view.driversOnDuty} icon={Users} tone="info" /><KpiCard title="Fleet Utilization" value={`${view.utilization}%`} icon={Fuel} tone="success" /></div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]"><Card><CardHeader><CardTitle>Recent Trips</CardTitle></CardHeader><CardContent><DataTable<Trip> data={view.trips} columns={[{ key: "trip", header: "Trip", render: (row) => row.tripNumber }, { key: "vehicle", header: "Vehicle", render: (row) => row.vehicleName }, { key: "driver", header: "Driver", render: (row) => row.driverName }, { key: "status", header: "Status", render: (row) => <StatusBadge value={row.tripStatus} /> }, { key: "eta", header: "ETA", render: (row) => row.tripStatus === "DISPATCHED" ? "45 min" : "-" }]} /></CardContent></Card><Card><CardHeader><CardTitle>Vehicle Status</CardTitle></CardHeader><CardContent className="grid gap-5 md:grid-cols-2 xl:grid-cols-1"><div className="h-52"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={view.distribution} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78}>{view.distribution.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="space-y-3">{view.distribution.map((item, index) => <div key={item.name}><div className="mb-1 flex justify-between text-xs text-app-muted"><span>{item.name.replaceAll("_", " ")}</span><span>{item.value}</span></div><div className="h-2 rounded bg-app-background"><div className="h-2 rounded" style={{ width: `${view.activeVehicles ? (item.value / view.activeVehicles) * 100 : 0}%`, background: colors[index % colors.length] }} /></div></div>)}</div></CardContent></Card></div>
      <div className="grid gap-4 xl:grid-cols-2"><Card><CardHeader><CardTitle>Fuel Trends</CardTitle></CardHeader><CardContent className="h-64"><ResponsiveContainer width="100%" height="100%"><AreaChart data={view.fuelTrends}><CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" /><XAxis dataKey="label" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} /><Tooltip /><Area type="monotone" dataKey="value" stroke="#017E84" fill="#017E84" fillOpacity={0.18} /></AreaChart></ResponsiveContainer></CardContent></Card><Card><CardHeader><CardTitle>Latest Maintenance</CardTitle></CardHeader><CardContent className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={view.maintenance.map((record) => ({ name: record.vehicleName, cost: Number(record.cost) }))}><CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} /><Tooltip /><Bar dataKey="cost" fill="#714B67" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></CardContent></Card></div>
    </section>
  </>;
}
