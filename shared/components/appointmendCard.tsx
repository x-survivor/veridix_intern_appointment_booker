import { cn } from "@/shared/lib/utils"
import { Label } from "./ui/label"
import { appointment } from "../constants/types/appointmentType"
import { updateStatus } from "@/features/(secure)/appointments/services/updateStatus"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/shared/components/ui/select";

const AppointmentCard = ({ data, refetch }: { data: appointment, refetch: () => Promise<void> }) => {
    const formatString = (str: string) => {
        const words = str.split(" ");
        const formattedWords = words.map((word) => {
            return word.charAt(0).toUpperCase() + word.slice(1);
        });
        return formattedWords.join(" ");
    }
    const patient_initials = data.patient_name[0]?.toUpperCase()
    return (
        <>
            <td className="flex w-8 shrink-0 text-primary-foreground">
                <span
                    className="w-8 aspect-square flex justify-center items-center rounded-full bg-primary font-bold"
                >
                    {patient_initials}
                </span>
            </td>
            <td className="flex min-w-0 flex-2 items-start justify-start text-lg">
                {data.patient_name}
            </td>
            <td className="flex min-w-0 flex-2 flex-col justify-evenly align-text-start">
                <div>
                    {data.date}
                </div>
            </td>
            <td className="flex min-w-0 flex-1 items-center justify-evenly">
                {data.start_time}
            </td>
            <td className="flex min-w-0 flex-2 items-center justify-evenly">
                {data.doctor_name}
            </td>
            <td
                className="flex min-w-0 flex-[1.5] items-center justify-evenly gap-2"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
            >
                <div className={cn("flex w-full justify-center items-center gap-2"
                )}>
                    <Select onValueChange={(value) => {
                        if (value === "completed" || value === "cancelled" || value === "booked") {
                            updateStatus(data.id, value, refetch)
                        }
                    }} defaultValue={data.status}>
                        <SelectTrigger className={cn("w-1/2 flex justify-center items-center rounded-md border border-input p-2 cursor-pointer",
                            data.status == "booked" && "bg-status-booked/10",
                            data.status == "cancelled" && "bg-status-cancelled/10",
                            data.status == "completed" && "bg-status-completed/10",
                        )}>
                            <SelectValue placeholder={formatString(data.status)} />
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false} className="w-full rounded-md sticky top-0">
                            <SelectItem className="cursor-pointer" value="booked">Booked</SelectItem>
                            <SelectItem className="cursor-pointer" value="completed">Completed</SelectItem>
                            <SelectItem className="cursor-pointer" value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </td>
            <td className="flex min-w-0 flex-1 items-center justify-evenly font-semibold">
                <Label className={cn("px-2 py-1",
                    data.status == "booked" && "border border-status-booked/30 bg-status-booked/10 rounded-full text-status-booked",
                    data.status == "cancelled" && "border border-status-cancelled/30 bg-status-cancelled/10 rounded-full text-status-cancelled",
                    data.status == "completed" && "border border-status-completed/30 bg-status-completed/10 rounded-full text-status-completed",
                )}>
                    {data.status}
                </Label>
            </td>

        </>
    )
}

export { AppointmentCard }
