import { api } from "@/shared/lib/axiosInstance/api";
import { toast } from "sonner";

const DeletePractitioner = async (id: string) => {
  try {
    const response = await api.delete(`/api/practitioner/${id}`);
    if (!response.data.success) {
      toast.error(response.data.message);
    }
    toast.success(response.data.message);
  } catch (error) {
    console.error(error);
    throw error;
  }
};
export { DeletePractitioner };
