
import { Router } from "express";

import {
  createBookingController,
  getMyBookingsController,
  cancelBookingController,
} from "./booking.controller.js";

import { authMiddleware } from "../../middleware/authMiddleware.js";
import { validateRequest } from "../../middleware/validateRequest.js";

import { createBookingSchema } from "./booking.validation.js";

const router = Router();

// All booking routes require authentication
router.use(authMiddleware);

// Create Booking
router.post(
  "/",
  validateRequest(createBookingSchema),
  createBookingController
);

// Get My Booking History
router.get(
  "/",
  getMyBookingsController
);

// Cancel Booking
router.patch(
  "/:id/cancel",
  cancelBookingController
);

export default router;
