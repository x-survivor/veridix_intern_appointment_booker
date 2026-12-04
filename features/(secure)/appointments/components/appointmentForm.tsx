import { useForm, FormProvider } from "react-hook-form"

import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogContent
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";

import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";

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

const ApplicationForm = ({ dialogTrigger, setDialogTrigger, refetch }: { dialogTrigger: boolean, setDialogTrigger: (value: boolean) => void, refetch: () => Promise<void> }) => {
    const methods = useForm<appointmentFormType>({ defaultValues: initialValues });
    const submitting = methods.formState.isSubmitting;
    const { reset } = methods;

    const handleDialogClose = () => {
        setDialogTrigger(false);
        reset(initialValues);
    }

    const onSubmit = async (data: appointmentFormType) => {
        try {
            await SubmitForm(data);
            setDialogTrigger(false);
            await refetch();
            reset(initialValues);

        } catch (error) {
            console.error("Appointment submission failed:", error);
        }
    };

    return (
        <FormProvider {...methods}>
            <Dialog open={dialogTrigger} onOpenChange={handleDialogClose}>
                <DialogContent className="rounded-2xl absolute bg-background text-foreground">
                    <DialogHeader>
                        <DialogTitle>Appointment Form</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-5">
                        <PatientName />
                        <PatientPhone />
                        <Duration />
                        <DoctorName />
                        <Reason />
                        <div className="flex flex-col justify-center items-start gap-2">
                            <Button disabled={submitting} className={`w-full rounded-md bg-accent text-accent-foreground hover:bg-accent/95 cursor-pointer`} type="submit">
                                Submit
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </FormProvider>
    )
}

export { ApplicationForm }
