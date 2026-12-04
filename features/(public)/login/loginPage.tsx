"use client";
import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { useForm, FormProvider } from "react-hook-form";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import Logo from "@/shared/components/logoSVG";
import { Hospital, HeartCrack, Heart, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { api } from "@/shared/lib/axiosInstance/api";
const LoginPage = () => {
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const router = useRouter();
    const methods = useForm<{ email: string, password: string }>({
        defaultValues: { email: "", password: "" },
        mode: "onBlur"
    });
    const { register, formState } = methods;
    const error = formState.errors;
    const loginFormSubmit = async (values: { email: string; password: string }) => {
        setSubmitError("");
        setSubmitting(true);
        try {
            const response = await api.post("/api/login", values);
            const result = await response.data;
            if (!result.success) {
                setSubmitError(result.error || "Unable to log in.");
                return;
            }
            if (typeof result.accessToken !== "string") {
                setSubmitError("Login succeeded but no access token was returned.");
                return;
            }
            window.localStorage.setItem("accessToken", result.accessToken);
            router.replace("/appointments");
            router.refresh();
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : "Unable to log in.");
        } finally {
            setSubmitting(false);
        }
    }
    return (
        <FormProvider {...methods}>
            <section className="w-full md:w-1/2 h-full flex flex-col justify-center items-center gap-10">
                <div className="w-35 h-20 lg:hidden flex">
                    <Logo />
                </div>
                <p className="px-4 text-center md:w-1/2 flex justify-center items-center text-foreground text-2xl font-heading font-bold">
                    Caring for Your Health, When It Matters Most
                </p>
                <form className="w-full flex flex-col justify-center items-center gap-4" onSubmit={methods.handleSubmit(loginFormSubmit)}>
                    <div className="w-full lg:w-2/3 flex flex-col gap-2 px-20">
                        <Label>Email OR UseName</Label>
                        <Input
                            className={cn("border border-input p-2 rounded-md w-full",
                                error.email && "border-destructive"
                            )}
                            placeholder="Email"
                            type="text"
                            {...register("email", {
                                pattern: { value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: "Enter Valid Email" },
                                required: { value: true, message: "Enter Email" }
                            })}
                        />
                        {
                            error.email && <Label className="text-destructive">{error.email.message}</Label>
                        }
                    </div>
                    <div className="w-full lg:w-2/3 flex flex-col gap-2 px-20">
                        <Label>Password</Label>
                        <Input
                            className={cn("border border-input p-2 rounded-md w-full",
                                error.password && "border-destructive"
                            )}
                            placeholder="Password"
                            type="password"
                            {...register("password", {
                                minLength: { value: 6, message: "Password must be at least 6 characters" },
                                pattern: {
                                    value: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)[A-Za-z\d]{6,}$/,
                                    message: "Password must contain at least one uppercase letter, one lowercase letter, and one number"
                                },
                                required: { value: true, message: "Enter Password" }
                            })}
                        />
                        {
                            error.password && <Label className="text-destructive">{error.password.message}</Label>
                        }
                    </div>
                    <div className="w-full lg:w-2/3 flex flex-col gap-2 px-20">
                        <Button type="submit" disabled={submitting} className="rounded-md bg-accent hover:bg-accent/90 cursor-pointer text-accent-foreground">
                            Login
                        </Button>
                        {submitError && <Label className="text-center text-destructive" role="alert">{submitError}</Label>}
                    </div>
                </form>
                <div className="w-full group relative flex flex-col justify-center items-center">
                    <div className="w-1/5 inset fixed h-px bg-foreground"></div>
                    <Button onClick={() => router.push("/register")} className={"inset absolute bg-background text-foreground flex justify-center cursor-pointer hover:bg-background hover:text-accent/90"}>Register</Button>
                </div>
                <div className="flex justify-center items-center w-1/2 gap-2 text-foreground">
                    <HeartCrack className="w-1/5 h-10" />
                    <ArrowRight />
                    <Hospital className="w-1/5 h-10" />
                    <ArrowRight />
                    <Heart className="w-1/5 h-10" />
                </div>
            </section>
        </FormProvider>
    )
}

export { LoginPage }
