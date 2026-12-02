# ALIE internal documentation, shipped workflow

The internal documentation editor is available at `https://wiki.alie.app/knowledge#docs`. It uses the existing team sign-in and remains separate from public Client Help.

## Team workflow

1. Open ALIE Documentation and choose **Add a page**.
2. Upload Markdown, TXT, DOCX, JPEG or PNG, or paste text. A Markdown header may prefill title, type, product, owner and status. Only the title is required.
3. Review the rendered Markdown beside the source. Use **Insert image** for additional PNG, JPEG or WebP images. Set Feature, Workflow, Technical note or Unclassified and link a product feature or related pages when useful.
4. Save. The record stays in the wiki database with revision history and an original-source download. Search covers titles, summaries and page text.
5. The save attempts a backup to the ALIE Shared Drive. The reader shows the actual Drive status and link. If backup fails, the app copy remains and **Retry backup** is available.

The backup folder is **ALIE Documentation** under shared drive `0AMp8LC2VJ8fpUk9PVA`. The backup consists of a stable-ID Markdown file plus original source and referenced inline image files. Later saves update the same Markdown file, retaining Drive's own revision history. A Drive link is shown only after a successful upload.

## Current limits

- DOCX import extracts paragraph text. Formatting and embedded images need review against the preserved original.
- Standalone image import displays the source image and asks for a description. It does not run OCR.
- Relative image paths in imported Markdown need to be replaced using **Insert image**.
- Internal page history stores the latest 15 previous revisions in the wiki. The Drive file keeps its own revisions.
- The wiki does not automatically reconstruct its database from Drive. The Markdown and source files remain recoverable there if reconstruction is ever needed.

Do not use the editor to publish client instructions. The Academy review and publication flow remains separate.
