import { Dispatch, SetStateAction } from "react";
import { api } from "@/shared/lib/axiosInstance/api";

import { type UseFormReset } from "react-hook-form";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

const loginFormSubmit = async (
  values: { email: string; password: string },
  setSubmitError: Dispatch<SetStateAction<string>>,
  setSubmitting: Dispatch<SetStateAction<boolean>>,
  router: AppRouterInstance,
  reset: UseFormReset<{email: string, password: string}>
) => {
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
    window.localStorage.setItem("user", JSON.stringify(result.user));
    reset({email: "", password: ""});
    router.replace("/appointments");
    router.refresh();
  } catch (error) {
    setSubmitError(
      error instanceof Error ? error.message : "Unable to log in.",
    );
  } finally {
    setSubmitting(false);
  }
};

export { loginFormSubmit }
