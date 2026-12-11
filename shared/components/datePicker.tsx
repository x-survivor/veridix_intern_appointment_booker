import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { Button } from "./ui/button";
import { ChevronDownIcon, X, CalendarDays } from "lucide-react"
import { format } from "date-fns";
import { filter } from "../constants/types/filterType";
import { Dispatch, SetStateAction, useState } from "react";
import { cn } from "@/shared/lib/utils";

const DatePicker = ({
    filter,
    setFilter,
    className,
}: {
    filter: string;
    setFilter: Dispatch<SetStateAction<filter>>;
    className?: string;
}) => {
    const [trigger, setTrigger] = useState(false);
    return (
        <Popover open={trigger} onOpenChange={setTrigger}>
            <div className={cn("flex h-9 items-center rounded-md border border-input px-1", className)}>
                <span
                    onClick={() => setFilter((prev) => ({ ...prev, filterByDate: "" }))}
                    className={cn(
                        "hidden w-6 shrink-0 items-center justify-center text-foreground hover:cursor-pointer hover:text-destructive",
                        filter && "flex",
                    )}
                >
                    <X className="size-3.5" />
                </span>
                <PopoverTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            data-empty={!filter}
                            className="h-full min-w-0 flex-1 justify-between border-0 px-2 text-left text-xs font-normal tracking-normal normal-case hover:cursor-pointer hover:bg-sidebar data-[empty=true]:text-muted-foreground"
                        >
                            <span className="flex min-w-0 items-center gap-1.5">
                                <CalendarDays className="size-3.5 shrink-0" />
                                <span className="truncate">{filter ? filter : "Filter By Date"}</span>
                            </span>
                            <ChevronDownIcon data-icon="inline-end" className="shrink-0" />
                        </Button>
                    }
                />
            </div>
            <PopoverContent className="w-auto bg-sidebar" align="start">
                <Calendar
                    mode="single"
                    selected={filter ? new Date(filter) : undefined}
                    onSelect={
                        (value) => {
                            if (value == undefined) { return };
                            setFilter(
                                (prev) => (
                                    { ...prev, filterByDate: format(value.toDateString(), "MMMM do, yyyy") }
                                ))
                            setTrigger(false);
                        }}
                    disabled={{
                        dayOfWeek: 0
                    }}
                />
            </PopoverContent>
        </Popover>
    )
}

export { DatePicker }
