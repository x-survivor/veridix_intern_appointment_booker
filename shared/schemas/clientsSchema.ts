import { z } from "zod";
import { parse, isValid, format } from "date-fns";

const isValidDate = (value: string) => {
  const date = parse(value, "yyyy-MM-dd", new Date());

  return isValid(date) && format(date, "yyyy-MM-dd") === value;
};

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
  country: z.string().trim().regex(/^\w+$/, "Invalid Country Name"),
  state: z.string().trim().regex(/^\w+$/, "Invalid State Name"),
  city: z.string().trim().regex(/^\w+$/, "Invalid City Name"),
  street_address: z
    .string()
    .trim()
    .regex(/^[\d\w\s.]+$/, "Invalid Street Address"),
});
