-- Separate production ledger, never applied to the owner pilot or test ledgers.
CREATE TABLE IF NOT EXISTS wedding_live_customer_order (
  uid TEXT NOT NULL,
  job TEXT NOT NULL UNIQUE,
  draft_hash TEXT NOT NULL,
  amount_paise INTEGER NOT NULL CHECK(amount_paise BETWEEN 100 AND 1000000),
  price_revision INTEGER NOT NULL CHECK(price_revision>=0),
  gateway_order TEXT UNIQUE,
  gateway_payment TEXT UNIQUE,
  entitlement TEXT UNIQUE,
  state TEXT NOT NULL CHECK(state IN ('creating','create_unknown','awaiting','paid')),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  PRIMARY KEY(uid,job),
  CHECK(state <> 'paid' OR (gateway_order IS NOT NULL AND gateway_payment IS NOT NULL AND entitlement IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS wedding_customer_one_unresolved
  ON wedding_live_customer_order(uid)
  WHERE state IN ('creating','create_unknown','awaiting');
