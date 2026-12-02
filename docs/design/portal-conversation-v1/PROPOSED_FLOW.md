# ALIE Portal conversation flow, design draft

These four JPEGs show a proposed interface for Dr. Gabrielle Grégoire's pilot. The examples are fictional. This is a design proposal, not a deployed feature.

## Flow

1. A secure file, request response, or question arrives in the Portal inbox. An item may arrive without a case.
2. The internal team reviews it and links it to a case and the appropriate professional. Accepted files remain accessible from the case.
3. Dr. Grégoire reads the complete internal conversation history. She can open Focus Mode beside the conversation to inspect case files and draft work.
4. She replies or starts a message using a saved contact or a new recipient. The composer supports a subject, rich text, attachments, and case items.
5. Before sending, she reviews the existing secure access settings, including separate access code, expiry, view limits, and audit history. Sent continues to show delivery and access status.

The existing **Request files** and **Share files securely** actions remain available. Contacts store optional name, email, phone, and address. The relevant delivery channel still needs an address or phone number at send time.

## Decision to resolve

Internal users should see the complete case-linked history. We have not decided whether an external participant sees the full thread, a limited thread, or only each message sent to them. The mockups intentionally show only the internal view and do not promise external thread visibility.

## Mockups

- [Inbox and Focus Mode](mockups/01-inbox-and-focus-mode.jpg)
- [New message and contact picker](mockups/02-compose-and-contacts.jpg)
- [Contacts](mockups/03-contacts.jpg)
- [Proposed flow](mockups/04-proposed-flow.jpg)

## Current product reference

See [CURRENT_FLOW_AUDIT.md](CURRENT_FLOW_AUDIT.md) for the inspected live Portal steps and the gaps these designs address.
