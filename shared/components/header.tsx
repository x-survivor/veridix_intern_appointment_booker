"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "./ui/button"
import { PanelLeftOpen, PanelLeftClose, Users, BriefcaseMedical, Moon, Sun, LogOut } from 'lucide-react';
import { House, ClipboardList } from "lucide-react";
import { cn } from "../lib/utils"
import { logout } from "../lib/logout";

const Header = () => {
    const [isExtended, setIsExptended] = useState<boolean>();
    const pathname = usePathname();
    const activePage = pathname === "/" ? "/" : pathname.split("/")[1] ?? "";
    const { theme, setTheme } = useTheme();
    const router = useRouter();

    const activeTab = "border-l-2 border-l-accent border-r-2 border-r-accent bg-background rounded-md"

    useEffect(() => {
        const setExtended = () => {
            if (localStorage.getItem("isExtended") === "true") {
                setIsExptended(true);
            }
        }
        setExtended();
    }, [isExtended])

    const handleLogout = async () => {
        await logout();
        router.replace("/login");
        router.refresh();
    };
    const handleNavigation = (path: string) => {
        router.push(path);
    }
    return (
        <>
            <section className={cn("w-1/7 h-screen shadow-xs hidden lg:flex flex-col justify-between items-center px-4 py-2 bg-sidebar text-sidebar-foreground transition-[width] duration-500 ease-in-out overflow-hidden",
                !isExtended && "w-20"
            )}>
                <div className={cn("w-full p-4",
                    !isExtended && "justify-center"
                )}>
                    <span
                        className="hover:cursor-pointer hover:bg-transparent"
                        onClick={() => { setIsExptended(!isExtended); localStorage.setItem("isExtended", String(!isExtended)) }}
                    >
                        {
                            isExtended ? <PanelLeftClose className="w-5 h-auto" /> : <PanelLeftOpen className="w-5 h-auto" />
                        }
                    </span>
                </div>
                <div className="w-full grow flex flex-col py-2 justify-start items-start">
                    <Button name="home" variant="ghost" className={cn("w-full hover:cursor-pointer hover:bg-transparent flex justify-start gap-3 px-4",
                        activePage === "/" && activeTab
                    )} onClick={() => handleNavigation("/")}>
                        <House />
                        <span className={cn("hidden",
                            isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50",
                        )}>
                            Home
                        </span>
                    </Button>
                    <Button name="appointments" variant="ghost" className={cn("w-full hover:cursor-pointer hover:bg-transparent flex justify-start gap-3 px-4",
                        activePage === "appointments" && activeTab
                    )} onClick={() => handleNavigation("/appointments")}>
                        <ClipboardList />
                        <span className={cn("hidden",
                            isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50",
                        )}>
                            Appointments
                        </span>
                    </Button>
                    <Button name="clients" variant="ghost" className={cn("w-full hover:cursor-pointer hover:bg-transparent flex justify-start gap-3 px-4",
                        activePage === "clients" && activeTab
                    )} onClick={() => handleNavigation("/clients")}>
                        <Users />
                        <span className={cn("hidden",
                            isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50",
                        )}>
                            Clients
                        </span>
                    </Button>
                    <Button name="practitioners" variant="ghost" className={cn("w-full hover:cursor-pointer hover:bg-transparent flex justify-start gap-3 px-4",
                        activePage === "practitioner" && activeTab
                    )} onClick={() => handleNavigation("/practitioner")}>
                        <BriefcaseMedical />
                        <span className={cn("hidden",
                            isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50",
                        )}>
                            Practitioners
                        </span>
                    </Button>
                    <div className="mt-4 mb-5 h-px w-full bg-foreground/40"></div>
                    <Button
                        name="theme"
                        variant="ghost"
                        aria-label="Toggle dark and light theme"
                        title="Toggle dark and light theme"
                        className={cn("w-full flex justify-start gap-3 hover:cursor-pointer hover:bg-transparent px-4 dark:bg-accent dark:hover:bg-accent/90 rounded-md mb-2", isExtended && "justify-start")}
                        onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
                    >
                        <Moon className="hidden dark:block" />
                        <Sun className="dark:hidden" />
                        <span className={cn("hidden", isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50")}>
                            {theme === "light" ? "light Theme" : "dark Theme"}
                        </span>
                    </Button>
                    <Button
                        name="log-out"
                        variant="ghost"
                        aria-label="Log out"
                        title="Log out"
                        className={cn("w-full flex justify-start gap-3 hover:cursor-pointer hover:bg-transparent px-4", isExtended && "justify-start")}
                        onClick={handleLogout}
                    >
                        <LogOut />
                        <span className={cn("hidden", isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50")}>
                            Log out
                        </span>
                    </Button>
                </div>
            </section>
        </>
    )
}

export { Header }
