# Wedding customer checkout: production order and recovery draft
This draft does not enable payments or change the public page. Do not configure the test key, poster checkout secret, or the ₹5 owner-only pilot secret in this Worker.
 
- Existing Wedding price settings are the only source of truth. Lock the verified amount and revision to a signed-in customer's order, never accept a client override, and keep already-issued quotes stable.
- A customer gets at most one unresolved order. Persist order ID and draft hash before opening Razorpay. The same customer can resume the same order after returning; recover from an authenticated gateway order lookup, not from the browser's success claim. Grant the same entitlement for the same verified INR capture.
- Ambiguous gateway order creation is held for reconciliation, never automatically retried with a fresh order. Provide a clear resume/support route before public checkout. Public editor must not open payment again automatically on returning, and must keep a Save MP4 fallback.
- Keep WEDDING_LIVE_ENABLED off until final approval. Use a dedicated ledger and approved merchant credentials for customer Wedding sales without touching poster checkout or the owner pilot. No paid render server.
- Mock checks passed: disabled flag, refuse Test Mode key, stale quote, same gateway order, different account denied, locked original price, mismatched capture rejected, same entitlement on recovery. Live credentials, public buttons, physical Safari return and recovery, and production D1 have not been verified.
