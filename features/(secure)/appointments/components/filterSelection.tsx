import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/shared/components/ui/select";
import { Filter, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Dispatch, SetStateAction } from "react";
import type { filter } from "@/shared/constants/types/filterType";

const FilterSelection = ({
    filter,
    setFilter,
    data,
    title,
    className,
}: {
    filter: string;
    setFilter: Dispatch<SetStateAction<filter>>;
    data: Array<{ name: string; label?: string; speciality?: string }>;
    title: string;
    className?: string;
}) => {
    const titleFilter = "filterBy" + title.match(/\w+/)?.[0];
    return (
        <Select value={filter} onValueChange={(value) => setFilter((prev) => ({ ...prev, [titleFilter]: value }))}>
            <div
                className={cn(
                    "flex h-9 w-47 items-center gap-1.5 rounded-md border border-input px-2",
                    className,
                )}
            >
                <span
                    onClick={() => setFilter((prev) => ({ ...prev, [titleFilter]: "" }))}
                    className={cn(
                        "hidden shrink-0 items-center justify-center text-foreground hover:cursor-pointer hover:text-destructive",
                        filter && "flex",
                    )}
                >
                    <X className="size-3.5" />
                </span>
                <SelectTrigger
                    size="sm"
                    className="h-full min-w-0 w-full flex-1 justify-between border-0 py-0 text-xs"
                >
                    <span className="flex min-w-0 flex-1 items-center gap-1.5">
                        <Filter className="size-3.5 shrink-0" />
                        <SelectValue
                            className="min-w-0 truncate text-xs"
                            placeholder={`Filter by ${title}`}
                        />
                    </span>
                </SelectTrigger>
            </div>
            <SelectContent alignItemWithTrigger={false} className="sticky top-0 rounded-md bg-sidebar shadow-md">
                {data &&
                    data.map((item) => (
                        <SelectItem key={item.name} value={item.name}>
                            {item.label ? item.label : item.name}
                        </SelectItem>
                    ))}
            </SelectContent>
        </Select>
    );
};

export { FilterSelection };
