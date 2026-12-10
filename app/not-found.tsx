"use client"
import {useRouter} from "next/navigation";
import { Button } from "@/shared/components/ui/button";

export default function NotFound () {
    const router = useRouter();
    return (
        <section className="w-full h-screen bg-background flex justify-center items-center text-foreground">
            <article className="flex flex-col justify-center items-center gap-2">
                <h1 className="text-7xl font-extrabold text-destructive">404</h1>
                <p className="text-2xl">Page Not Found</p>
                <Button className="w-fit bg-transparent border border-accent rounded-md text-foreground hover:bg-transparent hover:border-accent/90 hover:text-foreground/90 cursor-pointer" onClick={()=>router.push("/")}>Go to Home</Button>
            </article>
        </section>
    )
}