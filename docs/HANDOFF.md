# Product knowledge and Academy preview

Prepared 24 September 2026.

## Open the result

- Internal feature library: https://product-manager-knowledge-preview.uzzielt.workers.dev/knowledge
- Booking feature: https://product-manager-knowledge-preview.uzzielt.workers.dev/knowledge#feature/mu5ewni7fqxtr/overview
- Public bilingual Academy: https://product-manager-knowledge-preview.uzzielt.workers.dev/academy
- Private preview passcode: `C:/Dev/ProductManager-knowledge-base/access-knowledge-preview.txt` (local only, excluded from Git and exports).

This is a separate Cloudflare Worker, D1 database and R2 bucket. Production is not replaced. The preview contains feature names and selected catalog metadata, but no live meeting history, review links, feedback, client contacts or Drive credentials. The source of truth for new documentation is the app database; screenshots are stored in private R2 objects and served through a publication-aware endpoint.

## Delivered

- Feature directory with search, Legal/Health/Admin filters and optional subfeatures.
- Six feature views: Overview, How it works, Screens, Technical details, Availability, Academy guides.
- Booking feature documented with workflow diagram, architecture, runtime flags, subfunctionalities, build/deployment/outcome distinctions and pilot association.
- 11 guides, each in French and English, with 27 captured product screens in the reference library. The guides cover booking, messages, changes/cancellation, calendar, availability, manual appointments, types/reminders, booking rules, team settings, preparation-form preview and email status.
- Markdown/text paste and file import; ZIP import with relative image paths; tables, code, images, safe Mermaid diagrams and live preview.
- Separate drafts and immutable public guide snapshots. Both languages require review. A language edit marks its counterpart for review.
- Publish/unpublish, retained published revisions, restore-to-draft and ZIP export with original image formats.
- Links from the existing product library, feature record, capability panel and pilot workspace.
- Responsive layout, keyboard-operable screenshot enlargement, no Academy login, course system or learning tracking.

The catalog has 159 feature entries. Only the booking feature has been substantively documented in this delivery. Other entries deliberately say “To document”; their technical behavior is not invented. Portal can use the same structure when David supplies or verifies its implementation evidence.

## How the team authors a feature

1. Open a feature in the Knowledge library, then choose a section and **Edit section**.
2. Paste text or Markdown, upload `.md` / `.txt`, or import a ZIP containing Markdown and PNG/JPEG/WebP images. If there are several Markdown files, choose the section or language to import.
3. Check the live preview. A Mermaid fenced block renders a flowchart; prose alone is not automatically interpreted as a diagram. Plain text retains its paragraphs. Headings and lists come from Markdown syntax.
4. Record the owner, product areas, pilot, environment and verification date. Keep build status, rollout and client outcome separate.
5. Add screenshots through **Screens → Manage screens** with their title, language, environment, source and capture date.
6. Save the section. This does not alter the underlying pilot record or feature state.

Use `templates/feature.md` as a developer recap template. Markdown rendering is deterministic; this implementation does not claim AI can infer accurate technical details from arbitrary notes.

## How the team publishes a guide

1. **Academy guides → New guide**. Give it an internal name, a topic and a related feature.
2. Write a short title, introduction and task steps in English and French. Use one guide per task and actual product screenshots.
3. Save the draft. Review each language and mark its review checkbox. After editing one language, recheck the counterpart and save its review.
4. Select **Publish both languages** and confirm the text and images are appropriate for public access.
5. Later edits stay in the draft until the next publication. **Restore as draft** does not change the public version. **Unpublish** removes public access to that guide; its images stop being public unless another currently published guide uses them.

Public means anyone with the Academy URL can read it. It is not a private client portal. Keep internal code details, credentials, legal/medical files and personal client screenshots in the internal library.

## What was verified

- Product Manager: **81 automated tests passed**, including the pre-existing pilot, evidence, feedback and review-link tests.
- New tests: frozen publication snapshots, private field exclusion, asset publication, translation review invalidation, stale-save protection, restore behavior, malformed inputs, cross-origin writes and D1 compare-and-swap isolation.
- Hosted checks without authentication: private records rejected, internal feature inaccessible through the Academy, unpublished screenshot rejected, published JPEG served correctly.
- Hosted draft-edit check: public body unchanged; original draft restored.
- Browser: Markdown ZIP import rendered a table, screenshot and labeled flowchart; script source stayed text rather than executing. Export downloaded four section files, metadata and 27 valid JPEGs.
- Browser: French/English guide switching, searchable library, public article, screenshot enlargement controls and responsive guide layout at 390 px. Mobile overflow found and corrected.
- Local booking: fictional request reached confirmation and was rescheduled from 09:00 to 09:15. No real appointment or external message was created.
- Booking baseline with isolated fixes: **40 existing tests passed**. The fixed Connections page and follow-up dialog were verified in the browser.
- Dependency audit: no known vulnerabilities reported after updating affected dependencies.
- Production Worker remained at version `33eab6a6-5425-4eea-8e2b-436fa110a343` during verification.

## Booking findings and limits

The local capture checkout is `C:/Dev/cabinet-m-academy-demo`, branch `codex/academy-capture`, based on `5f65b55`. It has no Gmail, Google Calendar, Gemini or Acrobat credentials. The local document module is enabled for demonstration.

Two isolated fixes are included in `booking/booking-ui-fixes.patch`, not deployed to the pilot:

1. Move `ROLES` before initial render so a direct Connections load cannot hit its temporal dead zone.
2. Pass the current enquiry to the follow-up handler instead of undefined `record`.

Some English controls retain French labels. Live message delivery, calendar synchronization, actual signatures and all role-specific paths were not exercised with real accounts. The live module state must be checked in its own environment. The new documentation does not establish that the pilot outcome is validated.

The how-to collection illustrates the main verified workflows; it is not a claim that every integration, edge case or ALIE feature has been documented. The follow-up appointment guide is intentionally not public until its UI fix is reviewed for the pilot.

## Development and storage

Working checkout: `C:/Dev/ProductManager-knowledge-base`, branch `codex/knowledge-base-academy`.

The original checkout's pending edits were preserved in a baseline commit before documentation work. The original `C:/Dev/Product Manager` checkout remains untouched.

```powershell
npm install
npm run build
$env:PORT = '4188'
npm start
```

Local records are in `data/knowledge`, excluded from Git. D1 uses additive `kb_records`; the existing pilot `documents` table is not used for guide storage. R2 stores images under `knowledge/`. Draft and public APIs use the same store boundary locally and on Workers.

Preview deployment only:

```powershell
npm run build
npx wrangler deploy --config wrangler.knowledge-preview.json
```

The content source is `booking/content.mjs`; editable bilingual Markdown exports are in `booking/guides`. `scripts/seed-knowledge-demo.mjs` is restricted to the isolated local app and the preview hostname. It is a demo setup tool, not a production migration and not a replacement for editorial changes made in the app.

## Before a production rollout

Review the staging experience and the customer-facing wording with the team. Provision a production-specific R2 bucket and bind it as `KB_ASSETS`; apply `worker/knowledge-schema.sql` to the intended database only after a verified backup. Migrate approved documentation and assets explicitly, without replacing the pilot `documents` row. Preserve the existing passcode, Google connections, review data and production configuration. Run a final smoke check of existing review links and pilot flows before exposing the new navigation.

A production D1 export was attempted but the export endpoint rejected its authorization. A read-only SQL snapshot of the pilot-state row was obtained locally instead. That snapshot is not a complete database backup and is excluded from Git and the documentation archive. A complete verified backup remains a production-rollout prerequisite.

No automatic Drive synchronization for this knowledge store has been added. ZIP export provides a portable copy; the Academy's published content remains in the application.


## Academy role paths — 24 September 2026

The Academy now offers All guides, Receptionist (7 guides), Assistant (6 guides), and Administrator (11 guides). Role selection is remembered in the browser on that device and can also be shared via `#role/receptionist`, `#role/assistant`, or `#role/administrator`. These are suggested reading paths, not app permissions or confirmed job descriptions. Client-facing guides are included so staff can understand the client's booking and follow-up experience.

Guides are grouped into Get started, Handle a request, Prepare for the appointment, and Handle changes, in that order. Each guide can be reused by several roles, with a different section and position for each. Search and topic filtering respect the selected role; All guides clears the role/topic scope. Articles include Back to my role and Next links. No courses, tracking, accounts, or duplicate guide content were introduced.

Role membership and reading order are now maintained centrally in **Role packages**, as described below. The original per-guide role metadata was used to initialize those packages; it is no longer the package editor.

Initial assignments live in `booking/role-paths.mjs`. The one-time preview updater backs up records locally and preserves existing public wording and any unpublished editorial draft. Do not rerun a setup script to replace subsequent editorial decisions.

Verification: 84 automated tests passed, including publication isolation, revision restoration, invalid role metadata, shared guides and ordering. Browser checks covered FR/EN paths, role persistence after returning to the base URL, role-scoped search, All guides, next-guide links, editor save, and a 390 px mobile layout without horizontal page overflow. Changes were deployed only to the knowledge preview.


## Role package welcome pages and editor

Each role link now opens a full welcome page based on the supplied review-link reference: a purple/blue gradient cover, bilingual title, subtitle, welcome message, prepared-by text, publication date/revision, and Start reading. Reading uses a numbered contents menu on the left, the current guide highlighted, and Previous/Next navigation. Role-specific article URLs carry the role in the URL so shared links preserve the package context.

Open **Knowledge → Role packages**, select Receptionist, Assistant or Administrator, and edit the welcome page in English and French. Use **Add to package**, **Remove**, and the up/down arrows to curate the sequence. Only published guides are available to add. Removing an item does not delete or unpublish the underlying guide and does not alter another role's package. Save draft, then Publish package. Copy share link provides the same stable home URL across revisions.

Package publication freezes its welcome copy and guide membership/order; guide articles retain their own publication lifecycle. Unpublishing a guide hides it from packages. Guides are never duplicated. Package records share the isolated knowledge store with compare-and-swap protection, with no schema migration or pilot-record change. Current package content is editable; no user progress, account requirement or permissions model has been added.

86 automated tests passed, including atomic package publication, stale writes, removal/reordering, public write rejection, unpublished guide filtering and isolation from other roles. Browser checks verified the reference-style cover, FR/EN switching, numbered reading navigation, remove/save with unchanged public contents, re-add, move up/down, and successful publication. Original guide selection/order was restored after verification.

## Current roles and ALIE cover designs

There are exactly two user-facing roles: **Receptionist** (Guided Notebook) and **Admin** (Soft Horizon). Secretary and Assistant are synonyms for Receptionist, not separate role packages. All six previously assigned Assistant guides already belong to the seven-guide Receptionist package; published and draft selections were checked before consolidation.

The canonical URLs remain `#role/receptionist` and `#role/administrator`. Old `assistant` and `secretary` URLs and saved preferences now resolve to Receptionist; `admin` is an alias for Administrator. The editor and public selector show only the two roles. No guide was deleted, and legacy package records remain retained internally for history. Quiet Editorial remains a saved design concept and is not assigned to a third role.

All covers use generic ALIE Academy branding. 87 tests passed, including legacy-link resolution and package isolation. Browser verification confirmed the two-role selector and the seven-guide Receptionist package through an old Secretary link. Preview deployment only.

## ALIE Academy home page

`/academy` and `#home` open the new universal home page, regardless of a previously selected role. The Receptionist and Admin cards open their existing packages. The ALIE logo returns to the home page, and All guides retains the published guide directory.

The home page follows the approved image concept: warm ivory canvas, ALIE wordmark, English/French switch, live published-guide search, two illustrated role cards, and a quiet footer. Search matches the selected language's title, introduction and topic, ignores accents, shows a result count, and provides an empty state and clear action. English and French text are real interface labels, not part of the card artwork.

The two generated artwork files are stored at `src/knowledge/assets/academy-receptionist.png` and `src/knowledge/assets/academy-admin.png`; the build emits hashed static assets under `public/knowledge-assets/assets`. Built-in image generation was used. Artwork prompt direction: a wide blank ivory notebook with sage tabs on a quiet desk; and a wide sage landscape with a warm sunrise and open sky. Both deliberately contain no lettering, client identity or baked-in interface text, so the same artwork supports both languages.

87 automated tests passed. Browser checks confirmed home entry despite a remembered role, image loading, English/French search, and both role-card destinations with return-to-home navigation. Deployment is limited to the knowledge preview.

Mobile verification at 390 px confirmed a single-column role-card layout and no horizontal page overflow.
