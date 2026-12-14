import { TableHeader, TableRow, TableHead } from "@/shared/components/ui/table";

const ClientsTableHeader = () => {
    return (
        <TableHeader className="sticky top-0 z-10 bg-background shadow-[inset_0_-1px_0_0_var(--border)]">
            <TableRow className="hover:bg-background">
                <TableHead className="px-4 font-bold text-foreground">Patient Name</TableHead>
                <TableHead className="px-4 font-bold text-foreground">Email</TableHead>
                <TableHead className="px-4 text-center font-bold text-foreground">DOB</TableHead>
                <TableHead className="px-4 text-center font-bold text-foreground">Gender</TableHead>
                <TableHead className="px-4 text-center font-bold text-foreground">City</TableHead>
                <TableHead className="px-4 text-center font-bold text-foreground">Action</TableHead>
            </TableRow>
        </TableHeader>
    );
};

export { ClientsTableHeader };