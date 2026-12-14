"use client";
import { useState } from "react"
import { Form } from "./components/addPractitionerForm/form"
import { practitionerType } from "@/shared/constants/types/practitionerType";
import { PractitionerTable } from "./components/practitionerTable/PractitionerTable";
import { usePractitionrData } from "./hooks/usePractitionerData";

const PractitionerPage = () => {
    const [formTrigger, setFormTrigger] = useState<boolean>(false);
    const [editData, setEditData] = useState<practitionerType | null>(null);
    const [pageLimit, setPageLimit] = useState<number>(10);
    const [query, setQuery] = useState<string>("");
    console.log(query)
    const {
        practitionerData,
        isLoading,
        isError,
        currentPage,
        totalData,
        refetch,
    } = usePractitionrData(1, pageLimit, query);

    const openForm = () => {
        setFormTrigger(true);
    }

    const editForm = (data: practitionerType) => {
        if (!data) return;
        setEditData(data);
        setFormTrigger(true);
    }

    const closeForm = () => {
        setFormTrigger(false);
        setEditData(null);
    };

    return (
        <section className="flex min-h-0 w-full flex-1 flex-col overflow-hidden px-4 pb-24 lg:px-10 lg:pb-5">
            <PractitionerTable
                data={practitionerData}
                isLoading={isLoading}
                isError={isError}
                total={totalData}
                currentPage={currentPage}
                pageLimit={pageLimit}
                query={query}
                setQuery={setQuery}
                setPageLimit={setPageLimit}
                refetch={refetch}
                editForm={editForm}
                openForm={openForm}

            />
            <Form
                key={editData?.id}
                trigger={formTrigger}
                onTriggerChange={setFormTrigger}
                onEdit={editData}
                refetch={refetch}
                onClose={closeForm}
            />
        </section>
    )
}

export { PractitionerPage }