# ModernUI 20 — Full regression and module lifecycle

**Completed on 2026-11-14.** This is the original stage 20 assignment, added on 2026-11-06.
The follow-up, `20-quality-fixes-and-closure.md`, dated 2026-11-13, resolved performance defects
and memory leaks found during verification. Both assignments belong to the same completed stage.
There is no need to rerun it. See the [final report](../regression-lifecycle.md) for results and subsequent fixes.

Working directory: the root of this repository. Read `PRIVATE.md` (if present), `AGENTS.md`,
`docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, compatibility.md,
environments.md, verification.md and `docs/visual-parity.md`.
Prerequisite: stage 19 is complete. If this stage has already started, resume from the journal.

## Task

Demonstrate that the interface works and the installation is portable. Fix defects found in ModernUI
and repeat affected scenarios until they meet the acceptance criteria.

## Steps

1. Record the candidate version and ZIP SHA-256, source SHA and versions of both instances (keep the
   development CRM SHA in `PRIVATE.md`). Test the installed archive in PACKAGE with source links removed.
   Check the package contents and compare core files before and after installation.
2. On the clean instance, test with admin and restricted users: menu, settings, lists, records, CRUD,
   quick forms, relationships, inventory, calendar, reports, documents, administration settings and a
   test custom module. Test installation at the web root and in a subdirectory.
3. On the development instance in PACKAGE, use the CRM acceptance tool (see `PRIVATE.md`, leave its code
   intact) and the required role matrix: dynamic fields, third-party buttons, critical business scenarios,
   related lists, PDFs and signatures. Compare with the SAME instance state with the theme disabled.
   Use synthetic records.
4. With test data, exercise install → enable for one user → configure → disable → enable → upgrade from
   the previous package → uninstall → reinstall. Upgrade from the real 0.6.0 ZIP to the candidate and check
   every settings scope, personal language, favorites and menu rules. If the schema has changed, run the
   migration and verify a second, idempotent run. Do not invent a migration solely to test one.
5. Check repeated migration/registration, an incompatible host version, a name collision, a missing asset,
   a failed migration and an interrupted update. Demonstrate recovery to the standard interface. Replacing
   older files does not establish a database rollback. Test the separate recovery procedure.
6. After disable/uninstall, check as an ordinary user for requests to removed endpoints and dangling global
   links. Other modules' settings, menus and records must survive. Update preserves theme/menu/user
   preferences. Uninstall must match the documented policy.
7. Export configuration from the development instance to the clean instance and back. Cover missing modules
   and roles and new module IDs. Check that permissions and personal data are not inadvertently transferred.
8. Run frontend build/checks, both PHP versions (8.1 and 8.5), security scenarios, browser console checks,
   screenshots, performance budgets and accessibility checks. Retain the criteria and explain any excluded
   failing module concretely.
9. Produce a single report with package version, environment, role, scenario, result and artifact link.
   List pre-existing host defects and ModernUI regressions separately. Anonymize the public report. Keep
   CRM-specific module results, secrets and customer data in `PRIVATE.md` and the private directory.
10. Verify RU/EN/DE for the module's pages, settings and dialogs, language selection, fallback,
    localized menu labels and JSON transfer. The theme language must preserve CRM field formats and values.
11. Verify DEV separately: `task crm:link` → PHP/Smarty/Vue/CSS/translation edits → result on the development
    instance → synthetic record → `task crm:unlink` → `task crm:link`. Show that the theme has left
    `git status` and tracked CRM files unchanged and that database changes are limited to ModernUI and
    scenario records. Exercise both this route and ZIP installation. Leave DEV linked. Run `task privacy`.
12. Repeat V01–V12 on the same ZIP hash for the default profile, upgraded profile, new user, admin/restricted,
    list/overlay/direct Detail/Edit and system settings. Report V and F in separate columns. A classification
    of `full`/`islands` does not establish a V pass. A fix requires a new build and a repeat of the affected
    checks. Never combine different archives into a single PASS.
13. Check public GitHub Actions: required build, tests, privacy and visual regression on a clean synthetic
    instance must run on the revision under test. Identify local runs as local and push only with the user's
    authorization. If hosted CI has not run for the new SHA, report that limitation. A previous green run
    is evidence for its original SHA, and the absence of a new hosted run does not authorize publication.

## Acceptance criteria

- Required scenarios pass on clean and development instances, with no unexplained changes in data,
  calculations, permissions or functions.
- Real packages demonstrate the lifecycle and settings upgrade. Core files remain unchanged.
- RU/EN/DE, immediate DEV updates and non-interference with CRM Git are verified independently of PACKAGE.
- State all limitations precisely. A missing required instance, role or scenario means INCOMPLETE even if
  the build and screenshots look good.
- Stage 18 visual acceptance survives the upgrade and holds on the final candidate. Both V/F results identify the ZIP.

Finish as described in `docs/COMMON.md`. Do not start the next stage. Final line:
“ModernUI 20: COMPLETE” or “ModernUI 20: INCOMPLETE — run this prompt again”.
