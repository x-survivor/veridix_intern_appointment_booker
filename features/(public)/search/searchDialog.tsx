import { cn } from "@/shared/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Dispatch, SetStateAction, useRef, useState } from "react";
import { Input } from "@/shared/components/ui/input";
import { Search, X } from "lucide-react";
import { useSearch } from "./hooks/search";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Label } from "@/shared/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/shared/components/ui/select";
import { updateStatus } from "../../(secure)/appointments/services/updateStatus";
import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";
import { Button } from "@/shared/components/ui/button";

const SearchDialog = ({ searchDialogTrigger, setSearchDialogTrigger }: { searchDialogTrigger: boolean, setSearchDialogTrigger: Dispatch<SetStateAction<boolean>> }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const { loading, error, searchResult, refetch } = useSearch(searchQuery);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleSearch = (value: string) => {
        setSearchQuery(value);
    };

    const handleDialogClose = () => {
        setSearchDialogTrigger(false);
        setSearchQuery("");
    }

    return (
        <>
            <Dialog open={searchDialogTrigger} onOpenChange={handleDialogClose}>
                <DialogContent className="rounded-md h-[75vh] w-270 bg-background p-0" showCloseButton={false} initialFocus={inputRef}>
                    <DialogHeader className="w-full">
                        <div className="w-full flex justify-end px-2 bg-sidebar rounded-t-md gap-2">
                            <Label className="flex-1">Search Dialog</Label>
                            <Button size={"sm"} onClick={handleDialogClose} className={"px-1 bg-sidebar text-foreground hover:bg-sidebar hover:text-destructive rounded-md"}>
                                <Label>Close</Label>
                            </Button>
                        </div>
                        <DialogTitle className="w-full flex justify-between items-center lg:border px-2 gap-2">
                            <div className="flex justify-end lg:justify-center items-center w-full lg:w-[10%]">
                                <Search className="w-4 h-auto" />
                            </div>
                            <Input ref={inputRef} value={searchQuery} onChange={(e) => handleSearch(e.target.value)} type="text" className="block lg:w-[90%] border-0 px-2 placeholder:text-xs placeholder:text-muted-foreground" placeholder="Search by patient name or doctor name..." />
                            {
                                searchQuery && <div onClick={() => setSearchQuery("")} className="flex justify-end lg:justify-center items-center w-full lg:w-[10%] cursor-pointer hover:text-accent">
                                    <X className="w-4 h-auto" />
                                </div>
                            }
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col justify-start gap-4 h-full px-2 overflow-auto scrollbar-thin scrollbar-thumb-foreground no-scrollbar-arrows">
                        {
                            loading ? <LoadingSkeleton /> : error ? <ErrorSkeleton error={error} /> : searchResult ? searchResult.map((data) => (
                                <section key={data.id}>
                                    <Card className="rounded-md w-full bg-sidebar">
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
                                            <article className={cn("flex gap-2")}>
                                                <Select onValueChange={(value) => {
                                                    if (value === "completed" || value === "cancelled" || value === "booked") {
                                                        updateStatus(data.id, value, refetch)
                                                    }
                                                }} defaultValue={data.status}>
                                                    <SelectTrigger className={cn("w-full flex justify-center items-center rounded-md border border-input p-2 cursor-pointer",
                                                        data.status == "booked" && "bg-status-booked/10",
                                                        data.status == "cancelled" && "bg-status-cancelled/10",
                                                        data.status == "completed" && "bg-status-completed/10",
                                                    )}>
                                                        <SelectValue placeholder={data.status} />
                                                    </SelectTrigger>
                                                    <SelectContent alignItemWithTrigger={false} className="w-full rounded-md sticky top-0">
                                                        <SelectItem className="cursor-pointer" value="booked">Booked</SelectItem>
                                                        <SelectItem className="cursor-pointer" value="completed">Completed</SelectItem>
                                                        <SelectItem className="cursor-pointer" value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </article>
                                        </CardContent>
                                    </Card>
                                </section >
                            )) : <p className="text-sm text-center text-foreground/20">Find an Appointment</p>
                        }
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}

export { SearchDialog }
