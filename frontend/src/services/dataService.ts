import { toast } from "sonner";
import { api, unwrap } from "@/services/api";
import * as mock from "@/services/mockData";
import type { Dashboard, Driver, Expense, FuelLog, Maintenance, ReportSummary, RolePermission, Trip, Vehicle } from "@/types/transit";

async function withFallback<T>(request: Promise<T>, fallback: T): Promise<T> {
  try {
    return await request;
  } catch {
    toast.info("Using demo data until the API is reachable.");
    return fallback;
  }
}

export const dataService = {
  dashboard: () => withFallback(unwrap<Dashboard>(api.get("/api/dashboard")), mock.dashboard),
  vehicles: () => withFallback(unwrap<Vehicle[]>(api.get("/api/vehicles")), mock.vehicles),
  drivers: () => withFallback(unwrap<Driver[]>(api.get("/api/drivers")), mock.drivers),
  trips: () => withFallback(unwrap<Trip[]>(api.get("/api/trips")), mock.trips),
  maintenance: () => withFallback(unwrap<Maintenance[]>(api.get("/api/maintenance")), mock.maintenance),
  fuelLogs: () => withFallback(unwrap<FuelLog[]>(api.get("/api/fuel")), mock.fuelLogs),
  expenses: () => withFallback(unwrap<Expense[]>(api.get("/api/expenses")), mock.expenses),
  reports: () => withFallback(unwrap<ReportSummary>(api.get("/api/reports")), mock.reportSummary),
  permissions: () => withFallback(unwrap<RolePermission[]>(api.get("/api/settings/permissions")), mock.permissions),
};
