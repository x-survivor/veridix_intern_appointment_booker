"use client";

import { useCallback, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import type { appointmentFormType } from "@/shared/constants/types/appointmentFormType";
import {
  filterPatients,
  loadPatients,
  type PatientOption,
} from "@/shared/services/loadPatients";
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

const PatientName = () => {
  const { control, setValue } = useFormContext<appointmentFormType>();
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string>();

  const fetchPatients = useCallback(async () => {
    if (patients.length > 0 || loading) return;

    setLoading(true);
    setLoadError(undefined);
    try {
      const options = await loadPatients();
      setPatients(options);
    } catch {
      setLoadError("Could not load patients.");
    } finally {
      setLoading(false);
    }
  }, [patients.length, loading]);

  const filteredPatients = filterPatients(patients, query);

  return (
    <Controller
      name="patient_name"
      control={control}
      rules={{
        required: { value: true, message: "Patient name is required" },
        pattern: {
          value: /^[a-zA-Z\s']+$/,
          message: "Name can only include Alphabet",
        },
      }}
      render={({ field, fieldState }) => (
        <div className="flex flex-col items-start justify-center gap-2">
          <Label htmlFor="appointment-patient">Patient Name</Label>
          <Combobox
            items={filteredPatients.map((option) => option.name)}
            value={field.value || ""}
            onInputValueChange={setQuery}
            onValueChange={(value) => {
              const selected = patients.find((option) => option.name === value);
              const nextValue = selected?.name ?? "";
              setQuery(nextValue);
              field.onChange(nextValue);
              if (selected?.phone) {
                setValue("patient_phone", selected.phone, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }}
          >
            <ComboboxInput
              id="appointment-patient"
              type="search"
              placeholder="Search patient"
              autoComplete="off"
              onFocus={() => {
                setQuery("");
                void fetchPatients();
              }}
              onBlur={field.onBlur}
              aria-invalid={Boolean(fieldState.error)}
              className={cn(
                "w-full rounded-md border border-input px-2",
                fieldState.error && "border-destructive",
              )}
            />
            <ComboboxContent className="rounded-b-md">
              <ComboboxList className="m-0 w-full p-0">
                {filteredPatients.map((option) => (
                  <ComboboxItem
                    className="py-3"
                    key={option.id}
                    value={option.name}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span>{option.name}</span>
                      {option.phone && (
                        <span className="truncate text-xs text-muted-foreground">
                          {option.phone}
                        </span>
                      )}
                    </div>
                  </ComboboxItem>
                ))}
                <ComboboxEmpty>
                  {loading ? "Loading…" : (loadError ?? "No patients found.")}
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

export { PatientName };
