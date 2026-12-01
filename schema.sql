--      createdb eventofinterest
--      psql -d eventofinterest -f schema.sql
-- ============================================================

SET client_min_messages = warning;
DROP TABLE IF EXISTS users, events, itineraries, links, participants CASCADE;

CREATE TABLE users (
    id             SERIAL PRIMARY KEY,
    name           TEXT NOT NULL UNIQUE,
    surname        TEXT NOT NULL UNIQUE,
    username       TEXT NOT NULL UNIQUE,
    email          TEXT NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    interests      TEXT,
    role           TEXT NOT NULL DEFAULT 'USER' -- USER | ADMIN
);

CREATE TABLE itineraries (
    id            SERIAL PRIMARY KEY,
    created_at    TIMESTAMP,
    start_place   TEXT NOT NULL,
    destination   TEXT NOT NULL,
    description   TEXT,
    -- stage_list    TEXT, -- Tappe itinerario  SPOSTATO IN TABELLA PONTE
    -- stage_orders  TEXT, -- ? Ordine tappe SPOSTATO IN TABELLA PONT
    notes         TEXT,
    user_id       INTEGER NOT NULL REFERENCES users(id)
);

CREATE TABLE events (
    id            SERIAL PRIMARY KEY,
    title         TEXT NOT NULL UNIQUE,
    type          CHAR(100),
    description   TEXT,
    location      TEXT,
    planned_date  TIMESTAMP,
    link          TEXT,
    status        TEXT NOT NULL DEFAULT 'TODO', -- FAVORITE | TODO | DONE
    user_id       INTEGER NOT NULL REFERENCES users(id),
    itinerary_id  INTEGER NOT NULL REFERENCES itineraries(id)
);

CREATE TABLE links (
    id            SERIAL PRIMARY KEY,
    title         TEXT NOT NULL UNIQUE,
    description   TEXT,
    event_id      INTEGER REFERENCES events(id),
    itinerary_id  INTEGER REFERENCES itineraries(id)
);

CREATE TABLE participants (
    id            SERIAL PRIMARY KEY,
    start_date    TIMESTAMP NOT NULL,
    end_date      TIMESTAMP NOT NULL,
    notes         TEXT,
    event_id      INTEGER NOT NULL REFERENCES events(id)
);