import { useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { ChevronDownIcon } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import { Label } from "@/shared/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import type { clientsType } from "@/shared/constants/types/clientsType";
import { cn } from "@/shared/lib/utils";

const Dob = () => {
    const { control } = useFormContext<clientsType>();
    const [open, setOpen] = useState(false);

    return (
        <Controller
            name="dob"
            control={control}
            defaultValue=""
            rules={{ required: "Date of birth is required" }}
            render={({ field, fieldState }) => {
                const selectedDate = field.value ? parseISO(field.value) : undefined;
                const validDate = selectedDate && isValid(selectedDate) ? selectedDate : undefined;

                return (
                    <div className="space-y-2">
                        <Label>Date of Birth <span className="text-destructive">*</span></Label>
                        <Popover open={open} onOpenChange={setOpen}>
                            <PopoverTrigger render={
                                <Button
                                    type="button"
                                    variant="outline"
                                    data-empty={!validDate}
                                    aria-invalid={Boolean(fieldState.error)}
                                    className={cn("w-full justify-between rounded-md border border-input font-normal data-[empty=true]:text-muted-foreground", fieldState.error && "border-destructive")}
                                >
                                    {validDate ? format(validDate, "PPP") : "Choose date of birth"}
                                    <ChevronDownIcon />
                                </Button>
                            } />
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
                        {fieldState.error && <Label className="text-destructive">{fieldState.error.message}</Label>}
                    </div>
                );
            }}
        />
    );
};

export { Dob };
