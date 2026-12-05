# ModernUI 08 — Other screens and third-party modules

Working directory: the root of this repository. Read `PRIVATE.md` (if present), `AGENTS.md`,
`docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, compatibility.md and the scenarios.
The development instance's module list and required matrix are in `PRIVATE.md`.
Prerequisite: stage 07 is complete. If this stage has already started, resume from the journal.

## Task

Close interface gaps beyond standard lists and forms, and test extensions. The base package must
remain portable. An adaptation for a particular CRM must remain optional.

## Steps

1. Cover the native Dashboard/Home, Calendar/Events/Tasks, Reports, Documents, user/role/field/workflow
   settings and other screens used in the matrix. Preserve complex widgets and their behavior when styling them.
2. Check modals, selection popups, upload/export, editors, printing, calendar drag and drop and chart settings.
   The theme must preserve the contents of PDFs and exports. Styles for the authenticated interface must not
   leak into public web forms, the portal, mobile applications, the installer or the login page.
3. Provide an adapter registry that checks for module presence, version and DOM capabilities. An adapter
   loads only when its module is installed. Leave extension files intact. A missing class, table or field
   must lead to the standard screen without an error.
4. On the development instance, check enabled third-party extensions (VTExperts, ITS4You, CRMTiger,
   SalesPlatform, etc.) and critical custom modules from the required matrix in `PRIVATE.md`, including
   orders, documents and PDFs, signatures and related blocks. Leave disabled modules disabled.
5. Original adapter code for widely used public extensions may ship in the package if it contains no
   commercial source code from those extensions and does not require their installation. Keep a particular
   CRM's fields, roles, business tables and custom modules in a separate optional profile/package,
   documented in `PRIVATE.md` and excluded from the base ZIP and public documents.
6. Record the outcome for each screen: full new view, compatible styling, or standard view with working
   navigation. Keep primary native screens and required development scenarios in the matrix even if they fail.
7. On the clean instance, install, disable and uninstall an unfamiliar test module after installing
   ModernUI. Check that it is accessible according to permissions and that the menu updates.
8. Iterate in DEV on the development instance. Rebuild the ZIP and test both instances in PACKAGE,
   with and without optional adapters. Update compatibility.md with exact public extension versions,
   scenarios and results. Keep findings about custom modules specific to a particular CRM in `PRIVATE.md`.
9. Provide RU/EN/DE for the adapters' own text and dialogs. Obtain field and module names from the CRM.
   Do not add language files to the CRM repository. Run `task privacy`.

## Acceptance criteria

- Primary workflows present a consistent interface and retain their actions.
- The required development matrix has been checked. Third-party source code and CRM-specific dependencies
  are absent from the universal package and public files.
- The unfamiliar module and a missing adapter are handled without errors.
- State all limitations precisely. Do not promise compatibility with arbitrary unknown code.

Finish as described in `docs/COMMON.md`. Final line: ModernUI 08: COMPLETE or INCOMPLETE.
