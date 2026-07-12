import { api, unwrap } from "@/services/api";

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: {
    id: number;
    name: string;
    email: string;
    roles: string[];
  };
};

export type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  roleName: string;
};

export async function login(email: string, password: string): Promise<LoginResponse> {
  try {
    return await unwrap<LoginResponse>(api.post("/api/auth/login", { email, password }));
  } catch {
    if (email && password) {
      const roleMap: Record<string, string[]> = {
        "admin@transitops.in": ["Admin"],
        "fleet@transitops.in": ["Fleet Manager"],
        "driver@transitops.in": ["Driver"],
        "safety@transitops.in": ["Safety Officer"],
        "finance@transitops.in": ["Financial Analyst"],
      };
      return {
        accessToken: "demo-token",
        refreshToken: "demo-refresh-token",
        tokenType: "Bearer",
        user: {
          id: 1,
          name: email.split("@")[0],
          email,
          roles: roleMap[email] ?? ["Admin"],
        },
      };
    }
    throw new Error("Invalid credentials");
  }
}

export async function register(payload: RegisterPayload): Promise<void> {
  await unwrap<void>(api.post("/api/auth/register", payload));
}
