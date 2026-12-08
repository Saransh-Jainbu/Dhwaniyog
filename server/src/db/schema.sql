-- Applied on every server start; safe to run repeatedly.
CREATE TABLE IF NOT EXISTS staff (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  email       text NOT NULL UNIQUE CHECK (email = lower(email) AND length(email) <= 200),
  role        text NOT NULL CHECK (role IN ('therapist', 'supervisor')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL UNIQUE CHECK (length(name) BETWEEN 1 AND 100),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patients (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name      text NOT NULL CHECK (length(first_name) BETWEEN 1 AND 100),
  last_name       text NOT NULL CHECK (length(last_name) BETWEEN 1 AND 100),
  gender          text CHECK (length(gender) <= 30),
  age             integer CHECK (age BETWEEN 0 AND 130),
  email           text CHECK (length(email) <= 200),
  address         text CHECK (length(address) <= 500),
  contact_number  text CHECK (length(contact_number) <= 30),
  category        text CHECK (length(category) <= 100),
  problem         text CHECK (length(problem) <= 2000),
  therapist_id    uuid REFERENCES staff(id) ON DELETE SET NULL,
  supervisor_id   uuid REFERENCES staff(id) ON DELETE SET NULL,
  sessions        integer NOT NULL DEFAULT 0 CHECK (sessions >= 0),
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  documents       text[] NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS patients_therapist_idx ON patients (therapist_id);

CREATE TABLE IF NOT EXISTS activities (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  author_id    uuid REFERENCES staff(id) ON DELETE SET NULL,
  activity1    text NOT NULL CHECK (length(activity1) BETWEEN 1 AND 5000),
  activity2    text NOT NULL CHECK (length(activity2) BETWEEN 1 AND 5000),
  attachments  text[] NOT NULL DEFAULT '{}',
  remarks      text CHECK (length(remarks) <= 5000),
  reviewed_by  uuid REFERENCES staff(id) ON DELETE SET NULL,
  reviewed_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activities_patient_idx ON activities (patient_id);

CREATE TABLE IF NOT EXISTS goals (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  author_id    uuid REFERENCES staff(id) ON DELETE SET NULL,
  progress     text NOT NULL CHECK (length(progress) BETWEEN 1 AND 5000),
  expectation  text NOT NULL CHECK (length(expectation) BETWEEN 1 AND 5000),
  feedback     text CHECK (length(feedback) <= 5000),
  rating       integer CHECK (rating BETWEEN 1 AND 10),
  reviewed_by  uuid REFERENCES staff(id) ON DELETE SET NULL,
  reviewed_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS goals_patient_idx ON goals (patient_id);
