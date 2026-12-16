import axios from "axios";
import { format, isValid, parse } from "date-fns";
import { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";

import { api } from "@/shared/lib/axiosInstance/api";
import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";
import { appointment } from "@/shared/constants/types/appointmentType";
import { initialValues } from "../constants/initialValues";

const SubmitForm = async (data: appointmentFormType) => {
  const [hours, minutes] = data.start_time.split(":");

  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  const AppointSubmitData = {
    patient_name: data.patient_name,
    patient_phone: data.patient_phone,
    doctor_name: data.doctor_name,
    doctor_id: data.doctor_id,
    duration: data.duration,
    date: format(data.date, "MMMM do, yyyy"),
    start_time: format(date, "hh:mm a"),
    reason: data.reason,
  };
  try {
    const response = await api.post("/api/appointments", AppointSubmitData);
    toast.success("Appointment recorded successfully", response.data.id);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("Status:", error.response?.status);
      console.log("Server response:", error.response?.data);

      toast.error(error.response?.data?.message || "Something went wrong");
      throw error;
    } else {
      console.error(error);
      toast.error("Unexpected error occurred");
    }
  }
};

const getChangedValues = (
  values: appointmentFormType,
  originalValues: appointmentFormType,
): Partial<appointmentFormType> => {
  const changedValues: Partial<appointmentFormType> = {};

  if (values.patient_name !== originalValues.patient_name)
    changedValues.patient_name = values.patient_name;
  if (values.patient_phone !== originalValues.patient_phone)
    changedValues.patient_phone = values.patient_phone;
  if (values.doctor_name !== originalValues.doctor_name)
    changedValues.doctor_name = values.doctor_name;
  if (values.duration !== originalValues.duration)
    changedValues.duration = values.duration;
  if ((values.reason ?? "") !== (originalValues.reason ?? ""))
    changedValues.reason = values.reason ?? "";

  const dateValue = values.date as string | Date;
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isValid(date)) {
    const formDate = format(date, "yyyy-MM-dd");
    if (formDate !== originalValues.date) {
      changedValues.date = format(date, "MMMM do, yyyy");
    }
  }

  const time = parse(values.start_time, "HH:mm", new Date());
  if (isValid(time) && values.start_time !== originalValues.start_time) {
    changedValues.start_time = format(time, "hh:mm a");
  }

  return changedValues;
};

const onSubmit = async ({
  data,
  setDialogTrigger,
  originalValues,
  refetch,
  appointmentToEdit,
  reset,
  onClose,
}: {
  data: appointmentFormType;
  setDialogTrigger: Dispatch<SetStateAction<boolean>>;
  originalValues: appointmentFormType;
  refetch: () => Promise<void>;
  appointmentToEdit?: appointment | null;
  reset: (data?: appointmentFormType) => void
  onClose: () => void;
}) => {
  try {
    if (appointmentToEdit) {
      const changedValues = getChangedValues(data, originalValues);
      if (Object.keys(changedValues).length === 0) {
        toast.info("No appointment details changed.");
        setDialogTrigger(false);
        onClose();
        return;
      }

      await api.patch(
        `/api/appointments/${appointmentToEdit.id}`,
        changedValues,
      );
      toast.success("Appointment updated successfully.");
    } else {
      await SubmitForm(data);
      reset(initialValues);
    }

    await refetch();
    setDialogTrigger(false);
    onClose();
  } catch (error) {
    console.error("Appointment submission failed:", error);
    if (appointmentToEdit) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : error instanceof Error
          ? error.message
          : undefined;
      toast.error(message || "Unable to update appointment.");
    }
  }
};
export { onSubmit };
