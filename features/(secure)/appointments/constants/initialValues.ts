import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";

const initialValues: appointmentFormType = {
    doctor_name: "",
    patient_name: "",
    patient_phone: "",
    date: "",
    start_time: "",
    duration: 15,
    reason: "",
};

export { initialValues }