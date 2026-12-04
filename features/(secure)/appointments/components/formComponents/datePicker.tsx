import { useFormContext, Controller } from "react-hook-form";
import { format } from "date-fns";
import { useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/shared/components/ui/popover"
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";

import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils"

import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";

const DatePicker = ({ trigger, setTrigger }: { trigger: boolean, setTrigger: (arg0: boolean) => void }) => {

    const { control, getValues } = useFormContext<appointmentFormType>();
    const [month, setMonth] = useState(() => {
        const initialDate = getValues("date");
        const parsedDate = initialDate ? new Date(initialDate) : new Date();
        return Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
    });


    return (
        <Controller
            name="date"
            control={control}
            rules={{ required: { value: true, message: "Pick a Date" } }}
            render={({ field, fieldState }) => (
                <>
                    <Popover open={trigger} onOpenChange={setTrigger}>
                        <PopoverTrigger render={
                            <Button
                                type="button"
                                variant={"outline"}
                                data-empty={!field.value}
                                className={cn("font-normal data-[empty=true]:text-muted-foreground flex justify-evenly items-center rounded-md w-full border border-input",
                                    fieldState.error && "border-destructive"
                                )}
                            >
                                {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                                <ChevronDownIcon data-icon="inline-end" />
                            </Button>
                        }
                        />
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value ? new Date(field.value) : undefined}
                                onSelect={field.onChange}
                                defaultMonth={field.value ? new Date(field.value) : undefined}
                                month={month}
                                onMonthChange={setMonth}
                                disabled={[
                                    (date) => date.getMonth() !== month.getMonth() ||
                                        date.getFullYear() !== month.getFullYear(),
                                    { dayOfWeek: [0] }
                                ]}
                                captionLayout="dropdown"
                            />
                        </PopoverContent>
                    </Popover>
                    {
                        fieldState.error && (
                            <Label className="text-destructive">
                                {fieldState.error.message}
                            </Label>
                        )
                    }
                </>
            )}
        />
    )
}
export { DatePicker }
