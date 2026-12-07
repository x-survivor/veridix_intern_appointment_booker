import { appointment } from "@/shared/constants/types/appointmentType";
import { Card, CardContent } from "@/shared/components/ui/card"
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils"
import { updateStatus } from "@/features/(secure)/appointments/services/updateStatus";


const ResponsiveAppointmentCard = ({data, refetch, onEdit}: {data:appointment, refetch:()=>Promise<void>, onEdit: (data: appointment) => void}) => {
    return (

        <Card
            className="w-full cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            tabIndex={0}
            aria-label={`Edit appointment for ${data.patient_name}`}
            onClick={() => onEdit(data)}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onEdit(data);
                }
            }}
        >
            <CardContent className="w-full flex flex-col gap-4">
                <article className="flex justify-between">
                    <div>
                        <h6 className="text-xs text-muted-foreground">Patient Name</h6>
                        <Label className="text-2xl font-bold">{data.patient_name}</Label>
                    </div>
                    <div>
                        <Label className={cn(
                            "px-2 py-0.5 rounded-full",
                            "border",
                            data.status == "booked" && "border-status-booked/30 bg-status-booked/10 text-status-booked",
                            data.status == "cancelled" && "border-status-cancelled/30 bg-status-cancelled/10 text-status-cancelled",
                            data.status == "completed" && "border-status-completed/30 bg-status-completed/10 text-status-completed",
                        )}>
                            {data.status}
                        </Label>
                    </div>
                </article>
                <hr />
                <article className="flex justify-between items-center">
                    <div>
                        <h6 className="text-xs text-muted-foreground">Doctor Name</h6>
                        <Label className="text-md font-medium">{data.doctor_name}</Label>
                    </div>
                    <div>
                        <h6 className="text-xs text-muted-foreground flex justify-end items-center">Date & Time</h6>
                        <Label className="flex justify-end items-center">
                            {data.date}
                        </Label>
                        <Label className="flex justify-end items-center">
                            {data.start_time}
                        </Label>
                    </div>
                </article>
                <article
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                    className={cn("hidden gap-2",
                    data.status == "booked" && "flex"
                )}>
                    <Button onClick={()=>updateStatus(data.id, "cancelled", refetch)} className="grow w-1/2 rounded-md bg-destructive/10 text-destructive hover:bg-destructive/20">Cancel</Button>
                    <Button onClick={()=>updateStatus(data.id, "completed", refetch)} className="grow w-1/2 rounded-md bg-success text-success-foreground hover:bg-success/90">Complete</Button>
                </article>
            </CardContent>
        </Card>

    )
}

export { ResponsiveAppointmentCard };
