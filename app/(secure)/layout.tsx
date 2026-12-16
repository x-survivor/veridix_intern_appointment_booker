"use client"
import { Header } from "@/shared/components/header";
import Logo from "@/shared/components/logoSVG";
import { Moon, Search, Sun } from "lucide-react"
import { ResponsiveHeader } from "@/shared/components/responsive/resposiveHeader";
import { useState, useEffect } from "react";
import { SearchDialog } from "@/features/(public)/search/searchDialog";
import { ProfileDropdownWithAvatar } from "@/shared/components/avatar-dropdown-menu";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { useTheme } from "next-themes";
import { Separator } from "@base-ui/react";

export default function AppointmentLayout({ children }: { children: React.ReactNode }) {
    const [searchDialogTrigger, setSearchDialogTrigger] = useState(false);
    const [user, setUser] = useState<{ email: string, name: string }>({ email: "", name: "" });
    const { theme, setTheme } = useTheme();

    useEffect(() => {
        const userData = () => {
            const storedUser = window.localStorage.getItem("user");
            if (!storedUser) {
                return
            }
            const data = JSON.parse(storedUser);
            setUser(data);
        }
        userData();
    }, [])
    return (
        <>
            <Header />
            <section className="flex h-screen min-h-0 min-w-0 flex-1 flex-col">
                <header className="flex h-20 w-full shrink-0 items-center justify-between px-6 gap-1">
                    <section className="flex flex-1 items-center gap-3">
                        <Logo className="w-25" />
                        <div onClick={() => setSearchDialogTrigger(true)} className="w-1/4 flex justify-between items-center lg:border border-input rounded-md p-2 gap-2 cursor-text">
                            <span className="hidden lg:block lg:w-[90%] border-0 px-2 text-foreground/50">Search Appointments</span>
                            <div className="flex justify-end lg:justify-center items-center w-full lg:w-[10%]">
                                <Search className="w-4 h-auto" />
                            </div>
                        </div>
                    </section>
                    <Button
                        id="theme"
                        size="icon"
                        variant="ghost"
                        aria-label="Toggle dark and light theme"
                        title="Toggle dark and light theme"
                        className="hover:cursor-pointer hover:bg-transparent rounded-full"
                        onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
                    >
                        <Moon className="hidden dark:block" />
                        <Sun className="dark:hidden" />
                    </Button>
                    <ProfileDropdownWithAvatar {...user} />
                </header>
                <SearchDialog searchDialogTrigger={searchDialogTrigger} setSearchDialogTrigger={setSearchDialogTrigger} />
                {children}
            </section>
            <ResponsiveHeader />
        </>
    )
}
