import { format, isValid, parse } from "date-fns";
import axios from "axios";
import { toast } from "sonner";
import { api } from "@/shared/lib/axiosInstance/api";
import { useForm, FormProvider } from "react-hook-form"

import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogContent
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";

import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";
import { appointment } from "@/shared/constants/types/appointmentType";

import { PatientName } from "./formComponents/patientName";
import { PatientPhone } from "./formComponents/patientPhone";
import { Duration } from "./formComponents/duration";
import { DoctorName } from "./formComponents/doctorName";

import { SubmitForm } from "../services/handleForm";
import { Reason } from "./formComponents/reason";

const initialValues: appointmentFormType = {
    doctor_name: "",
    patient_name: "",
    patient_phone: "",
    date: "",
    start_time: "",
    duration: 15,
    reason: "",
};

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

const getChangedValues = (
    values: appointmentFormType,
    originalValues: appointmentFormType,
): Partial<appointmentFormType> => {
    const changedValues: Partial<appointmentFormType> = {};

    if (values.patient_name !== originalValues.patient_name) changedValues.patient_name = values.patient_name;
    if (values.patient_phone !== originalValues.patient_phone) changedValues.patient_phone = values.patient_phone;
    if (values.doctor_name !== originalValues.doctor_name) changedValues.doctor_name = values.doctor_name;
    if (values.duration !== originalValues.duration) changedValues.duration = values.duration;
    if ((values.reason ?? "") !== (originalValues.reason ?? "")) changedValues.reason = values.reason ?? "";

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

const ApplicationForm = ({ dialogTrigger, setDialogTrigger, refetch, appointmentToEdit, onClose }: {
    dialogTrigger: boolean;
    setDialogTrigger: (value: boolean) => void;
    refetch: () => Promise<void>;
    appointmentToEdit?: appointment | null;
    onClose: () => void;
}) => {
    const originalValues = toFormValues(appointmentToEdit ?? undefined);
    const methods = useForm<appointmentFormType>({ defaultValues: originalValues });
    const submitting = methods.formState.isSubmitting;
    const { reset } = methods;

    const handleDialogChange = (open: boolean) => {
        setDialogTrigger(open);
        if (open) return;

        reset(initialValues);
        onClose();
    }

    const onSubmit = async (data: appointmentFormType) => {
        try {
            if (appointmentToEdit) {
                const changedValues = getChangedValues(data, originalValues);
                if (Object.keys(changedValues).length === 0) {
                    toast.info("No appointment details changed.");
                    setDialogTrigger(false);
                    onClose();
                    return;
                }

                await api.patch(`/api/appointments/${appointmentToEdit.id}`, changedValues);
                toast.success("Appointment updated successfully.");
            } else {
                await SubmitForm(data);
            }

            await refetch();
            setDialogTrigger(false);
            onClose();

        } catch (error) {
            console.error("Appointment submission failed:", error);
            if (appointmentToEdit) {
                const message = axios.isAxiosError(error)
                    ? error.response?.data?.message
                    : error instanceof Error ? error.message : undefined;
                toast.error(message || "Unable to update appointment.");
            }
        }
    };

    return (
        <FormProvider {...methods}>
            <Dialog open={dialogTrigger} onOpenChange={handleDialogChange}>
                <DialogContent className="rounded-2xl absolute bg-background text-foreground">
                    <DialogHeader>
                        <DialogTitle>{appointmentToEdit ? "Update Appointment" : "Appointment Form"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-5">
                        <PatientName />
                        <PatientPhone />
                        <Duration />
                        <DoctorName />
                        <Reason />
                        <div className="flex flex-col justify-center items-start gap-2">
                            <Button disabled={submitting} className={`w-full rounded-md bg-accent text-accent-foreground hover:bg-accent/95 cursor-pointer`} type="submit">
                                {appointmentToEdit ? "Update Appointment" : "Submit"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </FormProvider>
    )
}

export { ApplicationForm }
