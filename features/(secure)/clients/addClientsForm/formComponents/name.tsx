import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { clientsType } from "@/shared/constants/types/clientsType"
import { useFormContext } from "react-hook-form";
import { cn } from "@/shared/lib/utils";

const Name = () => {
    const { register, formState } = useFormContext<clientsType>();
    const error = formState.errors.name;

    return (
        <div className="space-y-2">
            <Label>Patient Name <span className="text-destructive">*</span></Label>
            <Input
                className={cn("rounded-md px-2 border border-input placeholder:text-muted-foreground",
                    error && "border-destructive"
                )}
                type="text" {...register("name", {
                    pattern: {
                        value: /^[a-zA-Z\s']+$/,
                        message: "Name can only include Alphabet"
                    },
                    required: { value: true, message: "Patient name is required" }
                })} 
                placeholder="Enter Patient Name"/>
            {error && <Label className="text-destructive">{error.message}</Label>}
        </div>
    )
}

export {Name}