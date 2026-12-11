# Eye Safe Writer 1.8.4 — release candidate notes (draft)

Status: **not published**. This is a prepared release candidate only. Tagging,
pushing and release creation remain human tasks per DEVELOPMENT.md.

## Suggested release notes

Warm paper surfaces for long writing sessions, now with an optional
Xiaomi-inspired fine paper texture.

- New opt-in **Xiaomi fine paper** texture style in Style Settings → Paper
  Texture. Finer single-scale grain, no fiber layer, grain kept at a fixed
  fraction of the palette amount. The default Paper grain style and all saved
  settings are unchanged. Pair with the warm Salvia palette for the closest
  match. This is a CSS approximation of Xiaomi's matte paper reading feel;
  Xiaomi's native reading mode also performs system-level display processing
  (warmth, tint, dimming) that a theme cannot reproduce.
- Security: the development dependency chain uses the security-patched
  minimatch (CVE-2026-140006 / GHSA-c859-jr93-m5j4), merged upstream in
  December 2026 (PR #11, #12). `npm audit` reports zero vulnerabilities. No
  runtime or distributed code changed.
- New regression tests cover texture pointer-event isolation, texture
  stacking behind note content on desktop and mobile, and the new preset.
- Verified in native Obsidian 1.15.1 with Style Settings 1.0.9 and Tasks 8.7.0
  (1,168 color/UI checks, zero renderer errors, zero contrast failures;
  minimum text contrast 4.85:1), and re-verified on Obsidian 1.13.4, the
  earliest publicly released build of the 1.13 line. The 1.8.3 Android
  toolbar and iOS file drawer fixes are preserved with their regression
  tests.

Requires Obsidian 1.13.0 or later. Update both `theme.css` and
`manifest.json` together.

## Manual validation checklist

Automated and native desktop evidence is recorded in the maintenance report.
The following checks require human or physical-device interaction and were
NOT performed by automation in this session.

### Desktop (native Obsidian)

1. [ ] Install 1.8.4 from the release; confirm the theme loads with no console errors.
2. [ ] Select **Xiaomi fine paper** under Style Settings → Paper Texture.
3. [ ] Reading View and Live Preview: grain looks fine and matte, not noisy;
       text remains fully readable; no visible tiling seams while scrolling.
4. [ ] Switch back to **Paper grain**: appearance must be identical to 1.8.3.
5. [ ] Toggle the texture off and on: no layout shift or repaint artifacts.
6. [ ] Try each other palette with Xiaomi fine paper; confirm the grain stays subtle.
7. [ ] Print or export PDF: paper must remain white, texture removed.
8. [ ] Keyboard: Tab through the workspace; focus rings visible; reduced-motion
       OS setting suppresses transitions.

### Android (physical device or emulator)

1. [ ] Open a note: the three upper-right controls (sidebar, reading/editing
       toggle, note menu) show transparent backgrounds at rest.
2. [ ] Tap each control; pressed/active feedback still works; taps land on the
       control, never on a texture layer or backdrop.
3. [ ] Long press / menu open state still highlights normally.
4. [ ] Scroll a long note: texture stays stable; no flicker or seams.

### iOS (physical device or simulator)

1. [ ] Open the left drawer: file and folder names are at least 16 px and
       follow the system text size setting.
2. [ ] Tap sidebar, reading/editing toggle and note menu controls; native look
       and touch areas preserved.
3. [ ] Portrait and landscape: no layout regression; long file names ellipsize.

### Compatibility spot checks

1. [ ] Obsidian 1.15.1 (verified automatically; re-check visually after install).
2. [ ] Tasks plugin: checkbox states and query results render readably.
3. [ ] Style Settings: all existing controls keep saved values after update.
4. [ ] Callouts, tables, inline code, fenced code and links render correctly in
       both light and dark palettes.

## Remaining known limitations

- Physical Android/iOS device validation is still outstanding; browser
  simulations and desktop native QA are not a substitute.
- Xiaomi's system-level display processing cannot be reproduced by a theme.
- Obsidian 1.16.x does not exist as a public release (latest: 1.15.1); the
  1.16.1 compatibility question in the maintenance request is moot.