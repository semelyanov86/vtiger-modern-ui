# ModernUI 02 — Installable package, Vue build and development-instance registration

Work from the root of this repository. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/RESEARCH.md` and the stage 01 results (architecture.md, settings.md, dependencies.md and design.md). Prerequisite: stage 01 is complete. Resume from the journal if this stage is underway.

## Objective

Implement the standalone extension module and a real importable ZIP with a production Vue 3 build. Deliver working asset loading, module-owned settings, enable/disable and recovery. Register the module on the development instance through the native lifecycle and run it there from the mounted source. Leave the full interface to later stages.

## Tasks

1. Create `src/`, `frontend/`, `packaging/` and `tests/` following the agreed structure. Mirror the CRM paths in `src/` (`dev/crm-mounts.txt`). Exclude modified copies of Vtiger/Users/Header.tpl/JSResources.tpl from the package. Do not create files in the CRM repository.
2. Implement manifest.xml and the module class with `vtlib_handler`. Make install/update/enable/disable/uninstall idempotent and restrict them to module-owned links and settings. Global registrations must work for restricted users without exposing administrative APIs.
3. Implement versioned configuration storage and migrations inside the package. Repeated calls must not create duplicates, and updates must preserve settings. Keep this independent of Phinx and business tables.
4. Provide a server-rendered settings page with an administrator check, a way to enable the theme for oneself and a return to standard view. Keep recovery accessible if JavaScript fails. The full editor belongs to stage 05.
5. Add Vue 3/Vite, a lockfile, production build, separate loader for `text/javascript` HEADERSCRIPT, manifest and local assets. Preserve `window.jQuery`/`$` and avoid publishing a second global Vue instance. The base URL must work below the site root.
6. Control startup: obtain authorized configuration, check module version and active status, mount a module-owned container, activate CSS, then support unmount and cleanup. A failure must leave the standard interface available.
7. Provide the following commands in `Taskfile.yml`. Names may be refined. Document them in `README.md`, `AGENTS.md` and `DEVELOPMENT.md`.
   - `build`: production build into the mounted `src/…` directory (ignored by Git).
   - `dev` (watch): automatic atomic rebuild for the development instance (`DEVELOPMENT.md`).
   - `package`: build a ZIP from an allowlist in `dist/` with a version and SHA-256. Exclude node_modules, the dev server, the CRM, `.env`, `PRIVATE.md`, test databases, third-party modules and instance settings.
   - `crm:install` / `crm:update`: register/update in the instance database using the same code as Module Manager (`Vtiger_Package` import/update via a CLI wrapper in `dev/`). Sequence: unlink → import → move extracted files to `.local/crm-replaced/` → link. Do not use manual SQL.
   - `lint`: include the minimum PHP 8.1 environment (for example the `php:8.1-cli` Docker image).
8. Record `task crm:status` before the first registration, keeping details in the private journal. Run `task crm:install`, enable the theme for the administrator and check loading, settings, disable and standard view in a browser (Playwright, using the account from `.env`). Check that another user is unaffected and that CRM `git status` stays the same.
9. Verify ZIP paths using the actual 8.4.0 importer. Compare against `PackageImport.php` and import through `crm:install`. Stage 03 performs the full clean-instance installation.
10. Implement the RU/EN/DE i18n foundation described in `I18N.md`: PHP and Vue dictionaries, UI library locales, Vtiger mapping and English fallback. Provide basic settings and errors in all three languages and check keys and parameters.
11. Include meaningful checks of package generation, settings migrations and guards, the frontend build, `task lint`, a ZIP file listing and `task privacy`. Claim verification only for PHP versions actually available.

## Completion criteria

- A real ZIP exists with a recorded version and SHA-256. It contains only module-owned files and redistributable dependencies with their licenses.
- The module is registered on the development instance through the native lifecycle and runs from mounted sources. Reloading picks up PHP changes and rebuilt Vue assets without reinstalling.
- The backend, loader and settings foundation work. Empty methods with TODOs do not fulfil this stage.
- The build is reproducible. A clean installation still has to be verified in stage 03.
- Basic pages and messages are localized into all three languages.

Close the stage according to `docs/COMMON.md`. Final line: ModernUI 02: COMPLETE or INCOMPLETE.
