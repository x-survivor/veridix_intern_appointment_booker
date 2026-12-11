import { cn } from "@/shared/lib/utils";
import { Label } from "./ui/label";
import { TableCell } from "./ui/table";
import { appointment } from "../constants/types/appointmentType";
import { updateStatus } from "@/features/(secure)/appointments/services/updateStatus";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/shared/components/ui/select";

const AppointmentCard = ({
  data,
  refetch,
}: {
  data: appointment;
  refetch: () => Promise<void>;
}) => {
  const formatString = (str: string) => {
    const words = str.split(" ");
    const formattedWords = words.map((word) => {
      return word.charAt(0).toUpperCase() + word.slice(1);
    });
    return formattedWords.join(" ");
  };

  const patientInitials = data.patient_name[0]?.toUpperCase();

  return (
    <>
      <TableCell className="w-12 px-4">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
          {patientInitials}
        </span>
      </TableCell>
      <TableCell className="px-4 font-medium text-foreground">
        {data.patient_name}
      </TableCell>
      <TableCell className="px-4 text-muted-foreground">{data.date}</TableCell>
      <TableCell className="px-4 text-center">{data.start_time}</TableCell>
      <TableCell className="px-4 text-center">{data.doctor_name}</TableCell>
      <TableCell
        className="px-4 text-center"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-center">
          <Select
            value={data.status}
            onValueChange={(value) => {
              if (
                value === "completed" ||
                value === "cancelled" ||
                value === "booked"
              ) {
                void updateStatus(data.id, value, refetch);
              }
            }}
          >
            <SelectTrigger
              size="sm"
              className={cn(
                "w-32 cursor-pointer justify-between rounded-md border border-input px-2.5",
                data.status === "booked" && "bg-status-booked/10",
                data.status === "cancelled" && "bg-status-cancelled/10",
                data.status === "completed" && "bg-status-completed/10",
              )}
            >
              <SelectValue placeholder={formatString(data.status)} />
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              className="sticky top-0 w-32 rounded-md"
            >
              <SelectItem className="cursor-pointer" value="booked">
                Booked
              </SelectItem>
              <SelectItem className="cursor-pointer" value="completed">
                Completed
              </SelectItem>
              <SelectItem className="cursor-pointer" value="cancelled">
                Cancelled
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </TableCell>
      <TableCell className="px-4 text-center font-semibold">
        <Label
          className={cn(
            "inline-flex rounded-full border px-2.5 py-1 capitalize",
            data.status === "booked" &&
              "border-status-booked/30 bg-status-booked/10 text-status-booked",
            data.status === "cancelled" &&
              "border-status-cancelled/30 bg-status-cancelled/10 text-status-cancelled",
            data.status === "completed" &&
              "border-status-completed/30 bg-status-completed/10 text-status-completed",
          )}
        >
          {data.status}
        </Label>
      </TableCell>
    </>
  );
};

export { AppointmentCard };
