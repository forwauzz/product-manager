# ALIE Portal conversation concept

**Date:** December 2, 2026  
**Status:** Design prototype for team review. No production implementation or external delivery.  
**Pilot context:** Dr. Gabrielle Grégoire's employer communication workflow.

## Purpose

Give a medical professional one familiar place to receive an employer's question and files, review the related case, and reply securely. Keep case work and conversation history connected internally. The proposed layout follows ALIE's navigation, typography and black, bone and gold palette.

## Walkthrough

1. **Contacts:** Add an employer organization and its responsible contact. Assign a reusable employer communication link with an expiry date. The link is visible at the top of the employer record. Gabrielle can extend or pause it.
2. **Employer submission:** A sender opens the link without an account, enters their name and email, and sends a question, files, or both. They see a submission confirmation. They do not see Gabrielle's internal history.
3. **Inbox:** The submission appears as a conversation. The thread header shows the stated sender and email, the linked employer or saved contact when one is found, and an explicit unverified-identity label. It must never present a name or email match as proof of identity.
4. **Case work:** Gabrielle links the conversation to an existing or new case. In full-screen view she can resize a right pane for Focus Mode case documents or Ask ALIE while reading the thread.
5. **Reply securely:** Gabrielle writes once inside the conversation. She may attach a case file, request files or information, and insert an editable template. A compact review shows recipient, message, verification method, link expiry, and view limit before send. The reply remains in the same internal thread.

## Current prototype boundary

The companion HTML is standalone and contains fictional data. It stores changes in the viewer's browser only. It does not call ALIE services, upload file contents, send messages, verify senders, create real secure links, or enforce expiry on a server. A `file://` or `localhost` link shown inside it is for local demonstration only and must not be sent to an employer.

## Decisions before implementation

- Confirm the person's identity and authorization to submit or read information for an employer, especially if the employer link is forwarded.
- Choose whether the employer receives individual secure replies, a restricted conversation view, or no history. Do not expose the internal thread by default.
- Define whether the employer link belongs to one responsible contact or multiple authorized people at the organization, and how Gabrielle revokes or replaces it.
- Confirm case routing, who in Gabrielle's workspace can read each submission, and how sender, employer, files, replies and access events are audited.
- Specify the production verification method and delivery rules for medical information, along with server-side token expiry and abuse protection.

## Review questions for Gabrielle and the team

1. When an employer sends a new case, what should Gabrielle see first: the question, the files, or the case context?
2. Does one employer-wide link match her workflow, or does each responsible person need a separate link?
3. When she replies, should the employer receive only that secure reply, or be able to return to earlier exchanges?
4. Which fields in the sender and employer summary help her recognize who she is working with?
