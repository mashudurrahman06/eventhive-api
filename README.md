# EventHive – Event & Ticket Booking API

A scalable, modular backend API for managing community events, ticket reservations, seat availability, and role-based event organization.

## Project Overview

EventHive is a RESTful backend application built with Node.js, Express.js, TypeScript, and PostgreSQL.

It allows users to register as attendees or organizers, browse and search events, book tickets, manage their bookings, and organize events with role-based access control.

## Technology Stack

- Node.js (22.x)
- TypeScript (Strict Mode)
- Express.js 5
- PostgreSQL
- Native `pg` driver (no ORM)
- bcrypt
- JSON Web Token (JWT)
- Zod
- dotenv

## Live Deployment

**Live API URL:** `TODO: Add your Vercel deployment URL`

**GitHub Repository:** https://github.com/mashudurrahman06/eventhive-api

## Features

- User registration and login
- Secure password hashing with bcrypt
- JWT-based authentication
- Role-based authorization (attendee and organizer)
- Create, update, delete, search, and view events
- Book event tickets
- Automatic seat availability management
- Automatic ticket price calculation
- View personal booking history
- Cancel bookings and restore available seats
- Centralized error handling
- PostgreSQL database with parameterized SQL queries

## User Roles

### Attendee
- Register and log in.
- Browse and search all events.
- Book tickets for events.
- View personal booking history.
- Cancel their own bookings.

### Organizer
- All attendee permissions.
- Create events.
- Update their own events.
- Delete their own events.
- Cannot book tickets for their own events.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/mashudurrahman06/eventhive-api.git
```

### 2. Navigate to the Project

```bash
cd eventhive-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following variables:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

Use your own NeonDB PostgreSQL connection string and a secure JWT secret.

See `.env.example` for the environment variable template.

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Build the Project

```bash
npm run build
```

### 7. Run the Production Server

```bash
npm start
```

## API Documentation

**Base URL (Local):**

```text
http://localhost:5000
```

**API Base Path:**

```text
/api/v1
```

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/signup` | Public |
| POST | `/api/v1/auth/login` | Public |

#### 1. User Registration

`POST /api/v1/auth/signup`

Request Body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "attendee"
}
```

The role is optional and defaults to `attendee`. Accepted roles are `attendee` and `organizer`.

Success: `201 Created`

#### 2. User Login

`POST /api/v1/auth/login`

Request Body:

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

Success: `200 OK`

Returns a JWT token and user information.

### Events

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/events` | Organizer |
| GET | `/api/v1/events` | Public |
| GET | `/api/v1/events/:id` | Public |
| PATCH | `/api/v1/events/:id` | Event owner (organizer) |
| DELETE | `/api/v1/events/:id` | Event owner (organizer) |

#### 3. Create Event

`POST /api/v1/events`

Request Body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "A technical workshop about TypeScript.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

The organizer ID is taken from the authenticated JWT, not from the request body.

Success: `201 Created`

#### 4. Get All Events

`GET /api/v1/events`

Optional search:

```text
GET /api/v1/events?search=TypeScript
```

Search uses case-insensitive partial matching on event title and description.

Success: `200 OK`

#### 5. Get Single Event

`GET /api/v1/events/:id`

Returns event details, including organizer information.

Success: `200 OK`

#### 6. Update Event

`PATCH /api/v1/events/:id`

Requires the owning organizer's JWT.

Example Request Body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Only provided fields are updated. Seat availability is recalculated when total seats change.

Success: `200 OK`

#### 7. Delete Event

`DELETE /api/v1/events/:id`

Requires the owning organizer's JWT.

Events with confirmed bookings cannot be deleted.

Success: `200 OK`

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/bookings` | Authenticated users |
| GET | `/api/v1/bookings` | Authenticated users |
| PATCH | `/api/v1/bookings/:id/cancel` | Booking owner |

#### 8. Book Event Tickets

`POST /api/v1/bookings`

Request Body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The system checks event availability, prevents organizers from booking their own events, calculates the total price, and updates available seats.

Success: `201 Created`

#### 9. Get User Bookings

`GET /api/v1/bookings`

Returns only the authenticated user's bookings, newest first.

Success: `200 OK`

#### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel`

Cancels a booking owned by the authenticated user and restores the booked seats to the event.

Success: `200 OK`

An already cancelled booking returns `409 Conflict`.

## Authentication Header

All protected endpoints require a JWT token in the Authorization header.

Both formats are accepted:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Or:

```http
Authorization: YOUR_JWT_TOKEN
```

## HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Successful operation |
| 201 | Resource created successfully |
| 400 | Validation or business-rule error |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Duplicate or conflicting resource state |
| 500 | Internal server error |

## Database

PostgreSQL is used as the relational database.

The application contains three main tables:

- `users`
- `events`
- `bookings`

Database constraints, foreign keys, timestamps, and parameterized queries help maintain data integrity and prevent SQL injection.

## Error Handling

The application uses centralized error-handling middleware and a custom `AppError` class.

Validation errors and business-rule failures return structured JSON responses. Internal errors do not expose stack traces or raw SQL details.

## Technical Interview Video

**Interview Video Link:** `TODO: Add your Google Drive or YouTube Unlisted video URL`

The video will contain answers to two technical interview questions from the assignment.

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Local server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used for JWT signing |
| `JWT_EXPIRES_IN` | JWT expiration time (e.g. `7d`) |

**Important:** Never commit your actual `.env` file or expose database credentials and JWT secrets publicly.

---

## Author

**Project:** EventHive – Assignment 2  
**GitHub:** https://github.com/mashudurrahman06/eventhive-api
