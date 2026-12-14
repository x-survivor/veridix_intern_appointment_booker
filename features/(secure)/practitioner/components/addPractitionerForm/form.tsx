"use client";

import { FormProvider, useForm } from "react-hook-form";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogHeader,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Toaster } from "@/shared/components/ui/sonner";
import { toast } from "sonner";
import axios from "axios";
import { format, isValid, parse } from "date-fns";
import { api } from "@/shared/lib/axiosInstance/api";

import { Name } from "./formComponents/name";
import { Phone } from "./formComponents/phone";
import { Email } from "./formComponents/email";
import { BirthDate } from "./formComponents/birthDate";
import { Gender } from "./formComponents/gender";
import { Active } from "./formComponents/active";
import { Address } from "./formComponents/address";
import { Qualification } from "./formComponents/qualification";

type PractitionerFormProps = {
  trigger: boolean;
  onTriggerChange: (trigger: boolean) => void;
  refetch: () => void | Promise<void>;
  onEdit?: practitionerType | null;
  onClose: () => void;
};

const initialValues: practitionerType = {
  resourceType: "Practitioner",
  active: true,
  name: [
    {
      use: "official",
      family: "",
      given: [""],
    },
  ],
  telecom: [
    {
      system: "phone",
      value: "",
    },
    {
      system: "email",
      value: "",
    },
  ],
  gender: "",
  birthDate: "",
  address: [
    {
      city: "",
      country: "",
    },
  ],
  qualification: [
    {
      code: {
        text: "",
      },
      issuer: {
        display: "",
      },
    },
  ],
};

const toFormDate = (value: string | Date) => {
  const parsedDate = parse(String(value), "MMMM do, yyyy", new Date());
  if (isValid(parsedDate)) return format(parsedDate, "yyyy-MM-dd");

  const fallbackDate = value instanceof Date ? value : new Date(value);
  return isValid(fallbackDate) ? format(fallbackDate, "yyyy-MM-dd") : "";
};

const buildPractitionerPayload = (data: practitionerType): practitionerType => ({
  resourceType: "Practitioner",
  ...(data.id ? { id: data.id } : {}),
  active: Boolean(data.active),
  name: [
    {
      use: data.name?.[0]?.use ?? "official",
      family: data.name?.[0]?.family?.trim() ?? "",
      given: [data.name?.[0]?.given?.[0]?.trim() ?? ""],
    },
  ],
  telecom: [
    {
      system: "phone",
      value: data.telecom?.[0]?.value?.trim() ?? "",
    },
    {
      system: "email",
      value: data.telecom?.[1]?.value?.trim() ?? "",
    },
  ],
  gender: data.gender,
  birthDate: data.birthDate,
  address: [
    {
      city: data.address?.[0]?.city?.trim() ?? "",
      country: data.address?.[0]?.country?.trim() ?? "",
    },
  ],
  qualification: [
    {
      code: {
        text: data.qualification?.[0]?.code?.text?.trim() ?? "",
      },
      issuer: {
        display: data.qualification?.[0]?.issuer?.display?.trim() ?? "",
      },
    },
  ],
});

const Form = ({
  trigger,
  onTriggerChange,
  refetch,
  onEdit,
  onClose,
}: PractitionerFormProps) => {
  const isFormEdit = (practitioner?: practitionerType): practitionerType => {
    if (!practitioner) return initialValues;

    const phoneTelecom = practitioner.telecom?.find(
      (item) => item.system === "phone",
    );
    const emailTelecom = practitioner.telecom?.find(
      (item) => item.system === "email",
    );

    return {
      resourceType: "Practitioner",
      id: practitioner.id,
      active: practitioner.active ?? true,
      name: [
        {
          use: practitioner.name?.[0]?.use ?? "official",
          family: practitioner.name?.[0]?.family ?? "",
          given: [practitioner.name?.[0]?.given?.[0] ?? ""],
        },
      ],
      telecom: [
        {
          system: "phone",
          value: phoneTelecom?.value ?? "",
        },
        {
          system: "email",
          value: emailTelecom?.value ?? "",
        },
      ],
      gender: practitioner.gender ?? "",
      birthDate: practitioner.birthDate
        ? toFormDate(practitioner.birthDate)
        : "",
      address: [
        {
          city: practitioner.address?.[0]?.city ?? "",
          country: practitioner.address?.[0]?.country ?? "",
        },
      ],
      qualification: [
        {
          code: {
            text: practitioner.qualification?.[0]?.code?.text ?? "",
          },
          issuer: {
            display: practitioner.qualification?.[0]?.issuer?.display ?? "",
          },
        },
      ],
    };
  };

  const originalValues = isFormEdit(onEdit ?? undefined);
  const methods = useForm<practitionerType>({
    defaultValues: originalValues,
    mode: "onBlur",
  });
  const { isSubmitting, dirtyFields, isDirty } = methods.formState;
  const { reset } = methods;

  const onSubmit = async (data: practitionerType) => {
    const payload = buildPractitionerPayload(data);

    try {
      if (onEdit) {
        if (!onEdit.id) {
          toast.error("Practitioner ID is missing.");
          return;
        }
        const updatedFields = (
          Object.keys(dirtyFields) as (keyof practitionerType)[]
        ).reduce(
          (acc, key) => {
            acc[key] = payload[key];
            return acc;
          },
          {} as Record<string, unknown>,
        );

        if (Object.keys(updatedFields).length === 0) {
          toast.info("No practitioner details changed.");
          return;
        }

        const response = await api.patch(
          `/api/practitioner/${onEdit.id}`,
          updatedFields,
        );
        toast.success(
          response.data?.message || "Practitioner updated successfully.",
        );
        reset(initialValues);
      } else {
        const response = await api.post("/api/practitioner", payload);
        console.log(await response.data);
        toast.success(
          response.data?.message || "Practitioner added successfully.",
        );
        reset(initialValues);
      }

      await refetch();
      onClose();
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : error instanceof Error
          ? error.message
          : undefined;
      toast.error(
        typeof message === "string"
          ? message
          : onEdit
            ? "Unable to update practitioner."
            : "Unable to add practitioner.",
      );
    }
  };

  const handleFormClose = (open: boolean) => {
    if (open) return;
    onTriggerChange(false);
    reset(initialValues);
    onClose();
  };

  return (
    <FormProvider {...methods}>
      <Toaster position="top-center" />
      <Dialog open={trigger} onOpenChange={handleFormClose}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-md sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-extrabold">
              {onEdit ? "Update Practitioner" : "Add Practitioner"}
            </DialogTitle>
          </DialogHeader>
          <form className="space-y-3" onSubmit={methods.handleSubmit(onSubmit)}>
            <Name />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Phone />
              <Email />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <BirthDate />
              <Gender />
              <Active />
            </div>
            <Address />
            <Qualification />
            <div>
              <Button
                type="submit"
                className="w-full cursor-pointer rounded-md bg-accent text-accent-foreground hover:bg-accent/90"
                disabled={!isDirty || isSubmitting}
              >
                {onEdit ? "Update Practitioner" : "Add Practitioner"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
};

export { Form };
