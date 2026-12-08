# Decap CMS pilot

Open `/tech-help/admin/` on GitHub Pages. Click **Open CMS sandbox** and use Decap's demo login if prompted; no credentials are needed.

This is Decap CMS 3.19.0, using its official `test-repo` backend, manual configuration and preview templates. `pilot.js` seeds the test backend with a copy of the public `electra-knowledge.json` and the `admin/mac-settings.json` sample guide. No live guide is converted or changed by this pilot.

## Trial
1. Guides → Find Mac settings. Edit a title/step and inspect the preview.
2. Save. Inspect Workflow and move the draft through review and ready, then simulate publishing.
3. Reopen the entry to confirm the changed value is retained within this browser tab.
4. Electra Knowledge → Prepared answers. Expand an answer and edit its steps. The preview shows answer cards and source links.
5. Optionally test Media with a non-sensitive sample image. Uploads stay in browser memory.
6. Download saved test edits if you want a record. This export is not an automatic publishing/import package and does not capture unsaved typing. In-memory image blobs are not portable exported attachments.
7. Reload the editor to reset everything to the public sample data.

## Limits
All drafts, publishes and media edits are temporary browser memory. There is no GitHub authentication, repository write capability, AI ingestion, approved-staff enforcement or SU SSO in this sandbox. The publicly accessible sandbox cannot modify published content. The preview is a content mock-up, not an exact rendering of the full site. The backend uses an upstream test implementation; its in-memory `repoFiles` API is isolated in `pilot.js` and should be rechecked when upgrading Decap.

## Enabling real editing later
- Confirm authentication hosting, register the OAuth app and configure the appropriate backend. Standard Decap GitHub authentication needs a server component and repository push permissions. SU SSO is a separate requirement, not provided by this demo.
- Use a preview branch and configure GitHub branch protections/required review to enforce contributor versus publisher rights; the editor's workflow buttons alone do not enforce staff separation.
- Store instructions as structured content and add a build step to generate site HTML and public Electra knowledge from the same published sources. Preserve all current URLs and anchors.
- Keep source uploads needing privacy review out of the public repository, including draft branches. This repo and its Git history are public.
- Validate unique answer IDs, public-safe links, guide references, required image alternative text, public-safe status and review dates during the build. Index only published public-safe content for AI.
- File parsing/OCR and AI conversation endpoints still need a separate service. Do not put API secrets in CMS configuration or browser JavaScript.

Docs: https://decapcms.org/docs/test-backend/ · https://decapcms.org/docs/manual-initialization/ · https://decapcms.org/docs/github-backend/
