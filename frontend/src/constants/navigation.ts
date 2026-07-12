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
  Users,
  Wrench,
} from "lucide-react";

export type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  roles?: string[]; // undefined = all roles
};

export const navigation: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: Gauge },
  { label: "Fleet", path: "/vehicles", icon: CarFront, roles: ["Admin", "Fleet Manager"] },
  { label: "Drivers", path: "/drivers", icon: UserRoundCheck, roles: ["Admin", "Safety Officer"] },
  { label: "Trips", path: "/trips", icon: Route, roles: ["Admin", "Driver"] },
  { label: "Maintenance", path: "/maintenance", icon: Wrench, roles: ["Admin", "Fleet Manager"] },
  { label: "Fuel & Expenses", path: "/fuel-expenses", icon: Fuel, roles: ["Admin", "Financial Analyst"] },
  { label: "Analytics", path: "/reports", icon: BarChart3, roles: ["Admin", "Fleet Manager", "Safety Officer", "Financial Analyst"] },
  { label: "Users", path: "/users", icon: Users, roles: ["Admin"] },
  { label: "Settings", path: "/settings", icon: ShieldCheck, roles: ["Admin"] },
];

export function getNavForRole(roles: string[]): NavItem[] {
  return navigation.filter(
    (item) => !item.roles || item.roles.some((r) => roles.includes(r))
  );
}
