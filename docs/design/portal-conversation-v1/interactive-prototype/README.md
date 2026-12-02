# ALIE Portal interactive concept

Open `index.html` through a local static server. From this directory: `python -m http.server 4187 --bind 127.0.0.1`, then visit `http://127.0.0.1:4187/`.

This is a **local design prototype**, not a connected ALIE feature. It makes no network requests, sends no messages, creates no production records, and uses fictional case and contact data. "Send securely" simulates delivery by adding a record to Sent. Selected local files are represented by their names only; bytes are not uploaded or saved. Demo state is stored in the browser's local storage and can be reset from the interface.

The visual style uses ALIE's Manrope and Libre Baskerville fonts and its light-theme bone, charcoal, and muted gold colors. The fonts are bundled locally, so viewing the prototype does not require a font service.

Try these paths:

1. Start in the full-width Inbox, search or filter the rows, then open a conversation. The thread has a mail-style subject, message history with expandable older messages, and a Reply button at the bottom. Open Ask ALIE or Focus in the same collapsible right pane. Ask ALIE keeps its suggested prompts and input at the bottom, leaving space for answers above. Switch between the panes, open a PDF placeholder, then return to the inbox. A thread with both received and sent messages appears in both Inbox and Sent.
2. Open Contacts → Équipe RH · Atelier Nord → Preview sender view. Enter a name, email, and a question or select local files by name. Simulate submission. It appears in Inbox as Needs filing, with the source employer shown. Add the conversation to an existing or new fictional case, then reply. File names are also listed on the chosen case for the Focus demo.
3. New message → choose a contact → attach a case file and/or request files → Review & send → change secure access → Simulate send → Sent.
4. Add or edit a shared contact; import a small CSV with columns for name, email, phone, and address. Mark an organization as Employer to show its reusable drop-off link. The local demo link uses `#dropoff=<contact id>` and can be previewed, copied, paused, and resumed. Keep one employer organization record per employer in this concept.
5. Create or edit an employer reply template and insert it in a message.
6. Switch a new message between External, Team, and Private. Review how the destination and security controls change. The Team picker is fictional.
7. Open Sent and try Resend, Extend, or Revoke. These add local audit entries only.

The drop-off page is a local sender preview, not a secure public portal. Its URL only works while this local server is available. It has no sender verification, access control, real upload, or delivery. A production employer link still needs identity verification, ownership, permission, audit, and abuse controls before it can be shared. The external recipient's thread view, actual secure delivery, real document upload, authentication, case permissions, and production integrations are out of scope. Ask ALIE shows a clearly labeled fictional example and makes no AI call or case analysis. Those remain product and implementation decisions. The displayed PDF is fictional. Rich-text controls are a visual interaction; draft formatting is not preserved across screens. CSV import supports simple header matching and duplicate email skipping in the browser, not a production import review. Real roles, approvals, case access, and delivery rules still require engineering and pilot validation.
