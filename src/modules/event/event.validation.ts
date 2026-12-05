
import { z } from "zod";

export const createEventValidationSchema = z.object({
  title: z.string().min(1, "Event title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  date: z.coerce.date(),
  location: z.string().min(1, "Location is required"),
  total_seats: z.number().int().positive(
    "Total seats must be a positive integer"
  ),
  price: z.number().nonnegative(
    "Price cannot be negative"
  ),
});

export const updateEventValidationSchema =
  createEventValidationSchema
    .partial()
    .refine(
      (data) => Object.keys(data).length > 0,
      {
        message: "At least one field is required to update",
      }
    );

export type CreateEventInput = z.infer<
  typeof createEventValidationSchema
>;

export type UpdateEventInput = z.infer<
  typeof updateEventValidationSchema
>;
