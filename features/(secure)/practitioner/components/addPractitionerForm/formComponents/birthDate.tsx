import { useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { ChevronDownIcon } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import { Label } from "@/shared/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { cn } from "@/shared/lib/utils";

const BirthDate = () => {
  const { control } = useFormContext<practitionerType>();
  const [open, setOpen] = useState(false);

  return (
    <Controller
      name="birthDate"
      control={control}
      defaultValue=""
      rules={{ required: "Birth date is required" }}
      render={({ field, fieldState }) => {
        const selectedDate = field.value ? parseISO(field.value) : undefined;
        const validDate =
          selectedDate && isValid(selectedDate) ? selectedDate : undefined;

        return (
          <div className="w-full space-y-2">
            <Label>
              Birth Date <span className="text-destructive">*</span>
            </Label>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    data-empty={!validDate}
                    aria-invalid={Boolean(fieldState.error)}
                    className={cn(
                      "w-full justify-between rounded-md border border-input font-normal tracking-normal normal-case data-[empty=true]:text-muted-foreground",
                      fieldState.error && "border-destructive",
                    )}
                  >
                    {validDate ? format(validDate, "PPP") : "Choose birth date"}
                    <ChevronDownIcon />
                  </Button>
                }
              />
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={validDate}
                  onSelect={(date) => {
                    field.onChange(date ? format(date, "yyyy-MM-dd") : "");
                    if (date) setOpen(false);
                  }}
                  defaultMonth={validDate}
                  captionLayout="dropdown"
                  disabled={(date) => date > new Date()}
                />
              </PopoverContent>
            </Popover>
            {fieldState.error && (
              <Label className="text-destructive">
                {fieldState.error.message}
              </Label>
            )}
          </div>
        );
      }}
    />
  );
};

export { BirthDate };
