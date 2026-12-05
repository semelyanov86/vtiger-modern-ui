# ModernUI 06 — Navigation and working list views

Work from the root of this repository. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, architecture.md, design.md, settings.md and compatibility.md. Prerequisite: stage 05 is complete. Resume from the journal if this stage is underway.

## Objective

Build working navigation and list views on the theme foundation. Menu settings must control real navigation and existing list functions must remain usable.

## Tasks

1. Implement the shell described in design.md: header, section switching, menu, favorites, module search, compact state and narrow-screen behavior. Use the current instance’s data and the user’s permissions. Keep installation-specific module lists, domains and IDs out of the code.
2. Preserve global search, quick create, profile, sign-out, settings, native notifications and extension controls actually present in the CRM. Use native behavior. Do not invent Cloud features. On the development instance, check header elements in the required matrix (`PRIVATE.md`) and third-party HEADERSCRIPT/HEADERLINK registrations.
3. The menu must leave incompatible routes to the native interface. Verify back/forward, open in a new tab, deep links, reload and subdirectory paths. Keep native navigation independent of an SPA router.
4. Cover lists in Leads/Contacts/Accounts, SalesOrder and the custom test module: title, action bar, filters, search, table, sorting, pagination, row selection, bulk actions, loading, empty state and errors.
5. Preserve the existing table and its events wherever modules depend on them. Keep a single selection and filter state. Replacing server-generated table HTML with Vue requires evidence that every contract is preserved.
6. Check ListviewColors/VGS and custom fields, links and colors. The actions menu and checkboxes must work after searches, filter changes and AJAX reloads. Preserve context and avoid duplicate requests or handlers.
7. Test filter → sort → select multiple rows → action → return to list, search → record → back, and the record-picker popup. Perform bulk changes only on synthetic data.
8. Test on both the clean and development instances with restricted roles, RU/EN/DE, long German/Russian names and narrow viewports. Iterate in DEV on the development instance. Test the ZIP in PACKAGE on both (`task crm:unlink` on the development instance, then restore DEV). Store screenshots containing customer data only in the private directory from `PRIVATE.md` and record results in verification.md.

## Completion criteria

- Users can navigate and operate lists without relying on hidden legacy buttons.
- Existing actions remain available according to permissions. Extension controls are accessible.
- Menu settings take effect and the menu handles newly added and removed modules.
- Search, filters, selection and navigation were verified across repeated AJAX navigation.
- Navigation/list text and accessibility labels owned by the theme are translated into RU/EN/DE.

Close the stage according to `docs/COMMON.md`. Final line: ModernUI 06: COMPLETE or INCOMPLETE.
