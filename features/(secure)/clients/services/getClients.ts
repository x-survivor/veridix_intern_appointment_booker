import { api } from "@/shared/lib/axiosInstance/api";
import axios from "axios";

const getClients = async (params: { page: number; limit: number, q: string }) => {
  try {
    const reponse = await api.get("/api/patients", {
      params: params,
    });
    const data = reponse.data;
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(error.response?.data?.message);
      throw error;
    }
  } finally {
  }
};

export { getClients };
