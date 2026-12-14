import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { cn } from "@/shared/lib/utils";
import { Controller, useFormContext } from "react-hook-form";

const Gender = () => {
  const { control } = useFormContext<practitionerType>();

  return (
    <Controller
      name="gender"
      control={control}
      rules={{ required: "Please select gender" }}
      render={({ field, fieldState }) => (
        <div className="w-full space-y-2">
          <Label>
            Gender <span className="text-destructive">*</span>
          </Label>
          <Select value={field.value ?? ""} onValueChange={field.onChange}>
            <SelectTrigger
              className={cn(
                "w-full rounded-md border border-input px-2",
                fieldState.error && "border-destructive",
              )}
              aria-invalid={Boolean(fieldState.error)}
            >
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent className="rounded-md" alignItemWithTrigger={false}>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
              <SelectItem value="unknown">Unknown</SelectItem>
            </SelectContent>
          </Select>
          {fieldState.error && (
            <Label className="text-destructive">
              {fieldState.error.message}
            </Label>
          )}
        </div>
      )}
    />
  );
};

export { Gender };
