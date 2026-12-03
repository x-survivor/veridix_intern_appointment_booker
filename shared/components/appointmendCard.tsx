import { cn } from "@/shared/lib/utils"
import { Label } from "./ui/label"
import { appointment } from "../constants/types/appointmentType"
import { updateStatus } from "@/features/(public)/appointments/services/updateStatus"
import { alphabetColors } from "@/shared/constants/alphabetColor";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/shared/components/ui/select";

const AppointmentCard = ({ data, refetch }: { data: appointment, refetch: () => Promise<void> }) => {
    const formatString = (str: string) => {
        const words = str.split(" ");
        const formattedWords = words.map((word) => {
            return word.charAt(0).toUpperCase() + word.slice(1);
        });
        return formattedWords.join(" ");
    }
    const patient_initials = data.patient_name[0]?.toUpperCase() as keyof typeof alphabetColors
    return (
        <>
            <td className="flex w-8 shrink-0 text-background">
                <span style={{
                    backgroundColor: alphabetColors[patient_initials]
                }}
                    className="w-8 aspect-square flex justify-center items-center rounded-full font-bold"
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
            <td className="flex min-w-0 flex-[1.5] items-center justify-evenly gap-2">
                <div className={cn("flex w-full justify-center items-center gap-2"
                )}>
                    <Select onValueChange={(value) => {
                        if (value === "completed" || value === "cancelled" || value === "booked") {
                            updateStatus(data.id, value, refetch)
                        }
                    }} defaultValue={data.status}>
                        <SelectTrigger className={cn("w-1/2 flex justify-center items-center rounded-md border border-black/30 p-2 cursor-pointer",
                            data.status == "booked" && "bg-status-booked/5",
                            data.status == "cancelled" && "bg-status-cancelled/5",
                            data.status == "completed" && "bg-status-completed/5",
                        )}>
                            <SelectValue placeholder={formatString(data.status)} />
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false} className="w-1/2 rounded-md sticky top-0">
                            <SelectItem className="cursor-pointer" value="booked">Booked</SelectItem>
                            <SelectItem className="cursor-pointer" value="completed">Completed</SelectItem>
                            <SelectItem className="cursor-pointer" value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </td>
            <td className="flex min-w-0 flex-1 items-center justify-evenly font-semibold">
                <Label className={cn("px-2 py-1",
                    data.status == "booked" && "bg-status-booked rounded-full text-success-foreground",
                    data.status == "cancelled" && "bg-status-cancelled rounded-full text-destructive-foreground",
                    data.status == "completed" && "bg-status-completed rounded-full text-success-foreground",
                )}>
                    {data.status}
                </Label>
            </td>

        </>
    )
}

export { AppointmentCard }
