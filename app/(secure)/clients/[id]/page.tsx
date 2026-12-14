"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { format, isValid } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";
import { api } from "@/shared/lib/axiosInstance/api";
import type { clientsType } from "@/shared/constants/types/clientsType";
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

type PatientDetailRecord = clientsType & {
  created_at?: string;
};

const formatDate = (value?: string) => {
  if (!value) return "—";
  const parsed = new Date(value);
  return isValid(parsed) ? format(parsed, "MMMM do, yyyy") : value;
};

const PatientDetails = () => {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [patient, setPatient] = useState<PatientDetailRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatient = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await api.get(`/api/patients/${id}`);
      const payload = response.data;
      const record: PatientDetailRecord | undefined =
        payload?.data ?? payload?.rows?.[0];

      if (!payload?.success || !record) {
        setPatient(null);
        setError(payload?.message || "Patient not found");
        return;
      }
      setPatient(record);
      setLoading(false);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message
        : err instanceof Error
          ? err.message
          : "Failed to fetch patient details";
      setPatient(null);
      setError(typeof message === "string" ? message : "Failed to fetch patient details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchPatient();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchPatient]);

  const initials = patient?.name?.[0]?.toUpperCase() ?? "?";

  return (
    <section className="flex min-h-0 w-full flex-1 flex-col gap-4 overflow-hidden px-4 pb-24 lg:px-10 lg:pb-6">
      <div className="flex shrink-0 items-center justify-between gap-4 pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/clients")}
          className="cursor-pointer rounded-md border border-border px-3"
        >
          <ArrowLeft /> Back to Patients
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => void fetchPatient()}
          aria-label="Refresh patient details"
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
      ) : patient ? (
        <Card className="min-h-0 flex-1 rounded-xl border border-border bg-sidebar shadow-sm">
          <CardHeader className="shrink-0 border-b border-border">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  {initials}
                </span>
                <div>
                  <CardTitle className="text-2xl tracking-normal normal-case">
                    {patient.name}
                  </CardTitle>
                  <CardDescription>
                    Patient ID: #{patient.id ?? id}
                  </CardDescription>
                </div>
              </div>

              <Label className="inline-flex rounded-full border border-status-booked/30 bg-status-booked/10 px-3 py-1 text-xs font-semibold capitalize text-status-booked">
                {patient.sex}
              </Label>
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
                  <p className="font-medium text-foreground">
                    {patient.email || "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-medium text-foreground">
                    {patient.phone || "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Date of Birth</p>
                  <p className="font-medium text-foreground">
                    {formatDate(patient.dob)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Gender</p>
                  <p className="font-medium capitalize text-foreground">
                    {patient.sex || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-lg border border-border bg-background/50 p-4">
              <h2 className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
                Address Details
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Street Address
                    </p>
                    <p className="font-medium text-foreground">
                      {patient.street_address || "—"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <div>
                      <p className="text-xs text-muted-foreground">City</p>
                      <p className="font-medium text-foreground">
                        {patient.city || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">State</p>
                      <p className="font-medium text-foreground">
                        {patient.state || "—"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Country</p>
                    <p className="font-medium text-foreground">
                      {patient.country || "—"}
                    </p>
                  </div>
                </div>
              </div>

              {patient.created_at && (
                <div className="border-t border-border pt-3">
                  <p className="text-xs text-muted-foreground">Registered On</p>
                  <p className="text-sm font-medium text-foreground">
                    {formatDate(patient.created_at)}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
};

export default PatientDetails;
