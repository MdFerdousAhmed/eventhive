
import pool from "../../config/db.js";

import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";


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
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the event row
    const eventResult = await client.query<EventRecord>(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      await client.query("COMMIT");
      return null;
    }

    // Count confirmed booked tickets
    const bookingResult = await client.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS confirmed_tickets
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'`,
      [id]
    );

    const confirmedTickets = Number(
      bookingResult.rows[0].confirmed_tickets
    );

    // Prevent reducing seats below confirmed tickets
    if (
      input.total_seats !== undefined &&
      input.total_seats < confirmedTickets
    ) {
      throw new Error("INSUFFICIENT_SEATS");
    }

    // Update event
    const result = await client.query<EventRecord>(
      `UPDATE events
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         date = COALESCE($4, date),
         location = COALESCE($5, location),
         total_seats = COALESCE($6, total_seats),
         available_seats = CASE
           WHEN $6::integer IS NOT NULL
           THEN $6::integer - $9::integer
           ELSE available_seats
         END,
         price = COALESCE($8, price),
         updated_at = NOW()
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
        confirmedTickets,
      ]
    );

    await client.query("COMMIT");

    return result.rows[0] ?? null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Delete event with transaction
export const deleteEvent = async (
  id: number
): Promise<boolean> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the event row
    const eventResult = await client.query(
      `SELECT id FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    // Check event existence
    if (eventResult.rows.length === 0) {
      await client.query("COMMIT");
      return false;
    }

    // Check confirmed bookings
    const bookingResult = await client.query(
      `SELECT EXISTS (
        SELECT 1
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
      ) AS has_confirmed`,
      [id]
    );

    const hasBookings = bookingResult.rows[0].has_confirmed;

    if (hasBookings) {
      throw new Error("CONFIRMED_BOOKINGS");
    }

    // Delete event
    const result = await client.query(
      `DELETE FROM events
       WHERE id = $1`,
      [id]
    );

    await client.query("COMMIT");

    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

