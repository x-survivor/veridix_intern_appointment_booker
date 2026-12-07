import { Spinner } from "@/shared/components/ui/spinner";
const LoadingSkeleton = () => {
    return (
        <div className="w-full aspect-square flex justify-center items-center text-foreground">
            <Spinner className="w-15 h-auto aspect-square"/>
        </div>
    )
}

export { LoadingSkeleton };