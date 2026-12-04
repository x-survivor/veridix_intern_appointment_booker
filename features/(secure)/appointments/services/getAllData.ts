import { filter } from "@/shared/constants/types/filterType";
import axios from "axios";
import { api } from "@/shared/lib/axiosInstance/api";

export default async function getAllData(pageNumber?: number | 1, filter?: filter, limit?: number | 20) {
  try {
    const response = await api.get("/api/appointments", {
      params: {
        page: pageNumber,
        doctor: filter?.filterByDoctor,
        date: filter?.filterByDate,
        status: filter?.filterByStatus,
        limit: limit,
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log({ status: error.response?.status });
      throw error;
    }
  }
}
