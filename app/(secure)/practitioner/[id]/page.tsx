"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { format, isValid } from "date-fns";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";
import { api } from "@/shared/lib/axiosInstance/api";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Label } from "@/shared/components/ui/label";
import { LoadingSkeleton } from "@/shared/components/loadingSkeleton";
import { ErrorSkeleton } from "@/shared/components/errorSkeleton";
import { cn } from "@/shared/lib/utils";

const formatDate = (value?: string) => {
  if (!value) return "—";
  const parsed = new Date(value);
  return isValid(parsed) ? format(parsed, "MMMM do, yyyy") : value;
};

const PractitionerDetails = () => {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [practitioner, setPractitioner] = useState<practitionerType | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPractitioner = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await api.get(`/api/practitioner/${id}`);
      const payload = response.data;
      const record: practitionerType | undefined =
        payload?.data ?? payload?.rows?.[0];

      if (!payload?.success || !record) {
        setPractitioner(null);
        setError(payload?.message || "Practitioner not found");
        return;
      }

      setPractitioner(record);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message
        : err instanceof Error
          ? err.message
          : "Failed to fetch practitioner details";
      setPractitioner(null);
      setError(
        typeof message === "string"
          ? message
          : "Failed to fetch practitioner details",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchPractitioner();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchPractitioner]);

  const fullName =
    [
      ...(practitioner?.name?.[0]?.given ?? []),
      practitioner?.name?.[0]?.family,
    ]
      .filter(Boolean)
      .join(" ") || "—";
  const initials = fullName !== "—" ? fullName[0]?.toUpperCase() : "?";
  const doctorId = practitioner?.identifier?.[0]?.value || "—";
  const identifierSystem = practitioner?.identifier?.[0]?.system || "—";
  const email =
    practitioner?.telecom?.find((item) => item.system === "email")?.value ||
    "—";
  const phone =
    practitioner?.telecom?.find((item) => item.system === "phone")?.value ||
    "—";
  const address = practitioner?.address?.[0];
  const qualifications = practitioner?.qualification ?? [];

  return (
    <section className="flex min-h-0 w-full flex-1 flex-col gap-4 overflow-hidden px-4 pb-24 lg:px-10 lg:pb-6">
      <div className="flex shrink-0 items-center justify-between gap-4 pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/practitioner")}
          className="cursor-pointer rounded-md border border-border px-3"
        >
          <ArrowLeft /> Back to Practitioners
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => void fetchPractitioner()}
          aria-label="Refresh practitioner details"
          className="cursor-pointer rounded-full shadow-sm hover:bg-sidebar hover:shadow-md"
        >
          <RefreshCw />
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-1 items-center justify-center rounded-xl border border-border bg-sidebar p-12">
          <div className="w-16">
            <LoadingSkeleton />
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-1 items-center justify-center rounded-xl border border-border bg-sidebar p-8">
          <ErrorSkeleton message={error} />
        </div>
      ) : practitioner ? (
        <Card className="min-h-0 flex-1 rounded-xl border border-border bg-sidebar shadow-sm">
          <CardHeader className="shrink-0 border-b border-border">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  {initials}
                </span>
                <div>
                  <CardTitle className="text-2xl tracking-normal normal-case">
                    {fullName}
                  </CardTitle>
                  <CardDescription className="flex flex-wrap items-center gap-2">
                    <span>ID: #{practitioner.id ?? id}</span>
                    <span>•</span>
                    <span className="font-mono">{doctorId}</span>
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {practitioner.name?.[0]?.use && (
                  <Label className="inline-flex rounded-full border border-border bg-background px-3 py-1 text-xs font-medium capitalize text-muted-foreground">
                    {practitioner.name[0].use}
                  </Label>
                )}
                <Label
                  className={cn(
                    "inline-flex rounded-full border px-3 py-1 text-xs font-semibold",
                    practitioner.active
                      ? "border-status-completed/30 bg-status-completed/10 text-status-completed"
                      : "border-status-cancelled/30 bg-status-cancelled/10 text-status-cancelled",
                  )}
                >
                  {practitioner.active ? "Active" : "Inactive"}
                </Label>
              </div>
            </div>
          </CardHeader>

          <CardContent className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto md:grid-cols-2">
            <div className="space-y-4 rounded-lg border border-border bg-background/50 p-4">
              <h2 className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
                Contact &amp; Personal Details
              </h2>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">{email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-medium text-foreground">{phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Birth Date</p>
                  <p className="font-medium text-foreground">
                    {formatDate(practitioner.birthDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Gender</p>
                  <p className="font-medium capitalize text-foreground">
                    {practitioner.gender || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-lg border border-border bg-background/50 p-4">
              <h2 className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
                Qualifications &amp; Location
              </h2>

              <div className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Qualifications
                  </p>
                  {qualifications.length > 0 ? (
                    qualifications.map((item, index) => (
                      <div key={`${item.code.text}-${index}`}>
                        <p className="font-medium text-foreground">
                          {item.code.text}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.issuer.display}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="font-medium text-foreground">—</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">City</p>
                    <p className="font-medium text-foreground">
                      {address?.city || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Country</p>
                    <p className="font-medium text-foreground">
                      {address?.country || "—"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-border pt-3">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Identifier System
                  </p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {identifierSystem}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
};

export default PractitionerDetails;
