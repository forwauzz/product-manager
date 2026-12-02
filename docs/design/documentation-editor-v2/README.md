# ALIE documentation editor concept

Status: design reference. The working internal documentation flow was released on 1 December 2026. See [shipped workflow](../../implementation/internal-documentation-v1.md). The static prototypes in this folder do not save records.

## One editor, three document types

The editor has the same four blocks for every type: Purpose, How it works, Evidence, and Limits and next update. Selecting Feature, Workflow, or Technical note changes only the short writing prompts. The canonical portable format is [`documentation-v1.md`](../../templates/documentation-v1.md).

For a manually authored page, suggest a title, type, and one-sentence summary. For an import, derive a draft title from the file if necessary; type may remain unclassified and summary may remain blank. Product, owner, status, and verification date may be completed later. Unknown deployment and validation facts stay blank or explicitly unknown. The editor supports text, images, demos, links, and a readable preview. It must never turn a proposal into a claim that a feature is live.

Feature prompt: what the user does, what ALIE does, and what the user sees. Workflow prompt: trigger, ordered steps, result, and exception path. Technical note prompt: components, data flow, dependencies, and failure handling. These are writing aids, not separate schemas.

## Save and recovery

The requested Drive destination is the [ALIE shared drive](https://drive.google.com/drive/folders/0AMp8LC2VJ8fpUk9PVA). The folder exists and is visible in the ALIE account. A documentation subfolder and write permission have not yet been verified or created.

Target behavior: each saved revision is stored in the app and exported as a stable-ID Markdown file in a dedicated ALIE Documentation folder on that shared drive. Images belong in an assets folder beside it. The Drive file ID stays attached to the app record so later saves update the same file. Preserve Drive revision history and allow a ZIP export of text plus images. The app must display `Saved in app`, `Backing up to Drive`, `Backed up to Drive` with time and link, or `Drive backup needs attention` with Retry. It must not show a green completed state after only the app save. A Drive failure does not erase the app draft; it remains pending and recoverable.

The existing Product Manager Drive synchronization does not cover knowledge records. The current knowledge editor saves to D1 and offers a manual ZIP export. Automatic shared-drive backup, image backup, retry/reconciliation, and recovery import are implementation work, not live behavior. Before release, test save, update, version conflict, lost Google authorization, image restore, and a full reconstruction from the Drive copy in a disposable environment.

## Interface

`editor-prototype.html` is an interactive, static concept. Switch among Feature, Workflow, and Technical note to see the type-specific prompts. Its Save controls are illustrative and deliberately do not write to production.

## Import-first revision

The preferred entry is an existing Markdown, TXT, DOCX, JPEG, or PNG file, or pasted free text. The original source is preserved. ALIE proposes a readable page from the material actually present, then asks the teammate to review uncertain or missing parts. No one must fill every section before creating a draft. A brief curation guide specifies the fields to look for, how to classify status, and how to avoid inventing details. Images require OCR and an explicit review cue; the source image remains visible. Markdown is the portable canonical copy after review, with source assets retained beside it.

The three visual mockups are `import-flow-mockup.html`, `review-flow-mockup.html`, and `reader-flow-mockup.html`. JPEG exports of each live beside them. They are illustrations, not working import or save controls. See [`documentation-import-guide.md`](../../templates/documentation-import-guide.md) for the proposed team curation rules. Import, conversion, source preservation, and automatic Drive backup have not been implemented in the live wiki.

## Preferred simplified direction, 1 December sketch

The user's two-page sketch is the current visual reference. It reduces the flow to three screens: Upload and save, source Markdown beside a clean preview, then a quiet reading page with a left document list and Next page. The matching JPEGs are `simple-upload.jpg`, `simple-preview.jpg`, and `simple-reader.jpg`, generated from `simple-flow-mockup.html`. This supersedes the busier layout of the earlier three mockups for visual direction. The source may begin as Markdown, TXT, DOCX, pasted text, or an image; Markdown is the canonical portable copy after conversion and review. Keep the source and conversion uncertainty available without forcing a form into the main screen. Shared Drive persistence remains implementation work and cannot be inferred from these static designs.

The reader keeps a narrow right rail for Page actions (Edit page, View original file, Version history), Related pages, and actual backup status. `simple-reader.jpg`, `simple-reader-workflow.jpg`, and `simple-reader-technical.jpg` show the same shell for each documentation type. A feature explains what a capability does, a workflow follows an end-to-end task, and a technical note can show data flow, code, dependencies, and tests. Related pages are explicit links between these types, not a second copy of their content. Images, diagrams, tables, and code render inline; an image can open at full size.

Prototypes and design versions belong to the Product Work feature or earlier pilot request, with links from documentation to the exact version shown. See [prototype history and source trail](../prototype-history-v1/README.md). Documentation revisions describe what the product currently does; prototype versions preserve proposed designs and the feedback that shaped them.

Markdown does not need to have three or four prescribed headings. Existing Markdown renders as written. For a new page, the four-section template is an optional starting point. For converted TXT, DOCX, or image sources, an import assistant may suggest sections and flag uncertainty, but the teammate can keep the source's own structure. Requiring only title and source for a draft keeps the import path simple.
