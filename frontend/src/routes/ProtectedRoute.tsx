import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

type Props = {
  roles?: string[];
};

export function ProtectedRoute({ roles }: Props) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0) {
    const userRoles = user?.roles ?? [];
    const allowed = roles.some((r) => userRoles.includes(r));
    if (!allowed) {
      return <Navigate to="/403" replace />;
    }
  }

  return <Outlet />;
}
