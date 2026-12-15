-- Dedicated, disposable TEST-only database. Never apply to the owner or poster ledgers.
CREATE TABLE IF NOT EXISTS wedding_customer_acceptance (
  uid TEXT PRIMARY KEY,
  job TEXT NOT NULL UNIQUE,
  draft_hash TEXT NOT NULL,
  amount_paise INTEGER NOT NULL CHECK(amount_paise = 14900),
  gateway_order TEXT UNIQUE,
  gateway_payment TEXT UNIQUE,
  entitlement TEXT UNIQUE,
  state TEXT NOT NULL CHECK(state IN ('creating','awaiting','create_unknown','paid')),
  CHECK(state <> 'paid' OR (gateway_order IS NOT NULL AND gateway_payment IS NOT NULL AND entitlement IS NOT NULL))
);