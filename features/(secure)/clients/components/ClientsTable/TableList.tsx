import { useRouter } from "next/navigation";
import { clientsType } from "@/shared/constants/types/clientsType";
import { TableBody, TableRow, TableCell } from "@/shared/components/ui/table";
import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";
import { format } from "date-fns";
import { Button } from "@/shared/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/shared/components/ui/popover";
import { Pencil, Trash } from "lucide-react";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/shared/components/ui/alert-dialog";
import { Label } from "@/shared/components/ui/label";
import { useState } from "react";
import { DeletePatient } from "../../services/deleteClients";

type TableListType = {
    data: clientsType[];
    isLoading: boolean;
    isError: string | undefined | null;
    editForm: (data: clientsType) => void;
    refetch: (page?: number, limit?: number, q?: string) => Promise<void>;
};

const TableLIst = ({ data, isLoading, isError, editForm, refetch }: TableListType) => {
    const [deleteTrigger, setDeleteTrigger] = useState<boolean>(false);
    const [id, setId] = useState<string | number | undefined>(undefined);
    const router = useRouter();

    const handleDeletion = async () => {
        if (!id) return;
        setDeleteTrigger(true);
        await DeletePatient(id);
        setDeleteTrigger(false);
        await refetch();
    }
    return (
        <>
            <TableBody className="w-full">
                {isLoading ? (
                    <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={6} className="border-0 py-12 text-center">
                            <div className="mx-auto w-16">
                                <LoadingSkeleton />
                            </div>
                        </TableCell>
                    </TableRow>
                ) : isError ? (
                    <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={6} className="border-0 py-8 text-center">
                            <ErrorSkeleton message={isError} />
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((value, index) => {
                        const parsedDate = new Date(value.dob);
                        const formattedDate = Number.isNaN(parsedDate.getTime())
                            ? value.dob
                            : format(parsedDate, "dd-MM-yyyy");

                        return (
                            <TableRow className="h-14 border-b border-border/60" key={`${value.email || value.phone}-${index}`}>
                                <TableCell onClick={() => router.push(`/clients/${value.id}`)} className="px-4 font-medium cursor-pointer hover:text-accent">{value.name}</TableCell>
                                <TableCell className="px-4 text-muted-foreground">{value.email || "—"}</TableCell>
                                <TableCell className="px-4 text-center">{formattedDate}</TableCell>
                                <TableCell className="px-4 text-center capitalize">{value.sex}</TableCell>
                                <TableCell className="px-4 text-center">{value.city}</TableCell>
                                <TableCell className="px-4 text-center">
                                    <Popover>
                                        <PopoverTrigger render={
                                            <Button variant="ghost" size="sm" className="cursor-pointer">...</Button>
                                        } />
                                        <PopoverContent align="end" className={`w-30 rounded-md gap-1 p-0`}>
                                            <Button onClick={() => editForm(value)} variant={`ghost`} className={`w-full hover:bg-background rounded-t-md justify-start cursor-pointer`}><Pencil /> Edit</Button>
                                            <Button onClick={() => {
                                                setId(value.id);
                                                setDeleteTrigger(true);
                                            }} variant={`ghost`} className={`w-full hover:bg-destructive hover:text-accent-foreground rounded-b-md justify-start cursor-pointer`}><Trash />Delete</Button>
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </TableRow>
                        );
                    })
                )}
                <AlertDialog open={deleteTrigger} onOpenChange={setDeleteTrigger}>
                    <AlertDialogContent className={"rounded-md"}>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        </AlertDialogHeader>
                        <div className="flex w-full gap-2">
                            <Button onClick={() => setDeleteTrigger(false)} variant={"default"} className="w-1/2 rounded-md cursor-pointer bg-transparent text-success border border-success/30 hover:bg-success/20">Cancel</Button>
                            <Button onClick={handleDeletion} variant={"default"} className="w-1/2 rounded-md cursor-pointer border-destructive/50 bg-destructive/20 text-destructive hover:bg-destructive/30">Delete</Button>
                        </div>
                    </AlertDialogContent>
                </AlertDialog>
            </TableBody>
        </>
    );
};

export { TableLIst };