export type VehicleStatus = "AVAILABLE" | "ON_TRIP" | "IN_SHOP" | "RETIRED";
export type DriverStatus = "AVAILABLE" | "ON_TRIP" | "OFF_DUTY" | "SUSPENDED";
export type TripStatus = "DRAFT" | "DISPATCHED" | "COMPLETED" | "CANCELLED";

export type Vehicle = {
  id: number;
  registrationNumber: string;
  vehicleName: string;
  model: string;
  manufacturer: string;
  vehicleType: "VAN" | "TRUCK" | "MINI_TRUCK" | "BUS";
  fuelType: "DIESEL" | "PETROL" | "CNG" | "ELECTRIC";
  capacity: number;
  acquisitionCost: number;
  currentOdometer: number;
  purchaseDate: string;
  insuranceExpiry: string;
  fitnessExpiry: string;
  registrationExpiry: string;
  vehicleStatus: VehicleStatus;
  imageUrl?: string;
};

export type Driver = {
  id: number;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiry: string;
  address: string;
  emergencyContact: string;
  safetyScore: number;
  experience: number;
  joiningDate: string;
  driverStatus: DriverStatus;
  profilePhotoUrl?: string;
};

export type Trip = {
  id: number;
  tripNumber: string;
  source: string;
  destination: string;
  vehicleId: number;
  vehicleName: string;
  vehicleRegistrationNumber: string;
  driverId: number;
  driverName: string;
  cargoWeight: number;
  plannedDistance: number;
  actualDistance?: number;
  estimatedRevenue: number;
  fuelConsumed?: number;
  dispatchTime?: string;
  completionTime?: string;
  tripStatus: TripStatus;
};

export type Maintenance = {
  id: number;
  vehicleId: number;
  vehicleName: string;
  vehicleRegistrationNumber: string;
  maintenanceType: string;
  description: string;
  workshop: string;
  cost: number;
  maintenanceStatus: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  scheduledDate: string;
  completedDate?: string;
};

export type FuelLog = {
  id: number;
  vehicleId: number;
  vehicleName: string;
  tripId?: number;
  tripNumber?: string;
  fuelQuantity: number;
  fuelCost: number;
  fuelStation: string;
  currentOdometer: number;
  date: string;
  remarks?: string;
};

export type Expense = {
  id: number;
  vehicleId: number;
  vehicleName: string;
  tripId?: number;
  tripNumber?: string;
  expenseType: string;
  amount: number;
  description: string;
  date: string;
};

export type Dashboard = {
  activeVehicles: number;
  availableVehicles: number;
  vehiclesInMaintenance: number;
  activeTrips: number;
  pendingTrips: number;
  driversOnDuty: number;
  fleetUtilization: number;
  fuelCost: number;
  maintenanceCost: number;
  recentTrips: Trip[];
  latestMaintenance: Maintenance[];
  vehicleStatusDistribution: Record<string, number>;
  fuelTrends: { label: string; value: number }[];
};

export type ReportSummary = {
  fuelEfficiency: number;
  fleetUtilization: number;
  operationalCost: number;
  vehicleRoi: number;
  monthlyRevenue: { label: string; value: number }[];
  topCostliestVehicles: { vehicleName: string; cost: number }[];
};

export type RolePermission = {
  id: number;
  roleId: number;
  roleName: string;
  moduleKey: string;
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canExport: boolean;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
};
