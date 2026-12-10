import { clientsType } from "@/shared/constants/types/clientsType";
import { api } from "@/shared/lib/axiosInstance/api";
import { toast } from "sonner";

const addClient = async (data: clientsType) => {
  try {
    const response = await api.post("/api/patients", data);
    if (!response.data.success) {
        toast.error(response.data.message);
    }
    toast.success(response.data.message);
  } catch (error) {
    throw error;
  }
};

export { addClient };
