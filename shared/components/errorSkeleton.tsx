import { CircleAlert } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type ErrorSkeletonProps = {
  error?: unknown;
  message?: string;
  className?: string;
};

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;

  if (error && typeof error === "object" && "message" in error) {
    const message = error.message;
    if (typeof message === "string" && message) return message;
  }

  return "Something went wrong. Please try again.";
}

export function ErrorSkeleton({
  error,
  message,
  className,
}: ErrorSkeletonProps) {
  return (
    <section
      role="alert"
      className={cn(
        "flex min-h-40 w-full flex-col items-center justify-center gap-3 rounded-md p-6 text-center text-foreground",
        className,
      )}
    >
      <CircleAlert aria-hidden="true" className="size-8" />
      <p>{message || getErrorMessage(error)}</p>
    </section>
  );
}
