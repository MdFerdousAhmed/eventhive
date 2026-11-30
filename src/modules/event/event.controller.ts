
import type { Request, Response } from "express";
import validateId from "../../utils/validateId.js";

import {
  createEventService,
  getAllEventsService,
  getSingleEventService,
  updateEventService,
  deleteEventService,
} from "./event.service.js";

import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";

// Create Event
export const createEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const input = req.body as CreateEventInput;
  const organizerId = req.user!.id;

  const event = await createEventService(
    input,
    organizerId
  );

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

// Get All Events
export const getAllEventsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const search =
    typeof req.query.search === "string"
      ? req.query.search
      : undefined;

  const events = await getAllEventsService(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

// Get Single Event
export const getSingleEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = validateId(req.params.id);

  const event = await getSingleEventService(id);

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

// Update Event
export const updateEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = validateId(req.params.id);
  const organizerId = req.user!.id;
  const input = req.body as UpdateEventInput;

  const event = await updateEventService(
    id,
    organizerId,
    input
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

// Delete Event
export const deleteEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = validateId(req.params.id);
  const organizerId = req.user!.id;

  const result = await deleteEventService(
    id,
    organizerId
  );

  res.status(200).json({
    success: true,
    message: result.message,
    data: null,
  });
};
