const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const AUTH_EVENT = "bechedaw-auth-changed";

function notifyAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("bechedaw_token");
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("bechedaw_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("bechedaw_token");
  localStorage.removeItem("bechedaw_user");
  notifyAuthChange();
}

export function setAuthSession(token, user) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem("bechedaw_token", token);
  if (user) localStorage.setItem("bechedaw_user", JSON.stringify(user));
  notifyAuthChange();
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: options.credentials ?? "include",
    cache: options.cache ?? "no-store",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export async function apiFetchFallback(paths, options = {}) {
  let lastError;
  for (const path of paths) {
    try {
      return await apiFetch(path, options);
    } catch (err) {
      lastError = err;
      if (err?.status && err.status !== 404) {
        throw err;
      }
    }
  }
  throw lastError;
}

export function getDashboardRoute(user) {
  if (!user) return "/login";
  const role = String(user.role || "").toLowerCase();
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") {
    return user.sellerStatus === "approved"
      ? "/dashboard/seller"
      : "/dashboard/user/become-seller";
  }
  return "/dashboard/user";
}