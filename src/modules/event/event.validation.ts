
import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),

  description: z.string().trim().min(1, "Description is required"),

  category: z.string().trim().min(1, "Category is required"),

  date: z.string().datetime({
    message: "Please provide a valid ISO date",
  }),

  location: z.string().trim().min(1, "Location is required"),

  total_seats: z.number().int().positive(
    "Total seats must be greater than zero"
  ),

  price: z.number().nonnegative(
    "Price cannot be negative"
  ),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field is required",
    }
  );

export type CreateEventInput = z.infer<
  typeof createEventSchema
>;

export type UpdateEventInput = z.infer<
  typeof updateEventSchema
>;
