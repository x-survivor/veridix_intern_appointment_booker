import axios from "axios";
import { api } from "@/shared/lib/axiosInstance/api";

export default async function getSearchData(value: string) {
  try {
    const response = await api.get("/api/appointments/search", {
      params: {
        value: value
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
