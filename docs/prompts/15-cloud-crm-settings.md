# ModernUI 15 — CRM system settings

Work from the repository root. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/visual-parity.md`, `docs/ui-audit.md`,
design.md, architecture.md and compatibility.md. Stage 14 must be complete.
Resume an existing stage from its log.

## Objective

Implement V09. Give the settings area its own layout based on the cloud reference, covering both
its home page and individual settings pages. Recoloring the old sidebar alone does not complete
this stage. Stage 16 covers the ModernUI editor in detail.

## Tasks

1. Study Settings Home in the cloud reference and at least Users, Roles, Profiles, Layouts & Fields,
   Picklists, Workflows and Modules. Record the header/return to CRM, search, group grid, navigation
   into a settings page, local navigation and actions. Inspect the interior pages themselves.
   Account for actual feature differences in Open Source. The 2026-11-06 audit found a home page
   without a sidebar, a Users page with dark contextual navigation, and Open Sans typography. This
   cloud template has its own layout and font, distinct from the list workspace and its Poppins font.
2. Match the home page's heading, group and link hierarchy, surfaces, spacing and settings search.
   Display counters only for real data available from the CRM. Omit cloud plan limits, billing
   and SaaS services. Build the catalog from settings accessible in the current CRM, including
   installed extensions. Do not hard-code the reference account's list.
3. Preserve native URLs and administrator authorization. Search available entries by localized label
   and keep hidden settings out of results. Users must be able to return to the CRM and navigate
   between settings through visible controls.
4. Give internal pages a consistent header, contextual navigation, tables, forms, buttons and
   dialogs. Compare separate pairs for Users/Roles/Profiles/Fields/Picklists/Workflows/Module
   Manager. Preserve drag and drop, nested trees, wizards, bulk actions and modals, along with
   native business logic and third-party entries.
5. Use an independent shell and verified adapters/styles, with explicit route coverage and recovery
   after JS failure. Avoid full copies of core templates and static catalogs. An unfamiliar
   extension settings page must remain usable.
6. Test real changes on the clean instance using synthetic objects. Create and edit a test
   user/role, a field, a picklist value and a simple workflow that sends no messages externally.
   Verify the effect and remove only the objects created, using native controls. On the development
   instance, keep existing roles, profiles and workflows intact. Exercise navigation, action
   availability and the safe scenarios in the required matrix.
7. Check RU/EN/DE, search returning no results, a restricted user, long labels, keyboard access,
   widths and zoom. Distinguish core translation limitations from untranslated ModernUI strings.
8. Verify V09/F and PACKAGE on both environment types. Record existing host errors separately.
   Update design, compatibility and verification, return to DEV and run the privacy check.

## Completion criteria

- Settings Home is recognizable as the cloud-style settings catalog. The old tree, summary and
  shortcuts composition no longer serves as the new theme's landing page.
- The main interior pages are visually consistent and functional. Verify permissions, newly
  installed extension entries and recovery. Omit fabricated SaaS settings.
- Close V09/F with no open P0/P1 issues. Supply screenshots of both the home and interior pages.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 15: COMPLETE” or
“ModernUI 15: INCOMPLETE — run this prompt again”.
