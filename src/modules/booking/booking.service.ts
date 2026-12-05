
import { pool } from "../../config/db.js";
import AppError from "../../utils/appError.js";
import type { CreateBookingInput } from "./booking.validation.js";

// Create a new booking
const createBookingIntoDB = async (
  payload: CreateBookingInput,
  attendeeId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock event row to prevent simultaneous overbooking
    const eventResult = await client.query(
      `SELECT id, organizer_id, date, available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [payload.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError(
        403,
        "Organizers cannot book their own events"
      );
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed"
      );
    }

    if (Number(event.available_seats) < payload.tickets_booked) {
      throw new AppError(
        400,
        "Insufficient available seats for this event"
      );
    }

    // Reduce available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id]
    );

    // Calculate total price inside PostgreSQL
    const bookingResult = await client.query(
      `INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
       SELECT id, $2, $3, price * $3::integer, 'confirmed'
       FROM events
       WHERE id = $1
       RETURNING *`,
      [payload.event_id, attendeeId, payload.tickets_booked]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Get bookings of the logged-in attendee
const getUserBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows;
};

// Cancel an existing booking
const cancelBookingFromDB = async (
  bookingId: number,
  attendeeId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock booking row
    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    if (Number(booking.attendee_id) !== attendeeId) {
      throw new AppError(
        403,
        "You are not authorized to cancel this booking"
      );
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // Lock related event row
    const eventResult = await client.query(
      `SELECT id, date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [booking.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started"
      );
    }

    // Update booking status
    const updatedBookingResult = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    // Restore available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB,
};
