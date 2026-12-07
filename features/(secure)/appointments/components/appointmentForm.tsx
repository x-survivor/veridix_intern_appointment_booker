import { Dispatch, SetStateAction, useState } from "react";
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
import { initialValues } from "../constants/initialValues";
import { toFormValues } from "../utils/updateFormUtilities";

import { PatientName } from "./formComponents/patientName";
import { PatientPhone } from "./formComponents/patientPhone";
import { Duration } from "./formComponents/duration";
import { DoctorName } from "./formComponents/doctorName";
import { Reason } from "./formComponents/reason";
import { onSubmit } from "../services/handleForm";


const ApplicationForm = ({ dialogTrigger, setDialogTrigger, refetch, appointmentToEdit, onClose }: {
    dialogTrigger: boolean;
    setDialogTrigger: Dispatch<SetStateAction<boolean>>;
    refetch: () => Promise<void>;
    appointmentToEdit?: appointment | null;
    onClose: () => void;
}) => {
    const originalValues = toFormValues(appointmentToEdit ?? undefined);
    const methods = useForm<appointmentFormType>({ defaultValues: originalValues, mode: "onBlur" });
    const submitting = methods.formState.isSubmitting;
    const { reset } = methods;

    const handleDialogChange = (open: boolean) => {
        setDialogTrigger(open);
        if (open) return;

        reset(initialValues);
        onClose();
    }
    const submission = async (data: appointmentFormType) => onSubmit({ data, setDialogTrigger, originalValues, refetch, appointmentToEdit, onClose });



    return (
        <FormProvider {...methods}>
            <Dialog open={dialogTrigger} onOpenChange={handleDialogChange}>
                <DialogContent className="rounded-2xl absolute bg-background text-foreground">
                    <DialogHeader>
                        <DialogTitle>{appointmentToEdit ? "Update Appointment" : "Appointment Form"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={methods.handleSubmit(submission)} className="flex flex-col gap-5">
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
