# ModernUI 05 — Theme settings and menu editor

Work from the root of this repository. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, settings.md, architecture.md and design.md. Prerequisite: stage 04 is complete. Resume from the journal if this stage is underway.

## Objective

Implement a working Settings → ModernUI administration page and personal preferences. Users can configure appearance and navigation through the interface and persist changes on the server.

## Tasks

1. Build a Vue interface with Appearance, Menu, Users and roles, Compatibility, and Import and export sections. Refine labels against design.md if necessary. Every control displayed must work.
2. Appearance includes accent, background/panels, density, text size, logo and name. Default to native CRM branding. For a custom logo, restrict formats and size, reject executable content and client-provided paths, and store it in a native user-data directory. Preserve document branding. Provide preview, cancel, save and reset.
3. Provide available modules, ordering, groups, labels/icons, hiding, favorites and a compact state. Provide button and keyboard alternatives to drag and drop. Keep settings and Standard view reachable. Newly installed modules must appear automatically.
4. The administrator edits global settings and role profiles. The current user can edit personal preferences within the permitted overrides. Test final precedence, role changes and concurrent saves from two sessions.
5. Build available menu entries on the server from the current user’s permissions. Menu editing and JSON import must respect restricted modules, records and fields. Hiding a menu item does not change authorization. A client-supplied userId cannot authorize a write.
6. Preview must be private to the editing user. Cancel restores the saved state. After Save, settings take effect on the next page, in a new tab and after another sign-in. Prevent cache leakage between roles.
7. For export/import provide a version/schema, validate size, types and values, preview the changes and handle missing modules/roles explicitly. Transfers between the clean and development instances must work with different numeric IDs. Keep secrets, customer records and personal data out of exports.
8. Exercise permissions with direct requests, CSRF and IDOR checks, invalid JSON, unsafe labels/URLs, invalid colors, unknown fields and revision conflicts. Reject arbitrary HTML/JS/CSS and substitution of external links for native menu entries.
9. Implement the theme language choice “As in the CRM / Русский / English / Deutsch” under `I18N.md`. Persist it per person, define fallback and cache isolation, and handle language changes safely with an unsaved form. Preserve the user’s CRM language and formats. Offer all three theme languages on a clean `en_us` installation.
10. Store RU/EN/DE variants of custom menu/group labels and preserve them in the editor, preview and JSON transfers. Translate dialogs, errors and ARIA labels. Test long German labels and Russian plurals as well as the successful English path.
11. Iterate in DEV on the development instance and apply settings-schema changes through `task crm:update`. Rebuild the ZIP and test everything in PACKAGE on both instances as an administrator and two users with different permissions. Update settings.md with the observed behavior.

## Completion criteria

- Required settings persist and take effect. Preview, cancel and reset are verifiable.
- Theme and menu settings transfer between instances through export/import without manual SQL.
- Personal settings are isolated. Administrative actions require administrator permissions.
- Server-side authorization and the emergency standard view work independently of Vue.
- Personal language and menu choices work in RU/EN/DE across reload, sign-in, update and JSON transfer.

Close the stage according to `docs/COMMON.md`. Final line: ModernUI 05: COMPLETE or INCOMPLETE.
