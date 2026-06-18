-- ==========================================
-- SKYFLOW POSTGRESQL DATABASE SCHEMA
-- ==========================================
-- This script creates the 10 core tables for the SkyFlow project.
-- Run this in your PostgreSQL database instance to set up the storage.

-- Enable the UUID extension so we can generate secure, random, un-guessable IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. FLEET & SCHEDULE TABLES
-- ==========================================

-- Table: airports (The GPS locations of physical airports)
CREATE TABLE airports (
    airport_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    iata_code VARCHAR(3) UNIQUE NOT NULL, -- e.g., "JFK", "LAX"
    airport_name VARCHAR(255) NOT NULL, -- e.g., "John F. Kennedy International"
    city VARCHAR(100) NOT NULL, -- e.g., "New York"
    latitude DECIMAL(9,6) NOT NULL, -- Latitude coordinates on Earth
    longitude DECIMAL(9,6) NOT NULL -- Longitude coordinates on Earth
);

-- Table: aircraft (The physical airplanes owned by the airline)
CREATE TABLE aircraft (
    aircraft_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model VARCHAR(100) NOT NULL, -- e.g., "Boeing 737-800"
    tail_number VARCHAR(20) UNIQUE NOT NULL, -- The unique license plate
    total_seats INT NOT NULL CHECK (total_seats > 0)
);

-- Table: flight_schedule (The master schedule blueprint)
CREATE TABLE flight_schedule (
    schedule_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flight_number VARCHAR(10) UNIQUE NOT NULL, -- e.g., "AA100"
    departure_airport_id UUID NOT NULL REFERENCES airports(airport_id) ON DELETE RESTRICT,
    arrival_airport_id UUID NOT NULL REFERENCES airports(airport_id) ON DELETE RESTRICT,
    scheduled_departure_time TIME NOT NULL, -- e.g., "08:00:00"
    scheduled_arrival_time TIME NOT NULL, -- e.g., "11:30:00"
    CONSTRAINT check_airports_different CHECK (departure_airport_id <> arrival_airport_id)
);

-- Table: flight_instance (A specific flight running on a specific date)
CREATE TABLE flight_instance (
    flight_instance_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    schedule_id UUID NOT NULL REFERENCES flight_schedule(schedule_id) ON DELETE CASCADE,
    aircraft_id UUID NOT NULL REFERENCES aircraft(aircraft_id) ON DELETE RESTRICT,
    departure_date DATE NOT NULL, -- e.g., "2026-07-15"
    status VARCHAR(50) NOT NULL DEFAULT 'Scheduled' -- 'Scheduled', 'Boarding', 'In-Air', 'Delayed', 'Landed'
);

-- ==========================================
-- 2. USER, BOOKINGS & INVENTORY TABLES
-- ==========================================

-- Table: users (Stores registration and encrypted passwords)
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- Never store raw passwords!
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table: seat_inventory (Tracks every single seat availability for every active flight)
CREATE TABLE seat_inventory (
    seat_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flight_instance_id UUID NOT NULL REFERENCES flight_instance(flight_instance_id) ON DELETE CASCADE,
    seat_number VARCHAR(10) NOT NULL, -- e.g., "12A", "12B"
    seat_class VARCHAR(50) NOT NULL, -- "Economy", "Business", "First"
    is_reserved BOOLEAN NOT NULL DEFAULT FALSE,
    base_price DECIMAL(10,2) NOT NULL CHECK (base_price >= 0.00),
    CONSTRAINT unique_seat_per_flight UNIQUE (flight_instance_id, seat_number)
);

-- Table: bookings (The transaction invoice/receipt)
CREATE TABLE bookings (
    booking_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    booking_reference VARCHAR(6) UNIQUE NOT NULL, -- Unique 6-character booking code (e.g., "XF8K2L")
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0.00),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Pending', -- "Pending", "Paid", "Refunded"
    stripe_payment_intent_id VARCHAR(255), -- Returned by Stripe API
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table: ticket_items (Maps passenger names to seats. ONE passenger per seat per booking!)
CREATE TABLE ticket_items (
    ticket_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
    seat_id UUID NOT NULL UNIQUE REFERENCES seat_inventory(seat_id) ON DELETE RESTRICT, -- Unique ensures NO double booking
    passenger_name VARCHAR(255) NOT NULL,
    passport_number VARCHAR(50) NOT NULL
);

-- ==========================================
-- 3. AI, MACHINE LEARNING & TELEMETRY TABLES
-- ==========================================

-- Table: search_history (Feeds the Machine Learning Recommendation Engine)
CREATE TABLE search_history (
    search_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    destination_airport_id UUID NOT NULL REFERENCES airports(airport_id) ON DELETE CASCADE,
    search_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table: live_flight_telemetry (Stores continuous coordinates for the live map)
CREATE TABLE live_flight_telemetry (
    telemetry_id BIGSERIAL PRIMARY KEY, -- Uses BigSerial to handle millions of GPS ticks quickly
    flight_instance_id UUID NOT NULL REFERENCES flight_instance(flight_instance_id) ON DELETE CASCADE,
    latitude DECIMAL(9,6) NOT NULL,
    longitude DECIMAL(9,6) NOT NULL,
    altitude_feet INT NOT NULL,
    ground_speed_knots INT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table: app_navigation_nodes (Lookup indexes for our NLP routing assistant)
CREATE TABLE app_navigation_nodes (
    node_id SERIAL PRIMARY KEY,
    intent_keyword VARCHAR(100) UNIQUE NOT NULL, -- e.g., "track_plane"
    frontend_route VARCHAR(255) NOT NULL, -- e.g., "/track/:flightId"
    description TEXT NOT NULL
);