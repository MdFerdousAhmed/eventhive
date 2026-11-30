
import AppError from "../../utils/AppError.js";

import {
  createBooking,
  findBookingsByAttendee,
  cancelBooking,
} from "./booking.repository.js";

import type { CreateBookingInput } from "./booking.validation.js";

// Create Booking Service
export const createBookingService = async (
  input: CreateBookingInput,
  attendeeId: number
) => {
  try {
    return await createBooking(input, attendeeId);
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "EVENT_NOT_FOUND":
          throw new AppError("Event not found", 404);

        case "OWN_EVENT":
          throw new AppError(
            "You cannot book your own event",
            403
          );

        case "EVENT_ALREADY_PASSED":
          throw new AppError(
            "Cannot book an event that has already passed",
            400
          );

        case "INSUFFICIENT_SEATS":
          throw new AppError(
            "Not enough available seats",
            400
          );

        default:
          throw error;
      }
    }

    throw error;
  }
};

// Get Booking History Service
export const getMyBookingsService = async (
  attendeeId: number
) => {
  return await findBookingsByAttendee(attendeeId);
};

// Cancel Booking Service
export const cancelBookingService = async (
  bookingId: number,
  attendeeId: number
) => {
  try {
    return await cancelBooking(bookingId, attendeeId);
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "BOOKING_NOT_FOUND":
          throw new AppError("Booking not found", 404);

        case "BOOKING_ACCESS_DENIED":
          throw new AppError(
            "You are not allowed to cancel this booking",
            403
          );

        case "BOOKING_ALREADY_CANCELLED":
          throw new AppError(
            "Booking is already cancelled",
            409
          );

        case "EVENT_NOT_FOUND":
          throw new AppError("Event not found", 404);

        case "EVENT_ALREADY_PASSED":
          throw new AppError(
            "Cannot cancel a booking after the event has passed",
            400
          );

        default:
          throw error;
      }
    }

    throw error;
  }
};
