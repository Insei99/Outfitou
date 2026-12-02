# Party Wardrobe Manager — Lumiverse Spindle Edition

A full Lumiverse Spindle port of **Party Wardrobe Manager v1.5.3**, originally made for SillyTavern / TauriTavern by Antigravity.

The compiled extension is already included. The repository root contains `spindle.json` and `dist/`, so Lumiverse can install it directly from the GitHub repository URL. You do **not** need Node or a build step to install it.

## Included

- All **224 default outfits**, with English and Thai names, descriptions, and search keywords.
- Nine working category tabs, combined search, and a large-text outfit detail inspector.
- Persistent per-character attire sheets and saved custom party members.
- Character selection that does not reset whenever the wardrobe refreshes.
- Main outfit, top, bottom, legwear, accessory, and clothing-state selection.
- Rich visual outfit descriptions injected into the prompt, plus a scene reminder at Depth 2.
- Active-chat filtering so saved outfits from unrelated characters do not leak into the current chat.
- Empty-selection unequipping, clear-attire actions, and optional outfit-change / unequip text in the composer.
- Lumiverse World Book import as separate wardrobe shelves.
- JSON lorebook upload and shelf deletion.
- AI attire scanning of the latest chat messages, with a regex fallback.
- English / Thai UI switching and mobile-friendly styling.
- Optional `{{party_attire}}` macro.

## Install

1. Upload the contents of this ZIP to a GitHub repository. Keep `spindle.json` and `dist/` at the repository root.
2. In Lumiverse, open **Extensions → Install from URL**.
3. Paste your repository URL and install it.
4. Enable the extension and grant the requested permissions:
   - `interceptor` — rich attire override and Depth-2 scene reminder.
   - `chats`, `characters`, `chat_mutation` — active-chat and character detection.
   - `generation` — AI Scan Chat. Without it, keyword fallback still works.
   - `world_books` — direct World Book imports.
5. Open the **Wardrobe** drawer tab, or use **Open Wardrobe Manager** in the chat input's Extras popover.

Missing permissions disable only their related features rather than crashing the whole extension.

## Use

1. Select the active-chat character or add a custom party member with **+ Add Char**.
2. Choose outfit pieces. Selecting a main outfit clears top and bottom; selecting a top or bottom clears the main outfit.
3. Use **Save to Character Attire Sheet**. Saving with nothing selected unequips that character.
4. Confirm the optional prompt if you also want the outfit-change action inserted into chat.
5. Leave **Depth-2 Attire Injection** enabled to keep current attire in subsequent generations.

**Clear Attire** removes the saved outfit. For a custom party member, it can also remove that member from the saved party list.

## Repository layout

```text
spindle.json                 Lumiverse manifest
dist/backend.js              compiled backend worker
dist/frontend.js             compiled frontend with catalog and CSS
src/backend.js               editable backend source
src/frontend.template.js     editable frontend source
src/catalog.json             224 bilingual outfits
src/styles.css               editable styling
tools/build.mjs              dependency-free build script
test/                        frontend and backend smoke tests
```

## Edit and test

Only needed when changing the source:

```bash
npm run build
npm test
```

The build and tests require Node.js but no third-party packages.

## Conversion notes

SillyTavern-only APIs were replaced with their Spindle equivalents: extension storage uses per-user JSON storage, prompt injection uses an interceptor, quiet generation uses `spindle.generate.quiet()`, World Books use the Spindle World Book API, and chat-input actions use the composer API. The original modal is presented as a native Lumiverse drawer tab with native detail and confirmation dialogs.

## v1.5.4 compatibility fix

Operator-scoped Lumiverse sessions do not supply a frontend `userId`. This release uses extension storage and direct frontend routing in that mode, while retaining per-user storage and routing for hosted multi-user sessions. Automated tests cover both modes.
