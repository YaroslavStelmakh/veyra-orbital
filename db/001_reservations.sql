CREATE TABLE IF NOT EXISTS reservations (
    request_id uuid PRIMARY KEY,
    confirmation_number bigint GENERATED ALWAYS AS IDENTITY UNIQUE NOT NULL,
    mission_date date NOT NULL,
    cabin_id text NOT NULL CHECK (cabin_id <> ''),
    full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 100),
    email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
    created_at timestamptz NOT NULL DEFAULT now()
);
