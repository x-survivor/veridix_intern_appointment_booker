"use client";
import { useState } from "react";
import { Spinner } from "@/shared/components/ui/spinner";

import { Toaster } from "@/shared/components/ui/sonner";
import { ApplicationForm } from "./components/appointmentForm";

import { StatisticsCard } from "@/shared/components/statisticsCard";
import { ResponsiveAppointmentCard } from "@/shared/components/responsive/responsiveAppointmentCard";
import useData from "./hooks/useData";
import type { filter } from "@/shared/constants/types/filterType";
import { InitalFilter } from "@/shared/constants/datasets/initialFilter";
import { ResponsiveFilterMenu } from "@/shared/components/responsive/responsiveFilterMenu";
import { DesktopView } from "./components/desktopTableView";
import { appointment } from "@/shared/constants/types/appointmentType";

const AppointmentPage = () => {
    const [dialogTrigger, setDialogTrigger] = useState(false);
    const [filterDialog, setFilterDialog] = useState(false);
    const [pageLimit, setPageLimit] = useState<number>(20);
    const [appointmentToEdit, setAppointmentToEdit] = useState<appointment | null>(null);
    const [filter, setFilter] = useState<filter>(InitalFilter);
    const { filteredData, loading, error, refetch, pages, statistics, currentPage } = useData(filter, pageLimit);

    const openCreateAppointment = () => {
        setAppointmentToEdit(null);
        setDialogTrigger(true);
    };
    const openEditAppointment = (appointment: appointment) => {
        setAppointmentToEdit(appointment);
        setDialogTrigger(true);
    };
    const closeAppointmentForm = () => {
        setDialogTrigger(false);
        setAppointmentToEdit(null);
    };

    return (
        <section className="w-full min-h-0 px-10 flex flex-col gap-2 mb-25 lg:mb-0 lg:flex-1 lg:overflow-hidden">
            <Toaster />
            <div className="flex flex-col lg:flex-row gap-2">
                <StatisticsCard title="Total" count={statistics.total} />
                <StatisticsCard title="Booked" count={statistics.booked} />
                <StatisticsCard title="Cancelled" count={statistics.cancelled} />
                <StatisticsCard title="Completed" count={statistics.completed} />
            </div>
            <ApplicationForm
                key={appointmentToEdit?.id ?? "new-appointment"}
                dialogTrigger={dialogTrigger}
                setDialogTrigger={setDialogTrigger}
                refetch={refetch}
                appointmentToEdit={appointmentToEdit}
                onClose={closeAppointmentForm}
            />

            {/* Desktop Table View for Appointment Data */}
            <DesktopView
                filter={filter}
                setFilter={setFilter}
                onCreateAppointment={openCreateAppointment}
                onEditAppointment={openEditAppointment}
                filteredData={filteredData}
                loading={loading}
                error={error}
                refetch={refetch}
                pages={pages}
                pageLimit={{ value: pageLimit, setValue: setPageLimit }}
                currentPage={currentPage}
            />

            {/* Responsive Card View for Appointment Data */}
            <div className="flex lg:hidden flex-col gap-2 mt-10">
                {loading ?
                    (

                        <section className="w-full h-30 flex justify-center items-center">
                            <Spinner className="w-10 h-10" />
                        </section>
                    ) : error ? (
                        <section>
                            {error ? error.message : "Something Went Wrong"}
                        </section>
                    ) : (
                        filteredData.length > 0 && filteredData?.map((data) => (
                            <section key={data.id}>
                                <ResponsiveAppointmentCard data={data} refetch={refetch} onEdit={openEditAppointment} />
                            </section >
                        ))
                    )

                }
            </div>
            <ResponsiveFilterMenu
                filter={filter}
                dialogTrigger={filterDialog}
                setFilter={setFilter}
                setDialogTrigger={setFilterDialog}
                onCreateAppointment={openCreateAppointment} />
        </section>
    );
};

export default AppointmentPage;
