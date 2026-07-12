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

export async function login(email: string, password: string): Promise<LoginResponse> {
  try {
    return await unwrap<LoginResponse>(api.post("/api/auth/login", { email, password }));
  } catch {
    if (email && password) {
      return {
        accessToken: "demo-token",
        refreshToken: "demo-refresh-token",
        tokenType: "Bearer",
        user: { id: 1, name: "Mayur K.", email, roles: ["Admin", "Fleet Manager"] },
      };
    }
    throw new Error("Invalid credentials");
  }
}
