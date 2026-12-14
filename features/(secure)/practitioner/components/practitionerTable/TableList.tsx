import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { TableBody, TableRow, TableCell } from "@/shared/components/ui/table";
import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/lib/utils";

type TableListType = {
  data: practitionerType[];
  isLoading: boolean;
  isError: string | undefined | null;
  editForm: (data: practitionerType) => void;
};

const TableList = ({ data, isLoading, isError, editForm }: TableListType) => {
  return (
    <TableBody className="w-full">
      {isLoading ? (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={8} className="border-0 py-12 text-center">
            <div className="mx-auto w-16">
              <LoadingSkeleton />
            </div>
          </TableCell>
        </TableRow>
      ) : isError ? (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={8} className="border-0 py-8 text-center">
            <ErrorSkeleton message={isError} />
          </TableCell>
        </TableRow>
      ) : data.length === 0 ? (
        <TableRow className="hover:bg-transparent">
          <TableCell
            colSpan={8}
            className="border-0 py-12 text-center text-muted-foreground"
          >
            No practitioners found.
          </TableCell>
        </TableRow>
      ) : (
        data.map((value, index) => {
          const fullName =
            [...(value.name?.[0]?.given ?? []), value.name?.[0]?.family]
              .filter(Boolean)
              .join(" ") || "—";
          const doctorId = value.identifier?.[0]?.value || value.id || "—";
          const qualification = value.qualification?.[0]?.code?.text || "—";
          const email =
            value.telecom?.find((item) => item.system === "email")?.value ||
            "—";
          const phone =
            value.telecom?.find((item) => item.system === "phone")?.value ||
            "—";
          const city = value.address?.[0]?.city || "—";

          return (
            <TableRow
              className="h-14 border-b border-border/60"
              key={value.id ?? `${doctorId}-${index}`}
            >
              <TableCell
                onClick={() => editForm(value)}
                className="cursor-pointer px-4 font-medium hover:text-accent"
              >
                {fullName}
              </TableCell>
              <TableCell className="px-4 font-mono text-xs text-muted-foreground">
                {doctorId}
              </TableCell>
              <TableCell className="px-4">{qualification}</TableCell>
              <TableCell className="px-4 text-muted-foreground">
                {email}
              </TableCell>
              <TableCell className="px-4 text-center">{phone}</TableCell>
              <TableCell className="px-4 text-center">{city}</TableCell>
              <TableCell className="px-4 text-center">
                <Label
                  className={cn(
                    "inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold",
                    value.active
                      ? "border-status-completed/30 bg-status-completed/10 text-status-completed"
                      : "border-status-cancelled/30 bg-status-cancelled/10 text-status-cancelled",
                  )}
                >
                  {value.active ? "Active" : "Inactive"}
                </Label>
              </TableCell>
              <TableCell className="px-4 text-center">
                <Button variant="ghost" size="sm" className="cursor-pointer">
                  ...
                </Button>
              </TableCell>
            </TableRow>
          );
        })
      )}
    </TableBody>
  );
};

export { TableList };
