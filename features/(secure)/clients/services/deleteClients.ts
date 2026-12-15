import { api } from "@/shared/lib/axiosInstance/api";
import { toast } from "sonner";

const DeletePatient = async (id: string | number) => {
  try {
    const response = await api.delete(`/api/patients/${id}`);
    if (!response.data.success) {
      toast.error(response.data.message);
    }
    toast.success(response.data.message);
  } catch (error) {
    console.error(error);
    throw error;
  }
};
export { DeletePatient };