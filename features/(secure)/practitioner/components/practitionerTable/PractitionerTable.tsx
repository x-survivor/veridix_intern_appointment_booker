import type { Dispatch, SetStateAction } from "react";
import { Plus, RefreshCw } from "lucide-react";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { Table } from "@/shared/components/ui/table";
import { Button } from "@/shared/components/ui/button";
import { TablePaginationFooter } from "@/shared/components/tablePaginationFooter";
import { PractitionerTableHeader } from "./TableHeader";
import { TableList } from "./TableList";

type PractitionerTableProps = {
  data: practitionerType[];
  isLoading: boolean;
  isError: string | undefined | null;
  total: number;
  currentPage: number;
  pageLimit: number;
  setPageLimit: Dispatch<SetStateAction<number>>;
  refetch: (page?: number, limit?: number) => Promise<void>;
  editForm: (data: practitionerType) => void;
  openForm: () => void;
};

const PractitionerTable = ({
  data,
  isLoading,
  isError,
  total,
  currentPage,
  pageLimit,
  setPageLimit,
  editForm,
  refetch,
  openForm,
}: PractitionerTableProps) => {
  return (
    <section className="mt-3 flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl border border-border bg-sidebar shadow-sm">
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <h1 className="text-xl font-bold text-foreground lg:text-2xl">
            Practitioners Table
          </h1>
          <Button
            onClick={() => void refetch(currentPage, pageLimit)}
            variant="ghost"
            size="icon-sm"
            aria-label="Refresh practitioners"
            className="rounded-full shadow-sm hover:cursor-pointer hover:bg-background hover:shadow-md"
          >
            <RefreshCw />
          </Button>
        </div>
        <Button
          className="w-auto cursor-pointer rounded-md bg-accent text-accent-foreground hover:bg-accent/90"
          onClick={openForm}
        >
          <Plus /> Add Practitioner
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden **:data-[slot=table-container]:min-h-0 **:data-[slot=table-container]:flex-1 **:data-[slot=table-container]:overflow-auto **:data-[slot=table-container]:scrollbar-thin **:data-[slot=table-container]:scrollbar-track-sidebar **:data-[slot=table-container]:scrollbar-thumb-foreground">
        <Table className="w-full rounded-none border-0">
          <PractitionerTableHeader />
          <TableList
            data={data}
            isLoading={isLoading}
            isError={isError}
            editForm={editForm}
          />
        </Table>
      </div>

      <TablePaginationFooter
        total={total}
        currentPage={currentPage}
        pageLimit={pageLimit}
        setPageLimit={setPageLimit}
        refetch={refetch}
        itemLabel="practitioners"
      />
    </section>
  );
};

export { PractitionerTable };
