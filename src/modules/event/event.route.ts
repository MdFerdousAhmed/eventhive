
import { Router } from "express";

import {
  createEventController,
  getAllEventsController,
  getSingleEventController,
  updateEventController,
  deleteEventController,
} from "./event.controller.js";

import { authMiddleware } from "../../middleware/authMiddleware.js";
import { authorizeRoles } from "../../middleware/roleMiddleware.js";
import { validateRequest } from "../../middleware/validateRequest.js";

import {
  createEventSchema,
  updateEventSchema,
} from "./event.validation.js";

const router = Router();

// Public: Get all events
router.get("/", getAllEventsController);

// Public: Get single event
router.get("/:id", getSingleEventController);

// Protected: Create event (Organizer only)
router.post(
  "/",
  authMiddleware,
  authorizeRoles("organizer"),
  validateRequest(createEventSchema),
  createEventController
);

// Protected: Update event (Organizer only)
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  validateRequest(updateEventSchema),
  updateEventController
);

// Protected: Delete event (Organizer only)
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  deleteEventController
);

export default router;
