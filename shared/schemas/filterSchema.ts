import { z } from "zod";
import { format, isValid, parse } from "date-fns";

const isValidDate = (value: string) => {
  const date = parse(value, "MMMM do, yyyy", new Date());

  return isValid(date) && format(date, "MMMM do, yyyy") === value;
};

const filterSchema = z.object({
  doctor: z
    .enum(["Dr. Ali", "Dr. Sara", "Dr. Usman"], "Not of Constant Doctor Names")
    .optional(),

  date: z.string().refine(isValidDate, "Invalid date").optional(),

  status: z
    .enum(["booked", "cancelled", "completed"], {
      message: "Invalid status",
    })
    .optional(),
});

export {filterSchema}
