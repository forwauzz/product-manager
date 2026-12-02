# ALIE Portal conversation flow, design draft

These JPEGs show a proposed interface for Dr. Gabrielle Grégoire's pilot. The examples are fictional. This is a design proposal, not a deployed feature.

## Flow

1. A secure file, request response, or question arrives in the Portal inbox. An item may arrive without a case.
2. The internal team reviews it and links it to a case and the appropriate professional. Accepted files remain accessible from the case.
3. Dr. Grégoire reads the complete internal conversation history. She can open Focus Mode beside the conversation to inspect case files and draft work.
   The conversation and reply composer remain usable while Focus Mode is open. Closing it restores the full message width; reopening it should preserve the selected case item and reading position.
4. She replies or starts a message using a saved contact or a new recipient. The composer supports a subject, rich text, attachments, and case items.
   She may insert a saved employer reply template, then edit the text and fill any case-specific placeholders.
5. Before sending, she reviews the existing secure access settings, including separate access code, expiry, view limits, and audit history. Sent continues to show delivery and access status.

The existing **Request files** and **Share files securely** actions remain available. The relevant delivery channel still needs an address or phone number at send time.

## V5 interaction model

Use familiar email mechanics: Inbox, a selected conversation, New message, To, Subject, Reply, and Sent. Keep the ALIE left navigation and use a calm, Mac-style reading and composing surface. The thread shows one subject, participants, messages, attachments, and an inline reply. Keep status and legal/security explanations out of the reading area unless they help with the action at hand. Focus opens the case material beside the conversation, as shown in V4.

**One composer, two optional file actions.** A plain message needs only a recipient, subject, and body; a case may be linked. **Send files** uses Attach from case or Upload in the same composer. **Request files** adds a compact request block to that composer for what is needed, allowed formats, file limit, due date, and routing to a case or workspace inbox. A message can include both a file and a request. A reply inherits the conversation and case context, while still allowing these actions. Templates insert editable text rather than starting a separate flow.

Both paths lead to one **Review & send** screen. It shows recipient, case/routing, message, shared files or requested files, verification channel, expiry, view limit where applicable, and audit. The final Send action stays there. This consolidates the current three-step secure-send and four-step file-request wizards without dropping their security and routing controls. Team sharing and Private remain distinct delivery choices where available; the mockups show the external message case only. Draft saving and the precise external thread view still need product decisions and implementation.

## Shared contacts

Contacts is a standalone workspace feature in the main left navigation, not a Portal-only list. Any ALIE workflow can call its contact picker. A contact may have a name, email, phone, and address; each field is optional. An entirely blank record is skipped. A user can add one contact, upload a CSV, or paste multiple rows from a spreadsheet. Batch intake has three steps: add rows, match source columns to contact fields, then review possible duplicates and errors before saving. The mockup shows example rows and no actual upload. This is proposed functionality.

## Reply templates

The Portal has a Reply templates library for common employer communications, such as acknowledging documents, requesting missing information, clarifying duties, and sharing a completed report. A user can create, edit, preview, and save a template with a name, subject, message, language, owner, and revision history. The template is a starting draft, never an automatic send. Case details and placeholders must be reviewed in the composer before the existing secure send step. This is proposed functionality, not present in the audited live Portal.

The V3 visual treatment follows the supplied live ALIE dark left navigation, with a gold monogram, workspace switcher, main navigation, Settings, help, and user area. Content uses ALIE's bone, charcoal, and gold palette with a quiet, rounded Mac-style layout.

## Focus Mode inspection and design constraint

The first inspection opened `alie.app`, which is a different case editor. Uzziel supplied December 1 screenshots of the correct **legal.alie.app**, Le Cabinet M case `71879-1`. They show a saved **Medical chronology v2** under Drafts. The chronology occupies the left pane. Its **Focus** control opens a right pane: first an empty state inviting the user to add case sources, then a file picker, then selected PDF tabs and a page viewer beside the chronology. The source pane has add, expand, and collapse controls. These are observed in the supplied screenshots; this browser session reached the legal app sign-in screen, so the live click behavior was not independently retested here.

For the Portal design, reuse this two-pane mental model: keep the message thread and rich-text reply in the left work pane, and show a case chronology, draft report, or source PDF in a collapsible right Focus pane. The **Focus** control should remain visible above the panes, and the right pane should support add/select sources, document tabs, page navigation, expand, and collapse. Collapsing it restores full message width without losing the draft reply; reopening should preserve the selected case item and reading position. Do not depict Focus Mode as only a small generic summary card. The exact Portal behavior remains a proposal until implemented and tested.

## Decision to resolve

Internal users should see the complete case-linked history. We have not decided whether an external participant sees the full thread, a limited thread, or only each message sent to them. The mockups intentionally show only the internal view and do not promise external thread visibility.

## Mockups

- [V5 new secure message with a case file](mockups/v5-01-new-secure-message.jpg)
- [V5 clean reply thread](mockups/v5-02-reply-thread.jpg)
- [V5 file request in the same composer](mockups/v5-03-request-files.jpg)
- [V5 final secure delivery review](mockups/v5-04-review-send.jpg)
- [V4 Portal conversation with Focus open](mockups/v4-01-portal-focus-open.jpg)
- [V4 Portal conversation with Focus collapsed](mockups/v4-02-portal-focus-collapsed.jpg)
- [V3 Portal inbox and Focus Mode](mockups/v3-01-portal-inbox.jpg)
- [V3 compose with reply template](mockups/v3-02-compose.jpg)
- [V3 shared contacts](mockups/v3-03-shared-contacts.jpg)
- [V3 CSV and batch import](mockups/v3-04-import-contacts.jpg)
- [V3 employer reply templates](mockups/v3-05-reply-templates.jpg)
- [V2 inbox and Focus Mode](mockups/v2-01-inbox.jpg)
- [V2 compose with employer reply template](mockups/v2-02-compose-with-template.jpg)
- [V2 contacts](mockups/v2-03-contacts.jpg)
- [V2 reply template library](mockups/v2-04-reply-templates.jpg)
- [V2 proposed flow](mockups/v2-05-flow.jpg)

The V1 through V4 JPEGs remain in `mockups/` for design history. V4 replaces the small generic Focus preview with a substantial PDF pane based on the supplied `legal.alie.app` screenshots. V5 simplifies compose and reply, and shows a single composer for sending or requesting files. All remain proposed Portal UIs.

## Current product reference

See [CURRENT_FLOW_AUDIT.md](CURRENT_FLOW_AUDIT.md) for the inspected live Portal steps and the gaps these designs address.

## Clickable local prototype

[Open the interactive prototype files](interactive-prototype/README.md). It is a local concept with fictional data and simulated sends. It does not use production cases or deliver a message.

The Inbox now follows the familiar mail layout shown by Uzziel: a compact folder sidebar, full-width rows with sender, subject, preview, file indicator and time, plus search and simple filters. Opening a row replaces the list with a mail-style thread: subject and actions at the top, messages in order, older messages that can be expanded, and Reply at the bottom. Ask ALIE opens beside the thread in the same collapsible pane used by Focus; selecting one replaces the other. Its simple header, open answer area, suggested prompts, and bottom input follow the side-assistant example Uzziel supplied. The Ask example is fictional and makes no AI call. ALIE's black left navigation and gold accents remain. A conversation with both inbound and outbound messages is accessible from both Inbox and Sent. The page does not use Gmail data or branding.

| Current Portal action | Proposed prototype location | Prototype boundary |
| --- | --- | --- |
| Inbox and Sent exchanges | Portal list and selected conversation | Internal thread grouping is simulated; external thread visibility remains undecided. |
| Send securely: choose case and case documents | New message, Case and Attach from case | Local files record filenames only. |
| Send securely: External, Team or Private | Delivery choice in the composer, then review | Team uses a fictional member; Private saves locally. Real permissions need validation. |
| External recipient name, organization, email and optional mobile | To, Contacts, and Recipient details | Contacts can be edited and imported locally. |
| Request files: title, needed text, type, due date, maximum, formats, optional initials | Subject and Request files block | The block can accompany a written message and attachments. |
| Request files: optional case or workspace inbox, internal Attention recipient | Case selector and Internal attention | Real routing rules are not connected. |
| Verification, expiry, max views and audit | Review secure delivery and Sent history | No link or code is created; audit actions are local simulations. |
| Sent: Resend, Extend and Revoke | Sent conversation actions | These add local audit entries only. |
| Existing case chronology Focus Mode | Conversation Focus pane, source picker, PDF tabs and pages | PDF pages are fictional placeholders; the Portal integration is proposed. |

The prototype also exercises case linking, inline reply, Ask ALIE placeholder, standalone Contacts, and reply templates. It keeps the familiar ALIE left navigation and uses a quiet black, charcoal, bone, and gold visual system. The current production Portal is unchanged.

## December 2 review of Faïçal's Portail V2 concept

Source: [ALIE · Portail V2 artifact](https://claude.ai/artifact/VBR8vLqb3zcf4NhrqTiHup#play-fbaddb55b5bc). Its eight screens cover workspace intake, received submission and file preview, opening a case, case exchanges, organization history, sent-link status, case file request, and external-intake settings. These are proposed screens, not verified production behavior.

**Carry into the next Portal design:** a clear queue of unfiled submissions; preview the sender's question and files together; one obvious action to link to an existing case or open a new case; retain source, sender and receipt provenance; case-scoped exchanges linked back to organization-wide history; and simple sent-status visibility. The artifact's practice-wide permanent drop-off link is useful, but Uzziel's preferred extension is **one persistent link per employer organization**, managed from standalone Contacts. Multiple people at the employer may use that organization link; each submission still needs its own sender identity and audit trail. The link needs an easy copy action, routing owner, pause/revoke/regenerate controls and a clear verification path. This is a design proposal, not an implemented or approved access model.

**Keep from our design:** one prominent **Compose** button. In the composer the user writes a secure message, attaches files, requests files or information, or combines these, then reviews security and sends. Do not turn the artifact's separate Request files and Send securely buttons into competing primary paths. Keep our calmer ALIE-themed secure thread and the collapsible Focus / Ask ALIE side pane. The inbox should remain familiar and easy to scan.

**Simplify the artifact before adopting it:** show a small `Needs filing` filter or badge instead of a large instructional block; use plain verbs such as `Open`, `Add to case`, `Reply`; keep link controls in Contacts or Settings, not in every message; show access details only when sending or inspecting delivery. The case view should feel like the same conversation filtered to one case, not a second messaging product.

**Validate before implementation:** whether an employer's permanent link accepts information-only messages, how the sender proves identity when the link is forwarded, whether external participants see a full thread, who can see each organization's submissions, and how a new submission is matched to an existing case. The December 2 live QA in [CURRENT_FLOW_AUDIT.md](CURRENT_FLOW_AUDIT.md) confirms the current request path still lacks information-only replies and shows inconsistent no-case wording.

**Local prototype update:** Contacts now shows a reusable local drop-off link on an employer organization record, with preview, copy, pause, and resume. The preview accepts a question, files by name, or both. A simulated submission enters the inbox as `Needs filing`, records its employer source and stated sender, and can be attached to an existing or new fictional case. This does not implement a real public link, sender verification, upload, or secure delivery. Compose and the secure conversation remain the primary internal workflow.

## December 2 conversation and employer-link refinement

Uzziel's two-page sketch places the email thread in a full-screen left work area, with either Ask ALIE or Focus on the right. A draggable divider lets the professional enlarge the thread or the case material; Focus can maximize a document for reading. The local prototype now supports full-screen conversation, switching between the two side panes, and divider resizing. PDF pages and Ask ALIE responses remain fictional.

Reply now stays inside the thread. The professional writes once, can add a case attachment or request information, then opens a compact security review with recipient, message, verification, expiry, and view limit. The local send simulation appends the reply to the same internal conversation. It does not transmit anything.

An employer is a record in standalone Contacts with organization details and a named responsible contact. Gabrielle can assign a reusable link with an expiry date, extend it, or pause it. The external page asks for the sender's name and email, question, and optional files without an employer account or login. On submit, it shows a confirmation only. The local prototype demonstrates this flow with browser storage, not real access control or delivery.

The opened thread also shows a compact sender card: the sender's stated name and email, any matched saved contact or employer link, and a direct way to open that contact. A match supplies context such as the employer organization; it does not verify the sender's identity. The dated [shareable HTML](interactive-prototype/ALIE-Portal-Concept-2026-12-02.html) and [companion specification](PORTAL-CONCEPT-SPEC-2026-12-02.md) package this concept for internal team review.

**Production decisions before building the link:** use a non-enumerable server-issued token with server-enforced expiry and revocation; decide how the sender proves identity when the link is forwarded; establish who at the employer may submit, see prior exchanges, or receive Gabrielle's replies; and connect submissions and outbound replies to case permissions and the delivery audit. The user has not decided whether a third party can read a full thread. Keep that open rather than exposing the internal thread by default.
