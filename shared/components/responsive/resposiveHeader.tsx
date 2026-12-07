"use client";
import { useRouter } from "next/navigation";
import { Home, ClipboardList, LogOut } from "lucide-react"
import { logout } from "@/shared/lib/logout";

const ResponsiveHeader = () => {
    const router = useRouter();
    const handleLogout = async () => {
        await logout();
        router.replace("/login");
        router.refresh();
    };

    return (
        <section className="fixed bottom-0 h-20 w-full bg-sidebar flex lg:hidden justify-center items-center">
            <article className="text-foreground w-1/3 flex justify-center items-center">
                <Home />
            </article>
            <article className="text-foreground w-1/3 flex justify-center items-center">
                <ClipboardList />
            </article>
            <button type="button" onClick={handleLogout} aria-label="Log out" className="text-foreground w-1/3 flex justify-center items-center">
                <LogOut />
            </button>
        </section>
    )
}

export { ResponsiveHeader }
