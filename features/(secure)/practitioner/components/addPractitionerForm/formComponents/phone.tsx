import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { cn } from "@/shared/lib/utils";
import { useFormContext } from "react-hook-form";

const Phone = () => {
  const { register, formState } = useFormContext<practitionerType>();
  const error = formState.errors.telecom?.[0]?.value;

  return (
    <div className="space-y-2">
      <Label htmlFor="practitioner-phone">
        Phone <span className="text-destructive">*</span>
      </Label>
      <Input
        id="practitioner-phone"
        type="tel"
        autoComplete="tel"
        className={cn(
          "rounded-md border border-input px-2 placeholder:text-muted-foreground",
          error && "border-destructive",
        )}
        aria-invalid={Boolean(error)}
        {...register("telecom.0.value", {
          required: "Phone number is required",
          pattern: {
            value: /^\+?\d{10,15}$/,
            message: "Enter a valid phone number",
          },
        })}
        placeholder="+923001234567"
      />
      {error && <Label className="text-destructive">{error.message}</Label>}
    </div>
  );
};

export { Phone };
