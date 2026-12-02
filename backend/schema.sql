--      dropdb eventofinterest
--      createdb eventofinterest
--      psql -d eventofinterest -f schema.sql
-- ============================================================

SET client_min_messages = warning;
DROP TABLE IF EXISTS users, events, itineraries, links, participants, places, stages CASCADE;

CREATE TABLE users (
    id             SERIAL PRIMARY KEY,
    name           TEXT NOT NULL,
    surname        TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    interests      TEXT,
    role           TEXT NOT NULL DEFAULT 'USER' -- USER | ADMIN
);

CREATE TABLE itineraries (
    id            SERIAL PRIMARY KEY,
    created_at    TIMESTAMP,
    start_place   TEXT,
    destination   TEXT,
    name          TEXT,
    description   TEXT,
    type          TEXT,
    start_date    TIMESTAMP,
    end_date      TIMESTAMP,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE events (
    id            SERIAL PRIMARY KEY,
    title         TEXT NOT NULL,
    type          TEXT,
    description   TEXT,
    location      TEXT,
    planned_date  TIMESTAMP,
    link          TEXT,
    status        TEXT NOT NULL DEFAULT 'TODO', -- FAVORITE | TODO | DONE
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    itinerary_id  INTEGER NOT NULL REFERENCES itineraries(id) ON DELETE SET NULL
);

CREATE TABLE links (
    id            SERIAL PRIMARY KEY,
    title         TEXT NOT NULL UNIQUE,
    description   TEXT,
    event_id      INTEGER REFERENCES events(id),
    itinerary_id  INTEGER REFERENCES itineraries(id) ON DELETE SET NULL
);

CREATE TABLE participants (
    id            SERIAL PRIMARY KEY,
    start_date    TIMESTAMP NOT NULL,
    end_date      TIMESTAMP NOT NULL,
    notes         TEXT,
    event_id      INTEGER NOT NULL REFERENCES events(id) ON DELETE SET NULL
);

CREATE TABLE places (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(50),
    description   TEXT,
    itinerary_id  INTEGER NOT NULL REFERENCES itineraries(id) ON DELETE SET NULL
);

-- TABELLA PONTE: Tappe
CREATE TABLE stages (
    id             SERIAL PRIMARY KEY,
    stage_number   INTEGER,
    description    TEXT,
    place_id       INTEGER NOT NULL REFERENCES places(id) ON DELETE SET NULL,
    itinerary_id   INTEGER NOT NULL REFERENCES itineraries(id) ON DELETE SET NULL
)