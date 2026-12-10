# The Poster Wala Client Inbox — text-only Spark staging
This supersedes the earlier attachment prototype. No file or profile photo uploads, Firebase Cloud Storage, or Blaze billing. Only authenticated private customer-to-owner text, preserved history, owner-only archive, per-message hide and a recoverable owner-inbox trash view are available. Display name comes from Google sign-in. No Instagram integration. No changes to live checkout or customer data.

## Local checks
Run npm run build, node --test tests/*.test.mjs, then run Firestore emulator rules with:
TPW_EMULATOR_TOOLROOT=/tmp/tool-prefix /tmp/tool-prefix/node_modules/.bin/firebase emulators:exec --project demo-tpw-inbox --config firebase.inbox-emulator.json --only firestore "node tests/client-inbox-emulator.mjs"

## Before release
1. In a separate **Spark** Firebase project (no Cloud Billing account), enable Google Authentication and the default Cloud Firestore database. Configure authorized staging hostname. Do not connect production payment sync when testing sign-in; use an isolated auth config and disable payment-session sync in the staging checkout.
2. In the intended Firebase project, verify the correct owner UID, verified email and Google provider, and check that both Firestore and the client use the same verified identity. Test with Owner, Client A, Client B and signed-out state. Check real iPhone login and owner replies, refresh and history, blocked cross-client reads/writes, owner-only archive, hide/restore and trash controls. Customer messages cannot be withdrawn; owner trash is reversible and does not delete the message records.
3. Before using the production Firebase project, verify its plan and quotas and merge only the isolated rules after reviewing existing permissive matches. Do not replace the production rules. Add customer and owner links only after the checks pass. Define spam/reporting and retention, and monitor Firestore quota; there is no automatic Blaze upgrade.

## Production support
Only chat-specific Firestore paths are enabled. Production uses the existing Google session and a verified owner UID plus verified Google identity. Keep Google Auth, editor, payments and billing settings unchanged. To disable safely, remove the support links or restore the prior deny-all rules version without deleting chat records.
