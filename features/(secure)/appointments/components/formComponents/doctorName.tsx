"use client";

import { useCallback, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import type { appointmentFormType } from "@/shared/constants/types/appointmentFormType";
import {
    filterPractitioners,
    loadPractitioners,
    type PractitionerOption,
} from "@/shared/services/loadPractitioners";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/shared/components/ui/combobox";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/lib/utils";

const DoctorName = () => {
    const { control, setValue } = useFormContext<appointmentFormType>();
    const [practitioners, setPractitioners] = useState<PractitionerOption[]>([]);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState<string>();

    const fetchPractitioners = useCallback(async () => {
        if (practitioners.length > 0 || loading) return;

        setLoading(true);
        setLoadError(undefined);
        try {
            const options = await loadPractitioners();
            setPractitioners(options);
        } catch {
            setLoadError("Could not load practitioners.");
        } finally {
            setLoading(false);
        }
    }, [practitioners.length, loading]);

    const filteredPractitioners = filterPractitioners(practitioners, query);

    return (
        <Controller
            name="doctor_name"
            control={control}
            rules={{ required: { value: true, message: "Doctor Name is required" } }}
            render={({ field, fieldState }) => (
                <div className="flex flex-col items-start justify-center gap-2">
                    <Label htmlFor="appointment-doctor">Doctor</Label>
                    <Combobox
                        items={filteredPractitioners.map((option) => option.name)}
                        value={field.value || ""}
                        onInputValueChange={setQuery}
                        onValueChange={(value) => {
                            const selected = practitioners.find(
                                (option) => option.name === value,
                            );
                            setValue("doctor_id", selected?.id ?? "")
                            const nextValue = selected?.name ?? "";
                            setQuery(nextValue);
                            field.onChange(nextValue);
                        }}
                    >
                        <ComboboxInput
                            id="appointment-doctor"
                            type="search"
                            placeholder="Search practitioner"
                            autoComplete="off"
                            onFocus={() => {
                                setQuery("");
                                void fetchPractitioners();
                            }}
                            onBlur={field.onBlur}
                            aria-invalid={Boolean(fieldState.error)}
                            className={cn(
                                "w-full rounded-md border border-input px-2",
                                fieldState.error && "border-destructive",
                            )}
                        />
                        <ComboboxContent className={`rounded-b-md`}>
                            <ComboboxList className={`w-full p-0 m-0`}>
                                {filteredPractitioners.map((option) => (
                                    <ComboboxItem className={`py-3`} key={option.id} value={option.name}>
                                        <div className="flex w-full items-center justify-between gap-2">
                                            <span>{option.name}</span>
                                            {option.qualification && (
                                                <span className="truncate text-xs text-muted-foreground">
                                                    {option.qualification}
                                                </span>
                                            )}
                                        </div>
                                    </ComboboxItem>
                                ))}
                                <ComboboxEmpty>
                                    {loading
                                        ? "Loading…"
                                        : (loadError ?? "No practitioners found.")}
                                </ComboboxEmpty>
                            </ComboboxList>
                        </ComboboxContent>
                    </Combobox>
                    {fieldState.error && (
                        <Label className="text-destructive">
                            {fieldState.error.message}
                        </Label>
                    )}
                </div>
            )}
        />
    );
};

export { DoctorName };
