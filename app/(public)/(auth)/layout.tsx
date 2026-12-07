import Logo from "@/shared/components/logoSVG";
import Image from "next/image";

export default function Auth({ children }: { children: React.ReactNode }) {
    return (
        <main className="w-full flex justify-center items-center bg-background">
                        <section className="w-1/2 h-full bg-background hidden md:flex flex-col justify-center items-center gap-4">
                            <div className="group relative w-full h-full flex flex-col justify-center items-center">
                                <Image src={"/login_background.jpg"} alt="login_background" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover z-0 absolute rounded-r-full" loading="eager" />
                                <div className="z-10 inset absolute flex justify-center items-center text-background w-4/5 aspect-square rounded-full backdrop-blur-sm bg-background/50">
                                    <Logo className="w-2/3" />
                                </div>
                            </div>
                        </section>
                        {children}
                    </main>
    )

}