---
name: auto-blog-publisher
description: End-to-end zero-API-cost automated blog writer, 16:9 native image generator (1024x576 resize & replace), sitemap-all.xml + IndexNow updater, title queue replenisher, and GitHub publisher for all 10 sites under bothbestbamboo (bambooindustry, xcspa, chinabathtub, hssolarcom, yinai, yinaicomcn, bambooflooringchina, hssolarcn, allbambooflooring, gangsao). Activate whenever publishing blog posts, backfilling placeholder images, or running scheduled /automation blog tasks.
---

# AutoBlog-10Sites Native Publishing Skill (`auto-blog-publisher`)

This skill publishes GEO-optimized technical articles with native `16:9` (`1024×576`) images, updates `sitemap-all.xml` and `titles.json`, submits to IndexNow, and pushes directly to GitHub across all 10 `bothbestbamboo` repositories—with **zero external paid API keys and zero browser scraping**.

## Engine Location

Locate `blog-engine.mjs` at `<this-skill-dir>/scripts/blog-engine.mjs` (also persisted in the workspace at `/home/antigravity/bothbestbamboo/bambooindustry/.agents/skills/auto-blog-publisher/scripts/blog-engine.mjs`).

Supported site keys (`--site`):
- Multi-image sites (1 cover + 2 inline `16:9` images): `bambooindustry`, `xcspa`, `chinabathtub`
- Single-image English sites (1 cover `16:9` image): `hssolarcom`, `yinaicomcn`, `bambooflooringchina`, `allbambooflooring`, `gangsao`
- Single-image Chinese sites (1 cover `16:9` image): `yinai`, `hssolarcn`

---

## Step-by-Step Execution Procedure (Per Site)

### Step 0: Initialize Git Credentials (Once per Session)
Before running git operations in a fresh cloud VM, run:
```bash
gh auth status
```
This configures the GitHub HTTPS credential helper for `bothbestbamboo`.

### Step 1: Prepare Site Brief & Pull Latest Repo
Run:
```bash
node /home/antigravity/bothbestbamboo/bambooindustry/.agents/skills/auto-blog-publisher/scripts/blog-engine.mjs prepare --site <site>
```
Read the JSON output carefully:
- `seedTitle`, `presetSlug`, `nextNumericId`
- `guidelines` (strictly obey language, word/character count, brand name, tilde rules, heading hierarchy, and Markdown tables!)
- `existingCategories` / `existingTags` / `recentPublishedTitles`
- `pendingPlaceholdersToBackfill`
- `replenishTitles`

### Step 2: Prepare `16:9` Image Prompt(s) (DO NOT Call `generate_image`)
**Auto-post runs do NOT call `generate_image`.** Image generation is handled by a separate scheduled task.
1. Design concrete, photorealistic English `16:9` photography prompts tailored to the article topic (never include watermarks; for `hssolarcn` and `allbambooflooring`, explicitly end prompt with `no text, no words, no letters, no watermark`; for `chinabathtub`, avoid third-party sanitary ware brand names).
   - Single-image sites: `1` cover prompt in `coverImage`.
   - Multi-image sites (`bambooindustry`, `xcspa`, `chinabathtub`): `1` cover prompt in `coverImage` + `2` inline prompts in `inlineImages`.
2. Do **not** include `generatedPath` and do **not** call `generate_image`. `blog-engine.mjs` will automatically copy `placeholder.jpg` into each target image path and append all prompts in the site's original format to `scripts/image-prompts.md`.

### Step 3: Write the Complete Article Draft JSON
Use `write_to_file` to save `/tmp/autoblog-draft-<site>.json` matching `requiredDraftSchema`:
- **English sites**: ~1,500 words (minimum 1,100+ words), conclusion-first GEO paragraphs, 1–2 rich Markdown comparison/specification tables, only `##` and concise `###` headings (never `#` or `####`), zero `[1]` citations, zero clichés (`ultimate guide`, `elevate`, `transform`, `delve`, `tapestry`, `in conclusion`).
  - For `yinaicomcn` and `gangsao`: **never** use `~` or `～` anywhere (write `15 to 20` or `15-20`).
  - For `hssolarcom`: start body with an answer-first opening paragraph before the first `##` heading.
  - For `bambooindustry`, `xcspa`, `chinabathtub`: place `{{IMAGE_2}}` and `{{IMAGE_3}}` on their own lines between sections inside `content`, and populate `inlineImages` with matching `filenameSlug`, `alt`, and `prompt`.
- **Chinese sites (`yinai` ~2,000 chars, `hssolarcn` ~1,800 chars)**: conclusion-first GEO structure, national/industry standards & 1–2 Markdown specification tables, full-width `～` for numeric ranges, zero `首先/其次/最后/总之/综上所述` clichés, only `##` and concise `###` headings.

### Step 4: Validate, Copy `placeholder.jpg`, Log Prompts, Update Sitemap & Push
Run:
```bash
node /home/antigravity/bothbestbamboo/bambooindustry/.agents/skills/auto-blog-publisher/scripts/blog-engine.mjs publish --site <site> --draft /tmp/autoblog-draft-<site>.json --model Pro
```
By default `publish` **always copies `placeholder.jpg`**, records all image prompts to `scripts/image-prompts.md`, and **skips IndexNow** (Bing IndexNow, Google GSC, and 16:9 image replacement are all handled locally). Pass `--with-images` or `--with-indexnow` only if explicitly requested.
For `gangsao`, if direct Rin API access fails with a network/DNS error (e.g., `EAI_AGAIN` / `fetch failed`) or when `--queue-rin` is passed, `blog-engine.mjs` automatically queues the validated draft to `pending-rin-drafts/{slug}.json` and pushes it to `bothbestbamboo/gangsao` `main` (falling back to PR + auto-merge on 403) so GitHub Actions (`.github/workflows/publish-rin.yml` → `scripts/publish-rin-queue.mjs`) publishes it to Rin, copies `placeholder.jpg`, updates `scripts/image-prompts.md`, `sitemap-all.xml`, and `titles.json`, and cleans up the queue file.
Verify `"ok": true` and `"pushed": true` in the JSON output (for queued `gangsao` runs, `"queued": true` is also returned).

### Step 5: Automatic Maintenance (When Flagged in Step 1)
1. **Backfill Historical Placeholders (Separate Image Task Only)**: Auto-post runs skip image generation. When a separate image-backfill task generates a real `16:9` image, replace the placeholder via:
   ```bash
   node /home/antigravity/bothbestbamboo/bambooindustry/.agents/skills/auto-blog-publisher/scripts/blog-engine.mjs replace-placeholder --site <site> --target "<relPath>" --source "<generatedImgPath>"
   ```
2. **Replenish Title Queue (`pendingTitlesCount < 15`)**: If `replenishTitles.needed` is `true`, read the site's `scripts/default-prompt.md`, brainstorm 10 distinct keyword-first titles (avoiding `recentPublishedTitles`), write them as a JSON string array to `/tmp/candidates-<site>.json`, and run:
   ```bash
   node /home/antigravity/bothbestbamboo/bambooindustry/.agents/skills/auto-blog-publisher/scripts/blog-engine.mjs append-titles --site <site> --candidates /tmp/candidates-<site>.json
   ```
