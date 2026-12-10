import { useForm, useFormContext } from "react-hook-form";
import type { clientsType } from "@/shared/constants/types/clientsType";
import { Dialog, DialogTitle, DialogContent, DialogHeader } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";

type clientsForm = {
    trigger: boolean,
    onTriggerChange: (trigger: boolean) => void,
    refetch: () => void,
    onEdit?: clientsType,
    onClose: () => void
}
const initialValues = {
    name: "",
    email: "",
    phone: "",
    sex: "",
    age: 0,
    dob: "",
    address: ""
}

type clientFormSubmitType = {
    data: clientsType,
    originalValues: clientsType,
    onEdit?: clientsType,
    refetch: () => void,
    onClose: () => void,
}

const Form = ({ trigger, onTriggerChange, refetch, onEdit, onClose }: clientsForm) => {
    const isFormEdit = (onEdit?: clientsType) => {
        if (!onEdit) return initialValues;

        return {
            name: onEdit.name,
            email: onEdit.email,
            phone: onEdit.phone,
            sex: onEdit.sex,
            age: onEdit.age,
            dob: onEdit.dob,
            address: onEdit.address
        }
    }
    const originalValues = isFormEdit(onEdit ?? undefined);
    const methods = useForm<clientsType>({defaultValues: originalValues, mode: "onBlur"});
    const {isSubmitting, dirtyFields} = methods.formState;
    const { reset } = methods;

    const onSubmit = async ({data, originalValues, onEdit, refetch, onClose}: clientFormSubmitType) => {
        try{

            if(onEdit){
                
            }
            else {
                
            }
            await refetch();
            onClose();
        } catch (error){

        } finally {

        }
    }
    return (
        <Dialog>

        </Dialog>
    )

}

export {Form};