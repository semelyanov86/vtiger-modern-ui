# ModernUI test environments

Stage 01 designed the test environments. Stage 03 deployed them on 2026-11-01. This document describes the deployed setup.
For DEV mode and linking the source tree, see also `DEVELOPMENT.md`. The development environment's actual addresses,
paths and accounts are recorded only in `PRIVATE.md`/`.env`.

## 1. Environments and modes

| Environment | Mode | Purpose | CRM source | Theme source files | Database |
|---|---|---|---|---|---|
| Development | DEV | Daily development | Local Vtiger 8.4 configured in `.env` | Mounted read-only (`task crm:link`) | Development database. Registration uses `task crm:install/update` |
| Development | PACKAGE | Install the ZIP on the actual CRM | Same installation | **Unlinked** (`task crm:unlink`). The Module Manager installs the ZIP | Same database |
| Clean `c81` | PACKAGE | Portability on a fresh official 8.4.0 installation, PHP 8.1, site root | Official 8.4.0 release archive | ZIP only, installed through the Module Manager | Fresh database with synthetic data |
| Clean `c85` | PACKAGE | Same check on PHP 8.5 in the `/vtigercrm/` subdirectory | Same archive | None | Fresh database with synthetic data |

The clean environment excludes patches, migrations and database dumps from the development environment. Its CRM files are left intact (§2.6).

## 2. Clean environment (`dev/clean/`)

### 2.1. Components

The Docker Compose project is `modernui-clean`. All image references include their digest in `dev/clean/compose.yaml`.

| Service | Image | Contents |
|---|---|---|
| `db` | `mysql:8.4.13@sha256:76f0358884cb92d9a086d24e5671c38048d3fef40f2588703d73eb55392d6b69` | `--sql-mode=NO_ENGINE_SUBSTITUTION` (the installer requires `STRICT_TRANS_TABLES`, `ONLY_FULL_GROUP_BY` and `NO_ZERO_*` to be absent). The `vtiger` account can create `vtiger_*` databases. Volume `db` |
| `web81` | Built from `dev/clean/Dockerfile` using `php:8.1-apache-bookworm@sha256:a935f4a5717427519337269d5d1c89968cc27ab84d1c8d5d7b5363672d800cd5` | PHP 8.1.34, Apache with mod_php and `mod_rewrite`. Extensions include `mysqli`, built-in `imap`, `gd`, `zip` and `intl` plus the supplied `curl`, `mbstring`, `xml`, `simplexml`, `openssl`, `zlib` and OPcache. CRM volume `crm81` mounts at `/var/www/html` |
| `web85` | Same build from `php:8.5-apache-bookworm@sha256:6b401f1bfa88fc9d2ae5c3ff2558f18d0c17c9801718ded725095ea29131f34b` | PHP 8.5.12. PECL provides `imap` 1.0.3, which is external to PHP core as of PHP 8.4. CRM volume `crm85` mounts at `/var/www/html/vtigercrm` |
| `mail` | `axllent/mailpit:v1.31.6@sha256:23fe39e81bde596a918000b3135c0f85dc8bb4c9ea6be274b051143f3e300387` | Mail capture. Both CRM instances use SMTP at `mail:1025` |
| `gateway` | `nginx:alpine@sha256:1d13701a5f9f3fb01aaa88cef2344d65b6b5bf6b7d9fa4cf0dca557a8d7702ba` (1.29.5) | Sole published entry point, bound to `127.0.0.1` |

The images use Debian bookworm because the `imap` extension needs `libc-client`, which trixie lacks. The 8.4.0 installer
recommends the following `php.ini` settings (`dev/clean/php.ini`): `display_errors=Off`, `log_errors=On`,
`error_reporting=E_ALL`, `max_execution_time=0`, `memory_limit=512M` and `output_buffering=4096`.

The ports come from `.env`. `MU_CLEAN_PORT`, `MU_CLEAN85_PORT` and `MU_CLEAN_MAIL_PORT` default to 8481, 8485 and 8425 respectively.

- `c81` serves the CRM at the site root, `http://127.0.0.1:${MU_CLEAN_PORT}/`, with its own `vtiger_c81` database.
- `c85` serves the CRM in a subdirectory, `http://127.0.0.1:${MU_CLEAN85_PORT}/vtigercrm/`, with its own `vtiger_c85` database.
- Mail capture is at `http://127.0.0.1:${MU_CLEAN_MAIL_PORT}/`.

The installer sets each CRM's `site_URL` from the actual address. The gateway forwards the `Host` header.

The web servers, database and mail service use the internal `stand` network (Docker `internal: true`), with the gateway
as the only externally exposed service. This blocks outbound requests from the 8.4.0 core, including installer registration
with the vendor and the extension store in Settings. The browser scenarios also abort requests to addresses outside
the CRM and check for such requests. The installer's analytics pixel was the only one observed and was blocked.

### 2.2. Vtiger 8.4.0 source

The download link on vtiger.com points to the official release archive on SourceForge at
`vtiger CRM 8.4.0/Core Product/vtigercrm8.4.0.tar.gz`.

| | |
|---|---|
| Size | 61,169,856 bytes |
| SHA-256 (pinned in `dev/clean/clean.sh`) | `9f903946e5fe9befa8b91ff96c51518117ca0850b788dee0713b8661d4c500b3` |
| SHA-1 / MD5 | `f2aaef54f56c23ab0d6b13b90a52804ab541166f` / `360f394f5f7ffabc89eaca05b18523f9`, matching the values published by SourceForge |

Comparison with tag `8.4.0` in the official Git repository (`0bb3774e7df04c40bc2cc81b1f910a6b1ae77be2`,
`task clean:verify-source`) found three differences. Only the archive contains `vendor/`. Its `composer.lock` is newer
(Smarty 4.5.5, HTMLPurifier 4.18, Guzzle 7.9.3 and others). Only the tag contains `install-composer-deps.sh`.
A CRM built from `git archive` responds with “Please install composer dependencies.” Stage 01 incorrectly assumed
that the tag included `vendor/`, so the clean environment uses the release archive. The archive is cached in
`.local/clean/`. `MU_CLEAN_TARBALL` can point to a local copy. The SHA-256 check always runs.

### 2.3. CRM installation and synthetic data

1. `task clean:up` builds the images, starts the services and unpacks the archive into empty volumes owned by `www-data`.
   It generates passwords in `.local/clean/secrets.env` (excluded from Git) and scenario settings in `.local/clean/<instance>.env`.
2. `task clean:install` runs the built-in web installer (`module=Install`, steps 1–7) with Playwright
   (`frontend/e2e/tools/install.spec.ts`). It selects `en_us`, “Create new database” and the default currency and format.
   The installer creates the database itself with `CREATE DATABASE … utf8`, resulting in `utf8mb3`/`utf8mb3_general_ci`.
   On first admin login, the scenarios complete the “What would you like to use Vtiger CRM for?” wizard
   (SystemSetup → UserSetup) with all features, `en_us` and UTC. They then enable full PHP logging by copying the
   supplied `config_override.dev.php` to `config_override.php` (E_ALL to `logs/phperr.log`). On its own, the 8.4.0
   `config.php` logs only `E_ERROR` for web requests.
3. `task clean:seed` runs `dev/clean/tools/seed.php` in the container. It uses the native sharing, profile, role,
   user and outgoing mail models and the `vtws_create` web service, without custom SQL.
   - Sharing is Private for Accounts (including Contacts), Leads, Potentials and HelpDesk.
   - The “MU Restricted” profile copies the Sales Profile. It excludes Leads and Campaigns, hides Annual Revenue
     and makes Phone read-only in Accounts, and hides Mobile in Contacts. “MU View All” grants global read access.
   - The “MU Restricted Sales” role sits under Sales Manager, and “MU Viewer” under CEO.
   - `mu.admin2` is the second administrator (A2), `mu.limited` the restricted user (U), and `mu.viewer` the
     global-view user (G). They share a generated password.
   - Outgoing mail goes to `mail:1025`. Saving the configuration sends a test message, which arrives in Mailpit.
   - The records contain Cyrillic characters and umlauts. There are five organizations (two owned by U, two by the
     administrator and one by G), four contacts, two leads, two opportunities, three products, a service, an order
     named `Bestellung Ä-001` with two line items, a ticket, an event and a task. The order uses the record model,
     as the form does, because `vtws_create` fails on documents with line items in 8.4.0.
   - The test entity module **Gadgets** (`tests/fixtures/gadgets/`, a vtlib package based on the core template)
     is imported through Settings → Module Manager → Import and receives two records. ModernUI has no prior
     knowledge of the module, demonstrating that it does not depend on an allowlist of names.
   - The seed leaves the second test module, **Gizmos** (`tests/fixtures/gizmos/`, stage 08), for
     `extensions.spec.ts` to import through the Module Manager after ModernUI. The scenario disables and re-enables
     it there, edits U's profile through Settings → Profiles, and removes Gizmos using `dev/clean/tools/remove-module.php`
     (`Vtiger_Module::delete()` and the module files, for fixture modules only, via `clean.sh php`).
4. `task clean:hash -- <label>` / `task clean:meta -- <label>` capture before/after evidence. They record SHA-256
   hashes of CRM code files (excluding `cache`, `storage`, `logs`, `test`, `user_privileges`, `tabdata.php`,
   `parent_tabdata.php`, `config.inc.php` and `config_override.php`) and database metadata (tables and collation,
   `vtiger_tab`, global links, settings entries, roles, users and record counts).

The 8.4.0 archive contains only `en_us`. Personal theme language preferences exercise the Russian, English and German theme
strings. The tests do not install core language packs.

### 2.4. Installing ModernUI in the clean environment

These operations use the native interfaces without manual file or database edits.

| Operation | Command | Procedure |
|---|---|---|
| Install | `task clean:import-zip` | Settings → Module Manager → Import Module: consent, ZIP upload, licence, “Import Now” (Playwright, `frontend/e2e/tools/module-import.spec.ts`) |
| Update | `task clean:import-zip` with the module registered | Same screen, “Update Now” |
| Disable/enable | Module switch in Module Manager | `clean.spec.ts` |
| Uninstall | `task clean:uninstall` | `php -d auto_prepend_file=vendor/autoload.php vtlib/tools/console.php --remove=ModernUI`, followed by module directories and files listed in `dev/crm-mounts.txt`. Settings tables are retained (`settings.md` §10) |
| Reinstall | `task clean:import-zip` | After the module files are removed, use “Import Now” again. The theme is off, the administrator receives a notification and the saved settings are restored |
| Full ZIP check | `task clean:verify [-- path.zip]` | **Deletes the environment's data**, then runs up → install → seed → hashes → import → Q2 → scenarios → update → uninstall → reinstall → hashes and PHP log. Report in `.local/clean/verify-<timestamp>.txt` |

The procedure exposed these behaviours of the 8.4.0 core. The tests use its supported paths to work around them.

- `vtlib/tools/console.php` does not load `vendor/autoload.php`. Commands silently exit with status 0 because the
  fatal error “Class "Monolog\Logger" not found” is suppressed. Use
  `php -d auto_prepend_file=vendor/autoload.php vtlib/tools/console.php …` to load it without editing files.
  The parser splits the argument on `=` and requires `--remove=ModernUI` rather than `--remove ModernUI`.
- The core retains the module files. While `modules/ModernUI` exists, the Module Manager offers only “Update Now”.
  Updating an unregistered module fails with “ZIP File is corrupted or empty”. `task clean:uninstall` removes the
  module directories before reinstallation.
- The Module Manager offers “Update Now” for an installed module of the same version. A same-version ZIP update is supported.

`task clean:status` reports registration (`dev/crm-info.php` in the container), links, the settings entry, tables and
the module file count. `task clean:logs` groups PHP messages by type and file and reports messages in ModernUI files separately.

### 2.5. Clean-environment checks (stage 03 minimum, all completed in `verification.md` §3)

- Import the ZIP with the theme disabled for everyone. Enable it for the administrator and verify the settings page and its menu entry.
- A restricted user receives the theme through the pilot without regenerating privileges (Q2).
- Run a role-based pilot and check that other users keep their existing behaviour. Disable and enable the module in
  the Module Manager, update the ZIP, uninstall and reinstall.
- Check Russian, English and German theme text with the CRM set to `en_us`. “Same as CRM” selects English.
- Test the site root and a subdirectory, PHP 8.1 and 8.5, and check the PHP log for messages from ModernUI files.
- Compare core file hashes before and after. They match, with only ModernUI's own files added.
- Check network requests for development URLs, external addresses and repository paths.

### 2.6. What counts as interference in the clean environment

Permitted operations use native CRM screens and APIs (installer, Module Manager, Settings and web services), the vtlib
console, removal of module files during uninstall, and `config_override.php` copied from the supplied
`config_override.dev.php` to enable logging. Manual core edits, manual SQL, linking `src/`, a watcher and the Vite
development server are prohibited. The agreed exception covers testing the buttons that install and restore two
authentication templates ([details](auth-pages.md)). The scenario restored both original templates byte for byte.

## 3. PACKAGE run in the development environment

| Step | Command or action | Check |
|---|---|---|
| 1 | `task package` | ZIP, `.sha256` and `.files.txt` in `dist/`. Package content checks pass |
| 2 | `git -C "$CRM_ROOT" status --porcelain > .local/…/git-before.txt` | Initial Git state of the CRM |
| 3 | `task crm:import-zip` | Unlinks the source tree (`crm:unlink`) and imports the same ZIP through Settings → Module Manager → Import (“Update” for a registered module). `task crm:status` reports all paths as `INSTALLED` (real files) and a version matching the ZIP |
| 4 | Compare CRM files with the ZIP and search for stubs, repository paths and development URLs | 43 files match the ZIP, with no stubs |
| 5 | `task test:e2e` (including the network check), `MU_BASELINE_LABEL=… task baseline` | Scenarios pass. No JS errors, failed requests or new PHP log entries |
| 6 | `git -C "$CRM_ROOT" status --porcelain` | Matches step 2. The `.git/info/exclude` block excludes ModernUI paths |
| 7 | `task crm:link -- --force` | The installed copy moves to `.local/crm-replaced/<timestamp>/` and linking is restored with `ro` directories |
| 8 | `task crm:update` if the working copy has a newer schema | Registration matches the source tree |

Never import a ZIP over linked sources. The read-only mount would interrupt extraction partway through.

## 4. DEV mode in the development environment

`dev/crm-mounts.txt` maps each path to the same relative location in `src/` and the CRM root.

| Path | Method | Location in ZIP |
|---|---|---|
| `modules/ModernUI/` | Read-only bind mount, including in each `php*-fpm` namespace | `modules/ModernUI/` |
| `modules/Settings/ModernUI/` | Read-only bind mount | `settings/{actions,views,models}/` |
| `layouts/v7/modules/ModernUI/` (with built `resources/dist/`) | Read-only bind mount | Same path |
| `layouts/v7/modules/Settings/ModernUI/` | Read-only bind mount | Same path |
| `languages/<lang>/ModernUI.php`, `languages/<lang>/Settings/ModernUI.php` | PHP stub that loads the file from `src/` with `require` | Same path |

The cycle is `task crm:link` → `task build` / `task dev` → edit `src/`/`frontend/` → reload the page.
`task test:devcycle` recorded the timings (`verification.md` §3). PHP changes appeared in about 1.2 s with OPcache,
Smarty and PHP dictionaries on the next reload, and CSS and Vue after about 0.2–0.3 s for the watcher to rebuild,
plus a reload. A compilation error writes nothing. Use `task crm:install` / `task crm:update` for registration and
migrations. See `DEVELOPMENT.md` for details.

## 5. Browser scenarios

The scenarios live in `frontend/e2e/` and use the frontend's `node_modules` (`architecture.md` §12). `MU_E2E_TARGET`
selects `dev` (URL and login from `.env`), `c81` or `c85` (URL and generated passwords from
`.local/clean/<instance>.env`). Passwords stay outside Git. The scenarios do not record screenshots, traces or video.

| Project | Environments | Coverage | Command |
|---|---|---|---|
| `install` | c81, c85 | Web installer | `task clean:install` |
| `import` | All | Install/update the ZIP through the Module Manager | `task clean:import-zip`, `task crm:import-zip` |
| `modernui` | All | Settings, “enable for me”, loader and shell, system menu, RU/EN/DE, safe mode, frontend failures, standard view and network | `task test:e2e`, `task test:e2e:clean` |
| `clean` | c81, c85 | Theme off after import, settings entry, user and role pilots, A2/U/G, Gadgets and Gizmos (`extensions.spec.ts`, stage 08: installation after ModernUI, permissions, disabling, removal), RU/EN/DE and fallback, restrictions on U, Module Manager switch, standard view and safe mode for U, network. `access.spec.ts` (stage 05) verifies refusal of admin actions for U, personal keys and another user's ID, menus filtered by permissions (each item opens and Vtiger denies access to the prohibited module), availability of a hidden module, precedence from general to role to personal settings, role changes (`dev/clean/tools/set-role.php` via `clean.sh php`), and conflicts between A and A2 | `task test:e2e:clean` |
| `settings` | All | Settings and preferences editor (stage 05): sections, theme language with an unsaved draft, preview/cancel/save/reset, the next page and a new tab, invalid values, CSRF, method, revision, two sessions, keyboard operation of the menu, RU/EN/DE labels, a hidden module, new and unknown modules, logo, export/import (including a file from another environment in `.local/stage05/`), favourites, tab conflicts and a narrow screen in de-DE | `task test:e2e`, `task test:e2e:clean` |
| `special` | All | Stage 08: adapters only for active extensions and disabling them, editor adapter table, out-of-shell pages without the theme, print, export, CKEditor, dashboard panel handles, dragging calendar events (synthetic `MU08-…` event in the clean environment), core PDF | `task test:e2e`, `task test:e2e:clean` |
| `screens` | All | Stage 08: every screen on the instance (special screens, Settings, lists and records of every module, dialogs) with the theme and in safe mode. Read-only checks cover missing or obscured actions, errors, scrolling and the theme's level of support | `task test:screens` |
| `baseline` | All | Original screen behaviour and measurements | `task baseline` |
| `devcycle` | dev | Edit-to-result cycle and watcher failure | `task test:devcycle` |
| `devrecord` | dev | Create a synthetic record through the themed form and delete it | `task test:devrecord -- create`, `-- delete:<id>` |
