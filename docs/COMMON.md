# Common requirements for ModernUI stage prompts

This file applies to every Claude Code or Codex session. The user wants a working new interface delivered as a standalone, portable Vtiger 8.4 module, including theme and menu settings. Vue 3 and a Vite build are part of the project. The theme supports Russian, English and German. This repository contains the source. Changes can be checked immediately on the development instance (`.env`, `DEVELOPMENT.md`). Vtiger Cloud supplies the visual reference. The particular instance is identified in `PRIVATE.md`. From stage 09 onward, `visual-parity.md` and `ui-audit.md` are required. Visual parity covers composition and how screens open. The geometry constraints in the original stages 01–08 no longer define the target.

Bare documentation filenames in the stage prompts (architecture.md, design.md, settings.md, compatibility.md, environments.md, verification.md, dependencies.md and release.md) refer to this repository’s `docs/` directory. Module code belongs in `src/`, Vue in `frontend/`, packaging in `packaging/`, environment tooling in `dev/`, tests in `tests/` and releases in `dist/`. `DEVELOPMENT.md` and `I18N.md` apply alongside this file.

## Public and private information

This repository is public. Keep information specific to an installation, company, test environment or developer’s machine exclusively in `PRIVATE.md` (listed in `.gitignore`), `.env`, `USAGE.md` or `.local/`. This also applies to the stage documents (environments.md, verification.md, compatibility.md and the `PLAN.md` journal). Use descriptions such as “development instance”, “clean instance” and “required development-instance matrix” there. Put actual addresses, paths, private repository SHAs, custom module and field names, and their results in `PRIVATE.md`. Public third-party extensions may be named. Run `task privacy` before ending a session.

## Starting a session and keeping it in scope

1. Work from this repository’s root. Read `PRIVATE.md` if present, `AGENTS.md`, this file, `docs/PLAN.md` (status and journal), `docs/DEVELOPMENT.md`, `docs/I18N.md`, the current stage prompt and the documents it names. `docs/RESEARCH.md` records the initial observations. Check them against the code. Look up relevant knowledge in the agents’ shared memory (`shared-memory`, `AGENTS.md` §8) and check that against the code as well.
2. The theme has its own repository and `.git` directory, independent of any CRM worktree, clone, submodule or remote. Do not guess a remote or create an external repository. Commit and push only on an explicit request.
3. Use the development instance identified in `.env` for verification. Record the CRM version reported by `task crm:status` in each verification entry. Keep its branch and SHA in `PRIVATE.md`.
4. Check `git status` in both projects and preserve other people’s changes. In the development instance’s CRM repository, do not switch branches, commit, reset, stash, merge, change tracked files, configuration or `.env`, or create migrations. Permitted CRM operations are those performed by `task crm:*` (mounting ModernUI paths, managing the Git exclusion block and clearing `templates_c`), importing the ModernUI ZIP through Module Manager, and running the module lifecycle against the instance database (`DEVELOPMENT.md`).
5. Carry out only the assigned stage. An implementation task requires a working, verified result. A plan or mockup alone does not complete it.
6. Make routine technical decisions independently and record the reasons. The planned, local, reversible operations do not require a new permission request. Identify unavailable instances, permissions and tools. Report a check as passed only after running it.
7. Never use servers listed as off-limits in `PRIVATE.md` (production, staging and others). CRM commands that recreate its database, stop services or run its migrations require the user’s request.
8. The development database may contain personal data. Before writing to it, verify that integrations are disabled and email reaches a mail catcher. Replacing SMTP alone leaves telephony, business systems, messaging and webhooks active. Use synthetic records and delete only your own. Keep dumps and screenshots containing customer data only in the private directory identified in `PRIVATE.md`. Keep CRM code, its database dump, vendor dependencies, secrets, attachments and third-party commercial modules out of the theme repository.
9. For interactive exploration of Cloud, use Playwriter and the user’s Chrome after reading the Playwriter skill. Never print cookies, tokens or passwords. Use synthetic records, avoid email and notifications to other people, and leave other people’s tabs open.
10. Use a separate Playwright context for automated scenarios. Leave the user’s personal Chrome settings alone and keep bulk audits out of that browser session.

## Architecture deliverables

- Build ModernUI as a standalone extension module installable through the native ZIP importer. Keep its source, frontend, build tooling and tests in this repository. The `src/` tree mirrors the target paths created by import (`DEVELOPMENT.md`). Keep any structural changes in sync with `dev/crm-mounts.txt`.
- Exclude modified copies of core files, other modules and shared templates owned by others from the package. The installer must not patch Header.tpl, Viewer.php, index.php, the CRM’s Composer setup or global JS/CSS. Verify this against a file list and hashes.
- Use verified vtlib extension points. HEADERSCRIPT/HEADERCSS and lifecycle hooks are candidates. Establish the actual load order, conditions and permissions on a clean 8.4 installation.
- Mount Vue components only in containers owned by ModernUI. Do not mount Vue on body, `#page` or existing forms and tables managed by jQuery. Do not rebuild or clone them with innerHTML for styling.
- Existing PHP logic, sessions, access checks, CSRF, validators, workflows and save handlers govern behavior. New server actions use native authorization. Preserve custom operations instead of substituting a generic CRUD API.
- Keep elements added by extensions accessible in the header and menu. A hidden duplicate of the former toolbar does not preserve its functionality.
- Do not use an iframe or a standalone SPA on another origin as the main integration mechanism. Recreating the Cloud product’s business features is outside the requirement.
- New pages or components may use an existing Vue library with a suitable license. Choose one after checking its size, CSS isolation, keyboard support and RU/EN/DE coverage. Pin the version and commit the lockfile. Build a custom component library only if needed.
- The running module must not write to its own code directories. They are read-only in DEV and may also be read-only on the recipient’s server. Store uploads, such as a logo, in Vtiger’s native user-data directories.

## Development mode

- Keep DEV and PACKAGE separate as defined in `DEVELOPMENT.md`. In DEV, mount the source on the development instance (`task crm:link`). A reload picks up PHP, Smarty and translation changes. Vue and CSS become available after the automatic rebuild. Support this loop without requiring manual copies or ZIP reinstallation for each change.
- Apply manifest, link, table and schema-version changes through the native lifecycle (`task crm:install` / `task crm:update`), without manual SQL.
- PACKAGE runs independently of the source checkout, the Vite dev server and mounts pointing to the theme directory. Only a ZIP import establishes installation portability.

## Portability and database

- Target Vtiger Open Source 8.4 with the standard v7 layout. Claims about 7.x/9.x, SaaS, arbitrary core modifications or additional PHP/database combinations require verification.
- The package must support both the minimum PHP version for official 8.4 (8.1 according to composer.json at tag 8.4.0) and PHP 8.5. Record the PHP/database combinations actually tested. Use older environments only as isolated test targets.
- Do not require Phinx, a particular installation’s `.env`, fixes beyond stock 8.4, custom CRM tables, fixed tabid/roleid/userid values, `cf_*` fields, or instance-specific absolute paths or domains.
- Implement idempotent settings and schema migrations inside the package, invoked by vtlib on install/update. Do not substitute ad hoc manual SQL. The native lifecycle runs the same migrations during ZIP import and `task crm:install/update`. Keep theme migrations out of the CRM repository. Do not hand-edit the database after import.
- Package migrations may change only the module’s own tables and its vtlib/menu registrations. Preserve CRM business tables and permissions. Match the installation’s database collation for module tables (for example `utf8mb4_general_ci`) and verify the supported schema on a clean instance separately.
- Persist settings on the server. Distinguish defaults, global settings, role settings and personal preferences. Specify precedence and permitted overrides. Obtain the user ID from the session and never trust a client-supplied field for it.
- Preserve settings across disable and update. For uninstall, document which module-owned data is removed or retained and whether it can be exported. Remove active global links to PHP/JS files that will be deleted.
- Version and migrate the module’s settings schema. A failed or interrupted update must leave the CRM interface usable.

## Settings and menu

Provide both a global administration page in CRM settings and personal preferences.

- Support enabling the theme, selecting the standard view, piloting by user/role and excluding screens.
- Provide primary color, backgrounds/panels, density and text size within a safe range. Use the native organization logo/name by default and keep custom branding values separate.
- Support navigation order, groups, labels, icons from an approved set, hiding items, favorites and a compact state. Provide buttons and keyboard operations alongside drag and drop.
- Always keep a route back to settings or the standard view. Discover newly installed modules automatically and handle removed modules gracefully.
- Filter the final menu by the current user’s server-side Vtiger permissions. Hiding an entry affects presentation only. Menu changes do not alter profiles or roles or grant access.
- Provide a preview that does not save changes for everyone, cancellation, save, reset and versioned JSON import/export. Transfers between CRM installations must work across different numerical IDs. Handle unknown modules and roles explicitly while preserving existing settings.
- Do not provide fields for arbitrary JS, PHP, HTML or executable CSS. Validate colors, dimensions, labels, icons, routes and uploads. Keep secrets and CRM record contents out of the theme JSON.
- A preview must not impersonate another user or expose their data.

## Internationalization

- Implement Russian, English and German throughout, as specified in `I18N.md`. This includes Vue, PHP/Smarty, errors, confirmations, hints, empty states, settings and accessibility labels.
- Explicitly map Vtiger `ru_ru`/`en_us`/`de_de` to frontend locales and use English as the fallback. By default, follow the CRM user’s language, while allowing a personal theme-language choice. Test the German theme strings even on a clean CRM without the German core language pack.
- Preserve core and extension translations, business values and CRM language preferences. Date, number and currency formats follow the user’s native settings.
- Custom menu group and item labels support RU/EN/DE variants and an explicit fallback. Settings and JSON export preserve the translation map. System labels come from the CRM.
- Automatically verify key, parameter and plural-form coverage. Review wording and the interface in all three languages. Placeholder translations do not count as language support.

## Design and compatibility

- Reproduce the visual language of Vtiger Cloud, including spacing, typography, surfaces, buttons, tables, forms and navigation. Use the working interface as the reference. Keep commercial source code out of the module and limit the scope to the required features.
- Cloud app.css carries a commercial license. Do not include it or commercial bundles in the package. Use official releases of open-source dependencies and retain their licenses.
- Scope CSS to the explicit active-theme marker and to ModernUI components. Do not add a global reset/preflight, replace `window.$`/jQuery/Vue or install a second global Bootstrap.
- Preserve IDs, names, data attributes, DOM relationships and events used by extensions. Handle AJAX/PJAX, reloaded blocks, initialization/disposal, listener cleanup, modals and popovers outside the Vue root.
- Preserving behavior allows the layout to change. CSS layout and adapters operating on the original nodes are permitted under the testable contract in `visual-parity.md`, starting with the stage 09 prototype. The prohibition on cloning jQuery forms still applies. A generic reference to v7 does not justify keeping the old header, toolbar or record presentation.
- Preserve meaningful status colors and extension row colors unless a specific rule applies. CSS must not reveal hidden or inaccessible fields. Preserve form values and submission order.
- Give an unknown module safe styling or the standard view. Keep it functional when a visual match cannot be achieved safely. Run the complete required development-instance matrix (`PRIVATE.md`).
- Test Cyrillic, Latin, German ä/ö/ü/ß, long labels, dates/numbers/currencies, keyboard control, focus, 200% zoom and widths of 1440/1024/768/412.
- Use clear labels on user-facing screens. Keep build and adapter terminology out of everyday CRM tasks.

## Build, activation and recovery

- Include the production Vue build, CSS, icons/fonts and required PHP files in the ZIP. Runtime must be independent of CDNs and Cloud CRM. Only developers need npm/Vite.
- HEADERSCRIPT emits `text/javascript` by default. Loading an ES module bundle through it requires a verified loader. Check the build format, dynamic import, manifest, cache busting and base URL, including installation in a subdirectory such as `/vtigercrm/`.
- On first install the theme is globally disabled. An administrator can enable it for themselves and then for others. The standard view remains available while the package is installed.
- Blocked JavaScript, configuration errors, HTTP 403/500, an unavailable chunk or an incompatible screen must leave a working page. Set the active-theme marker only after preparation succeeds. Keep the original elements accessible on failure.
- Provide a tested way to open the standard interface or settings even when Vue fails. This route must enforce Vtiger authentication, CSRF and permissions.

## Verification and completion

- Use two independent environments: a fresh official 8.4 installation with synthetic data and the development instance. Keep development patches, migrations and database dumps out of the clean instance.
- Prove installation by importing the real ZIP through the native mechanism in PACKAGE mode. Mounting the sources provides a fast development loop but does not test the package. Manual file or database fixes after import invalidate that check.
- “Install the ZIP on both instances” means two PACKAGE runs as described in `DEVELOPMENT.md`: one on the clean instance and one on the development instance after `task crm:unlink`. Never import over mounted sources.
- Verify isolation: the theme must leave tracked files, configuration and Git state in the CRM intact. Database changes in the instance must be limited to ModernUI registrations and tables and the scenarios’ synthetic records.
- Compare behavior against the same CRM with ModernUI disabled. Use appropriate scenarios for the build, PHP, browser errors, persisted values, permissions, calculations and documents. Distinguish existing instance defects from theme regressions (known instance defects are recorded in `PRIVATE.md`).
- Compare appearance independently with Cloud according to `visual-parity.md`. An interface stage requires both V=PASS and F=PASS within its scope, with paired screenshots/measurements and real workflows. Runtime `full`/`islands`, an error-free run and the implementation’s own baseline are insufficient evidence for V.
- Run the checks relevant to each code stage. Full visual acceptance is stage 18 and the full functional audit is stage 20 (formerly 10). Avoid tests that merely assert the current implementation against itself.
- At the end, update `docs/PLAN.md` with anonymized status, files, artifact versions/hashes, commands, results, outstanding work and decisions. Put private details in the private journal in `PRIVATE.md` and leave other projects’ journals alone. Update long-lived knowledge in the project namespace in `shared-memory` without secrets or personal data. Code and documents remain the source of truth (see `AGENTS.md` §8). Run `task privacy`.
- The final line of the response must be
  “ModernUI NN: COMPLETE” or
  “ModernUI NN: INCOMPLETE — run this prompt again”.
- Use “COMPLETE” only when this stage’s criteria are met. A skipped required installation or verification, a placeholder, a known regression or an unsuccessful `task privacy` check leaves the stage incomplete.
