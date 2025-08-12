CREATE TABLE IF NOT EXISTS hands (
  uuid        uuid PRIMARY KEY,
  dealer      integer NOT NULL,
  stacks      integer NOT NULL,
  hands       jsonb   NOT NULL,   -- ["AhAs","QcTd",...]
  actions     text    NOT NULL,   -- short string e.g. f:fr? etc.
  board       jsonb   NOT NULL,   -- ["3h","Kd","Qs","Ac","Th"]
  winnings    jsonb   NOT NULL,   -- [ -40, +600, ... ]
  created_at  timestamptz NOT NULL DEFAULT now()
);
