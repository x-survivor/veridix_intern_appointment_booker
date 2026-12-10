"use client";
import { useState } from "react";
import { Form } from "./addClientsForm/form";


const ClientsPage = () => {
    const [formTrigger, setformTrigger] = useState<boolean>(false);

    const closeForm = () => {
        setformTrigger(false);
    }
    const refetch = () => {

    }
    return (
        <section className="flex flex-col justify-center items-center">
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