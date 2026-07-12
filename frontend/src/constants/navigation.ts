import {
  BarChart3,
  CarFront,
  Fuel,
  Gauge,
  LucideIcon,
  Route,
  Settings,
  ShieldCheck,
  UserRoundCheck,
  Wrench,
} from "lucide-react";

export type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};

export const navigation: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: Gauge },
  { label: "Fleet", path: "/vehicles", icon: CarFront },
  { label: "Drivers", path: "/drivers", icon: UserRoundCheck },
  { label: "Trips", path: "/trips", icon: Route },
  { label: "Maintenance", path: "/maintenance", icon: Wrench },
  { label: "Fuel & Expenses", path: "/fuel-expenses", icon: Fuel },
  { label: "Analytics", path: "/reports", icon: BarChart3 },
  { label: "Settings", path: "/settings", icon: ShieldCheck },
  { label: "RBAC", path: "/settings", icon: Settings },
];
