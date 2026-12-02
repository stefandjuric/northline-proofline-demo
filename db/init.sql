CREATE TABLE orders (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  destination text NOT NULL,
  item text NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 999),
  status text NOT NULL CHECK (status IN ('open', 'held', 'packed')),
  created_at timestamptz NOT NULL
);

CREATE SEQUENCE order_reference_seq START WITH 1046;

INSERT INTO orders (
  id,
  reference,
  customer_name,
  destination,
  item,
  quantity,
  status,
  created_at
) VALUES
  (
    '6a1c0e2a-7b44-4d1e-9c31-0a5f2b8d4e11',
    'NL-1042',
    'Cedar & Rye',
    'Gothenburg',
    'Smoked salt',
    12,
    'packed',
    '2026-11-02T09:15:00Z'
  ),
  (
    'b7e4d190-2c58-4f6a-8a02-91d4c6e0a773',
    'NL-1043',
    'Harbor Grain',
    'Rotterdam',
    'Rye flour',
    40,
    'open',
    '2026-11-18T14:05:00Z'
  ),
  (
    'c3aa91f4-88d0-4b17-a6e5-44f0d9b21c08',
    'NL-1044',
    'Lumen Pantry',
    'Oslo',
    'Cloudberry jam',
    8,
    'held',
    '2026-11-21T11:40:00Z'
  ),
  (
    'e91b55c0-0d34-4a8e-b712-6f3a8c2d90ab',
    'NL-1045',
    'South Quay',
    'Hamburg',
    'Kelp vinegar',
    18,
    'open',
    '2026-11-28T16:20:00Z'
  );
