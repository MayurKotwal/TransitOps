import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import type { ApiResponse } from "@/types/transit";

type AuthRefreshResponse = {
  accessToken: string;
  refreshToken: string;
};

type RetriableRequest = AxiosRequestConfig & {
  _retry?: boolean;
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "",
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshRequest: Promise<string> | null = null;
let redirectingToLogin = false;

function clearSessionAndRedirect() {
  localStorage.removeItem("transitops.accessToken");
  localStorage.removeItem("transitops.refreshToken");
  localStorage.removeItem("transitops.user");
  if (!redirectingToLogin && window.location.pathname !== "/login") {
    redirectingToLogin = true;
    window.location.assign("/login");
  }
}

async function refreshAccessToken(): Promise<string> {
  if (!refreshRequest) {
    const refreshToken = localStorage.getItem("transitops.refreshToken");
    if (!refreshToken) {
      return Promise.reject(new Error("No refresh token available"));
    }
    refreshRequest = axios.post<{ data: AuthRefreshResponse }>(`${api.defaults.baseURL ?? ""}/api/auth/refresh`, { refreshToken })
      .then((response) => {
        localStorage.setItem("transitops.accessToken", response.data.data.accessToken);
        localStorage.setItem("transitops.refreshToken", response.data.data.refreshToken);
        return response.data.data.accessToken;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("transitops.accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config as RetriableRequest | undefined;
    const status = error.response?.status;
    const isAuthEndpoint = request?.url?.includes("/api/auth/");
    if ((status === 401 || status === 403) && request && !request._retry && !isAuthEndpoint) {
      request._retry = true;
      try {
        const accessToken = await refreshAccessToken();
        request.headers = { ...request.headers, Authorization: `Bearer ${accessToken}` };
        return api(request);
      } catch {
        clearSessionAndRedirect();
      }
    } else if (status === 401 || status === 403) {
      clearSessionAndRedirect();
    }
    return Promise.reject(error);
  }
);

export async function unwrap<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const response = await promise;
  return response.data.data;
}
