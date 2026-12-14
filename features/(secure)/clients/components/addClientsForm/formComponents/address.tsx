import { useCallback, useState } from "react";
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

type LocationOption = { id: number; name: string };
type CountryStates = { id: number; states: LocationOption[] };
type CountryCities = { id: number; states: { id: number; cities: LocationOption[] }[] };
type Country = LocationOption & { hasStates: boolean };

const DATA_URL = "https://venkatvidyut.github.io/react-country-state-city/data";
let countriesRequest: Promise<Country[]> | undefined;
let statesRequest: Promise<CountryStates[]> | undefined;
let citiesRequest: Promise<CountryCities[]> | undefined;

const fetchData = async <T,>(file: string): Promise<T> => {
    const response = await fetch(`${DATA_URL}/${file}`);
    if (!response.ok) throw new Error(`Unable to load ${file}`); 
    return response.json() as Promise<T>;
};

const loadCountries = () => {
    countriesRequest ??= fetchData<Country[]>("countriesminified.json").catch((error) => {
        countriesRequest = undefined;
        throw error;
    });
    return countriesRequest;
};

const loadStates = () => {
    statesRequest ??= fetchData<CountryStates[]>("statesminified.json").catch((error) => {
        statesRequest = undefined;
        throw error;
    });
    return statesRequest;
};

const loadCities = () => {
    citiesRequest ??= fetchData<CountryCities[]>("citiesminified.json").catch((error) => {
        citiesRequest = undefined;
        throw error;
    });
    return citiesRequest;
};

const AddressCombo = ({
    name,
    label,
    placeholder,
    options,
    disabled = false,
    loading = false,
    loadError,
    onFocus,
    onSelected,
}: {
    name: "country" | "state" | "city";
    label: string;
    placeholder: string;
    options: LocationOption[];
    disabled?: boolean;
    loading?: boolean;
    loadError?: string;
    onFocus: () => void;
    onSelected?: (value: LocationOption | undefined) => void;
}) => {
    const { control } = useFormContext<ClientAddressFields>();
    const [query, setQuery] = useState("");
    const filteredOptions = options.filter((option) =>
        option.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
    );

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
                        items={filteredOptions.map((option) => option.name)}
                        value={field.value ?? ""}
                        onInputValueChange={setQuery}
                        onValueChange={(value) => {
                            const selected = options.find((option) => option.name === value);
                            const nextValue = selected?.name ?? "";
                            const changed = nextValue !== field.value;
                            setQuery(nextValue);
                            field.onChange(nextValue);
                            if (changed) onSelected?.(selected);
                        }}
                        disabled={disabled}
                    >
                        <ComboboxInput
                            id={`client-${name}`}
                            type="search"
                            placeholder={placeholder}
                            autoComplete="off"
                            onFocus={() => {
                                setQuery("");
                                onFocus();
                            }}
                            disabled={disabled}
                            aria-invalid={Boolean(fieldState.error)}
                            className={cn("w-full px-2 rounded-md border border-input", fieldState.error && "border-destructive")}
                        />
                        <ComboboxContent>
                            <ComboboxList>
                                {filteredOptions.map((option) => (
                                    <ComboboxItem key={option.id} value={option.name}>
                                        {option.name}
                                    </ComboboxItem>
                                ))}
                                <ComboboxEmpty>
                                    {loading ? "Loading…" : loadError ?? `No ${label.toLowerCase()} results.`}
                                </ComboboxEmpty>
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
    const [countries, setCountries] = useState<LocationOption[]>([]);
    const [states, setStates] = useState<LocationOption[]>([]);
    const [cities, setCities] = useState<LocationOption[]>([]);
    const [loading, setLoading] = useState({ country: false, state: false, city: false });
    const [loadErrors, setLoadErrors] = useState<Partial<Record<"country" | "state" | "city", string>>>({});
    const loadCountryOptions = useCallback(async () => {
        if (countries.length) return countries;
        setLoading((current) => ({ ...current, country: true }));
        setLoadErrors((current) => ({ ...current, country: undefined }));
        try {
            const data = await loadCountries();
            const options = data.map(({ id, name }) => ({ id, name }));
            setCountries(options);
            return options;
        } catch {
            setLoadErrors((current) => ({ ...current, country: "Could not load countries." }));
            return [];
        } finally {
            setLoading((current) => ({ ...current, country: false }));
        }
    }, [countries]);

    const loadStateOptions = useCallback(async () => {
        if (!country) return [];
        if (states.length) return states;
        setLoading((current) => ({ ...current, state: true }));
        setLoadErrors((current) => ({ ...current, state: undefined }));
        try {
            const countryOptions = await loadCountryOptions();
            const selectedCountry = countryOptions.find((option) => option.name === country);
            if (!selectedCountry) return [];
            const records = await loadStates();
            const options = records.find((record) => record.id === selectedCountry.id)?.states ?? [];
            setStates(options);
            return options;
        } catch {
            setLoadErrors((current) => ({ ...current, state: "Could not load states." }));
            return [];
        } finally {
            setLoading((current) => ({ ...current, state: false }));
        }
    }, [country, loadCountryOptions, states]);

    const loadCityOptions = useCallback(async () => {
        if (!country || !state) return [];
        if (cities.length) return cities;
        setLoading((current) => ({ ...current, city: true }));
        setLoadErrors((current) => ({ ...current, city: undefined }));
        try {
            const countryOptions = await loadCountryOptions();
            const selectedCountry = countryOptions.find((option) => option.name === country);
            if (!selectedCountry) return [];
            const stateOptions = await loadStateOptions();
            const selectedState = stateOptions.find((option) => option.name === state);
            if (!selectedState) return [];
            const records = await loadCities();
            const options = records
                .find((record) => record.id === selectedCountry.id)
                ?.states.find((record) => record.id === selectedState.id)?.cities ?? [];
            setCities(options);
            return options;
        } catch {
            setLoadErrors((current) => ({ ...current, city: "Could not load cities." }));
            return [];
        } finally {
            setLoading((current) => ({ ...current, city: false }));
        }
    }, [country, state, cities, loadCountryOptions, loadStateOptions]);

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
                            placeholder="Enter Street Address"
                        />
                        {fieldState.error && <Label className="text-destructive">{fieldState.error.message}</Label>}
                    </div>
                )}
            />
            <AddressCombo
                name="country"
                label="Country"
                placeholder="Search countries"
                options={countries}
                loading={loading.country}
                loadError={loadErrors.country}
                onFocus={() => { void loadCountryOptions(); }}
                onSelected={() => {
                    setStates([]);
                    setCities([]);
                    setValue("state", "", { shouldDirty: true });
                    setValue("city", "", { shouldDirty: true });
                }}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AddressCombo
                    name="state"
                    label="State"
                    placeholder={country ? "Search states" : "Select a country first"}
                    options={states}
                    disabled={!country}
                    loading={loading.state}
                    loadError={loadErrors.state}
                    onFocus={() => { void loadStateOptions(); }}
                    onSelected={() => {
                        setCities([]);
                        setValue("city", "", { shouldDirty: true });
                    }}
                />
                <AddressCombo
                    name="city"
                    label="City"
                    placeholder={state ? "Search cities" : "Select a state first"}
                    options={cities}
                    disabled={!state}
                    loading={loading.city}
                    loadError={loadErrors.city}
                    onFocus={() => { void loadCityOptions(); }}
                />
            </div>
        </div>
    );
};

export { Address };
