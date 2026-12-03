"use client";
import Image from "next/image";
import { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { cn } from "@/shared/lib/utils";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import Logo from "@/shared/components/logoSVG";
import { Hospital, HeartCrack, Heart, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

type RegisterFormValues = {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
};

const RegisterPage = () => {
    const [submitted, setSubmitted] = useState(false);
    const methods = useForm<RegisterFormValues>({
        defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    });
    const { register, getValues, formState } = methods;
    const error = formState.errors;

    const registerFormSubmit = () => {
        setSubmitted(true);
    };

    const router = useRouter();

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
                    <form className="w-full flex flex-col justify-center items-center gap-4" onSubmit={methods.handleSubmit(registerFormSubmit)}>
                        <div className="w-full lg:w-2/3 flex flex-col gap-2 px-10 lg:px-20">
                            <Label htmlFor="register-name">Full Name</Label>
                            <Input
                                id="register-name"
                                className={cn("border border-foreground p-2 rounded-md w-full", error.name && "border-destructive")}
                                placeholder="Full Name"
                                autoComplete="name"
                                {...register("name", { required: { value: true, message: "Enter your name" } })}
                            />
                            {error.name && <Label className="text-destructive">{error.name.message}</Label>}
                        </div>

                        <div className="w-full lg:w-2/3 flex flex-col gap-2 px-10 lg:px-20">
                            <Label htmlFor="register-email">Email</Label>
                            <Input
                                id="register-email"
                                className={cn("border border-foreground p-2 rounded-md w-full", error.email && "border-destructive")}
                                placeholder="Email"
                                type="email"
                                autoComplete="email"
                                {...register("email", {
                                    pattern: { value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: "Enter a valid email address" },
                                    required: { value: true, message: "Enter your email address" },
                                })}
                            />
                            {error.email && <Label className="text-destructive">{error.email.message}</Label>}
                        </div>

                        <div className="w-full lg:w-2/3 flex flex-col gap-2 px-10 lg:px-20">
                            <Label htmlFor="register-password">Password</Label>
                            <Input
                                id="register-password"
                                className={cn("border border-foreground p-2 rounded-md w-full", error.password && "border-destructive")}
                                placeholder="Password"
                                type="password"
                                autoComplete="new-password"
                                {...register("password", { required: { value: true, message: "Enter a password" } })}
                            />
                            {error.password && <Label className="text-destructive">{error.password.message}</Label>}
                        </div>

                        <div className="w-full lg:w-2/3 flex flex-col gap-2 px-10 lg:px-20">
                            <Label htmlFor="register-confirm-password">Confirm Password</Label>
                            <Input
                                id="register-confirm-password"
                                className={cn("border border-foreground p-2 rounded-md w-full", error.confirmPassword && "border-destructive")}
                                placeholder="Confirm Password"
                                type="password"
                                autoComplete="new-password"
                                {...register("confirmPassword", {
                                    required: { value: true, message: "Confirm your password" },
                                    validate: (value) => value === getValues("password") || "Passwords do not match",
                                })}
                            />
                            {error.confirmPassword && <Label className="text-destructive">{error.confirmPassword.message}</Label>}
                        </div>

                        <div className="w-full lg:w-2/3 flex flex-col gap-2 px-10 lg:px-20">
                            <Button type="submit" className="rounded-md bg-accent hover:bg-accent/90 cursor-pointer text-accent-foreground">
                                Create Account
                            </Button>
                            {submitted && (
                                <Label className="text-center text-muted-foreground" role="status">
                                    Account creation isn’t connected yet. Contact your administrator for help.
                                </Label>
                            )}
                        </div>
                    </form>
                    <div className="w-full group relative flex flex-col justify-center items-center">
                        <div className="w-1/5 inset fixed h-px bg-foreground"></div>
                        <Button onClick={()=> router.push("/login")} className={"inset absolute bg-background text-foreground flex justify-center cursor-pointer hover:bg-background hover:text-accent/90"}>Login Instead</Button>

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

export { RegisterPage };
