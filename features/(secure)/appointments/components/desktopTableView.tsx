import { Dispatch, SetStateAction } from "react";
import { Plus, RefreshCw, RotateCw } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

import { DatePicker } from "@/shared/components/datePicker";
import { AppointmentCard } from "@/shared/components/appointmendCard";
import { TablePaginationFooter } from "@/shared/components/tablePaginationFooter";
import { FilterSelection } from "./filterSelection";

import { doctors } from "@/shared/constants/datasets/doctors";
import { status } from "@/shared/constants/datasets/status";
import { InitalFilter } from "@/shared/constants/datasets/initialFilter";

import { filter } from "@/shared/constants/types/filterType";
import { appointment } from "@/shared/constants/types/appointmentType";

import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";

type DesktopViewProps = {
  filter: filter;
  filteredData: appointment[];
  loading: boolean;
  error: { message: string };
  onCreateAppointment: () => void;
  onEditAppointment: (data: appointment) => void;
  setFilter: Dispatch<SetStateAction<filter>>;
  refetch: (page?: number, limit?: number) => Promise<void>;
  total: number;
  pageLimit: number;
  setPageLimit: Dispatch<SetStateAction<number>>;
  currentPage: number;
};

const DesktopView = ({
  filter,
  setFilter,
  onCreateAppointment,
  onEditAppointment,
  filteredData,
  loading,
  error,
  refetch,
  total,
  pageLimit,
  setPageLimit,
  currentPage,
}: DesktopViewProps) => {
  const isFilterInitial = Object.values(InitalFilter).every(
    (value, key) => value === Object.values(filter)[key],
  );

  return (
    <section className="hidden min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl border border-border bg-sidebar shadow-sm lg:flex">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3 xl:px-6 xl:py-4">
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <h1 className="text-lg font-bold text-foreground xl:text-2xl">
            Appointments Table
          </h1>
          <Button
            onClick={() => void refetch(currentPage, pageLimit)}
            variant="ghost"
            size="icon-sm"
            aria-label="Refresh appointments"
            className="rounded-full shadow-sm hover:cursor-pointer hover:bg-background hover:shadow-md"
          >
            <RefreshCw />
          </Button>
          <Button
            onClick={() => setFilter(InitalFilter)}
            variant="ghost"
            size="sm"
            disabled={isFilterInitial}
            className="cursor-pointer rounded-md border border-border bg-linear-to-t from-destructive/5 to-sidebar px-2.5 active:bg-sidebar"
          >
            <RotateCw className="h-auto w-3.5" />
            Reset
          </Button>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <FilterSelection
            filter={filter?.filterByDoctor}
            setFilter={setFilter}
            data={doctors}
            title="Doctor Name"
            className="min-w-0 flex-1 max-w-44"
          />
          <FilterSelection
            filter={filter?.filterByStatus}
            setFilter={setFilter}
            data={status}
            title="Status"
            className="min-w-0 flex-1 max-w-40"
          />
          <DatePicker
            filter={filter?.filterByDate}
            setFilter={setFilter}
            className="min-w-0 flex-1 max-w-44"
          />
          <Button
            onClick={onCreateAppointment}
            size="sm"
            className="shrink-0 rounded-md bg-accent px-3 text-accent-foreground hover:cursor-pointer hover:bg-accent/90 xl:px-4"
          >
            <Plus /> Appointment
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden [&_[data-slot=table-container]]:min-h-0 [&_[data-slot=table-container]]:flex-1 [&_[data-slot=table-container]]:overflow-auto [&_[data-slot=table-container]]:scrollbar-thin [&_[data-slot=table-container]]:scrollbar-track-sidebar [&_[data-slot=table-container]]:scrollbar-thumb-foreground">
        <Table className="w-full rounded-none border-0">
          <TableHeader className="sticky top-0 z-10 bg-background shadow-[inset_0_-1px_0_0_var(--border)]">
            <TableRow className="hover:bg-background">
              <TableHead className="w-12 px-4" aria-label="Patient initials" />
              <TableHead className="px-4 font-bold text-foreground">
                Patient Name
              </TableHead>
              <TableHead className="px-4 font-bold text-foreground">
                Appointment Date
              </TableHead>
              <TableHead className="px-4 text-center font-bold text-foreground">
                Start Time
              </TableHead>
              <TableHead className="px-4 text-center font-bold text-foreground">
                Doctor Name
              </TableHead>
              <TableHead className="px-4 text-center font-bold text-foreground">
                Action
              </TableHead>
              <TableHead className="px-4 text-center font-bold text-foreground">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody className="w-full">
            {loading ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="border-0 py-12 text-center">
                  <div className="mx-auto w-16">
                    <LoadingSkeleton />
                  </div>
                </TableCell>
              </TableRow>
            ) : error.message ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="border-0 py-8 text-center">
                  <ErrorSkeleton error={error} />
                </TableCell>
              </TableRow>
            ) : filteredData.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="border-0 py-12 text-center text-muted-foreground"
                >
                  No appointments found.
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((data) => (
                <TableRow
                  key={data.id}
                  tabIndex={0}
                  aria-label={`Edit appointment for ${data.patient_name}`}
                  onClick={() => onEditAppointment(data)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onEditAppointment(data);
                    }
                  }}
                  className="h-14 cursor-pointer border-b border-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <AppointmentCard
                    data={data}
                    refetch={() => refetch(currentPage, pageLimit)}
                  />
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TablePaginationFooter
        total={total}
        currentPage={currentPage}
        pageLimit={pageLimit}
        setPageLimit={setPageLimit}
        refetch={refetch}
        itemLabel="appointments"
      />
    </section>
  );
};

export { DesktopView };
