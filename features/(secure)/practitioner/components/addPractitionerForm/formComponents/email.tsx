import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { cn } from "@/shared/lib/utils";
import { useFormContext } from "react-hook-form";

const Email = () => {
  const { register, formState } = useFormContext<practitionerType>();
  const error = formState.errors.telecom?.[1]?.value;

  return (
    <div className="space-y-2">
      <Label htmlFor="practitioner-email">
        Email <span className="text-destructive">*</span>
      </Label>
      <Input
        id="practitioner-email"
        type="email"
        autoComplete="email"
        className={cn(
          "rounded-md border border-input px-2 placeholder:text-muted-foreground",
          error && "border-destructive",
        )}
        aria-invalid={Boolean(error)}
        {...register("telecom.1.value", {
          required: "Email is required",
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: "Enter a valid email address",
          },
        })}
        placeholder="ahmed@hospital.com"
      />
      {error && <Label className="text-destructive">{error.message}</Label>}
    </div>
  );
};

export { Email };
