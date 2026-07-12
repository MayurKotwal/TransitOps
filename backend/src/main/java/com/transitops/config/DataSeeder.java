package com.transitops.config;

import com.transitops.entity.Driver;
import com.transitops.entity.Expense;
import com.transitops.entity.FuelLog;
import com.transitops.entity.MaintenanceLog;
import com.transitops.entity.Role;
import com.transitops.entity.RolePermission;
import com.transitops.entity.Trip;
import com.transitops.entity.User;
import com.transitops.entity.UserRole;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.DriverStatus;
import com.transitops.enumtype.ExpenseType;
import com.transitops.enumtype.FuelType;
import com.transitops.enumtype.MaintenanceStatus;
import com.transitops.enumtype.MaintenanceType;
import com.transitops.enumtype.ModuleKey;
import com.transitops.enumtype.TripStatus;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.enumtype.VehicleType;
import com.transitops.repository.DriverRepository;
import com.transitops.repository.ExpenseRepository;
import com.transitops.repository.FuelLogRepository;
import com.transitops.repository.MaintenanceLogRepository;
import com.transitops.repository.RolePermissionRepository;
import com.transitops.repository.RoleRepository;
import com.transitops.repository.TripRepository;
import com.transitops.repository.UserRepository;
import com.transitops.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final TripRepository tripRepository;
    private final FuelLogRepository fuelLogRepository;
    private final MaintenanceLogRepository maintenanceLogRepository;
    private final ExpenseRepository expenseRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean enabled;

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled || userRepository.existsByEmailIgnoreCase("admin@transitops.in")) {
            return;
        }
        List<Role> roles = seedRoles();
        seedUsers(roles);
        seedRbacUsers(roles);
        List<Vehicle> vehicles = seedVehicles();
        List<Driver> drivers = seedDrivers();
        seedTrips(vehicles, drivers);
        seedFuelLogs(vehicles);
        seedMaintenance(vehicles);
        seedExpenses(vehicles);
    }

    private List<Role> seedRoles() {
        List<Role> roles = new ArrayList<>();
        for (String name : List.of("Admin", "Fleet Manager", "Driver", "Safety Officer", "Financial Analyst")) {
            Role role = new Role();
            role.setName(name);
            role.setDescription(name + " permissions");
            roleRepository.save(role);
            roles.add(role);
            for (ModuleKey module : ModuleKey.values()) {
                RolePermission permission = new RolePermission();
                permission.setRole(role);
                permission.setModuleKey(module);
                boolean admin = "Admin".equals(name);
                boolean fleet = "Fleet Manager".equals(name) && List.of(ModuleKey.DASHBOARD, ModuleKey.FLEET, ModuleKey.TRIPS, ModuleKey.MAINTENANCE).contains(module);
                boolean driver = "Driver".equals(name) && List.of(ModuleKey.DASHBOARD, ModuleKey.TRIPS).contains(module);
                boolean safety = "Safety Officer".equals(name) && List.of(ModuleKey.DASHBOARD, ModuleKey.DRIVERS, ModuleKey.TRIPS).contains(module);
                boolean finance = "Financial Analyst".equals(name) && List.of(ModuleKey.DASHBOARD, ModuleKey.FUEL_EXPENSES, ModuleKey.ANALYTICS).contains(module);
                boolean allowed = admin || fleet || driver || safety || finance;
                permission.setCanView(allowed);
                permission.setCanCreate(admin || fleet || driver && module == ModuleKey.TRIPS || finance && module == ModuleKey.FUEL_EXPENSES);
                permission.setCanUpdate(admin || fleet || safety && module == ModuleKey.DRIVERS || finance && module == ModuleKey.FUEL_EXPENSES);
                permission.setCanDelete(admin);
                permission.setCanExport(admin || finance || module == ModuleKey.ANALYTICS);
                rolePermissionRepository.save(permission);
            }
        }
        return roles;
    }

    private void seedUsers(List<Role> roles) {
        for (Role role : roles) {
            User user = new User();
            user.setFullName(role.getName());
            user.setEmail(role.getName().toLowerCase().replace(" ", ".") + "@transitops.in");
            user.setPhone("+91-90000-00000");
            user.setPasswordHash(passwordEncoder.encode("Password@123"));
            UserRole userRole = new UserRole();
            userRole.setRole(role);
            userRole.setUser(user);
            user.getUserRoles().add(userRole);
            userRepository.save(user);
        }
    }

    private void seedRbacUsers(List<Role> roles) {
        java.util.Map<String, String[]> rbacUsers = new java.util.LinkedHashMap<>();
        rbacUsers.put("Admin", new String[]{"Admin User", "admin@transitops.in", "Admin@123"});
        rbacUsers.put("Fleet Manager", new String[]{"Fleet Manager", "fleet@transitops.in", "Fleet@123"});
        rbacUsers.put("Driver", new String[]{"Driver User", "driver@transitops.in", "Driver@123"});
        rbacUsers.put("Safety Officer", new String[]{"Safety Officer", "safety@transitops.in", "Safety@123"});
        rbacUsers.put("Financial Analyst", new String[]{"Financial Analyst", "finance@transitops.in", "Finance@123"});
        for (Role role : roles) {
            String[] info = rbacUsers.get(role.getName());
            if (info == null || userRepository.existsByEmailIgnoreCase(info[1])) continue;
            User user = new User();
            user.setFullName(info[0]);
            user.setEmail(info[1]);
            user.setPhone("+91-90000-00001");
            user.setPasswordHash(passwordEncoder.encode(info[2]));
            UserRole userRole = new UserRole();
            userRole.setRole(role);
            userRole.setUser(user);
            user.getUserRoles().add(userRole);
            userRepository.save(user);
        }
    }

    private List<Vehicle> seedVehicles() {
        List<Vehicle> vehicles = new ArrayList<>();
        VehicleType[] types = VehicleType.values();
        FuelType[] fuels = FuelType.values();
        for (int i = 1; i <= 30; i++) {
            Vehicle vehicle = new Vehicle();
            vehicle.setRegistrationNumber("MH-12-TR-" + String.format("%04d", i));
            vehicle.setVehicleName((i % 3 == 0 ? "Truck" : i % 3 == 1 ? "Van" : "Mini") + "-" + String.format("%02d", i));
            vehicle.setModel("Transit " + (2020 + i % 6));
            vehicle.setManufacturer(i % 2 == 0 ? "Tata Motors" : "Ashok Leyland");
            vehicle.setVehicleType(types[i % types.length]);
            vehicle.setFuelType(fuels[i % fuels.length]);
            vehicle.setCapacity(500 + (i % 8) * 750);
            vehicle.setAcquisitionCost(BigDecimal.valueOf(550000 + i * 65000L));
            vehicle.setCurrentOdometer(18000 + i * 2100);
            vehicle.setPurchaseDate(LocalDate.now().minusYears(1 + i % 5).minusDays(i));
            vehicle.setInsuranceExpiry(LocalDate.now().plusMonths(6 + i % 10));
            vehicle.setFitnessExpiry(LocalDate.now().plusMonths(5 + i % 8));
            vehicle.setRegistrationExpiry(LocalDate.now().plusYears(1 + i % 4));
            vehicle.setVehicleStatus(i == 29 || i == 30 ? VehicleStatus.RETIRED : VehicleStatus.AVAILABLE);
            vehicles.add(vehicleRepository.save(vehicle));
        }
        return vehicles;
    }

    private List<Driver> seedDrivers() {
        List<Driver> drivers = new ArrayList<>();
        String[] names = {"Alex", "Zara", "Priya", "Suresh", "Rohan", "Irfan", "Meera", "Kabir", "Nitin", "Asha", "Dev", "Neel", "Farah", "Omkar", "Ravi", "Leela", "Karan", "Sana", "Vikram", "Tina", "Amit", "Pooja", "Gaurav", "Reema", "Jay"};
        for (int i = 0; i < names.length; i++) {
            Driver driver = new Driver();
            driver.setName(names[i]);
            driver.setEmail(names[i].toLowerCase() + "@drivers.transitops.in");
            driver.setPhone("+91-98" + String.format("%08d", 100000 + i));
            driver.setLicenseNumber("DL-MH-" + String.format("%05d", i + 1));
            driver.setLicenseCategory(i % 3 == 0 ? "HMV" : "LMV");
            driver.setLicenseExpiry(i == 24 ? LocalDate.now().minusDays(5) : LocalDate.now().plusMonths(8 + i));
            driver.setAddress("Depot Lane " + (i + 1) + ", Pune");
            driver.setEmergencyContact("+91-97" + String.format("%08d", 200000 + i));
            driver.setSafetyScore(72 + i % 26);
            driver.setExperience(1 + i % 15);
            driver.setJoiningDate(LocalDate.now().minusYears(1 + i % 8));
            driver.setDriverStatus(i == 23 ? DriverStatus.SUSPENDED : DriverStatus.AVAILABLE);
            drivers.add(driverRepository.save(driver));
        }
        return drivers;
    }

    private void seedTrips(List<Vehicle> vehicles, List<Driver> drivers) {
        String[] hubs = {"Guwahati Depot", "Mumbai Hub", "Pune Yard", "Surat Warehouse", "Bengaluru DC", "Nagpur Hub"};
        for (int i = 1; i <= 100; i++) {
            Vehicle vehicle = vehicles.get((i - 1) % 24);
            Driver driver = drivers.get((i - 1) % 20);
            Trip trip = new Trip();
            trip.setTripNumber("TR" + String.format("%04d", i));
            trip.setSource(hubs[i % hubs.length]);
            trip.setDestination(hubs[(i + 2) % hubs.length]);
            trip.setVehicle(vehicle);
            trip.setDriver(driver);
            trip.setCargoWeight(Math.min(vehicle.getCapacity() - 50, 350 + (i % 12) * 120));
            trip.setPlannedDistance(120 + i * 4);
            trip.setEstimatedRevenue(BigDecimal.valueOf(9000 + i * 550L));
            if (i <= 2) {
                trip.setTripStatus(TripStatus.DISPATCHED);
                trip.setDispatchTime(Instant.now().minusSeconds(i * 3600L));
                vehicle.setVehicleStatus(VehicleStatus.ON_TRIP);
                driver.setDriverStatus(DriverStatus.ON_TRIP);
            } else if (i % 17 == 0) {
                trip.setTripStatus(TripStatus.DRAFT);
            } else if (i % 23 == 0) {
                trip.setTripStatus(TripStatus.CANCELLED);
            } else {
                trip.setTripStatus(TripStatus.COMPLETED);
                trip.setDispatchTime(Instant.now().minusSeconds(i * 8640L));
                trip.setCompletionTime(Instant.now().minusSeconds(i * 7200L));
                trip.setActualDistance(trip.getPlannedDistance() + (i % 5));
                trip.setFuelConsumed(20.0 + i % 18);
            }
            tripRepository.save(trip);
        }
    }

    private void seedFuelLogs(List<Vehicle> vehicles) {
        for (int i = 1; i <= 50; i++) {
            Vehicle vehicle = vehicles.get((i - 1) % 26);
            FuelLog log = new FuelLog();
            log.setVehicle(vehicle);
            log.setFuelQuantity(35 + i % 40);
            log.setFuelCost(BigDecimal.valueOf((35 + i % 40) * 94L));
            log.setFuelStation(i % 2 == 0 ? "HP Fleet Pump" : "IndianOil Transit");
            log.setCurrentOdometer(vehicle.getCurrentOdometer() + i * 12);
            log.setDate(LocalDate.now().minusDays(i % 20));
            log.setRemarks("Routine fuel entry");
            fuelLogRepository.save(log);
        }
    }

    private void seedMaintenance(List<Vehicle> vehicles) {
        for (int i = 1; i <= 30; i++) {
            Vehicle vehicle = vehicles.get((i + 2) % 26);
            MaintenanceLog log = new MaintenanceLog();
            log.setVehicle(vehicle);
            log.setMaintenanceType(MaintenanceType.values()[i % MaintenanceType.values().length]);
            log.setDescription(i % 2 == 0 ? "Oil Change" : "Engine inspection");
            log.setWorkshop(i % 2 == 0 ? "Prime Auto Care" : "FleetWorks Garage");
            log.setCost(BigDecimal.valueOf(2500 + i * 350L));
            log.setScheduledDate(LocalDate.now().minusDays(i));
            if (i <= 3) {
                log.setMaintenanceStatus(MaintenanceStatus.IN_PROGRESS);
                vehicle.setVehicleStatus(VehicleStatus.IN_SHOP);
            } else {
                log.setMaintenanceStatus(MaintenanceStatus.COMPLETED);
                log.setCompletedDate(LocalDate.now().minusDays(i - 1));
            }
            maintenanceLogRepository.save(log);
        }
    }

    private void seedExpenses(List<Vehicle> vehicles) {
        for (int i = 1; i <= 50; i++) {
            Expense expense = new Expense();
            expense.setVehicle(vehicles.get((i - 1) % 26));
            expense.setExpenseType(ExpenseType.values()[i % ExpenseType.values().length]);
            expense.setAmount(BigDecimal.valueOf(300 + i * 75L));
            expense.setDescription(i % 2 == 0 ? "Toll and parking" : "Permit and miscellaneous");
            expense.setDate(LocalDate.now().minusDays(i % 25));
            expenseRepository.save(expense);
        }
    }
}
