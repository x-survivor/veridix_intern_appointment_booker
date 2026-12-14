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

const Active = () => {
  const { control } = useFormContext<practitionerType>();

  return (
    <Controller
      name="active"
      control={control}
      render={({ field, fieldState }) => (
        <div className="w-full space-y-2">
          <Label>
            Status <span className="text-destructive">*</span>
          </Label>
          <Select
            value={field.value ? "true" : "false"}
            onValueChange={(value) => field.onChange(value === "true")}
          >
            <SelectTrigger
              className={cn(
                "w-full rounded-md border border-input px-2",
                fieldState.error && "border-destructive",
              )}
              aria-invalid={Boolean(fieldState.error)}
            >
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent className="rounded-md" alignItemWithTrigger={false}>
              <SelectItem value="true">Active</SelectItem>
              <SelectItem value="false">Inactive</SelectItem>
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

export { Active };
