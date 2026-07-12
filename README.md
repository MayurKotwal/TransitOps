# 🚛 TransitOps – Smart Transport Operations Platform

> An ERP-inspired Transport Operations Platform built for the **Odoo Hackathon**.

TransitOps is a centralized transport management platform designed to digitize the complete lifecycle of logistics operations. The platform replaces traditional spreadsheets and manual logbooks with an integrated workflow-driven system that manages vehicles, drivers, trip dispatching, maintenance, fuel consumption, operational expenses, and business analytics.

Unlike a traditional CRUD application, TransitOps is designed around **real-world transport workflows**, where every action automatically updates the operational state of the system while enforcing business rules.

---

# 📖 Overview

Modern logistics companies manage hundreds of vehicles and drivers every day. Keeping track of fleet availability, driver compliance, trip scheduling, maintenance history, fuel consumption, and operational costs manually often leads to:

- Vehicle scheduling conflicts
- Driver assignment issues
- Expired driving licenses
- Missed maintenance schedules
- Poor fleet utilization
- Inaccurate expense tracking
- Limited operational visibility

TransitOps solves these problems by providing a unified platform where every operational activity is connected through automated workflows.

---

# 🏗 System Architecture

```text
                        React Frontend
                              │
                        REST API (Axios)
                              │
                     Spring Boot Backend
                              │
     ┌────────────── Service Layer ──────────────┐
     │                                           │
 Vehicle     Driver     Trip     Maintenance   Reports
     │                                           │
                 Spring Data JPA
                        │
                     MySQL Database
```

The application follows a layered architecture:

- **Presentation Layer** – React
- **Business Layer** – Spring Boot Services
- **Persistence Layer** – JPA Repositories
- **Database Layer** – MySQL

---

# 🚚 Core Modules

## Authentication & RBAC

Secure authentication with Role-Based Access Control.

Supported Roles:

- Fleet Manager
- Dispatcher
- Safety Officer
- Financial Analyst

Each role receives access only to the modules required for their responsibilities.

---

## Dashboard

The dashboard provides a real-time operational overview of the fleet.

Displays:

- Active Vehicles
- Available Vehicles
- Vehicles in Maintenance
- Active Trips
- Pending Trips
- Drivers on Duty
- Fleet Utilization
- Recent Trips
- Vehicle Status Distribution

---

## Vehicle Registry

Maintains the organization's fleet.

Each vehicle stores:

- Registration Number
- Vehicle Name
- Vehicle Type
- Maximum Load Capacity
- Odometer
- Acquisition Cost
- Current Status

Vehicle States

```
Available
On Trip
In Shop
Retired
```

---

## Driver Management

Maintains all transport personnel.

Driver information includes:

- Name
- License Number
- License Category
- License Expiry Date
- Contact Number
- Safety Score
- Current Status

Driver States

```
Available
On Trip
Off Duty
Suspended
```

The system continuously validates driver eligibility before dispatch.

---

## Trip Management

Trip Dispatching is the heart of TransitOps.

Every trip progresses through the following lifecycle:

```
Draft
    │
Dispatch
    │
Completed

or

Cancelled
```

A trip contains:

- Source
- Destination
- Assigned Vehicle
- Assigned Driver
- Cargo Weight
- Planned Distance
- Actual Distance
- Fuel Consumption

---

## Maintenance

Maintenance records keep track of vehicle servicing.

Supported workflows include:

- Oil Change
- Engine Repair
- Tyre Replacement
- General Service

Whenever a vehicle enters maintenance:

- Vehicle status becomes **In Shop**
- Vehicle becomes unavailable for dispatch

Closing maintenance restores vehicle availability automatically.

---

## Fuel & Expense Management

Track operational costs for every vehicle.

Fuel Logs

- Fuel Quantity
- Fuel Cost
- Date

Expenses

- Toll Charges
- Repairs
- Miscellaneous Expenses

Operational costs are calculated automatically.

---

## Reports & Analytics

Provides operational insights such as:

- Fleet Utilization
- Fuel Efficiency
- Operational Cost
- Vehicle ROI
- Revenue Analysis
- Cost Distribution

Interactive charts and KPIs help management make informed decisions.

---

# ⚙ Business Workflow

TransitOps is workflow-driven.

Instead of updating records manually, the system automatically updates related entities.

Example:

```
Register Vehicle
        │
Register Driver
        │
Create Trip
        │
Validate Business Rules
        │
Dispatch Trip
        │
Vehicle → ON_TRIP
Driver  → ON_TRIP
        │
Complete Trip
        │
Vehicle → AVAILABLE
Driver  → AVAILABLE
        │
Update Reports
        │
Update Dashboard
```

Similarly,

```
Create Maintenance
        │
Vehicle Status
        │
IN_SHOP
        │
Vehicle removed from Dispatch Pool
        │
Maintenance Completed
        │
AVAILABLE
```

---

# 📋 Business Rules

TransitOps enforces business rules throughout the system.

Examples include:

- Vehicle Registration Number must be unique.
- Driver License Number must be unique.
- Cargo Weight cannot exceed Vehicle Capacity.
- Drivers with expired licenses cannot be dispatched.
- Suspended drivers cannot be dispatched.
- Vehicles under maintenance cannot be dispatched.
- Retired vehicles cannot be assigned to trips.
- A driver or vehicle already assigned to an active trip cannot be reassigned.
- Completing a trip automatically restores vehicle and driver availability.
- Closing maintenance automatically restores vehicle availability.

These rules ensure operational consistency across all modules.

---

# 💻 Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- Axios
- React Router

### Backend

- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate

### Database

- MySQL

---

# 📂 Project Structure

```
TransitOps

├── frontend
│   ├── components
│   ├── pages
│   ├── layouts
│   ├── services
│   ├── routes
│   └── assets
│
├── backend
│   ├── controller
│   ├── service
│   ├── repository
│   ├── entity
│   ├── dto
│   ├── config
│   ├── security
│   └── exception
│
└── database
```

---

# 🎯 Project Goals

- Digitize transport operations
- Improve fleet utilization
- Ensure driver compliance
- Reduce scheduling conflicts
- Automate operational workflows
- Improve visibility through analytics
- Centralize fleet information
- Build a scalable ERP-inspired transport management platform

---

# 🚀 Future Enhancements

- Live GPS Vehicle Tracking
- Real-time Notifications
- Email Alerts for License Expiry
- Vehicle Document Management
- Route Optimization
- Predictive Maintenance
- Driver Performance Analytics
- Mobile Application
- AI-assisted Fleet Insights

---

# 👥 Team

Developed as part of the **Odoo Hackathon**.

TransitOps demonstrates how modern ERP workflows can simplify and automate transport operations through an integrated, workflow-driven architecture.
