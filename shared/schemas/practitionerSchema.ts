import { z } from "zod";
import { format, isValid, parse } from "date-fns";

const isValidBirthDate = (value: string) => {
  const date = parse(value, "yyyy-MM-dd", new Date());
  return (
    isValid(date) && format(date, "yyyy-MM-dd") === value && date <= new Date()
  );
};

const personNameRegex = /^[a-zA-Z\s']+$/;
const locationNameRegex = /^(?=.*\p{L})[\p{L}\p{M}\d\s'’.,()\-/&]+$/u;

const identifierSchema = z
  .object({
    system: z
      .string()
      .trim()
      .regex(/^https?:\/\/.+/, "Invalid identifier system URL"),
    value: z
      .string()
      .trim()
      .min(1, "Identifier value is required")
      .max(100, "Identifier value cannot exceed 100 characters"),
  })
  .strict();

const nameSchema = z
  .object({
    use: z.enum([
      "usual",
      "official",
      "temp",
      "nickname",
      "anonymous",
      "old",
      "maiden",
    ]),
    family: z
      .string()
      .trim()
      .min(1, "Family name is required")
      .max(100, "Family name cannot exceed 100 characters")
      .regex(personNameRegex, "Family name can only include letters and spaces"),
    given: z
      .array(
        z
          .string()
          .trim()
          .min(1, "Given name is required")
          .max(100, "Given name cannot exceed 100 characters")
          .regex(
            personNameRegex,
            "Given name can only include letters and spaces",
          ),
      )
      .min(1, "At least one given name is required"),
  })
  .strict();

const telecomSchema = z.discriminatedUnion("system", [
  z
    .object({
      system: z.literal("phone"),
      value: z
        .string()
        .trim()
        .regex(/^\+?\d{10,15}$/, "Invalid phone number"),
    })
    .strict(),
  z
    .object({
      system: z.literal("email"),
      value: z
        .string()
        .trim()
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"),
    })
    .strict(),
]);

const addressSchema = z
  .object({
    country: z
      .string()
      .trim()
      .min(1, "Country is required")
      .max(100, "Country name cannot exceed 100 characters")
      .regex(locationNameRegex, "Invalid country name"),
    city: z
      .string()
      .trim()
      .min(1, "City is required")
      .max(100, "City name cannot exceed 100 characters")
      .regex(locationNameRegex, "Invalid city name"),
  })
  .strict();

const qualificationSchema = z
  .object({
    code: z
      .object({
        text: z
          .string()
          .trim()
          .min(1, "Qualification is required")
          .max(150, "Qualification cannot exceed 150 characters"),
      })
      .strict(),
    issuer: z
      .object({
        display: z
          .string()
          .trim()
          .min(1, "Issuer is required")
          .max(200, "Issuer cannot exceed 200 characters"),
      })
      .strict(),
  })
  .strict();

export const practitionerSchema = z
  .object({
    resourceType: z.literal("Practitioner"),
    id: z.string().trim().min(1).max(64).optional(),
    active: z.boolean(),
    identifier: z.array(identifierSchema).min(1).optional(),
    name: z.array(nameSchema).min(1, "At least one name is required"),
    telecom: z
      .array(telecomSchema)
      .min(1, "At least one contact method is required"),
    gender: z.enum(["male", "female", "other", "unknown"]),
    birthDate: z
      .string()
      .trim()
      .refine(isValidBirthDate, "Invalid birth date"),
    address: z.array(addressSchema).min(1, "At least one address is required"),
    qualification: z
      .array(qualificationSchema)
      .min(1, "At least one qualification is required"),
  })
  .strict();

export const practitionerUpdateSchema = practitionerSchema
  .omit({ resourceType: true, id: true })
  .partial()
  .strict();

export type PractitionerInput = z.infer<typeof practitionerSchema>;
export type PractitionerUpdateInput = z.infer<typeof practitionerUpdateSchema>;
