import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import { toast } from "sonner";
import { login as loginRequest, LoginResponse } from "@/services/authService";

type AuthContextValue = {
  user: LoginResponse["user"] | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
  primaryRole: string | null;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginResponse["user"] | null>(() => {
    const raw = localStorage.getItem("transitops.user");
    return raw ? (JSON.parse(raw) as LoginResponse["user"]) : null;
  });

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: Boolean(user),
    primaryRole: user?.roles?.[0] ?? null,
    hasRole: (role: string) => user?.roles?.includes(role) ?? false,
    login: async (email, password) => {
      const response = await loginRequest(email, password);
      localStorage.setItem("transitops.accessToken", response.accessToken);
      localStorage.setItem("transitops.refreshToken", response.refreshToken);
      localStorage.setItem("transitops.user", JSON.stringify(response.user));
      setUser(response.user);
      toast.success("Signed in to TransitOps");
    },
    logout: () => {
      localStorage.removeItem("transitops.accessToken");
      localStorage.removeItem("transitops.refreshToken");
      localStorage.removeItem("transitops.user");
      setUser(null);
      toast.success("Signed out");
    },
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
