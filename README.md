# EventHive API – Event & Ticket Booking Platform

A scalable and modular backend API for managing community events, booking tickets, and organizing events with role-based access control.

## Project Overview

EventHive is a backend application built with Express.js, TypeScript, and PostgreSQL.

It provides authentication, event management, ticket booking, booking history, and cancellation functionality.

The application uses JWT authentication, role-based authorization, database constraints, and centralized error handling.

## Live Deployment

- **Live API:** https://eventhive-api-inky.vercel.app
- **GitHub Repository:** https://github.com/mashudurrahman06/eventhive-api
- **Database:** PostgreSQL (NeonDB)
- **Deployment:** Vercel

## Interview Video

1. **Middleware in Express.js:**  
   https://drive.google.com/file/d/1slWIbX7taS_L6KS12WWyzKQt0qmtR0-1/view?usp=sharing

2. **Error Handling in Express.js:**  
   https://drive.google.com/file/d/1-1ZLGSK0JwqZ0InJAIrLLYw1K9s_rsK/view?usp=sharing

## Technology Stack

- Node.js 22.x
- TypeScript (Strict Mode)
- Express.js 5.x
- PostgreSQL
- Native PostgreSQL `pg` driver
- bcrypt
- JSON Web Token (JWT)
- Zod
- dotenv
- Vercel

## Core Features

- User registration and login
- Secure password hashing with bcrypt
- JWT-based authentication
- Role-based authorization (attendee and organizer)
- Create, read, update, and delete events
- Search events by title and description
- Book event tickets
- Automatic ticket price calculation
- Automatic available-seat management
- View personal booking history
- Cancel bookings and restore available seats
- Database constraints and foreign keys
- Automatic `updated_at` timestamps
- Centralized error handling
- Parameterized SQL queries

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/mashudurrahman06/eventhive-api.git
```

### 2. Navigate to the Project Directory

```bash
cd eventhive-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

Add the following variables:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
```

You must provide your own PostgreSQL connection string and JWT secret.

### 5. Run the Development Server

```bash
npm run dev
```

The server will start at:

```text
http://localhost:5000
```

### 6. Build the Project

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Server port |
| DATABASE_URL | PostgreSQL database connection string |
| JWT_SECRET | Secret key used for JWT authentication |
| JWT_EXPIRES_IN | JWT expiration time, e.g. 7d |

## API Documentation

**Base URL:**

```text
https://eventhive-api-inky.vercel.app
```

All API responses follow a consistent JSON structure.

### Standard Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Standard Error Response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

## Authentication

Protected endpoints require a JWT token in the Authorization header.

Supported formats:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Or:

```text
Authorization: YOUR_JWT_TOKEN
```

### User Roles

| Role | Permissions |
|---|---|
| attendee | Browse events, book tickets, view and cancel own bookings |
| organizer | Manage own events and use attendee permissions, except booking own events |

---

# Authentication Endpoints

## 1. User Signup

**POST** `/api/v1/auth/signup`

Access: Public

Creates a new user account.

### Request Body

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

The `role` field is optional. If omitted, the default role is `attendee`.

Allowed roles: `attendee`, `organizer`.

### Success Response

Status: `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Error Codes: `400`, `409`

## 2. User Login

**POST** `/api/v1/auth/login`

Access: Public

Authenticates a registered user and returns a JWT token.

### Request Body

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

### Success Response

Status: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Error Codes: `400`, `401`

---

# Event Endpoints

## 3. Create Event

**POST** `/api/v1/events`

Access: Organizer only

Creates a new event.

### Headers

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Request Body

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

The organizer ID is extracted from the authenticated user's JWT token. Available seats are initialized equal to total seats.

### Success Response

Status: `201 Created`

Returns the created event with its generated ID, organizer ID, available seats, and timestamps.

Error Codes: `400`, `401`, `403`

## 4. Get All Events

**GET** `/api/v1/events`

Access: Public

Returns all events, ordered by newest first.

### Optional Search

```text
GET /api/v1/events?search=TypeScript
```

Search uses case-insensitive partial matching on event titles and descriptions.

### Success Response

Status: `200 OK`

Returns an array of events.

If no events are found, returns:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

## 5. Get Single Event

**GET** `/api/v1/events/:id`

Access: Public

Returns event details along with organizer information.

### Example

```text
GET /api/v1/events/1
```

### Success Response

Status: `200 OK`

Returns the event details, including:

- Event information
- Total and available seats
- Ticket price
- Organizer details
- Creation and update timestamps

Error Codes: `400`, `404`

## 6. Update Event

**PATCH** `/api/v1/events/:id`

Access: Only the organizer who created the event.

### Headers

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Request Body

Only the fields that need to be updated should be included.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

### Business Rules

- At least one valid field is required.
- Only provided fields are updated.
- Available seats are recalculated when total seats change.
- Confirmed bookings are considered when recalculating available seats.
- Reducing total seats below already sold tickets is not allowed.
- Changing the ticket price affects future bookings only.

### Success Response

Status: `200 OK`

Returns the updated event.

Error Codes: `400`, `401`, `403`, `404`

## 7. Delete Event

**DELETE** `/api/v1/events/:id`

Access: Only the organizer who created the event.

### Headers

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Business Rules

- Events with confirmed bookings cannot be deleted.
- Events without confirmed bookings can be deleted.
- Cancelled bookings are deleted through the database cascade rule.

### Success Response

Status: `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Error Codes: `400`, `401`, `403`, `404`

---

# Booking Endpoints

## 8. Book Event Tickets

**POST** `/api/v1/bookings`

Access: Authenticated users (attendee or organizer).

### Headers

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Request Body

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

### Business Rules

- The requested event must exist.
- Organizers cannot book their own events.
- The event date must be in the future.
- Sufficient available seats must exist.
- Total price is calculated automatically.
- Available seats are decreased after a successful booking.

### Success Response

Status: `201 Created`

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11: