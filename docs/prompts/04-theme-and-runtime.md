# ModernUI 04 — Appearance and coexistence with the existing interface

Work from the root of this repository. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, design.md, architecture.md and environments.md. Prerequisite: stage 03 is complete. Resume from the journal if this stage is underway.

## Objective

Build the styling foundation using the Cloud reference and a safe runtime for Vue components. The interface must work on both instances after ZIP installation.

## Tasks

1. Define design tokens for surfaces, text, accent, borders, spacing, radii, control dimensions, z-index and density. Bundle fonts covering Cyrillic and ä/ö/ü/ß, along with icons and their licenses, locally. Apply settings through validated tokens.
2. Style the main v7 elements: buttons, fields, labels, tabs, panels, tables, messages, dropdown lists and modals. Preserve name/id/data attributes, hidden/disabled/readonly states, error states, semantic colors and click targets.
3. Scope CSS to the active theme. Isolate Vue library styles from the CRM’s Bootstrap without a global reset. Check Teleport/portals, Select2, datepickers, tooltips and popups outside the component root.
4. Implement the runtime lifecycle for initial load and AJAX/PJAX. Provide idempotent initialization, unmounting and cleanup of subscriptions and timers. Prevent duplicate mounts. Prefer existing events to repeatedly scanning the entire DOM.
5. Distinguish the standard view, compatible styling of an existing page and a module-owned Vue component. Detect capabilities to keep unknown screens usable. Keep the DOM of business forms intact when applying decorative layouts.
6. If boot fails or JS/CSS/config is unavailable, leave the original screen usable and clear any loading indicator or blocking overlay. The emergency standard view must work without Vue. Hide an original element only after its replacement is ready.
7. Compare actual screenshots with design.md at 1440/1024/768/412 px and in RU/EN/DE. Check long labels, keyboard access and 200% zoom. Fix clipping, overlap and lost focus. Full record and form coverage belongs to stage 07.
8. Iterate in DEV on the development instance (`task crm:link` and the watcher). Add new text to all three dictionaries together.
9. Rebuild and install the ZIP through the native mechanism on both instances (PACKAGE on the clean instance and on the development instance after `task crm:unlink`, then restore DEV). Run the basic scenarios. Measure asset size and activation time relative to the original view.

## Completion criteria

- The main controls are visually consistent and the runtime applies settings tokens.
- Vue and jQuery own separate DOM subtrees. Repeated navigation does not accumulate handlers.
- Disabling the theme preserves the original view. Asset failures leave the CRM usable.
- Both installations pass the basic regression scenarios and their screenshots and measurements are recorded.
- Layout and keyboard access work in all three languages. The watcher updates the development instance without ZIP installation.

Close the stage according to `docs/COMMON.md`. Final line: ModernUI 04: COMPLETE or INCOMPLETE.
