"use client";
import { useState } from "react";
import { Form } from "./components/addClientsForm/form";
import { ClientsTable } from "./components/ClientsTable/Table";
import { usePatientsData } from "./hooks/usePatientsData";
import { clientsType } from "@/shared/constants/types/clientsType";

export const addButton = "bg-accent text-accent-foreground rounded-md hover:bg-accent/90 cursor-pointer";

const ClientsPage = () => {
    const [formTrigger, setformTrigger] = useState<boolean>(false);
    const [editData, setEditData] = useState<clientsType | null>(null);
    const [pageLimit, setPageLimit] = useState<number>(10);
    const [query, setQuery] = useState<string>("");
    const {
        patientsData,
        isLoading,
        isError,
        currentPage,
        totalData,
        refetch,
    } = usePatientsData(1, pageLimit, query);

    const openForm = () => {
        setEditData(null);
        setformTrigger(true);
    };

    const editForm = (data: clientsType) => {
        if (!data) return;
        setEditData(data);
        setformTrigger(true);
    }

    const closeForm = () => {
        setformTrigger(false);
        setEditData(null);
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
                query={query}
                setQuery={setQuery}
                refetch={refetch}
                openForm={openForm}
                editForm={editForm}
            />
            <Form
                key={editData?.id ?? editData?.phone ?? "new-patient"}
                trigger={formTrigger}
                onTriggerChange={setformTrigger}
                onEdit={editData}
                refetch={() => refetch(currentPage, pageLimit)}
                onClose={closeForm}
            />
        </section>
    );
};

export { ClientsPage };