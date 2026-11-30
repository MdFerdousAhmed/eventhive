
import pool from "../../config/db.js";

import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";

export interface EventRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends EventRecord {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

// Create event
export const createEvent = async (
  input: CreateEventInput,
  organizerId: number
): Promise<EventRecord> => {
  const result = await pool.query<EventRecord>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ]
  );

  return result.rows[0]!;
};

// Get all events
export const findAllEvents = async (
  search?: string
): Promise<EventRecord[]> => {
  const result = await pool.query<EventRecord>(
    `SELECT *
     FROM events
     WHERE (
       $1::text IS NULL
       OR title ILIKE '%' || $1 || '%'
       OR description ILIKE '%' || $1 || '%'
     )
     ORDER BY created_at DESC`,
    [search?.trim() || null]
  );

  return result.rows;
};

// Get single event with organizer
export const findEventById = async (
  id: number
): Promise<EventWithOrganizer | null> => {
  const result = await pool.query<EventWithOrganizer>(
    `SELECT
       e.*,
       json_build_object(
         'id', u.id,
         'name', u.name,
         'email', u.email
       ) AS organizer
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};

// Check whether event exists
export const findEventByIdBasic = async (
  id: number
): Promise<EventRecord | null> => {
  const result = await pool.query<EventRecord>(
    `SELECT * FROM events WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};

// Update event
export const updateEvent = async (
  id: number,
  input: UpdateEventInput
): Promise<EventRecord | null> => {
  const result = await pool.query<EventRecord>(
    `UPDATE events
     SET
       title = COALESCE($1, title),
       description = COALESCE($2, description),
       category = COALESCE($3, category),
       date = COALESCE($4, date),
       location = COALESCE($5, location),
       total_seats = COALESCE($6, total_seats),
       available_seats = CASE
         WHEN $6::integer IS NOT NULL THEN
           $6::integer - (
             SELECT COALESCE(SUM(tickets_booked), 0)
             FROM bookings
             WHERE event_id = $7
               AND status = 'confirmed'
           )
         ELSE available_seats
       END,
       price = COALESCE($8, price)
     WHERE id = $7
     RETURNING *`,
    [
      input.title ?? null,
      input.description ?? null,
      input.category ?? null,
      input.date ?? null,
      input.location ?? null,
      input.total_seats ?? null,
      id,
      input.price ?? null,
    ]
  );

  return result.rows[0] ?? null;
};

// Delete event
export const deleteEvent = async (
  id: number
): Promise<boolean> => {
  const result = await pool.query(
    `DELETE FROM events WHERE id = $1`,
    [id]
  );

  return (result.rowCount ?? 0) > 0;
};

// Check Confirmed Bookings
export const hasConfirmedBookings = async (
  eventId: number
): Promise<boolean> => {
  const result = await pool.query(
    `SELECT EXISTS (
      SELECT 1
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
    ) AS has_confirmed`,
    [eventId]
  );

  return result.rows[0].has_confirmed;
};


export const hasConfirmedBookings = async (
  eventId: number
): Promise<boolean> => {
  const result = await pool.query(
    `SELECT EXISTS (
      SELECT 1
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
    ) AS has_confirmed`,
    [eventId]
  );

  return result.rows[0].has_confirmed;
};
