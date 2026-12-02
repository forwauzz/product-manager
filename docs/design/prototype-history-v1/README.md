# Prototype history and source trail

Status: product design note, not implemented as described below. Recorded from the 1 December 2026 discussion.

## Decision

Do not add a separate top-level Prototypes area yet. Show **Designs & prototypes** on the feature record in Product Work. A prototype can begin on a pilot request before a feature exists; preserve that request link when a feature is later created. Internal documentation links to the relevant design version and uses only the screenshots needed to explain current behavior.

## What the team needs to recover

For one feature, the team should be able to find:

1. The original pilot request in the client's words, with dated meeting, transcript passage, or other evidence.
2. ALIE's interpretation, the product decision, and any remaining uncertainty, kept distinct from the original request.
3. Every design or specification version, including HTML prototype files, their required assets, JPEGs or PNGs, and specification files.
4. Which version was shown to whom, what feedback it received, and which version, if any, was approved for implementation.
5. The actual build and production status, independently verified. A final prototype does not mean a feature is ready for a pilot.

This is important for cases such as Dr. Gabrielle Grégoire's pilot: if the team cannot currently recall the exact requested capability, the interface should lead back to source evidence and show that the request remains unconfirmed rather than reconstructing it from a later prototype.

## Minimal version record

Each saved design version is immutable and has a stable ID, parent feature or pilot request, version number, title, author, creation date, change summary, status (Draft, Reviewed, Approved, Superseded), and file list. A version can hold an HTML file plus its assets, images, and a specification. Keep a preview, download links, source evidence links, and dated feedback. The team can explicitly mark one version as the current design; older versions remain accessible. A new upload creates a new version instead of replacing the old file.

For an HTML prototype, preserve the complete asset bundle and offer a sandboxed preview or download. Do not execute an uploaded HTML file as trusted wiki code. Store originals and versioned exports in the ALIE shared drive with stable file IDs and a retrievable folder link. Show actual backup state and never imply that a link alone is an uploaded copy.

## Simple navigation

Pilot → original request and evidence → linked feature → Designs & prototypes → version timeline → exact files and feedback. From the feature, a teammate can also open current internal documentation. From a documentation page, they can return to the feature and the specific design version it depicts.

Feature record version card: `v3 · Portal redesign · Reviewed · HTML + 4 images + specification · shown to pilot 12 Nov`. Open, compare with previous, download files, and view feedback are actions on that exact version. An early design without a feature stays attached to its pilot request until the product decision is made.

## Current application versus proposed behavior

The Product Manager already has pilot-level **Prototypes and artifacts** records with fields for a version label, status, owner, URL, Drive state, session, request, feature, decision, and evidence. These are useful starting points. The inspected UI does not establish immutable file uploads, grouped multi-file version history, a selected current version, or safe HTML preview. Those capabilities must be built and QA'd before claiming the five-version recovery workflow works end to end.
