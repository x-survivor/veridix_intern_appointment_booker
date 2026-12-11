"use client";
import { useState } from "react";
import { Form } from "./addClientsForm/form";
import { Button } from "@/shared/components/ui/button";
import { Table } from "./ClientsTable/Table";
import { clientsType } from "@/shared/constants/types/clientsType";

export const addButton = "bg-accent text-accent-foreground rounded-md hover:bg-accent/90 cursor-pointer";
const initialValues = {
    name: "",
    email: "",
    phone: "",
    sex: "",
    dob: "",
    country: "",
    state: "",
    city: "",
    street_address: ""
}


const ClientsPage = () => {
    const [formTrigger, setformTrigger] = useState<boolean>(false);
    const [data, setData] = useState<clientsType>(initialValues);

    const openForm = () => {
        setformTrigger(true)
    }

    const closeForm = () => {
        setformTrigger(false);
    }
    const refetch = () => {

    }
    return (
        <section className="h-screen flex flex-col justify-center items-center">
            <Table {...data} />
            <Button className={`w-auto ${addButton}`} onClick={openForm}>Add Patient</Button>
            <Form
                trigger={formTrigger}
                onTriggerChange={setformTrigger}
                refetch={refetch}
                onClose={closeForm}
            />
        </section>
    )
}

export { ClientsPage };