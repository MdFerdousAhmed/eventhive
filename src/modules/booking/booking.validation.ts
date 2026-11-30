
import { z } from "zod";

// Create Booking Validation
export const createBookingSchema = z.object({
  event_id: z.number().int().positive("Invalid event ID"),

  tickets_booked: z
    .number()
    .int()
    .positive("At least one ticket must be booked"),
});

// TypeScript Types
export type CreateBookingInput = z.infer<
  typeof createBookingSchema
>;
