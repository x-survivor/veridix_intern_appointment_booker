import { clientsType } from "@/shared/constants/types/clientsType";
import { TableBody, TableRow, TableCell } from "@/shared/components/ui/table";
import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";
import { format } from "date-fns";
import { Button } from "@/shared/components/ui/button";

type TableListType = {
    data: clientsType[];
    isLoading: boolean;
    isError: string | undefined | null;
    editForm: (data: clientsType) => void;
};

const TableLIst = ({ data, isLoading, isError, editForm }: TableListType) => {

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
                ) : data.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={6} className="border-0 py-12 text-center text-muted-foreground">
                            No patients found.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((value, index) => {
                        const parsedDate = new Date(value.dob);
                        const formattedDate = Number.isNaN(parsedDate.getTime())
                            ? value.dob
                            : format(parsedDate, "dd-MM-yyyy");

                        return (
                            <TableRow onClick={() => editForm(value)} className="h-14 border-b border-border/60" key={`${value.email || value.phone}-${index}`}>
                                <TableCell className="px-4 font-medium">{value.name}</TableCell>
                                <TableCell className="px-4 text-muted-foreground">{value.email || "—"}</TableCell>
                                <TableCell className="px-4 text-center">{formattedDate}</TableCell>
                                <TableCell className="px-4 text-center capitalize">{value.sex}</TableCell>
                                <TableCell className="px-4 text-center">{value.city}</TableCell>
                                <TableCell className="px-4 text-center">
                                    <Button variant="ghost" size="sm" className="cursor-pointer">...</Button>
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