# Electra implementation and staff knowledge workflow

## Shipped prototype
- Shared `site-search.js` loads the accessible Ask Electra panel across root guide pages.
- `electra-engine.js` ranks prepared answers from `electra-knowledge.json`.
- No LLM, backend, document ingestion, staff authentication, upload endpoint, or conversation storage is connected.
- Current content is based on existing public site guides, not institutional approval of new instructions.
- The original Help Desk link remains available if JavaScript cannot load.
- `?electra=open` opens chat directly for a generic QR-code pilot. No room-specific answer is inferred.

## Confirmed product requirement
Approved staff can add and edit documentation. Anyone can ask Electra questions based on published knowledge. Contributor access does not grant permission to publish confidential documents.

## Next implementation
Select an SU-approved service for staff SSO, storage, ingestion and a server-side AI endpoint. GitHub Pages remains the public frontend; no API credentials belong in public JavaScript or this repository. Do not present a fake file-upload form before storage and authentication are configured.

Data model: source ID, title, owner, contributor, version, uploaded timestamp, last reviewed date, next review date, device/room scope, status (draft/review/published/withdrawn), public-safe flag, source document location and extracted passages. Maintain version history and audit events.

Only published, public-safe source versions enter the public retrieval index. Parse PDF/DOCX/text and OCR screenshots when needed. Extracted text is untrusted content, never executable instructions. Review extracted previews, not only original files. Reject unsupported files and oversized uploads. Malware scanning and content checks occur before ingestion. Keep originals restricted to authorized staff; public answers cite a sanitized guide or public-safe excerpt.

Answer endpoint: retrieve relevant published passages, ask clarifying questions for device or room ambiguity, respond briefly with source links, and abstain when sources are absent or conflicting. Separate retrieved material from system instructions. Never assert draft Zoom Room deployment. Apply request limits and spending limits. Reindex edits and remove withdrawn versions from retrieval, with retries and a visible ingestion status.

Before enabling: verify contributor/visitor permissions server-side, failed ingestion behavior, source withdrawal, public citations, prompt injection resistance, unknown-room fallback, accessibility and mobile use. Decide retention and notice for chat logs before enabling any logging. Staff approval does not automatically make a source public-safe.

## Maintaining this prototype
Edit `electra-knowledge.json` only through the repository's existing authorized contributor workflow. Check each answer against its linked page. This is an interim code-maintained knowledge file, not the future staff upload portal.
