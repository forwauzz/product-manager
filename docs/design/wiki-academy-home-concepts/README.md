# ALIE wiki home redesign

Approved visual direction: use the Academy's calm palette, prominent search, and large illustrated cards for the wiki, Product Work, ALIE Documentation, and Client Help.

The four numbered JPEGs are the approved concepts. The `actual-*.jpg` files are local implementation screenshots. The implementation is on this checkout and has not been deployed by this work.

## Navigation

- `wiki.alie.app/` is prepared to open the wiki home on the wiki hostname only. Other hostnames retain their current root page.
- Existing `/#/...` product links redirect to `/product.html#/...` on the wiki hostname so their destinations survive the new home page.
- Product Work links into existing pilots, timeline, library, and market views.
- ALIE Documentation links into existing feature records and new cross-feature workflow and technical-note lists.
- Client Help remains the public Academy. Search and product browsing come first; role packages remain optional.

Client Help only links a product card when published guides for that product exist. Otherwise it says guides are in preparation. Current role packages remain Receptionist and Admin; no new guide content or role was fabricated.

## Verification

- Local build and automated suite passed, including route and sign-in checks.
- All four homes loaded in a local browser. Legacy product links and query handoff to product search loaded.
- No production deployment, database migration, content publication, or client-sharing change was made.
