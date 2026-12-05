# ModernUI 10 — Palette, typography and shared components of the cloud interface

Read `PRIVATE.md`, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`,
`docs/I18N.md`, `docs/visual-parity.md`, `docs/design.md`, `docs/settings.md`, `docs/dependencies.md`
and the stage 09 results. Stage 09 must be complete. Carry out only this stage.

## Deliverable

A common visual foundation that measurably matches the pinned cloud reference. Implement the tokens
and components on actual pages. A separate demonstration page with styled buttons is insufficient.

## Tasks

1. Map the measured color roles to PHP Tokens, the client preview, the SCSS skin and the Vue components.
   Match the reference for page backgrounds, surfaces, fields, text, dividers, accent colors,
   secondary buttons, active tabs, shadows and corner radii. Find old values and v7 cascade rules
   that override the result.
2. Add the font or font stack verified in stage 09 using its official distribution, an acceptable
   license, local files and notices. Check the font actually rendered in EN/RU/DE, its weights,
   line heights, sizes and wrapping. Cyrillic and German characters must fit the same visual style.
3. Style buttons, split buttons, icon buttons, inputs, textareas, selects, Select2, checkboxes, radio
   buttons, toggles, tabs, badges, dropdowns, tooltips, dialogs, notifications and empty/error states.
   Verify normal, hover, focus, active, disabled, loading and error states, including v7 elements
   outside the Vue root.
4. Assign visual roles by what the action does. “Add record” may have an old secondary-button class,
   but still needs its intended primary treatment. Preserve the semantic colors of statuses and
   extension rows. Keep contrast exceptions local, measure them and record them in the register.
5. Give new installations a predictable cloud appearance by default. Preserve explicitly saved
   user and role settings on update. If the preset or schema needs a version, implement a standard
   migration and document how new defaults and existing overrides behave. Check that reset returns
   settings to the new baseline and the preview exactly matches the PHP tokens.
6. Apply the foundation to the existing list, record detail, form and ModernUI editor. Check the
   cascade in the real environment. Keep structural discrepancies assigned to stages 11–17 in the
   register. Leave their checks open.
7. Run the relevant lint, unit and end-to-end tests. Capture screenshots and measurements in all
   three languages, the available densities and at 200% zoom. Test the ZIP in PACKAGE mode on
   both types of instance. Check the first frame, offline font loading and the absence of CDN requests.

## Completion criteria

- The token table records measured expected and actual values for the base colors and typography.
- All listed component states have been checked on real screens. Updates preserve existing overrides.
- The implementation adds no second Bootstrap, global Vue or reset stylesheet, and copies no commercial
  assets. The visual and functional checks (V/F) pass for this area.
- Update the design documentation, settings documentation where necessary, license records and log.
  Run `task privacy`.

Follow `docs/COMMON.md` to close this stage. Do not start stage 11.
End with “ModernUI 10: COMPLETE” or
“ModernUI 10: INCOMPLETE — run this prompt again”.
