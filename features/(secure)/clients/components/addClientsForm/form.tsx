import { FormProvider, useForm } from "react-hook-form";
import type { clientsType } from "@/shared/constants/types/clientsType";
import { Dialog, DialogTitle, DialogContent, DialogHeader } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { addButton } from "../../clientsPage";
import { Name } from "./formComponents/name";
import { Email } from "./formComponents/email";
import { Dob } from "./formComponents/dob";
import { Phone } from "./formComponents/phone";
import { Sex } from "./formComponents/sex";
import { Address } from "./formComponents/address";
import { addClient } from "../../services/addClient";
import { Toaster } from "@/shared/components/ui/sonner";
import { toast } from "sonner";
import axios from "axios";
import { format, isValid, parse } from "date-fns";
import { api } from "@/shared/lib/axiosInstance/api";

type clientsForm = {
    trigger: boolean,
    onTriggerChange: (trigger: boolean) => void,
    refetch: () => void,
    onEdit?: clientsType | null,
    onClose: () => void
}
const initialValues = {
    name: "",
    email: "",
    phone: "",
    sex: "male" as const,
    dob: "",
    country: "",
    state: "",
    city: "",
    street_address: ""
}

const Form = ({ trigger, onTriggerChange, refetch, onEdit, onClose }: clientsForm) => {
    const toFormDate = (value: string | Date) => {
        const parsedDate = parse(String(value), "MMMM do, yyyy", new Date());
        if (isValid(parsedDate)) return format(parsedDate, "yyyy-MM-dd");

        const fallbackDate = value instanceof Date ? value : new Date(value);
        return isValid(fallbackDate) ? format(fallbackDate, "yyyy-MM-dd") : "";
    };
    const isFormEdit = (onEdit?: clientsType) => {
        if (!onEdit) return initialValues;
        return {
            name: onEdit.name,
            email: onEdit.email ?? "",
            phone: onEdit.phone,
            sex: onEdit.sex,
            dob: toFormDate(onEdit.dob),
            country: onEdit.country,
            state: onEdit.state,
            city: onEdit.city,
            street_address: onEdit.street_address
        }
    }
    const originalValues = isFormEdit(onEdit ?? undefined);
    const methods = useForm<clientsType>({ defaultValues: originalValues, mode: "onBlur" });
    const { isSubmitting, dirtyFields, isDirty } = methods.formState;
    const { reset, getValues } = methods;

    const onSubmit = async (data: clientsType) => {
        try {
            if (onEdit) {
                if (!onEdit.id) {
                    toast.error("Patient ID is missing.");
                    return;
                }
                const updatedFields = (Object.keys(dirtyFields) as (keyof clientsType)[]).reduce(
                    (acc, key) => {
                        const value = getValues(key);
                        if (key === "email" && value === "") return acc;
                        acc[key] = value;
                        return acc;
                    },
                    {} as Record<string, unknown>
                );
                if (Object.keys(updatedFields).length === 0) {
                    toast.info("No patient details changed.");
                    return;
                }
                const response = await api.patch(`/api/patients/${onEdit.id}`, updatedFields);
                toast.success(response.data?.message || "Patient updated successfully.");
                reset(initialValues);
            }
            else {
                await addClient(data);
                reset(initialValues);
            }
            await refetch();
            onClose();
        } catch (error) {
            if (onEdit) {
                const message = axios.isAxiosError(error)
                    ? error.response?.data?.message
                    : error instanceof Error
                        ? error.message
                        : undefined;
                toast.error(typeof message === "string" ? message : "Unable to update patient.");
            }
        }
    }
    const handleFormClose = (open: boolean) => {
        if (open) return;
        onTriggerChange(false);
        reset(initialValues);
        onClose();
    }
    return (
        <FormProvider {...methods}>
            <Toaster position="top-center"/>
            <Dialog open={trigger} onOpenChange={handleFormClose}>
                <DialogContent className="rounded-md">
                    <DialogHeader>
                        <DialogTitle className="font-extrabold">{onEdit ? "Update Patient" : "Add Patient"}</DialogTitle>
                    </DialogHeader>
                    <form className="space-y-2" onSubmit={methods.handleSubmit(onSubmit)}>
                        <Name />
                        <Email />
                        <Phone />
                        <div className="flex gap-2">
                            <Dob />
                            <Sex />
                        </div>
                        <Address />
                        <div>
                            <Button type="submit" className={`w-full ${addButton}`} disabled={!isDirty || isSubmitting}>
                                {onEdit ? "Update Patient" : "Add Patient"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </FormProvider>
    )

}

export { Form };
