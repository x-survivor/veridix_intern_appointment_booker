"use client";
import { useState } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button"
import { PanelLeftOpen, PanelLeftClose, Users, Moon, Sun, LogOut } from 'lucide-react';
import { House, ClipboardList } from "lucide-react";
import { cn } from "../lib/utils"
import Logo from "./logoSVG";
import { logout } from "../lib/logout";

const Header = () => {
    const [isExtended, setIsExptended] = useState(false);
    const { setTheme } = useTheme();
    const router = useRouter();
    const handleLogout = async () => {
        await logout();
        router.replace("/login");
        router.refresh();
    };
    return (
        <>
            <section className={cn("w-1/6 h-screen shadow-xs hidden lg:flex flex-col justify-between items-center px-4 py-2 bg-sidebar text-sidebar-foreground transition-[width] duration-500 ease-in-out overflow-hidden",
                !isExtended && "w-20"
            )}>
                <div className={cn("w-full flex justify-between p-4 items-center",
                    !isExtended && "justify-center"
                )}>
                    <Logo className="w-15" />
                    <span
                        className="hover:cursor-pointer hover:bg-transparent"
                        onClick={() => setIsExptended(!isExtended)}
                    >
                        {
                            isExtended ? <PanelLeftClose className="w-5 h-auto" /> : <PanelLeftOpen className="w-5 h-auto" />
                        }
                    </span>
                </div>
                <div className="grow flex flex-col py-2 justify-start items-start">
                    <Button variant="ghost" className="hover:cursor-pointer hover:bg-transparent flex gap-3" onClick={() => router.push("/")}>
                        <House />
                        <span className={cn("hidden",
                            isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50"
                        )}>
                            Home
                        </span>
                    </Button>
                    <Button variant="ghost" className="hover:cursor-pointer hover:bg-transparent flex gap-3" onClick={() => router.push("/appointments")}>
                        <ClipboardList />
                        <span className={cn("hidden",
                            isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50"
                        )}>
                            Appointments
                        </span>
                    </Button>
                    <Button variant="ghost" className="hover:cursor-pointer hover:bg-transparent flex gap-3" onClick={() => router.push("/clients")}>
                        <Users />
                        <span className={cn("hidden",
                            isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50"
                        )}>
                            Clients
                        </span>
                    </Button>
                    <Button
                        variant="ghost"
                        size={isExtended ? "default" : "icon"}
                        aria-label="Toggle dark and light theme"
                        title="Toggle dark and light theme"
                        className={cn("w-full flex justify-center items-center gap-3 hover:cursor-pointer hover:bg-transparent", isExtended && "justify-start")}
                        onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
                    >
                        <Moon className="hidden dark:block" />
                        <Sun className="dark:hidden" />
                        <span className={cn("hidden", isExtended && "flex opacity-100 transition-all transition-discrete duration-700 starting:opacity-0 delay-50")}>
                            Theme
                        </span>
                    </Button>
                    <Button
                        variant="ghost"
                        size={isExtended ? "default" : "icon"}
                        aria-label="Log out"
                        title="Log out"
                        className={cn("w-full flex justify-center items-center gap-3 hover:cursor-pointer hover:bg-transparent", isExtended && "justify-start")}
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
