
import type { Request, Response } from "express";
import validateId from "../../utils/validateId.js";

import {
  createBookingService,
  getMyBookingsService,
  cancelBookingService,
} from "./booking.service.js";

import type { CreateBookingInput } from "./booking.validation.js";

// Create Booking
export const createBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const input = req.body as CreateBookingInput;
  const attendeeId = req.user!.id;

  const booking = await createBookingService(
    input,
    attendeeId
  );

  res.status(201).json({
    success: true,
    message: "Booking created successfully",
    data: booking,
  });
};

// Get My Bookings
export const getMyBookingsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const attendeeId = req.user!.id;

  const bookings = await getMyBookingsService(attendeeId);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

// Cancel Booking
export const cancelBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const bookingId = validateId(req.params.id);
  const attendeeId = req.user!.id;

  const booking = await cancelBookingService(
    bookingId,
    attendeeId
  );

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
};
