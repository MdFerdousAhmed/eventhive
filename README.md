# EventHive – Event & Ticket Booking Platform

EventHive is a backend API for an event and ticket booking platform. It allows users to discover events, book tickets, manage their bookings, and organize events through role-based access control.

Built with Node.js, TypeScript, Express 5, and PostgreSQL.

## Features

### Authentication & Authorization

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control with `attendee` and `organizer` roles.
- Protected routes and resource ownership verification.

### Event Management

- Organizers can create, update, and delete their own events.
- Public event listing and searching.
- Retrieve event details with organizer information.
- Automatic available-seat management.
- Prevent event deletion when confirmed bookings exist.

### Ticket Booking

- Authenticated users can book event tickets.
- Prevent booking for past events.
- Prevent organizers from booking their own events.
- Check ticket availability before booking.
- Automatically calculate booking prices.
- Users can view their own booking history.
- Users can cancel their own bookings.
- Restore available seats after cancellation.

### Database & Error Handling

- PostgreSQL database using the native `pg` library.
- Parameterized SQL queries.
- Database transactions for critical operations.
- Centralized error handling.
- Zod request validation.
- Automatic `updated_at` timestamp triggers.
- Foreign key constraints and cascading deletion.

## Technology Stack

| Technology   | Purpose                       |
| ------------ | ----------------------------- |
| Node.js      | Runtime                       |
| TypeScript   | Programming language          |
| Express 5    | Backend framework             |
| PostgreSQL   | Relational database           |
| NeonDB       | Hosted PostgreSQL             |
| pg           | PostgreSQL connection         |
| bcrypt       | Password hashing              |
| jsonwebtoken | Authentication                |
| Zod          | Input validation              |
| dotenv       | Environment configuration     |
| CORS         | Cross-origin resource sharing |

## Project Structure

```text
eventhive/
├── src/
│   ├── config/
│   │   └── db.ts
│   ├── middleware/
│   │   ├── authMiddleware.ts
│   │   ├── errorHandler.ts
│   │   ├── roleMiddleware.ts
│   │   └── validateRequest.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   ├── event/
│   │   │   ├── event.controller.ts
│   │   │   ├── event.repository.ts
│   │   │   ├── event.route.ts
│   │   │   ├── event.service.ts
│   │   │   └── event.validation.ts
│   │   └── booking/
│   │       ├── booking.controller.ts
│   │       ├── booking.repository.ts
│   │       ├── booking.route.ts
│   │       ├── booking.service.ts
│   │       └── booking.validation.ts
│   ├── types/
│   │   └── express/
│   │       └── index.d.ts
│   ├── utils/
│   │   ├── AppError.ts
│   │   └── validateId.ts
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── schema.sql
├── tsconfig.json
└── README.md
```

## Installation & Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project

```bash
cd eventhive
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

```env
PORT=8000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

Do not commit your actual `.env` file or expose your database credentials.

### 5. Set up the database

Create a PostgreSQL database using NeonDB or another PostgreSQL provider.

Run the SQL statements from `schema.sql` in your database SQL editor to create the required tables, indexes, constraints, and triggers.

### 6. Run the development server

```bash
npm run dev
```

### 7. Build the project

```bash
npm run build
```

### 8. Start the production server

```bash
npm start
```

## API Documentation

**Base URL**

```text
http://localhost:8000/api/v1
```

### Authentication

| Method | Endpoint       | Access | Description         |
| ------ | -------------- | ------ | ------------------- |
| POST   | `/auth/signup` | Public | Register a new user |
| POST   | `/auth/login`  | Public | Login user          |

#### 1. User Signup

`POST /auth/signup`

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The `role` field is optional and defaults to `attendee`. Supported roles are `attendee` and `organizer`.

#### 2. User Login

`POST /auth/login`

Request body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Returns an authentication token and user information.

### Events

| Method | Endpoint      | Access      | Description       |
| ------ | ------------- | ----------- | ----------------- |
| POST   | `/events`     | Organizer   | Create an event   |
| GET    | `/events`     | Public      | Get all events    |
| GET    | `/events/:id` | Public      | Get event details |
| PATCH  | `/events/:id` | Event Owner | Update an event   |
| DELETE | `/events/:id` | Event Owner | Delete an event   |

#### 3. Create Event

`POST /events`

Request body:

```json
{
  "title": "Advanced Web Development Workshop",
  "description": "A practical web development workshop.",
  "category": "Technology",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 150,
  "price": 800
}
```

The organizer ID is taken from the authenticated user's JWT token. Available seats are initialized automatically.

#### 4. Get All Events

`GET /events`

Optional search query:

```text
GET /events?search=web
```

Searches event titles and descriptions using case-insensitive partial matching.

#### 5. Get Single Event

`GET /events/:id`

Returns event details, including organizer information.

#### 6. Update Event

`PATCH /events/:id`

Request body example:

```json
{
  "title": "Updated Web Development Workshop",
  "price": 900
}
```

Only the event owner can update an event. At least one valid field must be provided.

When total seats change, available seats are recalculated based on confirmed bookings.

#### 7. Delete Event

`DELETE /events/:id`

Only the event owner can delete an event.

An event cannot be deleted while it has confirmed bookings. Cancelled bookings are removed through the database cascade rule when the event is deleted.

### Bookings

| Method | Endpoint               | Access        | Description             |
| ------ | ---------------------- | ------------- | ----------------------- |
| POST   | `/bookings`            | Authenticated | Create a booking        |
| GET    | `/bookings`            | Authenticated | Get own booking history |
| PATCH  | `/bookings/:id/cancel` | Booking Owner | Cancel a booking        |

#### 8. Create Booking

`POST /bookings`

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API checks event availability, event date, organizer ownership, and ticket quantity before creating a booking.

The total price is calculated automatically.

#### 9. Get Booking History

`GET /bookings`

Returns only the authenticated user's bookings, including relevant event information.

#### 10. Cancel Booking

`PATCH /bookings/:id/cancel`

No request body is required.

Only the booking owner can cancel a booking. Cancelled bookings cannot be cancelled again. Available seats are restored after successful cancellation.

## Authentication

Protected endpoints require a JWT token.

Add the following header to authenticated requests:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also supports a raw JWT token in the Authorization header.

The JWT payload contains:

```json
{
  "id": 1,
  "role": "attendee"
}
```

## User Roles & Permissions

| Feature             | Attendee | Organizer              |
| ------------------- | -------- | ---------------------- |
| Signup / Login      | Yes      | Yes                    |
| Browse events       | Yes      | Yes                    |
| Search events       | Yes      | Yes                    |
| View event details  | Yes      | Yes                    |
| Book tickets        | Yes      | Yes, except own events |
| View own bookings   | Yes      | Yes                    |
| Cancel own bookings | Yes      | Yes                    |
| Create events       | No       | Yes                    |
| Update own events   | No       | Yes                    |
| Delete own events   | No       | Yes                    |

## Database Schema

EventHive uses three main PostgreSQL tables:

### Users

Stores user information, password hashes, and roles.

### Events

Stores event details, seat availability, pricing, and organizer relationships.

### Bookings

Stores ticket booking information, attendee relationships, booking status, and total price.

Database constraints protect data integrity. Foreign keys connect users, events, and bookings. Event deletion cascades to related bookings.

## Standard API Response

Successful response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

Validation errors may also include an `errors` array containing field-specific messages.

### HTTP Status Codes

| Status | Description                     |
| ------ | ------------------------------- |
| 200    | Successful request              |
| 201    | Resource created                |
| 400    | Bad request or validation error |
| 401    | Unauthorized                    |
| 403    | Forbidden                       |
| 404    | Resource not found              |
| 409    | Conflict                        |
| 500    | Internal server error           |

## Architecture

EventHive follows a feature-based layered architecture:

```text
Route
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
PostgreSQL Database
```

- **Route:** Defines API endpoints and middleware.
- **Controller:** Handles HTTP requests and responses.
- **Service:** Contains application business logic.
- **Repository:** Handles database queries and transactions.

SQL queries are kept in the repository layer.

## Security & Data Integrity

- Passwords are hashed using bcrypt.
- JWT authentication protects private endpoints.
- Role-based authorization controls access.
- Zod validates incoming request data.
- Parameterized SQL queries help prevent SQL injection.
- Database transactions protect critical booking operations.
- Seat constraints prevent invalid seat availability.
- Resource ownership is checked before modification.
- Centralized error handling provides consistent API errors.

## Deployment

**Live API URL:** Add your deployed backend URL here.

**Database:** PostgreSQL (NeonDB)

**Deployment Platform:** Add your hosting platform here (Render, Railway, etc.).

## Interview Video

Add your public Google Drive or YouTube Unlisted video link here.

The video should explain any two of the following topics:

- JWT Authentication Flow
- Role-Based Access Control
- SQL Injection Prevention
- PostgreSQL Connection Pooling
- Centralized Error Handling

## Author

**MD. FERDOUS AHMED**

Junior Web Developer | Full-Stack Development

- GitHub: https://github.com/MdFerdousAhmed
- Portfolio: https://mdferdousahmed.vercel.app

---

Built with Node.js, TypeScript, Express, and PostgreSQL.
