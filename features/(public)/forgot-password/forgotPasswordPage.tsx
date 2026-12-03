"use client";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/shared/lib/utils";
import { useForm, FormProvider } from "react-hook-form";
import { useState } from "react";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import Logo from "@/shared/components/logoSVG";
import { Hospital, HeartCrack, Heart, ArrowRight } from "lucide-react";

const ForgotPasswordPage = () => {
    const [submitted, setSubmitted] = useState(false);
    const methods = useForm<{ email: string }>({
        defaultValues: { email: "" },
    });
    const { register, formState } = methods;
    const error = formState.errors;
    const forgotPasswordFormSubmit = () => {
        setSubmitted(true);
    };

    return (
        <FormProvider {...methods}>
            <main className="w-full h-screen flex justify-center items-center bg-background">
                <section className="w-1/2 bg-background h-full hidden md:flex flex-col justify-center items-center gap-4">
                    <div className="group relative w-full h-full flex flex-col justify-center items-center">
                        <Image src={"/login_background.jpg"} alt="login_background" width={1080} height={1080} className="z-0 absolute rounded-r-full" />
                        <div className="z-10 inset absolute flex justify-center items-center text-background w-4/5 aspect-square rounded-full backdrop-blur-sm bg-background/50">
                            <Logo className="w-2/3" />
                        </div>
                    </div>
                </section>
                <section className="w-full md:w-1/2 h-full flex flex-col justify-center items-center gap-10">
                    <div className="w-35 h-20 lg:hidden flex">
                        <Logo />
                    </div>
                    <p className="px-4 text-center md:w-1/2 flex justify-center items-center text-foreground text-2xl font-mono font-black">
                        Caring for Your Health, When It Matters Most
                    </p>
                    <form className="w-full flex flex-col justify-center items-center gap-4" onSubmit={methods.handleSubmit(forgotPasswordFormSubmit)}>
                        <div className="w-full lg:w-2/3 flex flex-col gap-2 px-20">
                            <Label>Email</Label>
                            <Input
                                className={cn("border border-foreground p-2 rounded-md w-full",
                                    error.email && "border-destructive"
                                )}
                                placeholder="Email"
                                type="email"
                                autoComplete="email"
                                {...register("email", {
                                    pattern: { value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: "Enter Valid Email" },
                                    required: { value: true, message: "Enter Email" }
                                })}
                            />
                            {error.email && <Label className="text-destructive">{error.email.message}</Label>}
                            <Link href="/login" className="w-full text-right text-sm text-foreground hover:text-accent/90">
                                Back to Login
                            </Link>
                        </div>
                        <div className="w-full lg:w-2/3 flex flex-col gap-2 px-20">
                            <Button type="submit" className="rounded-md bg-accent hover:bg-accent/90 cursor-pointer text-accent-foreground">
                                Send Reset Instructions
                            </Button>
                            {submitted && (
                                <Label className="text-center text-muted-foreground" role="status">
                                    Password reset delivery isn’t connected yet. Contact your administrator for help.
                                </Label>
                            )}
                        </div>
                    </form>
                    <div className="w-full group relative flex flex-col justify-center items-center">
                        <div className="w-1/5 inset fixed h-px bg-foreground"></div>
                        <Button className={"inset absolute bg-background text-foreground flex justify-center cursor-pointer hover:bg-background hover:text-accent/90"}>Register</Button>

                    </div>
                    <div className="flex justify-center items-center w-1/2 gap-2 text-foreground">
                        <HeartCrack className="w-1/5 h-10" />
                        <ArrowRight />
                        <Hospital className="w-1/5 h-10" />
                        <ArrowRight />
                        <Heart className="w-1/5 h-10" />
                    </div>
                </section>
            </main>
        </FormProvider>
    )
}

export { ForgotPasswordPage };
