# ALIE Portal conversation flow, design draft

These four JPEGs show a proposed interface for Dr. Gabrielle Grégoire's pilot. The examples are fictional. This is a design proposal, not a deployed feature.

## Flow

1. A secure file, request response, or question arrives in the Portal inbox. An item may arrive without a case.
2. The internal team reviews it and links it to a case and the appropriate professional. Accepted files remain accessible from the case.
3. Dr. Grégoire reads the complete internal conversation history. She can open Focus Mode beside the conversation to inspect case files and draft work.
4. She replies or starts a message using a saved contact or a new recipient. The composer supports a subject, rich text, attachments, and case items.
   She may insert a saved employer reply template, then edit the text and fill any case-specific placeholders.
5. Before sending, she reviews the existing secure access settings, including separate access code, expiry, view limits, and audit history. Sent continues to show delivery and access status.

The existing **Request files** and **Share files securely** actions remain available. Contacts store optional name, email, phone, and address. The relevant delivery channel still needs an address or phone number at send time.

## Reply templates

The Portal has a Reply templates library for common employer communications, such as acknowledging documents, requesting missing information, clarifying duties, and sharing a completed report. A user can create, edit, preview, and save a template with a name, subject, message, language, owner, and revision history. The template is a starting draft, never an automatic send. Case details and placeholders must be reviewed in the composer before the existing secure send step. This is proposed functionality, not present in the audited live Portal.

The V2 visual treatment draws from ALIE's current bone, charcoal, and gold tokens. It uses a quiet, rounded Mac-style layout while keeping Portal navigation familiar.

## Decision to resolve

Internal users should see the complete case-linked history. We have not decided whether an external participant sees the full thread, a limited thread, or only each message sent to them. The mockups intentionally show only the internal view and do not promise external thread visibility.

## Mockups

- [V2 inbox and Focus Mode](mockups/v2-01-inbox.jpg)
- [V2 compose with employer reply template](mockups/v2-02-compose-with-template.jpg)
- [V2 contacts](mockups/v2-03-contacts.jpg)
- [V2 reply template library](mockups/v2-04-reply-templates.jpg)
- [V2 proposed flow](mockups/v2-05-flow.jpg)

The original V1 JPEGs remain in `mockups/` for design history.

## Current product reference

See [CURRENT_FLOW_AUDIT.md](CURRENT_FLOW_AUDIT.md) for the inspected live Portal steps and the gaps these designs address.
