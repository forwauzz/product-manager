# Portal conversation design: current flow audit

Status: Working design evidence. Observed on `https://alie.app/portal` in the Le Cabinet M legal workspace on 2026-12-01. This is not a validated description of every Health workspace or external-recipient experience. No exchange or request was sent during this inspection.

## Pilot context

The [Gestion Optimed pilot](https://wiki.alie.app/#/pilots/mx57qau9x238p/overview) says Dr. Gabrielle Grégoire wants employers to send files and questions securely, have her team organize them, reply, and find case-linked communication when an employer follows up months later. The pilot's workflow and meeting sections were not populated in the app at inspection time. Nine linked files and drafts were listed under Files & links.

## Observed portal

| Area | Current behavior observed |
| --- | --- |
| Portal home | Search field; New menu with Send securely and Request files; Inbox and Sent views; internal recipient filter. |
| Inbox | Received exchanges appear in a list. One opened example showed sender, subject, recipient, receipt time, attachment, security and expiry information, and case/source status. Its Reply button was disabled in that example. Do not infer that every reply is disabled. |
| Sent | List shows recipient, subject, delivery/access status and date. An opened example showed a delivery audit, including email delivery, access code, verification, viewing and downloading, plus Resend, Extend and Revoke controls. These actions were not used. |
| Send securely, step 1 | Choose a case, then select drafts, artifacts or case documents. One selected test case had documents but no draft reports. |
| Send securely, step 2 | Choose External, Team or Private. External asks for name, organization, email and optional mobile. Mobile sends a code by SMS; without it the code goes by separate email. Team lists workspace members and says selection grants access and notifies them. Private says nothing is sent. There was no subject or message-body field in this flow. |
| Send securely, step 3 | Secure access: verification method, expiry (7, 14 or 30 days), max views, and audit always on. The flow ended at Send; it was cancelled. |
| Request files, step 1 | Optional existing case or workspace inbox first; title; What is needed text; type; optional due date; 5 or 10 file limit; PDF/TIFF/JPEG or PDF-only formats; optional patient initials. |
| Request files, step 2 | Recipient name, organization, email, optional mobile, and internal Attention recipient. Attention routes the response inside the workspace and is hidden from the external recipient. |
| Request files, step 3 | Expiry (7, 14 or 30 days); access code generated at send and provided on a separate channel. |
| Request files, step 4 | Review of recipient-visible request and routing destination, then Send request. The preview was cancelled without sending. |

## Design direction from Uzziel

- Familiar email-style navigation, grouped conversation, and compose layout, using the supplied Gmail screenshots as visual inspiration rather than a literal copy.
- Internal users such as Dr. Grégoire must be able to see the complete case-linked thread.
- Whether the third party can see the thread is undecided. Do not treat that as approved functionality.
- Add Contacts. Users may save a contact's name, email, phone number and address; each field is optional. Sending should allow selecting a saved contact and filling available recipient details.
- Allow a free-text/rich-text message with attachments so employers and professionals can communicate about a case, beyond one-time file requests.
- Consider opening Focus Mode beside a conversation to review case files while reading or composing. This is a design idea to validate, not current behavior.

## Gaps and open decisions

1. The current secure-send flow shares selected files but does not compose a message. The file-request description is not an ongoing conversation.
2. The observed portal has no contact picker for external recipients. The Team chooser is a workspace-member list, not an external address book.
3. Current Inbox/Sent items are exchanges with delivery status; the inspected example did not establish a functioning multi-message thread.
4. Decide whether external users see a full thread, only their own messages, or only individual requests/replies. Internal case-linked history is the stated requirement.
5. Confirm how an unlinked incoming item is assigned to a case and whether later messages inherit that case link.
6. Confirm which external actions need an account, a secure link plus separate code, or both. Preserve existing access and audit behavior while designing.
7. Inspect the actual external recipient screen and a Health workspace before calling those paths verified.

## Evidence boundaries

This audit records visible production UI and pilot summary, not code-level verification or an end-to-end external recipient test. Both wizards were advanced using preview-only values and cancelled before Send. No recipient, permission, case content or record was changed.

## December 2 end-to-end file request test

This later test used the production Demo_Health workspace and `uzzielt@techehealthservices.com` as the external recipient. The request was clearly labeled **TEST ONLY**, had no case selected, and asked only for a synthetic PDF with no patient or employer data. It was a real request and upload, not a preview. The generated access code and tokenized upload URL are intentionally omitted here.

| Stage | Observed result |
| --- | --- |
| Create in workspace Portal | New > Request files opened four steps: Describe, Recipient, Access, Send. The no-case option said files would reach the workspace inbox and could be linked when they arrived. The description step offered title, What is needed, optional type/due date/patient initials, file limit, and allowed formats. |
| Recipient and access | Name, organization and email were required; mobile was optional. Internal Attention defaulted to the current user. The access step offered 7, 14 or 30 days and said the code would be generated at send and shown once. |
| Review and send | The review displayed the recipient-visible request and workspace routing. ALIE confirmed the request was sent and displayed an upload link and one-time code. It said the code should be given through a separate channel. |
| Recipient mail | Two messages from `noreply@alie.app` reached the **same specified mailbox** at about 08:22 Toronto time: a document-request email with the upload link and a separate bilingual access-code email. Thus "separate email" did not mean a separate channel in this configuration. The first email used a generic subject instead of the custom request title. Its body named the recipient as the person who requested the documents and referred to a generic `Document request` case, although no case was chosen. |
| Recipient page | The link opened a four-step visual flow: Verify, Review, Upload, Receipt. A six-digit code was required; no ALIE account was needed. After verification the page showed the request title and instructions, PDF/TIFF/JPEG, a 250 MB maximum, five available upload slots, and an optional sender note. The separate Review step was not presented as an additional user action during this test. |
| Upload and receipt | A 670-byte synthetic PDF and a test-only sender note were submitted. The page reported `File transmitted` and receipt `5E9C7FF9` at 08:24 Toronto time. It claimed delivery to the requesting case even though this request had no case. |
| ALIE result | The workspace Inbox changed from Awaiting to Received and showed `1 file received`. Opening the item displayed the PDF as an attachment, `NO CASE`, `Add to sources`, and a suggestion to create a new case. Reply was disabled on this item. The file was not linked to a case or added to sources in this test. |

Confirmed design implications: the current external page accepts a file plus a short sender note, but has no general free-text answer without a file; the received item is not a conversational thread; and the no-case wording is inconsistent across the sender, email and recipient views. This test did not exercise a case-linked request, SMS verification, repeat upload, revoke/expiry, or a third party replying to a message.
