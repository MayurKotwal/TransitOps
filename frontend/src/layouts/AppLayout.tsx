import { Bell, LogOut, Search } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getNavForRole } from "@/constants/navigation";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/utils/cn";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navItems = getNavForRole(user?.roles ?? []);

  return (
    <div className="min-h-screen bg-app-background text-app-text">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-48 border-r border-app-border bg-white md:block">
        <div className="flex h-16 items-center border-b border-app-border px-4">
          <div>
            <p className="text-base font-bold text-app-text">TransitOps</p>
            <p className="text-[10px] text-app-muted">Smart Transport Operations</p>
          </div>
        </div>
        <nav className="space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-erp px-3 py-2 text-sm text-app-muted transition hover:bg-primary/10 hover:text-primary",
                  isActive && "border border-app-warning bg-app-warning/10 font-semibold text-primary",
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="md:pl-48">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-app-border bg-white px-4">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-app-muted" />
            <Input className="h-9 pl-9" placeholder="Search..." />
          </div>
          <div className="ml-3 flex items-center gap-3">
            <span className="hidden text-xs text-app-muted sm:inline">{user?.name ?? "TransitOps User"}</span>
            <span className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary sm:inline">
              {user?.roles?.[0] ?? ""}
            </span>
            <Button variant="secondary" size="icon" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Logout" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <main className="min-h-[calc(100vh-56px)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
