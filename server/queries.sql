-- ============================================================
-- Back2Back Database Schema
-- Database name: back2back
-- ============================================================

CREATE DATABASE back2back;

-- After creating the database, connect to back2back in pgAdmin,
-- then run everything below.

CREATE TYPE game_status AS ENUM (
    'Not Yet Started',
    'Currently Playing',
    'Finished'
);

CREATE TABLE userInfo (
    user_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_first_name VARCHAR(100) NOT NULL,
    user_last_name VARCHAR(100) NOT NULL,
    user_email VARCHAR(255) NOT NULL UNIQUE,
    user_password TEXT NOT NULL,
    user_joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE game_library (
    library_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE,

    CONSTRAINT fk_game_library_user
        FOREIGN KEY (user_id)
        REFERENCES userInfo (user_id)
        ON DELETE CASCADE
);

CREATE TABLE game (
    game_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    game_name VARCHAR(255) NOT NULL,
    game_platforms TEXT[] NOT NULL DEFAULT '{}',
    game_initial_release_date DATE,
    game_franchise VARCHAR(255),
    game_genre TEXT[] NOT NULL DEFAULT '{}',
    game_rating NUMERIC(5, 2),
    game_summary TEXT,
    game_cover_url TEXT,
    game_platform_icons JSONB NOT NULL DEFAULT '[]'::jsonb,

    CONSTRAINT chk_game_rating_range
        CHECK (
            game_rating IS NULL
            OR game_rating BETWEEN 0 AND 100
        )
);

CREATE TABLE library_game (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    library_id INTEGER NOT NULL,
    game_id INTEGER NOT NULL,
    status game_status NOT NULL DEFAULT 'Not Yet Started',
    selected_platform TEXT,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_library_game_library
        FOREIGN KEY (library_id)
        REFERENCES game_library (library_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_library_game_game
        FOREIGN KEY (game_id)
        REFERENCES game (game_id)
        ON DELETE CASCADE,

    CONSTRAINT unique_library_game
        UNIQUE (library_id, game_id)
);

CREATE INDEX idx_userInfo_email
ON userInfo (user_email);

CREATE INDEX idx_game_name
ON game (game_name);

CREATE INDEX idx_library_game_library_id
ON library_game (library_id);

CREATE INDEX idx_library_game_game_id
ON library_game (game_id);

CREATE INDEX idx_library_game_status
ON library_game (status);
