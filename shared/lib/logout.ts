import { api } from "@/shared/lib/axiosInstance/api";

export async function logout() {
  window.localStorage.removeItem("accessToken");
  try {
    await api.post("/api/logout");
  } catch (error) {
    console.error("Logout request failed:", error);
  }
}
