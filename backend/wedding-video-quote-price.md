# Wedding HD quote price (no checkout)

Deploy `wedding-video-price.worker.js` as the separate Wedding Price Worker. Bind its isolated quote settings table as `QUOTE_DB` with `wedding-video-quote-price.sql`. Existing poster price, plans, grants and Razorpay Worker are not affected by this table.

The public GET `/price` is the source for homepage, catalog, editor, and quote. The owner POST `/owner/price` requires the existing Firebase owner verification, validated integer paise ≥ ₹1, and the current revision; the initial public price is ₹149. Owner edits only this quote pricing; quotes already sent remain as sent and customers must confirm manually. Paid HD checkout, download, and entitlements are not enabled by this Worker. Future checkout must snapshot this configuration when the new order is created and use that locked amount for payment verification. No first-free or owner/guest exemption applies to Wedding HD.
