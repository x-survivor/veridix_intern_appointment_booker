import { useCallback, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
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
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { cn } from "@/shared/lib/utils";

type CountryOption = { id: number; name: string };

const DATA_URL =
  "https://venkatvidyut.github.io/react-country-state-city/data";
let countriesRequest: Promise<CountryOption[]> | undefined;

const loadCountries = () => {
  countriesRequest ??= fetch(`${DATA_URL}/countriesminified.json`)
    .then(async (response) => {
      if (!response.ok) throw new Error("Unable to load countries");
      const data = (await response.json()) as CountryOption[];
      return data.map(({ id, name }) => ({ id, name }));
    })
    .catch((error) => {
      countriesRequest = undefined;
      throw error;
    });
  return countriesRequest;
};

const Address = () => {
  const { control, register, formState } = useFormContext<practitionerType>();
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countryQuery, setCountryQuery] = useState("");
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadError, setLoadError] = useState<string>();

  const cityError = formState.errors.address?.[0]?.city;

  const loadCountryOptions = useCallback(async () => {
    if (countries.length) return countries;
    setLoadingCountries(true);
    setLoadError(undefined);
    try {
      const options = await loadCountries();
      setCountries(options);
      return options;
    } catch {
      setLoadError("Could not load countries.");
      return [];
    } finally {
      setLoadingCountries(false);
    }
  }, [countries]);

  const filteredCountries = countries.filter((option) =>
    option.name
      .toLocaleLowerCase()
      .includes(countryQuery.trim().toLocaleLowerCase()),
  );

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Controller
        name="address.0.country"
        control={control}
        defaultValue=""
        rules={{ required: "Country is required" }}
        render={({ field, fieldState }) => (
          <div className="space-y-2">
            <Label htmlFor="practitioner-country">
              Country <span className="text-destructive">*</span>
            </Label>
            <Combobox
              items={filteredCountries.map((option) => option.name)}
              value={field.value ?? ""}
              onInputValueChange={setCountryQuery}
              onValueChange={(value) => {
                const selected = countries.find(
                  (option) => option.name === value,
                );
                const nextValue = selected?.name ?? "";
                setCountryQuery(nextValue);
                field.onChange(nextValue);
              }}
            >
              <ComboboxInput
                id="practitioner-country"
                type="search"
                placeholder="Pakistan"
                autoComplete="off"
                onFocus={() => {
                  setCountryQuery("");
                  void loadCountryOptions();
                }}
                aria-invalid={Boolean(fieldState.error)}
                className={cn(
                  "w-full rounded-md border border-input px-2",
                  fieldState.error && "border-destructive",
                )}
              />
              <ComboboxContent>
                <ComboboxList>
                  {filteredCountries.map((option) => (
                    <ComboboxItem key={option.id} value={option.name}>
                      {option.name}
                    </ComboboxItem>
                  ))}
                  <ComboboxEmpty>
                    {loadingCountries
                      ? "Loading…"
                      : (loadError ?? "No country results.")}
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

      <div className="space-y-2">
        <Label htmlFor="practitioner-city">
          City <span className="text-destructive">*</span>
        </Label>
        <Input
          id="practitioner-city"
          type="text"
          className={cn(
            "rounded-md border border-input px-2 placeholder:text-muted-foreground",
            cityError && "border-destructive",
          )}
          aria-invalid={Boolean(cityError)}
          {...register("address.0.city", {
            required: "City is required",
          })}
          placeholder="Lahore"
        />
        {cityError && (
          <Label className="text-destructive">{cityError.message}</Label>
        )}
      </div>
    </div>
  );
};

export { Address };
