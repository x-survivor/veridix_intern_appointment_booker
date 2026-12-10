import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/shared/components/ui/combobox";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type { clientsType } from "@/shared/constants/types/clientsType";
import { cn } from "@/shared/lib/utils";

type ClientAddressFields = clientsType & {
    country: string;
    state: string;
    city: string;
    street_address: string;
};

type AddressLocation = "country" | "state" | "city";

const AddressCombo = ({
    name,
    label,
    placeholder,
    disabled = false,
    onSelected,
}: {
    name: AddressLocation;
    label: string;
    placeholder: string;
    disabled?: boolean;
    onSelected?: (value: string) => void;
}) => {
    const { control } = useFormContext<ClientAddressFields>();
    const [query, setQuery] = useState("");

    return (
        <Controller
            name={name}
            control={control}
            defaultValue=""
            rules={{ required: `${label} is required` }}
            render={({ field, fieldState }) => (
                <div className="space-y-2">
                    <Label htmlFor={`client-${name}`}>{label} <span className="text-destructive">*</span></Label>
                    <Combobox
                        value={field.value ?? ""}
                        onValueChange={(value) => {
                            const selected = typeof value === "string" ? value : "";
                            const changed = selected !== field.value;
                            field.onChange(selected);
                            if (changed) onSelected?.(selected);
                        }}
                        onInputValueChange={setQuery}
                        onOpenChange={(open) => {
                            if (!open) setQuery("");
                        }}
                        disabled={disabled}
                    >
                        <ComboboxInput
                            id={`client-${name}`}
                            placeholder={placeholder}
                            disabled={disabled}
                            aria-invalid={Boolean(fieldState.error)}
                            className={cn("w-full rounded-md border border-input", fieldState.error && "border-destructive")}
                            showClear
                        />
                        <ComboboxContent>
                            <ComboboxList>
                                {query.trim() ? (
                                    <ComboboxItem value={query.trim()}>
                                        Use &quot;{query.trim()}&quot;
                                    </ComboboxItem>
                                ) : null}
                                <ComboboxEmpty>Type a value to search or add it.</ComboboxEmpty>
                            </ComboboxList>
                        </ComboboxContent>
                    </Combobox>
                    {fieldState.error && <Label className="text-destructive">{fieldState.error.message}</Label>}
                </div>
            )}
        />
    );
};

const Address = () => {
    const { control, setValue } = useFormContext<ClientAddressFields>();
    const country = useWatch({ control, name: "country" });
    const state = useWatch({ control, name: "state" });

    return (
        <div className="space-y-4">
            <Controller
                name="street_address"
                control={control}
                defaultValue=""
                rules={{ required: "Street address is required" }}
                render={({ field, fieldState }) => (
                    <div className="space-y-2">
                        <Label htmlFor="client-street-address">Street Address <span className="text-destructive">*</span></Label>
                        <Input
                            id="client-street-address"
                            autoComplete="street-address"
                            className={cn("rounded-md px-2 border border-input placeholder:text-muted-foreground", fieldState.error && "border-destructive")}
                            aria-invalid={Boolean(fieldState.error)}
                            {...field}
                            value={field.value ?? ""}
                        />
                        {fieldState.error && <Label className="text-destructive">{fieldState.error.message}</Label>}
                    </div>
                )}
            />
            <AddressCombo
                name="country"
                label="Country"
                placeholder="Search or enter country"
                onSelected={() => {
                    setValue("state", "", { shouldDirty: true });
                    setValue("city", "", { shouldDirty: true });
                }}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AddressCombo
                    name="state"
                    label="State"
                    placeholder={country ? "Search or enter state" : "Select a country first"}
                    disabled={!country}
                    onSelected={() => setValue("city", "", { shouldDirty: true })}
                />
                <AddressCombo
                    name="city"
                    label="City"
                    placeholder={state ? "Search or enter city" : "Select a state first"}
                    disabled={!state}
                />
            </div>
        </div>
    );
};

export { Address };
