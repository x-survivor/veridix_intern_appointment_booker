import { cn } from "@/shared/lib/utils";
import { Dispatch, SetStateAction } from "react";
import { Plus, RefreshCw, ChevronRight, ChevronLeft, RotateCw } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";

import { DatePicker } from "@/shared/components/datePicker";
import { AppointmentCard } from "@/shared/components/appointmendCard";
import { FilterSelection } from "./filterSelection";

import { doctors } from "@/shared/constants/datasets/doctors";
import { status } from "@/shared/constants/datasets/status";
import { InitalFilter } from "@/shared/constants/datasets/initialFilter";

import { filter } from "@/shared/constants/types/filterType";
import { appointment } from "@/shared/constants/types/appointmentType";

import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";

const DesktopView = (
  {
    filter,
    setFilter,
    onCreateAppointment,
    onEditAppointment,
    filteredData,
    loading,
    error,
    refetch,
    pages,
    pageLimit,
    currentPage,
  }: {
    filter: filter;
    filteredData: appointment[];
    loading: boolean;
    error: { message: string };
    onCreateAppointment: () => void;
    onEditAppointment: (data: appointment) => void;
    setFilter: Dispatch<SetStateAction<filter>>;
    refetch: (page?: number, limit?: number) => Promise<void>;
    pages: number;
    pageLimit: { value: number; setValue: Dispatch<SetStateAction<number>> };
    currentPage: number;
  },
) => {
  const { value: limit, setValue: setLimit } = pageLimit;
  const visiblePages = 5;
  const startPage = Math.max(
    1,
    Math.min(currentPage - 2, pages - visiblePages + 1),
  );
  const endPage = Math.min(pages, startPage + visiblePages - 1);
  const pageNumbers = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );
  const isFilterInitial = Object.values(InitalFilter).every(
    (value, key) => value === Object.values(filter)[key],
  );
  return (
    <section className="hidden min-h-0 flex-col gap-3 rounded-xl bg-sidebar py-3 shadow-sm lg:mb-5 lg:flex lg:flex-1 2xl:mt-5">
      <div className="flex shrink-0 items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3 whitespace-nowrap font-bold lg:text-xl">
          <h1>Appointments Table</h1>
          <Button
            onClick={() => refetch(1, limit)}
            variant="ghost"
            aria-label="Refresh appointments"
            className="aspect-square rounded-full p-1 shadow-sm hover:cursor-pointer hover:bg-sidebar hover:shadow-md"
          >
            <RefreshCw />
          </Button>
          <Button
            onClick={() => setFilter(InitalFilter)}
            variant="ghost"
            disabled={isFilterInitial}
            className={"cursor-pointer rounded-md bg-linear-to-t from-destructive/5 to-sidebar active:bg-sidebar border border-border"}
          >
            <RotateCw className="mr-2 h-auto w-4" />
            Reset
          </Button>
        </div>
        <div className="flex w-1/2 justify-end gap-2">
          <FilterSelection
            filter={filter?.filterByDoctor}
            setFilter={setFilter}
            data={doctors}
            title="Doctor Name"
          />
          <FilterSelection
            filter={filter?.filterByStatus}
            setFilter={setFilter}
            data={status}
            title="Status"
          />
          <DatePicker filter={filter?.filterByDate} setFilter={setFilter} />
          <Button
            onClick={onCreateAppointment}
            className="rounded-md bg-accent text-accent-foreground hover:cursor-pointer hover:bg-accent/95"
          >
            <Plus /> Appointment
          </Button>
        </div>
      </div>

      <Table className="w-full shrink-0">
        <TableHeader className="bg-sidebar">
          <TableRow className="flex w-full items-center gap-x-3 bg-background font-bold hover:bg-background">
            <TableHead className="flex w-8 shrink-0 justify-center px-2 text-center font-bold" aria-label="Patient initials" />
            <TableHead className="flex min-w-0 flex-2 px-2 items-center font-bold text-lg text-foreground">Patient Name</TableHead>
            <TableHead className="flex min-w-0 flex-[1.9] px-0 items-center font-bold text-foreground">Appointment Date</TableHead>
            <TableHead className="flex min-w-0 flex-1 justify-center items-center px-0 text-center font-bold text-foreground">Start Time</TableHead>
            <TableHead className="flex min-w-0 flex-2 justify-center items-center px-0 text-center font-bold text-foreground">Doctor Name</TableHead>
            <TableHead className="flex min-w-0 flex-[1.2] justify-center items-center px-0 text-center font-bold text-foreground">Action</TableHead>
            <TableHead className="flex min-w-0 flex-[1.3] justify-center items-center px-1 text-center font-bold text-foreground">Status</TableHead>
          </TableRow>
        </TableHeader>
      </Table>

      <div className="min-h-0 px-4 flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-track-sidebar scrollbar-thumb-foreground">
        <Table className="w-full">
          <TableBody className="flex w-full flex-col">
            {loading ? (
              <TableRow className="flex min-h-40 items-center justify-center">
                <TableCell colSpan={7} className="border-0 text-center">
                  <LoadingSkeleton />
                </TableCell>
              </TableRow>
            ) : error.message ? (
              <TableRow className="flex min-h-30 items-center justify-center">
                <TableCell colSpan={7} className="border-0 text-center">
                  <ErrorSkeleton error={error}/>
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
                  className="flex w-full cursor-pointer items-center gap-x-3 border-b border-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <AppointmentCard data={data} refetch={refetch} />
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <nav aria-label="Appointment pages" className="flex items-center justify-between gap-2 px-4">
        <div className="navButtons flex">
          <Button
            onClick={() => refetch(currentPage - 1, limit)}
            variant="ghost"
            aria-label="Previous page"
            disabled={currentPage <= 1}
            className="aspect-square rounded-md p-1 text-foreground hover:cursor-pointer hover:bg-muted hover:text-muted-foreground"
          >
            <ChevronLeft />
          </Button>
          <div className="flex items-center justify-center gap-2">
            {startPage > 1 && (
              <>
                <Button
                  onClick={() => refetch(1, limit)}
                  variant="ghost"
                  className={cn(
                    "aspect-square cursor-pointer rounded-md border border-border p-1 text-foreground hover:bg-muted",
                    currentPage === 1 && "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                >
                  1
                </Button>
                {startPage > 2 && <span>...</span>}
              </>
            )}

            {pageNumbers.map((page) => (
              <Button
                key={page}
                onClick={() => refetch(page, limit)}
                variant="ghost"
                className={cn(
                  "aspect-square cursor-pointer rounded-md border border-border p-1 text-foreground hover:bg-muted",
                  currentPage === page && "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
                )}
              >
                {page}
              </Button>
            ))}

            {endPage < pages && (
              <>
                {endPage < pages - 1 && <span>...</span>}
                <Button
                  onClick={() => refetch(pages)}
                  variant="ghost"
                  className={cn(
                    "aspect-square cursor-pointer rounded-md border border-border p-1 text-foreground hover:bg-muted",
                    currentPage === pages && "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                >
                  {pages}
                </Button>
              </>
            )}
          </div>
          <Button
            onClick={() => refetch(currentPage + 1, limit)}
            variant="ghost"
            aria-label="Next page"
            disabled={pages === 0 || currentPage >= pages}
            className="aspect-square rounded-md p-1 text-foreground hover:cursor-pointer hover:bg-muted hover:text-muted-foreground"
          >
            <ChevronRight />
          </Button>
        </div>
        <div className="limitSelector mr-2">
          <Select
            value={String(limit)}
            onValueChange={(value) => {
              if (value !== null) setLimit(Number(value));
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Rows per page" />
            </SelectTrigger>
            <SelectContent className="w-20 rounded-md">
              <SelectItem className={"w-20"} value="10">10</SelectItem>
              <SelectItem className={"w-20"} value="20">20</SelectItem>
              <SelectItem className={"w-20"} value="50">50</SelectItem>
              <SelectItem className={"w-20"} value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </nav>
    </section>
  );
};

export { DesktopView };
