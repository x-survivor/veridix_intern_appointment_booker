import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { cn } from "@/shared/lib/utils";
import { useFormContext } from "react-hook-form";

const Qualification = () => {
  const { register, formState } = useFormContext<practitionerType>();
  const codeError = formState.errors.qualification?.[0]?.code?.text;
  const issuerError = formState.errors.qualification?.[0]?.issuer?.display;

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="practitioner-qualification-code">
          Qualification <span className="text-destructive">*</span>
        </Label>
        <Input
          id="practitioner-qualification-code"
          type="text"
          className={cn(
            "rounded-md border border-input px-2 placeholder:text-muted-foreground",
            codeError && "border-destructive",
          )}
          aria-invalid={Boolean(codeError)}
          {...register("qualification.0.code.text", {
            required: "Qualification is required",
          })}
          placeholder="MBBS"
        />
        {codeError && (
          <Label className="text-destructive">{codeError.message}</Label>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="practitioner-qualification-issuer">
          Issuer <span className="text-destructive">*</span>
        </Label>
        <Input
          id="practitioner-qualification-issuer"
          type="text"
          className={cn(
            "rounded-md border border-input px-2 placeholder:text-muted-foreground",
            issuerError && "border-destructive",
          )}
          aria-invalid={Boolean(issuerError)}
          {...register("qualification.0.issuer.display", {
            required: "Issuer is required",
          })}
          placeholder="University of Health Sciences"
        />
        {issuerError && (
          <Label className="text-destructive">{issuerError.message}</Label>
        )}
      </div>
    </div>
  );
};

export { Qualification };
