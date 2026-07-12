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
  return unwrap<LoginResponse>(api.post("/api/auth/login", { email, password }));
}

export async function register(payload: RegisterPayload): Promise<void> {
  await unwrap<void>(api.post("/api/auth/register", payload));
}

export async function roles(): Promise<string[]> {
  return unwrap<string[]>(api.get("/api/auth/roles"));
}
