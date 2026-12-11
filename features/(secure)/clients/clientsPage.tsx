"use client";
import { useState } from "react";
import { Form } from "./addClientsForm/form";
import { ClientsTable } from "./ClientsTable/Table";
import { usePatientsData } from "./hooks/usePatientsData";

export const addButton = "bg-accent text-accent-foreground rounded-md hover:bg-accent/90 cursor-pointer";

const ClientsPage = () => {
    const [formTrigger, setformTrigger] = useState<boolean>(false);
    const [pageLimit, setPageLimit] = useState<number>(10);
    const {
        patientsData,
        isLoading,
        isError,
        currentPage,
        totalData,
        refetch,
    } = usePatientsData(1, pageLimit);

    const openForm = () => {
        setformTrigger(true);
    };

    const closeForm = () => {
        setformTrigger(false);
    };

    return (
        <section className="flex min-h-0 w-full flex-1 flex-col overflow-hidden px-4 pb-24 lg:px-10 lg:pb-5">
            <ClientsTable
                data={patientsData}
                isLoading={isLoading}
                isError={isError}
                total={totalData}
                currentPage={currentPage}
                pageLimit={pageLimit}
                setPageLimit={setPageLimit}
                refetch={refetch}
                openForm={openForm}
            />
            <Form
                trigger={formTrigger}
                onTriggerChange={setformTrigger}
                refetch={() => refetch(currentPage, pageLimit)}
                onClose={closeForm}
            />
        </section>
    );
};

export { ClientsPage };