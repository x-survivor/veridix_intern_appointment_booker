import { api } from "@/shared/lib/axiosInstance/api";
import axios from "axios";

const getPractitionerData = async (params: { page: number; limit: number, q: string, status?: number }) => {
  try {
    const response = await api.get("/api/practitioner", {
      params: params,
    });
    const data = await response.data;
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(error.response?.data?.message);
      throw error;
    }
  }
};

export { getPractitionerData };
