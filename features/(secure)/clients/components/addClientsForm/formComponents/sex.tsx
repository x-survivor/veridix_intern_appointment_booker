import { Label } from "@/shared/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";
import type { clientsType } from "@/shared/constants/types/clientsType";
import { cn } from "@/shared/lib/utils";
import { Controller, useFormContext } from "react-hook-form";

const Sex = () => {
    const { control } = useFormContext<clientsType>();

    return (
        <Controller
            name="sex"
            control={control}
            rules={{ required: "Please select sex" }}
            render={({ field, fieldState }) => (
                <div className="space-y-2 w-full">
                    <Label>Sex <span className="text-destructive">*</span></Label>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                        <SelectTrigger
                            className={cn("w-full rounded-md border border-input px-2", fieldState.error && "border-destructive")}
                            aria-invalid={Boolean(fieldState.error)}
                        >
                            <SelectValue placeholder="Select sex" />
                        </SelectTrigger>
                        <SelectContent className="rounded-md" alignItemWithTrigger={false}>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                            <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                        </SelectContent>
                    </Select>
                    {fieldState.error && <Label className="text-destructive">{fieldState.error.message}</Label>}
                </div>
            )}
        />
    );
};

export { Sex };
