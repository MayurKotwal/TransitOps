import type { Dashboard, Driver, Expense, FuelLog, Maintenance, ReportSummary, RolePermission, Trip, Vehicle } from "@/types/transit";

const today = new Date().toISOString().slice(0, 10);

export const vehicles: Vehicle[] = [
  { id: 1, registrationNumber: "GA-01-TR-0421", vehicleName: "Van-05", model: "Transit 2024", manufacturer: "Tata Motors", vehicleType: "VAN", fuelType: "DIESEL", capacity: 500, acquisitionCost: 650000, currentOdometer: 43000, purchaseDate: "2024-01-10", insuranceExpiry: "2027-02-01", fitnessExpiry: "2027-04-01", registrationExpiry: "2029-01-10", vehicleStatus: "AVAILABLE" },
  { id: 2, registrationNumber: "GJ-20-TR-8191", vehicleName: "Truck-12", model: "Hauler X", manufacturer: "Ashok Leyland", vehicleType: "TRUCK", fuelType: "DIESEL", capacity: 5000, acquisitionCost: 2450000, currentOdometer: 183000, purchaseDate: "2022-06-18", insuranceExpiry: "2027-03-14", fitnessExpiry: "2027-06-18", registrationExpiry: "2030-06-18", vehicleStatus: "ON_TRIP" },
  { id: 3, registrationNumber: "KA-04-AL-0707", vehicleName: "Alex-03", model: "Mini Pro", manufacturer: "Mahindra", vehicleType: "MINI_TRUCK", fuelType: "CNG", capacity: 1000, acquisitionCost: 690000, currentOdometer: 66000, purchaseDate: "2023-03-08", insuranceExpiry: "2026-11-15", fitnessExpiry: "2027-01-04", registrationExpiry: "2028-03-08", vehicleStatus: "IN_SHOP" },
  { id: 4, registrationNumber: "DL-01-BO-09", vehicleName: "Van-09", model: "City Van", manufacturer: "Tata Motors", vehicleType: "VAN", fuelType: "PETROL", capacity: 750, acquisitionCost: 540000, currentOdometer: 24900, purchaseDate: "2024-08-24", insuranceExpiry: "2027-05-20", fitnessExpiry: "2027-05-20", registrationExpiry: "2029-08-24", vehicleStatus: "RETIRED" },
];

export const drivers: Driver[] = [
  { id: 1, name: "Alex", email: "alex@drivers.transitops.in", phone: "+91-9840000001", licenseNumber: "DL-MH-315", licenseCategory: "LMV", licenseExpiry: "2027-12-01", address: "Depot Lane 1", emergencyContact: "+91-9740000001", safetyScore: 96, experience: 8, joiningDate: "2021-05-12", driverStatus: "AVAILABLE" },
  { id: 2, name: "Zara", email: "zara@drivers.transitops.in", phone: "+91-9840000002", licenseNumber: "DL-PN-410", licenseCategory: "HMV", licenseExpiry: "2028-05-09", address: "Depot Lane 2", emergencyContact: "+91-9740000002", safetyScore: 87, experience: 5, joiningDate: "2022-04-09", driverStatus: "SUSPENDED" },
  { id: 3, name: "Priya", email: "priya@drivers.transitops.in", phone: "+91-9840000003", licenseNumber: "DL-FD-031", licenseCategory: "LMV", licenseExpiry: "2027-09-30", address: "Depot Lane 3", emergencyContact: "+91-9740000003", safetyScore: 91, experience: 6, joiningDate: "2020-08-14", driverStatus: "ON_TRIP" },
  { id: 4, name: "Suresh", email: "suresh@drivers.transitops.in", phone: "+91-9840000004", licenseNumber: "DL-ODH-6", licenseCategory: "HMV", licenseExpiry: "2026-10-04", address: "Depot Lane 4", emergencyContact: "+91-9740000004", safetyScore: 79, experience: 3, joiningDate: "2023-03-21", driverStatus: "OFF_DUTY" },
];

export const trips: Trip[] = [
  { id: 1, tripNumber: "TR001", source: "Guwahati Depot", destination: "Bombay Hub", vehicleId: 1, vehicleName: "Van-05", vehicleRegistrationNumber: "GA-01-TR-0421", driverId: 1, driverName: "Alex", cargoWeight: 450, plannedDistance: 45, estimatedRevenue: 9000, tripStatus: "DISPATCHED", dispatchTime: today },
  { id: 2, tripNumber: "TR002", source: "Vatva Industrial Area", destination: "Surat Warehouse", vehicleId: 2, vehicleName: "Truck-12", vehicleRegistrationNumber: "GJ-20-TR-8191", driverId: 3, driverName: "Priya", cargoWeight: 3200, plannedDistance: 180, actualDistance: 186, estimatedRevenue: 32000, fuelConsumed: 56, tripStatus: "COMPLETED", completionTime: today },
  { id: 3, tripNumber: "TR006", source: "Hazira", destination: "Khed Depot", vehicleId: 3, vehicleName: "Alex-03", vehicleRegistrationNumber: "KA-04-AL-0707", driverId: 2, driverName: "Zara", cargoWeight: 700, plannedDistance: 65, estimatedRevenue: 12000, tripStatus: "CANCELLED" },
];

export const maintenance: Maintenance[] = [
  { id: 1, vehicleId: 1, vehicleName: "Van-05", vehicleRegistrationNumber: "GA-01-TR-0421", maintenanceType: "OIL_CHANGE", description: "Oil Change", workshop: "Prime Auto", cost: 2500, maintenanceStatus: "IN_PROGRESS", scheduledDate: today },
  { id: 2, vehicleId: 2, vehicleName: "Truck-12", vehicleRegistrationNumber: "GJ-20-TR-8191", maintenanceType: "ENGINE_REPAIR", description: "Engine Repair", workshop: "FleetWorks", cost: 19000, maintenanceStatus: "COMPLETED", scheduledDate: today, completedDate: today },
  { id: 3, vehicleId: 3, vehicleName: "Alex-03", vehicleRegistrationNumber: "KA-04-AL-0707", maintenanceType: "TYRE_REPLACE", description: "Tyre Replace", workshop: "FleetWorks", cost: 6200, maintenanceStatus: "IN_PROGRESS", scheduledDate: today },
];

export const fuelLogs: FuelLog[] = [
  { id: 1, vehicleId: 1, vehicleName: "Van-05", fuelQuantity: 42, fuelCost: 3500, fuelStation: "HP Fleet Pump", currentOdometer: 43100, date: today },
  { id: 2, vehicleId: 2, vehicleName: "Truck-12", fuelQuantity: 110, fuelCost: 9700, fuelStation: "IndianOil Transit", currentOdometer: 183300, date: today },
  { id: 3, vehicleId: 3, vehicleName: "Alex-03", fuelQuantity: 29, fuelCost: 2050, fuelStation: "BPCL Yard", currentOdometer: 66100, date: today },
];

export const expenses: Expense[] = [
  { id: 1, vehicleId: 1, vehicleName: "Van-05", expenseType: "TOLL", amount: 120, description: "Expressway toll", date: today },
  { id: 2, vehicleId: 2, vehicleName: "Truck-12", expenseType: "PERMIT", amount: 1900, description: "State permit", date: today },
  { id: 3, vehicleId: 3, vehicleName: "Alex-03", expenseType: "PARKING", amount: 350, description: "Yard parking", date: today },
];

export const dashboard: Dashboard = {
  activeVehicles: 53,
  availableVehicles: 42,
  vehiclesInMaintenance: 5,
  activeTrips: 18,
  pendingTrips: 9,
  driversOnDuty: 26,
  fleetUtilization: 87,
  fuelCost: 34070,
  maintenanceCost: 27600,
  recentTrips: trips,
  latestMaintenance: maintenance,
  vehicleStatusDistribution: { AVAILABLE: 42, ON_TRIP: 18, IN_SHOP: 5, RETIRED: 3 },
  fuelTrends: [
    { label: "Mon", value: 4200 },
    { label: "Tue", value: 5100 },
    { label: "Wed", value: 4800 },
    { label: "Thu", value: 6200 },
    { label: "Fri", value: 5700 },
    { label: "Sat", value: 7600 },
    { label: "Sun", value: 6900 },
  ],
};

export const reportSummary: ReportSummary = {
  fuelEfficiency: 8.4,
  fleetUtilization: 87,
  operationalCost: 34070,
  vehicleRoi: 14.2,
};

export const permissions: RolePermission[] = [
  { id: 1, roleId: 1, roleName: "Fleet Manager", moduleKey: "FLEET", canView: true, canCreate: true, canUpdate: true, canDelete: false, canExport: true },
  { id: 2, roleId: 2, roleName: "Dispatcher", moduleKey: "TRIPS", canView: true, canCreate: true, canUpdate: true, canDelete: false, canExport: false },
  { id: 3, roleId: 3, roleName: "Safety Officer", moduleKey: "DRIVERS", canView: true, canCreate: false, canUpdate: true, canDelete: false, canExport: false },
  { id: 4, roleId: 4, roleName: "Financial Analyst", moduleKey: "ANALYTICS", canView: true, canCreate: false, canUpdate: false, canDelete: false, canExport: true },
];
