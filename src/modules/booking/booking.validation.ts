import { z } from "zod";

// Create Booking Validation
export const createBookingValidationSchema = z.object({
  event_id: z.number().int().positive(
    "Event ID must be a positive integer"
  ),

  tickets_booked: z.number().int().positive(
    "Tickets booked must be a positive integer"
  ),
});

// Booking ID Validation
export const bookingIdValidationSchema = z.object({
  id: z.coerce.number().int().positive(
    "Invalid booking ID"
  ),
});

export type CreateBookingInput = z.infer<
  typeof createBookingValidationSchema
>;