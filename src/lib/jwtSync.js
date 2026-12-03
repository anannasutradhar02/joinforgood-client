"use client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function syncBackendJwt(email) {
  if (!email) return null;

  try {
    const res = await fetch(`${API_BASE}/jwt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    if (data?.token && typeof window !== "undefined") {
      localStorage.setItem("token", data.token);
    }
    return data?.token || null;
  } catch {
    return null;
  }
}

export function clearBackendJwt() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
  }
}

export function getBackendJwt() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || localStorage.getItem("accessToken");
}