# ModernUI 03 — Clean Vtiger 8.4, ZIP installation and the development loop

Work from the root of this repository. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, architecture.md and compatibility.md. Prerequisites: stage 02 is complete, the ZIP has been built and the module is registered on the development instance. Resume from the journal if this stage is underway.

## Objective

Set up a separate, fresh installation of official Vtiger 8.4 (the clean instance) and demonstrate ZIP installation through its native Module Manager. Test the same ZIP on the development instance with its sources unmounted. Capture baseline behavior with the theme absent. Verify the edit-to-visible-result development loop for each file type.

## Tasks

1. Use `task crm:status` to check the instance, version, mounts and registration. Record the CRM’s `git status` as the baseline for detecting unintended changes.
2. Build the clean instance according to `DEVELOPMENT.md`. Use a Docker project in `dev/` with pinned images, official release 8.4.0 or tag `8.4.0` with its checksum/SHA recorded, a new empty database, the native installer, PHP 8.1 (and 8.5 if feasible), a dedicated address and a mail catcher. Exclude development-instance dumps and patches, `src/` mounts, the watcher and Vite. Document up/down/status/reset in `Taskfile.yml` and `README.md`. Keep data in dedicated volumes and secrets in `.env` outside Git.
3. Create synthetic data and roles on the clean instance: an administrator and a user with restricted modules, records and fields. Add a simple custom test entity module through the native mechanism to establish that ModernUI has no hardcoded module-name allowlist.
4. Capture the baseline without the theme on both instances. Cover sign-in, menu, Accounts/Contacts/Leads, SalesOrder and line items, related lists, calendar/reports, settings and forbidden URLs. Record pre-existing system errors (known development-instance errors are in `PRIVATE.md`) and hash the clean instance’s core files.
5. Import the stage 02 ZIP into the clean instance using Settings → Module Manager → Import. Use the native installation without manual unpacking or post-install database repairs. Verify settings, enabling for one user, isolation from a second user, disable/enable and standard view. Check core hashes and the absence of stray global links.
6. Run PACKAGE on the development instance: `task crm:unlink` → import the same ZIP through Module Manager as an update to the registered module (or after a native uninstall if necessary) → verify → return to DEV with `task crm:link -- --force`. Check PACKAGE for source stubs, mounts and dev URLs.
7. Fix defects in the ModernUI source, rebuild the ZIP and repeat native installation. Keep the clean Vtiger core free of workarounds.
8. Prove the development loop with four actual temporary edits: PHP, Smarty, Vue/CSS through the watcher, and a translation. Each must appear after reload without copying files or reinstalling the ZIP. Record the time taken. Exercise a watcher compilation failure and recovery, then revert the temporary edits.
9. Verify isolation. CRM `git status` must match the baseline, mounted directories must be read-only in the PHP-FPM namespace, scenario records must be confined to the instance database, and module-related database changes must be limited to ModernUI registrations and tables.
10. Prepare independent Playwright scenarios in `tests/` for the clean and development instances, with URLs, roles, languages and test data configured through `.env`. Keep passwords out of Git. Verify RU/EN/DE module text and the English fallback on clean `en_us`.
11. Write anonymized entries in environments.md (commands, mount map, modes, source of 8.4.0 and its SHA) and verification.md (checks actually completed). Keep instance addresses, paths and the CRM SHA in `PRIVATE.md`. Leave the development instance mounted and operational in DEV. Run `task privacy`.

## Completion criteria

- A fresh official CRM uses a new database and there is evidence of a real ZIP import.
- The same ZIP was tested on the unmounted development instance, then DEV was restored.
- PHP/Smarty/Vue/CSS/translation changes are immediately visible on the development instance and leave the CRM Git state intact.
- The foundation works for an administrator and an ordinary user. Disabling restores the original interface without changing the core.
- Both instances are reproducible and safe for write scenarios. Only completed checks appear in verification.md. A copy of the development instance cannot stand in for a clean install, and mounting sources cannot establish a successful ZIP import.

Close the stage according to `docs/COMMON.md`. Final line: ModernUI 03: COMPLETE or INCOMPLETE.
