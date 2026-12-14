import { Input } from "@/shared/components/ui/input";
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

const Name = () => {
  const { register, control, formState } = useFormContext<practitionerType>();
  const givenError = formState.errors.name?.[0]?.given?.[0];
  const familyError = formState.errors.name?.[0]?.family;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="practitioner-given-name">
            Given Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="practitioner-given-name"
            type="text"
            className={cn(
              "rounded-md border border-input px-2 placeholder:text-muted-foreground",
              givenError && "border-destructive",
            )}
            aria-invalid={Boolean(givenError)}
            {...register("name.0.given.0", {
              required: "Given name is required",
              pattern: {
                value: /^[a-zA-Z\s']+$/,
                message: "Name can only include alphabets",
              },
            })}
            placeholder="Ahmed"
          />
          {givenError && (
            <Label className="text-destructive">{givenError.message}</Label>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="practitioner-family-name">
            Family Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="practitioner-family-name"
            type="text"
            className={cn(
              "rounded-md border border-input px-2 placeholder:text-muted-foreground",
              familyError && "border-destructive",
            )}
            aria-invalid={Boolean(familyError)}
            {...register("name.0.family", {
              required: "Family name is required",
              pattern: {
                value: /^[a-zA-Z\s']+$/,
                message: "Name can only include alphabets",
              },
            })}
            placeholder="Khan"
          />
          {familyError && (
            <Label className="text-destructive">{familyError.message}</Label>
          )}
        </div>

        <Controller
          name="name.0.use"
          control={control}
          rules={{ required: "Name use is required" }}
          render={({ field, fieldState }) => (
            <div className="space-y-2">
              <Label>
                Name Use <span className="text-destructive">*</span>
              </Label>
              <Select
                value={field.value ?? "official"}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  className={cn(
                    "w-full rounded-md border border-input px-2",
                    fieldState.error && "border-destructive",
                  )}
                  aria-invalid={Boolean(fieldState.error)}
                >
                  <SelectValue placeholder="Select use" />
                </SelectTrigger>
                <SelectContent
                  className="rounded-md"
                  alignItemWithTrigger={false}
                >
                  <SelectItem value="official">Official</SelectItem>
                  <SelectItem value="usual">Usual</SelectItem>
                  <SelectItem value="temp">Temp</SelectItem>
                  <SelectItem value="nickname">Nickname</SelectItem>
                  <SelectItem value="anonymous">Anonymous</SelectItem>
                  <SelectItem value="old">Old</SelectItem>
                  <SelectItem value="maiden">Maiden</SelectItem>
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
      </div>
    </div>
  );
};

export { Name };
