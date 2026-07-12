import { api, unwrap } from "@/services/api";
import type { Dashboard, Driver, Expense, FuelLog, Maintenance, ReportSummary, RolePermission, Trip, Vehicle } from "@/types/transit";

export type VehiclePayload = Omit<Vehicle, "id">;
export type DriverPayload = Omit<Driver, "id">;
export type TripPayload = {
  source: string;
  destination: string;
  vehicleId: number;
  driverId: number;
  cargoWeight: number;
  plannedDistance: number;
  estimatedRevenue: number;
};
export type TripCompletePayload = {
  actualDistance: number;
  finalOdometer: number;
  fuelConsumed: number;
};
export type MaintenancePayload = {
  vehicleId: number;
  maintenanceType: string;
  description: string;
  workshop: string;
  cost: number;
  maintenanceStatus: string;
  scheduledDate: string;
  completedDate?: string;
};
export type FuelLogPayload = {
  vehicleId: number;
  tripId?: number;
  fuelQuantity: number;
  fuelCost: number;
  fuelStation: string;
  currentOdometer: number;
  date: string;
  remarks?: string;
};
export type ExpensePayload = {
  vehicleId: number;
  tripId?: number;
  expenseType: string;
  amount: number;
  description: string;
  date: string;
};

export const dataService = {
  dashboard: () => unwrap<Dashboard>(api.get("/api/dashboard")),
  vehicles: () => unwrap<Vehicle[]>(api.get("/api/vehicles")),
  createVehicle: (payload: VehiclePayload) => unwrap<Vehicle>(api.post("/api/vehicles", payload)),
  updateVehicle: (id: number, payload: VehiclePayload) => unwrap<Vehicle>(api.put(`/api/vehicles/${id}`, payload)),
  retireVehicle: (id: number) => unwrap<void>(api.delete(`/api/vehicles/${id}/retire`)),

  drivers: () => unwrap<Driver[]>(api.get("/api/drivers")),
  createDriver: (payload: DriverPayload) => unwrap<Driver>(api.post("/api/drivers", payload)),
  updateDriver: (id: number, payload: DriverPayload) => unwrap<Driver>(api.put(`/api/drivers/${id}`, payload)),
  deleteDriver: (id: number) => unwrap<void>(api.delete(`/api/drivers/${id}`)),

  trips: () => unwrap<Trip[]>(api.get("/api/trips")),
  createTrip: (payload: TripPayload) => unwrap<Trip>(api.post("/api/trips", payload)),
  dispatchTrip: (id: number) => unwrap<Trip>(api.post(`/api/trips/${id}/dispatch`)),
  completeTrip: (id: number, payload: TripCompletePayload) => unwrap<Trip>(api.post(`/api/trips/${id}/complete`, payload)),
  cancelTrip: (id: number) => unwrap<Trip>(api.post(`/api/trips/${id}/cancel`)),

  maintenance: () => unwrap<Maintenance[]>(api.get("/api/maintenance")),
  createMaintenance: (payload: MaintenancePayload) => unwrap<Maintenance>(api.post("/api/maintenance", payload)),
  closeMaintenance: (id: number) => unwrap<Maintenance>(api.post(`/api/maintenance/${id}/close`)),

  fuelLogs: () => unwrap<FuelLog[]>(api.get("/api/fuel")),
  createFuelLog: (payload: FuelLogPayload) => unwrap<FuelLog>(api.post("/api/fuel", payload)),

  expenses: () => unwrap<Expense[]>(api.get("/api/expenses")),
  createExpense: (payload: ExpensePayload) => unwrap<Expense>(api.post("/api/expenses", payload)),

  reports: () => unwrap<ReportSummary>(api.get("/api/reports")),
  downloadVehicleUtilization: () => api.get("/api/reports/vehicle-utilization.csv", { responseType: "blob" }),
  permissions: () => unwrap<RolePermission[]>(api.get("/api/settings/permissions")),
  updatePermission: (payload: Omit<RolePermission, "id" | "roleName">) => unwrap<RolePermission>(api.put("/api/settings/permissions", payload)),
};
