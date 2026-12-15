"use client";

import { useCallback, useState, type Dispatch, type SetStateAction } from "react";
import { Filter, X } from "lucide-react";
import type { filter } from "@/shared/constants/types/filterType";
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
import { cn } from "@/shared/lib/utils";

type DoctorFilterComboboxProps = {
  filter: string;
  setFilter: Dispatch<SetStateAction<filter>>;
  className?: string;
};

const DoctorFilterCombobox = ({
  filter: selectedDoctor,
  setFilter,
  className,
}: DoctorFilterComboboxProps) => {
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
    <div
      className={cn(
        "flex h-9 w-47 items-center gap-1.5 rounded-md border border-input px-2",
        className,
      )}
    >
      <span
        onClick={() => {
          setQuery("");
          setFilter((prev) => ({ ...prev, filterByDoctor: "" }));
        }}
        className={cn(
          "hidden shrink-0 items-center justify-center text-foreground hover:cursor-pointer hover:text-destructive",
          selectedDoctor && "flex",
        )}
      >
        <X className="size-3.5" />
      </span>
      <Filter className="size-3.5 shrink-0 text-muted-foreground" />
      <Combobox
        items={filteredPractitioners.map((option) => option.name)}
        value={selectedDoctor || ""}
        onInputValueChange={setQuery}
        onValueChange={(value) => {
          const selected = practitioners.find(
            (option) => option.name === value,
          );
          const nextValue = selected?.name ?? "";
          setQuery(nextValue);
          setFilter((prev) => ({ ...prev, filterByDoctor: nextValue }));
        }}
      >
        <ComboboxInput
          type="search"
          placeholder="Filter by Doctor"
          autoComplete="off"
          onFocus={() => {
            setQuery("");
            void fetchPractitioners();
          }}
          className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-xs shadow-none focus-within:border-transparent"
        />
        <ComboboxContent align="end" className="w-70 rounded-b-md bg-sidebar shadow-md">
          <ComboboxList className="m-0 w-full p-0">
            {filteredPractitioners.map((option) => (
              <ComboboxItem
                className="py-2.5"
                key={option.id}
                value={option.name}
              >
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
    </div>
  );
};

export { DoctorFilterCombobox };
