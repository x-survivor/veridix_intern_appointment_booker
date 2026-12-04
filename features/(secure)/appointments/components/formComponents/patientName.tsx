import { cn } from "@/shared/lib/utils"
import { Label } from "@/shared/components/ui/label"
import { Input } from "@/shared/components/ui/input"
import { useFormContext } from "react-hook-form";
import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";

const PatientName = () => {

    const { register, formState } = useFormContext<appointmentFormType>();
    const error = formState.errors.patient_name;

    return (
        <div className="flex flex-col justify-center items-start gap-2">
            <Label>Patient Name</Label>
            <Input
                type="text"
                className={cn("rounded-md px-2 border border-input placeholder:text-muted-foreground",
                    error && "border-destructive"
                )}
                placeholder="Bilal"
                {...register("patient_name", {
                    pattern: {
                        value: /^[a-zA-Z\s']+$/,
                        message: "Name can only include Alphabet"
                    },
                    required: { value: true, message: "Patient name is required" }
                })}
            />
            <Label className="text-destructive">{error && error?.message}</Label>
        </div>
    )
}
export { PatientName }
