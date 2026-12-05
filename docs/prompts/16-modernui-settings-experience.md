# ModernUI 16 — ModernUI settings and personal preferences

Work from the repository root. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/visual-parity.md`, settings.md,
design.md and verification.md. Stage 15 must be complete. Resume an existing stage from its log.

## Objective

Implement V10. Provide an easy-to-use theme page inside the redesigned settings area and personal
preferences in the same visual language. The cloud product has no exact equivalent for administering
this module. Use its measured component patterns and layout, and identify this as ModernUI's own page.

## Tasks

1. Remove repeated headings and competing navigation panels. Give the page a single heading,
   clear sections and an editing area. Show the current scope (everyone/role/personal) before
   editing. Organize enablement, appearance, menu, users/roles, compatibility and settings transfer.
   Keep service diagnostics separate from everyday fields.
2. Use the stage 10 tokens/components and the stage 15 shell: a compact label hierarchy, cloud-style
   tabs/sections, fields, dropdowns, cards, Save/Cancel and messages. Keep the preview from occupying
   the main screen or forcing users to scroll through a long form for one change. Verify this in an
   actual viewport as well as the isolated component.
3. Show which value is inherited and which has an override. Preview without saving. Cancel discards
   the draft. Reset identifies its scope. Switching sections or roles or navigating away must not
   silently lose the draft. Allow users to recover their work after a revision conflict. Preserve
   existing permissions and settings precedence unless a change is necessary.
4. In the menu editor, check grouping, ordering, icons, hiding, favorites, RU/EN/DE, drag and drop,
   keyboard use, empty groups, module search and newly installed, removed or inaccessible modules.
   Verify the result in the actual mega menu as well as the preview. Menu configuration grants no
   additional permissions.
5. Personal preferences cover appearance, language, density, favorites and standard view within the
   user's permissions. Keep ordinary users out of the administrative editor. Explain which changes
   apply only to them. Preserve CRM formats and business values.
6. Keep import/export, logo, pilot mode, exclusions, safe mode and no-JS recovery functional. Use
   portable identifiers for settings transfer between installations. If the schema changes, provide
   a standard idempotent migration that preserves settings from 0.6.0.
7. Use synthetic settings for A/U and a second administrator. Check permissions, scope,
   preview/cancel/save, conflict, reload, language changes, JSON transfer, and invalid files, colors
   and logos. Save and restore the test administrator's original configuration.
8. For V10, compare the components side by side with the cloud reference and assess the page as a
   whole on its own terms. There is no identical cloud page to claim a pixel-perfect match against.
   Verify RU/EN/DE, keyboard, zoom and widths. Check F and PACKAGE on both environment types,
   return to DEV, update settings/design/verification and run the privacy check.

## Completion criteria

- One coherent page and clear personal preferences. The first screen has a manageable amount of
  content, headings appear once, and ordinary user actions use familiar language.
- Verify all previously working settings features, including scope restrictions, drafts, conflicts
  and recovery. Match the visual language of stage 15.
- Close V10/F with no open P0/P1 issues and record the absence of an exact cloud equivalent.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 16: COMPLETE” or
“ModernUI 16: INCOMPLETE — run this prompt again”.
