import { z } from "zod";
import { parse, isValid, format } from "date-fns";

const isValidDate = (value: string) => {
  const date = parse(value, "yyyy-MM-dd", new Date());

  return isValid(date) && format(date, "yyyy-MM-dd") === value;
};

const locationNameRegex = /^(?=.*\p{L})[\p{L}\p{M}\d\s'’.,()\-/&]+$/u;
const streetAddressRegex = /^(?=.*[\p{L}\d])[\p{L}\p{M}\d\s'’.,#()\-/&:]+$/u;

export const clientsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters")
    .regex(/^[a-zA-Z\s']+$/, "Name can only include Alphabet and Space"),
  email: z
    .string()
    .trim()
    .regex(
      /^(?:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|[a-zA-Z0-9_]+)$/,
      "Invalid email address",
    )
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^\+?\d{10,13}$/, "Invalid phone number"),
  sex: z.enum(["male", "female", "other", "prefer-not-to-say"]),
  dob: z.string().refine(isValidDate, "Invalid date"),
  country: z
    .string()
    .trim()
    .min(1, "Country is required")
    .max(100, "Country name cannot exceed 100 characters")
    .regex(locationNameRegex, "Invalid Country Name"),
  state: z
    .string()
    .trim()
    .min(1, "State is required")
    .max(100, "State name cannot exceed 100 characters")
    .regex(locationNameRegex, "Invalid State Name"),
  city: z
    .string()
    .trim()
    .min(1, "City is required")
    .max(100, "City name cannot exceed 100 characters")
    .regex(locationNameRegex, "Invalid City Name"),
  street_address: z
    .string()
    .trim()
    .min(1, "Street address is required")
    .max(255, "Street address cannot exceed 255 characters")
    .regex(streetAddressRegex, "Invalid Street Address"),
});
