
import pool from "../../config/db.js";
import type { PoolClient } from "pg";
import type { CreateBookingInput } from "./booking.validation.js";

export interface BookingRecord {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

export interface BookingWithEvent extends BookingRecord {
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
}

// Create Booking with Transaction
export const createBooking = async (
  input: CreateBookingInput,
  attendeeId: number
): Promise<BookingRecord> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT id, price, available_seats, organizer_id, date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [input.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) throw new Error("EVENT_NOT_FOUND");

    if (Number(event.organizer_id) === attendeeId) {
      throw new Error("OWN_EVENT");
    }

    if (new Date(event.date).getTime() < Date.now()) {
      throw new Error("EVENT_ALREADY_PASSED");
    }

    if (Number(event.available_seats) < input.tickets_booked) {
      throw new Error("INSUFFICIENT_SEATS");
    }

    const totalPrice =
      Number(event.price) * input.tickets_booked;

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [input.tickets_booked, input.event_id]
    );

    const bookingResult = await client.query<BookingRecord>(
      `INSERT INTO bookings
       (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [
        input.event_id,
        attendeeId,
        input.tickets_booked,
        totalPrice,
      ]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0]!;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Get Booking History
export const findBookingsByAttendee = async (
  attendeeId: number
): Promise<BookingWithEvent[]> => {
  const result = await pool.query<BookingWithEvent>(
    `SELECT
       b.*,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows;
};

// Cancel Booking with Transaction
export const cancelBooking = async (
  bookingId: number,
  attendeeId: number
): Promise<BookingRecord> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query<BookingRecord>(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];

    if (!booking) throw new Error("BOOKING_NOT_FOUND");

    if (Number(booking.attendee_id) !== attendeeId) {
      throw new Error("BOOKING_ACCESS_DENIED");
    }

    if (booking.status === "cancelled") {
      throw new Error("BOOKING_ALREADY_CANCELLED");
    }

    const eventResult = await client.query(
      `SELECT id, date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [booking.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) throw new Error("EVENT_NOT_FOUND");

    if (new Date(event.date).getTime() < Date.now()) {
      throw new Error("EVENT_ALREADY_PASSED");
    }

    const updatedResult = await client.query<BookingRecord>(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return updatedResult.rows[0]!;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export default createBooking;
