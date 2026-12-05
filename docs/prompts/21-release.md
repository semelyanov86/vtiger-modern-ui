# ModernUI 21 — Release ZIP and working interface

Working directory: the root of this repository. Read `PRIVATE.md` (if present), `AGENTS.md`,
`docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/visual-parity.md`,
the stage 18–20 reports and compatibility.md.
Prerequisite: stage 20 is complete. Leave production servers alone. Do not publish or push anything.
If this stage has already started, resume from the journal.

## Task

Deliver the finished, verified module: an installable ZIP, source code, instructions, a working new
interface and settings in RU/EN/DE, and a working development environment on the development instance.
A source directory or successful dev build alone does not meet these requirements.

## Steps

1. Record the release version. From a clean temporary directory with the lockfile, build
   `ModernUI-<version>.zip` and `ModernUI-source-<version>.zip` in `dist/`. Include build instructions
   in the source archive. The installable archive contains production assets, PHP, module templates,
   translations and notices.
2. Check archives against the allowlist. Exclude `.env`, `PRIVATE.md`, `USAGE.md`, credentials, customer
   data/screenshots, node_modules, `.local/`, runtime/volumes, the full Vtiger tree, commercial modules
   and installation-specific dependencies. Include development scripts in the source archive without
   private data. Exclude development endpoints/URLs from the installable ZIP. Check `task privacy` and
   inspect Git history for private information. Save SHA-256 digests and a file report. Rebuilding must
   produce the same runtime. Normalize ZIP metadata differences or explain them precisely.
3. Provision ONE MORE fresh official Vtiger 8.4 with a new database (stage 03 commands, new volume).
   Use an instance with no previous ModernUI install, manually created tables, dump or development-instance patches.
4. Import the release ZIP through Module Manager as a regular administrator. Once the CRM is ready, install
   the module through the UI without npm/Phinx/Composer/CLI. Check enablement, styling, the menu editor,
   Save, personal preferences, import/export, standard view, disable and a short CRUD scenario in RU/EN/DE.
   The module must run without access to a CDN or cloud CRM.
5. Install that same final ZIP on the development instance in PACKAGE (`task crm:unlink`, import through
   Module Manager). Test the scenarios and the return to the standard view. Do not install on other
   Vtiger versions or on servers excluded by `PRIVATE.md`. Leave CRM Git untouched.
6. Restore DEV: `task crm:link -- --force` using the source of the exact verified version and, if needed,
   `task crm:update`. Check the watcher, link, order list/record/form, settings and three languages.
   Enable the theme for the test user only in the instance database. Record the login (omit the password
   from the report) and the `task crm:status` / `task crm:unlink` commands.
7. Provide clear instructions in `docs/release.md` and `README.md`: supported/tested versions, ZIP download,
   enablement, theme/menu setup, personal preferences, upgrading with settings preserved, disable/uninstall,
   backing up module settings/files, recovery from JS/upgrade failure, the developer build, languages and
   translation scope, DEV (link/unlink/status/watch, mount map, switching instances through `.env`),
   limitations and the matrix of verified public extensions.
8. If a particular CRM needs an optional profile/adapter, distribute it separately and describe it in
   `PRIVATE.md`. Demonstrate that the base ZIP works on the clean instance without it.
9. Update final statuses and the journal (anonymize public information and keep private details in
   `PRIVATE.md`). Before replying, verify that the named files exist and their hashes match, and check the
   real settings/recovery URLs and availability of the local UI.
10. Verify the theme has its own Git repository. Keep CRM code and private data out of its history and
    archives, leave CRM Git unchanged, and exercise all translations from the ZIP with no source links.
11. Visually verify V01–V12 using the release ZIP on both the fresh and development instances: header,
    menu, lists, cloud-style record/form, system settings and theme settings. Compare with stage 18's
    accepted result and links to the cloud reference. “Compatibility with the old interface” is not
    grounds to dismiss remaining visual defects. Keep private screenshots out of the archives. Use
    only the clean synthetic instance for public illustrations.

## Acceptance criteria

- The final ZIP has actually installed on both a fresh official Vtiger 8.4 and the development instance.
- Source, a reproducible build, exact versions, SHA-256 and documentation are available.
- DEV works on the development instance with fast source updates. The interface and theme settings are
  translated into RU/EN/DE. PACKAGE has been verified separately.
- CRM Git and production servers remain untouched. Files intended for publication contain no private data.
- All required stages are complete, no placeholders remain and there are no known blocking regressions.
- V and F both pass for the final ZIP. List each permitted visual difference explicitly instead of
  hiding it behind a general caveat about v7.

In the reply, include archive paths, instructions, settings and development-instance URLs, link/unlink/status/watch
commands, a summary of checks and languages and precise compatibility limits. Do not promise compatibility
with arbitrary unknown extensions. Finish as described in `docs/COMMON.md`.
Final line: “ModernUI 21: COMPLETE” or
“ModernUI 21: INCOMPLETE — run this prompt again”.
