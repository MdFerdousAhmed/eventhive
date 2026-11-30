
-- =========================================
-- EventHive Database Schema
-- =========================================

-- 1. USERS TABLE

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'attendee'
        CHECK (role IN ('attendee', 'organizer')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2. EVENTS TABLE

CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    date TIMESTAMPTZ NOT NULL,
    location TEXT NOT NULL,
    total_seats INTEGER NOT NULL CHECK (total_seats > 0),
    available_seats INTEGER NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    organizer_id INTEGER NOT NULL REFERENCES users(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_available_seats
        CHECK (
            available_seats >= 0
            AND available_seats <= total_seats
        )
);


-- 3. BOOKINGS TABLE

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,

    event_id INTEGER NOT NULL
        REFERENCES events(id) ON DELETE CASCADE,

    attendee_id INTEGER NOT NULL
        REFERENCES users(id),

    tickets_booked INTEGER NOT NULL
        CHECK (tickets_booked > 0),

    total_price NUMERIC(10, 2) NOT NULL
        CHECK (total_price >= 0),

    status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX idx_events_organizer_id
ON events(organizer_id);

CREATE INDEX idx_events_created_at
ON events(created_at DESC);

CREATE INDEX idx_bookings_attendee_id
ON bookings(attendee_id);

CREATE INDEX idx_bookings_event_id
ON bookings(event_id);

CREATE INDEX idx_bookings_status
ON bookings(status);


-- =========================================
-- AUTOMATIC UPDATED_AT TRIGGER
-- =========================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER users_updated_at_trigger
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


CREATE TRIGGER events_updated_at_trigger
BEFORE UPDATE ON events
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


CREATE TRIGGER bookings_updated_at_trigger
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();
