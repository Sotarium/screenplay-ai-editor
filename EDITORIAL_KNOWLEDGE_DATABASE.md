# Editorial knowledge database

## What it is

The editor now initializes a browser-local IndexedDB database named `screenplay-editorial-knowledge`. The stores are:

- `entries`: source-cited editing rules, their trigger tags, supported formats/styles, exceptions, and confidence.
- `runs`: the rule IDs consulted, edit format, duration, and resulting camera styles.
- `feedback`: per-rule Helpful / Too repetitive / Not relevant ratings.
- `meta`: seed version, so upgrades add new built-in material without overwriting user edits.

The database is local to the browser profile. It does not upload footage, audio, or transcripts. The AI Edit menu opens **Editorial Knowledge Database**, where users can inspect rules, add custom rules (including category, tags, trigger signals, styles, avoid conditions, and source), rate rules, remove custom rules, and export/import JSON backups. Use categories such as `story`, `pacing`, `text`, `sound`, or `motion-design` to scope a rule; `custom` rules are eligible wherever their tags/signals match. For cross-device or multi-user sharing, an authenticated cloud database is a separate future integration.

## Seeded knowledge

`site/editorial-knowledge-base.v1.json` contains the initial 15 entries, drawn from the repository's editing playbook and notes. Each entry has a `title`, `category`, `formats`, retrieval `tags`/`signals`, supported `styles`, a decision `rule`, `avoid` conditions, source citation, and confidence. It includes evidence-led hooks, impact timing, short/long-form pacing, object proof, transcript-faithful captions, title-safe composition, motion restraint, real-sequence progression, conditional 3D handoffs, sound accents, and an anti-repetition rule.

## How retrieval affects edits

For every camera-edit observation, the planner derives signals from the current clip (such as matched object, visual cut, phrase/emphasis boundary, audio peak, pause, section change, motion, format, and the previous edit style). It filters out rules with no matching signal, scores remaining entries by signal/tag relevance, format, prior user feedback, and recent usage, and chooses among only close-scoring matches. The selected rule contributes its supported style to the camera planner and its source/rule summary appears in the edit rationale. Text callouts, fast-motion blur, and sound accents also query their category-specific rules before they are created. Used rule IDs are logged in the run store. Consecutive duplicate styles are avoided when another supported choice exists; the planner does not randomize just for variety.

User ratings update persistent feedback scores and change later retrieval ranking. The existing Judge Review feedback buttons also write ratings for the rules used in that run.

## Updating the seed

Edit `site/editorial-knowledge-base.v1.json`, increment `schemaVersion`, and increment `KB_SEED_VERSION` in `site/ai-edit.js` for a new seed revision. Existing IDs are preserved and are not overwritten during seeding. Add unique IDs for new rules and keep citations attached to substantive guidance. User-added rules should remain in the browser database and be exported before clearing browser storage.

## Checks

- `node --check site/ai-edit.js`
- Parse `site/editorial-knowledge-base.v1.json` and verify unique entry IDs, required title/rule fields, and source references.
- In a browser, open AI Edit → Editorial Knowledge Database, verify seeded entries load, add a custom rule, rate one, reload, and verify both remain.
- In DevTools, `window.__spEditorialKB.recommend({ format: 'shorts', matchedObj: true, isPhraseStart: true })` shows the retrieved camera rules and their scores.
