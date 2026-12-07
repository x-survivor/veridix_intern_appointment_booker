import { api } from "@/shared/lib/axiosInstance/api";

export async function logout() {
  try {
    await api.post("/api/logout");
  } catch (error) {
    console.error("Logout request failed:", error);
    throw error;
  } finally {
    window.localStorage.removeItem("accessToken");
    window.localStorage.removeItem("user");
  }
}
