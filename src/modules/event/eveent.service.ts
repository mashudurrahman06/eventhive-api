
import { pool } from "../../config/db.js";
import AppError from "../../utils/appError.js";
import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";

// Create Event
const createEventIntoDB = async (
  payload: CreateEventInput,
  organizerId: number
) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location,
       total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0];
};

// Get All Events
const getAllEventsFromDB = async (search?: string) => {
  let query = `SELECT * FROM events`;
  const values: string[] = [];

  if (search) {
    query += ` WHERE title ILIKE $1 OR description ILIKE $1`;
    values.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};

// Get Single Event
const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `SELECT
       events.*,
       json_build_object(
         'id', users.id,
         'name', users.name,
         'email', users.email
       ) AS organizer
     FROM events
     JOIN users ON events.organizer_id = users.id
     WHERE events.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  return result.rows[0];
};

// Update Event
const updateEventIntoDB = async (
  id: number,
  organizerId: number,
  payload: UpdateEventInput
) => {
  const eventResult = await pool.query(
    `SELECT id, organizer_id
     FROM events
     WHERE id = $1`,
    [id]
  );

  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  if (eventResult.rows[0].organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to update this event");
  }

  const values: unknown[] = [];
  const setClauses: string[] = [];

  if (payload.total_seats !== undefined) {
    const bookingResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_tickets
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id]
    );

    const soldTickets = Number(bookingResult.rows[0].sold_tickets);
    const newAvailableSeats = payload.total_seats - soldTickets;

    if (newAvailableSeats < 0) {
      throw new AppError(
        400,
        "Total seats cannot be less than already booked tickets"
      );
    }

    values.push(newAvailableSeats);
    setClauses.push(`available_seats = $${values.length}`);
  }

  const allowedFields: Record<string, string> = {
    title: "title",
    description: "description",
    category: "category",
    date: "date",
    location: "location",
    total_seats: "total_seats",
    price: "price",
  };

  type UpdateField =
    | "title"
    | "description"
    | "category"
    | "date"
    | "location"
    | "total_seats"
    | "price";

  const fields = Object.keys(payload) as UpdateField[];

  for (const field of fields) {
    const column = allowedFields[field];

    values.push(payload[field]);
    setClauses.push(`${column} = $${values.length}`);
  }

  values.push(id);

  const result = await pool.query(
    `UPDATE events
     SET ${setClauses.join(", ")}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );

  return result.rows[0];
};

// Delete Event
const deleteEventFromDB = async (
  id: number,
  organizerId: number
) => {
  const eventResult = await pool.query(
    `SELECT id, organizer_id
     FROM events
     WHERE id = $1`,
    [id]
  );

  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  if (eventResult.rows[0].organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  const bookingResult = await pool.query(
    `SELECT COUNT(*) AS total
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id]
  );

  if (Number(bookingResult.rows[0].total) > 0) {
    throw new AppError(
      400,
      "Cannot delete an event with confirmed bookings"
    );
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);

  return null;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
