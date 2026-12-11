-- NOCTURNE — initial schema
-- Target: Neon Serverless PostgreSQL
-- Run with: npm run db:migrate

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  preferred_currency TEXT NOT NULL DEFAULT 'IDR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  trip_name TEXT NOT NULL,
  destination TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  departure_date DATE NOT NULL,
  return_date DATE NOT NULL,
  travelers INTEGER NOT NULL DEFAULT 1 CHECK (travelers >= 1),
  description TEXT NOT NULL DEFAULT '',
  travel_mood TEXT NOT NULL,
  total_budget NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (total_budget >= 0),
  cover_image_url TEXT,
  status TEXT NOT NULL DEFAULT 'Planning' CHECK (
    status IN ('Planning', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT trips_date_order_check CHECK (return_date >= departure_date)
);

CREATE TABLE IF NOT EXISTS itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  activity_name TEXT NOT NULL,
  activity_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  location_name TEXT NOT NULL DEFAULT '',
  location_address TEXT,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  category TEXT NOT NULL CHECK (
    category IN ('Transportation', 'Accommodation', 'Food', 'Sightseeing', 'Activities', 'Shopping', 'Other')
  ),
  description TEXT,
  estimated_cost NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (
    category IN ('Transportation', 'Accommodation', 'Food & Drinks', 'Activities', 'Shopping', 'Others')
  ),
  allocated_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (allocated_amount >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT budgets_trip_category_unique UNIQUE (trip_id, category)
);

CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  budget_id UUID REFERENCES budgets(id) ON DELETE SET NULL,
  expense_name TEXT NOT NULL,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  category TEXT NOT NULL CHECK (
    category IN ('Transportation', 'Accommodation', 'Food', 'Activities', 'Shopping', 'Other')
  ),
  payment_method TEXT NOT NULL CHECK (
    payment_method IN ('Cash', 'Debit Card', 'Credit Card', 'E-Wallet', 'Bank Transfer', 'Other')
  ),
  transaction_date DATE NOT NULL,
  notes TEXT,
  receipt_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_name TEXT NOT NULL DEFAULT 'Untitled frame',
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS trips_user_id_idx ON trips (user_id);
CREATE INDEX IF NOT EXISTS trips_departure_date_idx ON trips (departure_date);
CREATE INDEX IF NOT EXISTS trips_status_idx ON trips (status);
CREATE INDEX IF NOT EXISTS itineraries_trip_id_idx ON itineraries (trip_id);
CREATE INDEX IF NOT EXISTS itineraries_activity_date_idx ON itineraries (activity_date);
CREATE INDEX IF NOT EXISTS itineraries_category_idx ON itineraries (category);
CREATE INDEX IF NOT EXISTS budgets_trip_id_idx ON budgets (trip_id);
CREATE INDEX IF NOT EXISTS expenses_trip_id_idx ON expenses (trip_id);
CREATE INDEX IF NOT EXISTS expenses_transaction_date_idx ON expenses (transaction_date);
CREATE INDEX IF NOT EXISTS expenses_category_idx ON expenses (category);
CREATE INDEX IF NOT EXISTS expenses_budget_id_idx ON expenses (budget_id);
CREATE INDEX IF NOT EXISTS gallery_trip_id_idx ON gallery (trip_id);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (lower(email));

-- updated_at is maintained explicitly by the data access layer so the
-- migration remains a sequence of portable SQL statements.
