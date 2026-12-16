"use client"
import { Header } from "@/shared/components/header";
import Logo from "@/shared/components/logoSVG";
import { Search } from "lucide-react"
import { ResponsiveHeader } from "@/shared/components/responsive/resposiveHeader";
import { useState, useEffect } from "react";
import { SearchDialog } from "@/features/(public)/search/searchDialog";
import { Label } from "@/shared/components/ui/label";

export default function AppointmentLayout({ children }: { children: React.ReactNode }) {
    const [searchDialogTrigger, setSearchDialogTrigger] = useState(false);
    const [user, setUser] = useState<{email: string, name: string}>({email: "", name: ""});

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
                <header className="flex h-20 w-full shrink-0 items-center justify-between px-6">
                    <div className="flex justify-center items-center gap-4">
                        <Logo className="w-25" />
                        <span className="w-0.5 bg-foreground/5 h-20"></span>
                        <h1 className="font-black text-foreground text-xl">{user.name.toUpperCase()}</h1>
                        <Label className="text-foreground/30">{user.email}</Label>
                    </div>
                    <div onClick={() => setSearchDialogTrigger(true)} className="w-1/4 flex justify-between items-center lg:border border-input rounded-md p-2 gap-2 cursor-text">
                        <span className="hidden lg:block lg:w-[90%] border-0 px-2 text-foreground/50">Search Appointments</span>
                        <div className="flex justify-end lg:justify-center items-center w-full lg:w-[10%]">
                            <Search className="w-4 h-auto" />
                        </div>
                    </div>
                </header>
                <SearchDialog searchDialogTrigger={searchDialogTrigger} setSearchDialogTrigger={setSearchDialogTrigger} />

                {children}
            </section>
            <ResponsiveHeader />
        </>
    )
}
