import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type { clientsType } from "@/shared/constants/types/clientsType";
import { cn } from "@/shared/lib/utils";
import { useFormContext } from "react-hook-form";

const Phone = () => {
    const { register, formState } = useFormContext<clientsType>();
    const error = formState.errors.phone;

    return (
        <div className="space-y-2">
            <Label htmlFor="client-phone">Phone <span className="text-destructive">*</span></Label>
            <Input
                id="client-phone"
                type="tel"
                autoComplete="tel"
                className={cn("rounded-md px-2 border border-input placeholder:text-muted-foreground", error && "border-destructive")}
                aria-invalid={Boolean(error)}
                {...register("phone", { required: "Phone number is required" })}
                placeholder="Enter Phone Details"
            />
            {error && <Label className="text-destructive">{error.message}</Label>}
        </div>
    );
};

export { Phone };
