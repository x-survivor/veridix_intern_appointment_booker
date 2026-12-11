import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type { clientsType } from "@/shared/constants/types/clientsType";
import { cn } from "@/shared/lib/utils";
import { useFormContext } from "react-hook-form";

const Email = () => {
    const { register, formState } = useFormContext<clientsType>();
    const error = formState.errors.email;

    return (
        <div className="space-y-2">
            <Label htmlFor="client-email">Email (Optional)</Label>
            <Input
                id="client-email"
                type="email"
                autoComplete="email"
                className={cn("rounded-md px-2 border border-input placeholder:text-muted-foreground", error && "border-destructive")}
                aria-invalid={Boolean(error)}
                {...register("email", {
                    pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address",
                    },
                })}
                placeholder="Enter a valid Email"
            />
            {error && <Label className="text-destructive">{error.message}</Label>}
        </div>
    );
};

export { Email };
