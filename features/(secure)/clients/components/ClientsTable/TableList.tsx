import { useRouter } from "next/navigation";
import { clientsType } from "@/shared/constants/types/clientsType";
import { TableBody, TableRow, TableCell } from "@/shared/components/ui/table";
import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";
import { format } from "date-fns";
import { Button } from "@/shared/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/shared/components/ui/popover";
import { Pencil, Trash } from "lucide-react";

type TableListType = {
    data: clientsType[];
    isLoading: boolean;
    isError: string | undefined | null;
    editForm: (data: clientsType) => void;
};

const TableLIst = ({ data, isLoading, isError, editForm }: TableListType) => {
    const router = useRouter();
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
                                            <Button onClick={()=> editForm(value)} variant={`ghost`} className={`w-full hover:bg-background rounded-t-md justify-start cursor-pointer`}><Pencil/> Edit</Button>
                                            <Button variant={`ghost`} className={`w-full hover:bg-destructive hover:text-accent-foreground rounded-b-md justify-start cursor-pointer`}><Trash />Delete</Button>
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </TableRow>
                        );
                    })
                )}
            </TableBody>
        </>
    );
};

export { TableLIst };