
import AppError from "../../utils/AppError.js";

import {
  createEvent,
  findAllEvents,
  findEventById,
  findEventByIdBasic,
  updateEvent,
  deleteEvent,
} from "./event.repository.js";

import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";

// Create event
export const createEventService = async (
  input: CreateEventInput,
  organizerId: number
) => {
  return await createEvent(input, organizerId);
};

// Get all events
export const getAllEventsService = async (
  search?: string
) => {
  return await findAllEvents(search);
};

// Get single event
export const getSingleEventService = async (
  id: number
) => {
  const event = await findEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};

// Update event
export const updateEventService = async (
  id: number,
  organizerId: number,
  input: UpdateEventInput
) => {
  const event = await findEventByIdBasic(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  // Check event ownership
  if (event.organizer_id !== organizerId) {
    throw new AppError(
      "You are not allowed to update this event",
      403
    );
  }

  // Check confirmed bookings before reducing seats
  if (input.total_seats !== undefined) {
    const confirmedTickets =
      event.total_seats - event.available_seats;

    if (input.total_seats < confirmedTickets) {
      throw new AppError(
        "Total seats cannot be less than confirmed booked tickets",
        400
      );
    }
  }

  const updatedEvent = await updateEvent(id, input);

  if (!updatedEvent) {
    throw new AppError("Event not found", 404);
  }

  return updatedEvent;
};

// Delete event
export const deleteEventService = async (
  id: number,
  organizerId: number
) => {
  const event = await findEventByIdBasic(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  // Check ownership
  if (event.organizer_id !== organizerId) {
    throw new AppError(
      "You are not allowed to delete this event",
      403
    );
  }

  // Check confirmed bookings
  const confirmedTickets =
    event.total_seats - event.available_seats;

  if (confirmedTickets > 0) {
    throw new AppError(
      "Cannot delete an event with confirmed bookings",
      400
    );
  }

  await deleteEvent(id);

  return {
    success: true,
    message: "Event deleted successfully",
    data: null,
  };
};
