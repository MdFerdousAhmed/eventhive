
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

  if (event.organizer_id !== organizerId) {
    throw new AppError(
      "You are not allowed to update this event",
      403
    );
  }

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

  try {
    const updatedEvent = await updateEvent(id, input);

    if (!updatedEvent) {
      throw new AppError("Event not found", 404);
    }

    return updatedEvent;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INSUFFICIENT_SEATS"
    ) {
      throw new AppError(
        "Total seats cannot be less than confirmed booked tickets",
        400
      );
    }

    throw error;
  }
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

  if (event.organizer_id !== organizerId) {
    throw new AppError(
      "You are not allowed to delete this event",
      403
    );
  }

  try {
    const isDeleted = await deleteEvent(id);

    if (!isDeleted) {
      throw new AppError("Event not found", 404);
    }

    return {
      message: "Event deleted successfully",
    };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "CONFIRMED_BOOKINGS"
    ) {
      throw new AppError(
        "Cannot delete an event with confirmed bookings",
        400
      );
    }

    throw error;
  }
};
