import "server-only";
import { createHash } from "node:crypto";
import { format, isValid } from "date-fns";
import type { clientsType } from "../constants/types/clientsType";

export type PatientHashInput = Omit<
  clientsType,
  "id" | "email" | "dob" | "street_address"
> & {
  email?: string | null;
  dob: string | Date;
};

const normalizeText = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLowerCase();

const normalizeDob = (dob: string | Date) => {
  if (dob instanceof Date) {
    return isValid(dob) ? format(dob, "yyyyMMdd") : "";
  }
  const trimmed = dob.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed.replaceAll("-", "");
  }
  const parsed = new Date(trimmed);
  return isValid(parsed)
    ? format(parsed, "yyyyMMdd")
    : trimmed.replaceAll("-", "");
};

export const patientString = (data: PatientHashInput) => {
  const { name, email, phone, sex, dob, country, state, city } = data;
  return JSON.stringify({
    name: name.trim().replace(/\s+/g, "").toLowerCase(),
    email: (email ?? "").trim().toLowerCase(),
    phone: phone.replace(/\D/g, ""),
    sex: sex.trim().toLowerCase(),
    dob: normalizeDob(dob),
    country: normalizeText(country),
    state: normalizeText(state),
    city: normalizeText(city),
  });
};

export const createDataHash = (data: string) => {
  return createHash("sha256").update(data).digest("hex");
};

export const createPatientHash = (data: PatientHashInput) => {
  return createDataHash(patientString(data));
};
