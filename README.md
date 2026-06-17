SkyFlow: AI-Powered Industrial Airline Booking & Live Tracking System

Welcome to SkyFlow, an industrial-grade, full-stack airline reservation and live tracking platform. This project is built to simulate a highly collaborative team environment, featuring real-time telemetry, secure payment processing, and a localized NLP (Natural Language Processing) personal assistant.

🛠️ The Tech Stack

Frontend (User Interface)

Framework: React (with TypeScript)

Styling: Tailwind CSS (Responsive Utility Classes)

Routing: Declarative Switch-State Routing

Backend & Database (Enterprise Core)

API Service: Java with Spring Boot (REST API, Object-Oriented Entities, DTOs)

Database: PostgreSQL (ACID compliant, Row-level locking)

Communication: WebSockets (for live telemetry streams)

AI & NLP (Intelligence Engine)

Framework: Python (FastAPI)

Orchestration: LangChain

LLM Engine: Ollama (Local Llama 3 / Mistral) or Gemini API (Free tier)

🗄️ Relational Database Schema (PostgreSQL)

Our PostgreSQL instance holds 10 core tables organized into three logical modules:

1. Fleet & Schedule Module

aircraft: Physical airplane assets (aircraft_id, model, tail_number, total_seats).

airports: GPS-mapped physical airports (airport_id, iata_code, airport_name, city, latitude, longitude).

flight_schedule: Route templates (schedule_id, flight_number, departure_airport, arrival_airport, scheduled_departure_time, scheduled_arrival_time).

flight_instance: Specific flights on specific calendar dates (flight_instance_id, schedule_id, aircraft_id, departure_date, status).

2. Users, Bookings & Inventory Module

users: Customer credentials (user_id, email, password_hash, first_name, last_name, created_at).

seat_inventory: Real-time availability and dynamic pricing for seats (seat_id, flight_instance_id, seat_number, seat_class, is_reserved, base_price).

bookings: Invoices linked to Stripe payments (booking_id, user_id, booking_reference, total_price, payment_status, stripe_payment_intent_id, created_at).

ticket_items: Boarding passes linking passengers to specific seats (ticket_id, booking_id, seat_id, passenger_name, passport_number).

3. Telemetry & Navigation Helpers

search_history: Tracking data to feed the ML recommendation system (search_id, user_id, destination_airport, search_date).

live_flight_telemetry: Time-series coordinate points for real-time tracking (telemetry_id, flight_instance_id, latitude, longitude, altitude_feet, ground_speed_knots, updated_at).

app_navigation_nodes: Frontend route map index used by the AI agent (node_id, intent_keyword, frontend_route, description).

🚀 Step-by-Step Implementation Plan

Phase 1: Core Authentication & User Management (The Base)

Establish GitHub Repository connection.

Configure Dual-identity git configurations.

Build the PostgreSQL Database connections.

Build the User Profile Frontend & secure Spring Boot sign-up API.

Phase 2: Booking Engine & Inventory Lock

Build dynamic search features.

Implement Row-Level Locking (SELECT ... FOR UPDATE) to prevent seat double-bookings.

Integrate Stripe checkout in developer mode.

Phase 3: Real-Time Telemetry & Tracking

Construct background plane position simulator script.

Open WebSocket connection between React client and Spring Boot server.

Bind coordinate updates to interactive SVG/Leaflet Maps.

Phase 4: AI & Intent Routing Agent

Deploy local Python FastAPI endpoint.

Write prompt strategies utilizing LangChain for routing.

Link NLP parsing results to programmatic React route changes.