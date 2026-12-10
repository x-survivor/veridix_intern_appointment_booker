"use client";
import { useState } from "react";
import { Form } from "./addClientsForm/form";
import { Button } from "@/shared/components/ui/button";

export const addButton = "bg-accent text-accent-foreground rounded-md hover:bg-accent/90 cursor-pointer";


const ClientsPage = () => {
    const [formTrigger, setformTrigger] = useState<boolean>(false);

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