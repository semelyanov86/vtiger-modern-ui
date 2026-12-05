# ModernUI 19 — Dependencies, security and interface quality

Work from the repository root. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, dependencies.md, settings.md, verification.md
and `docs/visual-parity.md`. Stage 18 must be complete. Resume an existing stage from its log.

## Objective

Prepare the module for release by checking its dependencies, security, accessibility and performance.
Keep the CRM's global libraries outside the theme installation process.

## Tasks

1. Check official sources for current versions, licenses and known issues in the module's Vue, Vite,
   UI, icon and font dependencies. Update compatible versions, pin the lockfile, rebuild, rerun
   affected checks and retain license notices. Do not force a major upgrade solely to clear npm audit.
2. Map the host's global libraries, including jQuery, Bootstrap, Select2, jQuery UI and their
   extensions. Describe a possible future migration and the APIs that block it. Keep that migration
   outside the ModernUI lifecycle. New components must work without second global instances.
3. Review all PHP actions/views for authorization, administrator privileges, ownership of personal
   settings, CSRF protection on changes, validation, errors that preserve confidentiality,
   parameterized SQL, label escaping and protection against arbitrary code execution. Use separate
   requests to verify logo upload, import and path traversal protections.
4. Check configuration/menu caching across users, roles and languages and after permissions change.
   User A must receive only their own menu, data and preferences. Keep hidden fields/modules out
   of the DOM, configuration API, preview and import.
5. Work within the host's current CSP, without weakening it, using eval or relying on a CDN.
   Measure bundle size, request count, time until the interface is usable and navigation delays
   relative to the view without the theme. Set justified budgets and address material regressions.
   Take these measurements in PACKAGE mode, outside watcher builds.
6. Run 30–50 transitions between lists, records and settings, opening/closing modals and repeating
   AJAX refreshes. Check for accumulating subscriptions, requests, DOM nodes and noticeable memory
   growth.
7. Verify keyboard focus order, Escape, dropdowns, alternatives to drag and drop, save and cancel.
   Check contrast, ARIA/labels, reduced motion, 200% zoom, RU/EN/DE, widths of 1440/1024/768/412,
   and reachability of every button.
8. Check recovery when a JS chunk or CSS fails to load, configuration returns 403/500, settings are
   corrupt, an optional adapter is absent or the session expires. The standard interface, recovery
   and administrative settings must still be reachable.
9. Verify RU/EN/DE dictionary keys, parameters, plural forms, the UI library's locale, translation
   coverage of module strings, the English fallback and caching between users. Check full German
   strings for overflow in buttons.
10. Verify read-only mounts in each PHP-FPM namespace (`task crm:status`). A development server,
    if used, must not be exposed externally. The build and watcher write only inside the theme
    repository, development settings stay outside the ZIP, `crm:link`/`crm:unlink` can be repeated,
    and the CRM's `git status` stays clean of theme changes.
11. Rebuild the ZIP and run the affected PACKAGE scenarios on both environment types. Record actual
    measurements and limitations, distinguishing ModernUI issues from host defects.
12. After the fixes, repeat the stage 18 visual checks. A contrast fix, UI library update or bundle
    reduction does not authorize a silent change of font, palette or geometry. Scope necessary
    accessibility changes locally and record them under `visual-parity.md`. Include the new memory
    test cycle: list → overlay → edit → related data → close → Back/Forward.
13. Test at least Chromium, Firefox and WebKit on the clean instance. Record actual versions, the
    supported range and differences. Record a required but unavailable browser as an outstanding
    check. Do not automatically refresh accepted screenshots after a dependency update.

## Completion criteria

- No known, unresolved module issue allows a permissions or CSRF bypass or code execution through
  settings, imports or uploads.
- The module works with the CRM's global dependencies and security protections in place.
- Actual checks cover resources, accessibility, repeated transitions and recovery.
- dependencies.md and verification.md describe the build actually tested.
- Verify all three languages against `I18N.md`, confirm DEV isolation and check PACKAGE contents.
- Preserve the appearance accepted in stage 18. Any new deviation has evidence and a recorded decision.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 19: COMPLETE” or
“ModernUI 19: INCOMPLETE — run this prompt again”.
