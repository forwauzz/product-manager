# ALIE documentation import guide

Use this as a short instruction for a person or import assistant. The page is a readable view of its source, not a new source of truth.

1. Preserve the original file or pasted text and record its source, upload date, and author when known. Do not overwrite it with the generated page.
2. Suggest a document type: feature, workflow, or technical note. Suggest a clear title, product, and one sentence summary from explicit evidence. Leave unknown metadata blank. The type changes navigation and writing hints, not the reader layout.
3. For Markdown, render the existing headings, paragraphs, lists, tables, code, links, and images in their original order. Do not require a fixed set of headings. Purpose, How it works, Evidence, and Limits are optional writing prompts for a new page or a suggested conversion, not mandatory fields. Do not demand every section from a teammate to create a draft.
4. Label each claim as live, proposed, historical, or unverified when the source makes that clear. Do not turn a plan into a claim that something is deployed.
5. For DOCX and other sources, convert their content to Markdown while preserving heading order and embedded media where possible. For screenshots and JPEGs, retain the image and mark OCR or image interpretation for human review. Keep image captions, environment, and capture date when known. Display images inline in the preview and reader; open the original at full size on click.
6. Highlight uncertain passages and missing decisions for review. Never invent an owner, verification date, deployment state, test result, or source link.
7. Let a teammate edit the resulting page before save. Keep the source link and change history attached to the page.
8. On save, show app persistence and shared Drive backup as separate states. Do not claim backup success without a confirmed Drive file ID, timestamp, and retrievable file.

The portable saved copy should be Markdown with a stable page ID and optional metadata from [`documentation-v1.md`](documentation-v1.md). Store source files and images as linked assets. The importer and Drive sync described here are planned behavior, not current production features.
