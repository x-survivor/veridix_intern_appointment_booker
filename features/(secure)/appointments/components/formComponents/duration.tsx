import { cn } from "@/shared/lib/utils"
import { Input } from "@/shared/components/ui/input"
import { Label } from "@/shared/components/ui/label"
import { useFormContext, Controller } from "react-hook-form";
import { appointmentFormType } from "@/shared/constants/types/appointmentFormType";
import { TimePicker } from "@/shared/components/reui/time-picker";


const Duration = () => {
    const { register, formState, control } = useFormContext<appointmentFormType>();
    const error = formState.errors.duration;
    return (
        <div className="flex flex-col justify-center items-start gap-2">
            <div className="w-full flex justify-between gap-2">
                <div className="w-1/2 flex flex-col gap-2">
                    <Label>Duration</Label>
                    <Input
                        type="number"
                        className={cn("rounded-md px-2 border border-input placeholder:text-muted-foreground",
                            error && "border-destructive"
                        )}
                        placeholder="Duration"
                        min={15}
                        step={15}
                        {...register("duration", {
                            valueAsNumber: true,
                            required: { value: true, message: "Fill in Duration" }
                        })}
                    />
                    <Label className="text-destructive">{error && error?.message}</Label>
                </div>
                <div className="w-1/2 flex flex-col gap-2">
                    <Label>Appointment Time</Label>
                    <Controller
                        name="start_time"
                        control={control}
                        rules={{ required: { value: true, message: "Pick Start Time" } }}
                        render={({ field, fieldState }) => (
                            <>
                                <TimePicker
                                    id="appointment-time"
                                    value={field.value || null}
                                    hourCycle={12}
                                    minuteStep={15}
                                    min="09:00"
                                    max="17:00"
                                    onValueChange={field.onChange}
                                    className={cn("border border-input rounded-md",
                                        fieldState.error && "border-destructive"
                                    )}
                                />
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
                </div>
            </div>
        </div>
    )
}

export { Duration }
