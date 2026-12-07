import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";
import { appointment } from "@/shared/constants/types/appointmentType";
import { initialValues } from "../constants/initialValues";
import { format, isValid, parse } from "date-fns";

const toFormDate = (value: string | Date) => {
    const parsedDate = parse(String(value), "MMMM do, yyyy", new Date());
    if (isValid(parsedDate)) return format(parsedDate, "yyyy-MM-dd");

    const fallbackDate = value instanceof Date ? value : new Date(value);
    return isValid(fallbackDate) ? format(fallbackDate, "yyyy-MM-dd") : "";
};

const toFormTime = (value: string) => {
    const twelveHourTime = parse(value, "hh:mm a", new Date());
    if (isValid(twelveHourTime)) return format(twelveHourTime, "HH:mm");

    const twentyFourHourTime = parse(value, "HH:mm", new Date());
    return isValid(twentyFourHourTime) ? format(twentyFourHourTime, "HH:mm") : "";
};

const toFormValues = (appointmentToEdit?: appointment): appointmentFormType => {
    if (!appointmentToEdit) return initialValues;

    return {
        patient_name: appointmentToEdit.patient_name,
        patient_phone: appointmentToEdit.patient_phone,
        doctor_name: appointmentToEdit.doctor_name,
        date: toFormDate(appointmentToEdit.date),
        start_time: toFormTime(appointmentToEdit.start_time),
        duration: appointmentToEdit.duration,
        reason: appointmentToEdit.reason ?? "",
    };
};

export { toFormValues }