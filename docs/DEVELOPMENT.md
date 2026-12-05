# Development and verification on the development instance and clean Vtiger 8.4

The theme is developed in this repository and tested directly on the **development instance**, a local
Vtiger 8.4 installation configured in `.env` (`CRM_ROOT`, `CRM_URL`). The maintainer uses a copy of a
real CRM with many third-party modules. Instance details, login information, logs and restrictions
belong in `PRIVATE.md`.

Only a ZIP imported through the native Module Manager (PACKAGE mode) demonstrates portable installation.
Exercise it on both the **clean instance** (fresh official 8.4) and the development instance with its source links removed.

## Who may change what

| Component | Writes permitted from the theme project |
|---|---|
| This repository | Code, documentation, tests and build output |
| Development-instance files (`$CRM_ROOT`) | Only ModernUI paths from `dev/crm-mounts.txt` (via `task crm:link` or ZIP import) and `test/templates_c/v7` |
| Development-instance database | ModernUI registration through the native vtlib lifecycle, the module's own tables and synthetic scenario records |
| Development CRM Git | Only the ModernUI exclusions in its `.git/info/exclude` |
| Clean instance | Project-owned Docker environment for the theme (stage 03) |
| Core reference (official sources, tag `8.4.0`) | Read-only |
| Private data directory (`PRIVATE.md`) | Screenshots and exports containing customer data |

Leave the development CRM's tracked files, `.env`, `config*.php`, migrations and branches unchanged.
`task crm:status` reports the number of changed paths in CRM `git status`. The one agreed exception is
two login templates. A separate settings button replaces them, backs them up and supports restoration.
Do not edit them manually. See [authentication pages](auth-pages.md).

## How the development link works (DEV)

For login pages, after `task build` click “Apply sign-in pages” in the Maintenance section of ModernUI settings.
`task test:auth-pages` checks apply/restore, login, recovery, logos, the notice, languages, widths and behavior
without JavaScript. Set `MU_E2E_TARGET=dev|c81|c85`. The scenario restores the original global settings and
template state. `MU_AUTH_SHOTS_DIR` sets the screenshot folder (private on the development instance).
`MU_AUTH_MAIL_URL` enables a full synthetic-user password reset using the clean instance's mail trap.
That scenario does not apply to the development instance.

`task crm:link` (`dev/crm-link.sh`) links the source to the instance according to `dev/crm-mounts.txt`.
Each line names the same relative path in `src/` and in the CRM root. The layout of `src/` therefore
matches what ZIP import creates:

| Path in `src/` and in the CRM | Method | Path in ZIP (vtlib PackageImport 8.4.0) |
|---|---|---|
| `modules/ModernUI/` | Read-only bind mount | `modules/ModernUI/` |
| `modules/Settings/ModernUI/` | Read-only bind mount | `settings/{actions,views,models,…}/` |
| `layouts/v7/modules/ModernUI/` | Read-only bind mount | `layouts/v7/modules/ModernUI/` |
| `layouts/v7/modules/Settings/ModernUI/` | Read-only bind mount | `layouts/v7/modules/Settings/ModernUI/` |
| `languages/<lang>/ModernUI.php` | PHP stub with `require` | `languages/<lang>/ModernUI.php` |
| `languages/<lang>/Settings/ModernUI.php` | PHP stub with `require` | `languages/<lang>/Settings/ModernUI.php` |

The link excludes `manifest.xml` and other package-root files. Stage 01 may change the structure.
If it does, update both the map and the ZIP build in that stage so their paths still agree.

ModernUI's own code and documentation are MIT-licensed (`LICENSE`). The same full text is in
`<license><inline>` in `packaging/manifest.xml.tpl` and appears in Module Manager. Keep the two files
in sync when changing the license. The packager writes third-party library and font licenses separately
to `THIRD_PARTY_LICENSES.txt`. `packaging/source-allowlist.txt` includes `LICENSE` and the README gallery
from `docs/images/`; only the source archive contains these images. Public gallery screenshots come from
the clean instance with fictitious data and undergo both visual and metadata review. See `docs/images/README.md`.

These decisions were tested with a trial module on the development instance, Vtiger 8.4 with PHP-FPM under systemd:

- **Symlinks do not work.** `checkFileAccessForInclusion()` (`vtlib/Vtiger/Utils.php`, `includes/Loader.php`,
  `includes/runtime/LanguageHandler.php`) compares an included file's `realpath()` with the CRM root and ends
  the request with “Attempt to access restricted file”. A bind mount keeps `realpath()` under the root.
- **PHP-FPM has its own mount namespace** (systemd `ProtectSystem=full`). A new bind mount appears writable
  there, so the script remounts it read-only in the namespace of each running `php*-fpm`. PHP can read source
  edits immediately but cannot write them (`file_put_contents` → “Read-only file system”).
- **Individual files are not mounted.** A file bind mount keeps the old inode when an editor saves by rename.
  CRM language files therefore use a `require '<path in src>'` stub marked “ModernUI dev link”. The native
  `Vtiger_Language_Handler` checks the stub's path and reads `$languageStrings` from the real file.
- A local, uncommitted block in CRM `.git/info/exclude` excludes the mapped paths.
- Existing files that block linking (e.g. a copy installed from a ZIP) are left alone without `--force`.
  With `--force` they move to `.local/crm-replaced/<timestamp>/`.
- Changing the link clears compiled Smarty templates in `test/templates_c/v7`.
- State lives in `.local/crm-link.state`. Repeating `crm:link`/`crm:unlink` is safe.
- This requires passwordless `sudo` (mount, umount, nsenter). `crm:link` rejects Vtiger versions other than 8.4.

## Commands

| Command | What it does |
|---|---|
| `task crm:link` | Link `src/` to the instance; `task crm:link -- --force` moves an obstructing installed ZIP copy into `.local/`. |
| `task crm:unlink` | Unmount and remove stubs. The instance database and module registration remain. |
| `task crm:status` | Report instance version and Git HEAD, state of each path (read-only in each PHP-FPM namespace) and module database registration. |
| `task crm:smoke` | Run the instance's own smoke test if its CRM has `task smoke`. |
| `task fe:install` | Run `npm ci --ignore-scripts` in `frontend/` against the lockfile. |
| `task build` | Production Vue/CSS build into `src/layouts/v7/modules/ModernUI/resources/dist/` (outside Git). |
| `task dev` | Build in watch mode on each edit to `frontend/`. The manifest changes last. |
| `task package` | `lint` → `build` → `dist/ModernUI-<VERSION>.zip` + `.zip.sha256` + `.files.txt`; version from `VERSION` or `MU_VERSION=X.Y.Z`. |
| `task release` | Build in two independent clean directories using `packaging/source-allowlist.txt` and `npm ci --ignore-scripts`. Produce installable and source ZIPs, SHA-256 and file reports. Check byte-for-byte reproducibility using time from `packaging/release.json`. See the [instructions](release.md). |
| `task crm:install` | First database registration via native import (below). |
| `task crm:update` | Update registration through native `Vtiger_Package::update()` (settings schema migrations). |
| `task crm:uninstall` | `Vtiger_Module::delete()` removes links and the settings entry. Settings tables survive unless `-- --purge` is passed. |
| `task crm:enable` / `task crm:disable` | Enable/disable the module the same way Module Manager does (`vtlib_toggleModuleAccess`). |
| `task lint` | `php -l` under PHP 8.5, 8.4 and 8.1 (digest-pinned Docker image), `vue-tsc`, ESLint with zero warnings and ES5 syntax for `loader.js`. |
| `task test` | Build, PHP tests on 8.5/8.4/8.1, migrations on temporary Docker MySQL 8.4 (separate from the instance database), Vitest and package tests. |
| `task test:e2e` | Playwright on the development instance. `modernui` covers settings, self-enablement, loader, menus, languages, safe mode, failure paths, standard view and network. `settings` (05) tests appearance, menu, conflicts, logo, import/export and language. `layout` (09) exercises the new layout prototype (see `task test:layout`). `navigation` (06, 11) covers the mega menu versus the v7 app menu, history/new tabs, favorites without layout shift, single-row cloud header and toolbar (geometry, title, action order, global search with the same request as v7, Quick Create, user menu, extension icon and button inserted after startup). It checks that lists, records and forms have no module strip, calendar views appear in contextual navigation and the Settings menu remains in place. List filters, sorting, selection, bulk actions, search and popups keep v7's requests and handlers. Covers RU/EN/DE and narrow screens. `records` (07) compares each screen to the same page in safe mode: header buttons, tabs, blocks, values, inline editing, create/edit/quick-create forms (fields, order, values, required/hidden/read-only state), dynamic fields after picklist changes and inventory lines (popup, discount, tax, delete/reorder). Saves an organization, contact and order with the same request body and saved values, one request per Save. Covers validation, server rejection, expired inline-edit session, cancellation, RU/EN/DE, narrow screens and PDFMaker PDF if enabled. Creates and deletes synthetic `MU07-…` records (services-only orders on the development instance). `MU_E2E_FORM_MODULES=A,B` selects modules whose forms are changed by extensions (development list in `PRIVATE.md`). `special` (08) covers adapters only for active extensions, removal of an admin-disabled adapter from the page and editor table, theme exclusion from login/installer/web forms/mobile and portal APIs/web services, print without shell elements, matching export request and file, untouched CKEditor styles, dashboard handles, calendar drag and drop (compares a synthetic `MU08-…` event on the clean instance with the theme on/off) and core PDFs. Restores changed settings. |
| `task test:e2e:clean` | Includes the same checks plus clean-instance scenarios on both instances: pilot, users U/G/A2, Gadgets module, languages and Module Manager. `access.spec.ts` covers permission-filtered menus, role profiles, personal keys, changing role through `dev/clean/tools/set-role.php`, refusal of admin actions to U and U's navigation. `extensions.spec.ts` (08) installs an unfamiliar `Gizmos` module from `tests/fixtures/gizmos` after ModernUI, checks menu permissions including after a change to U's profile, disables/enables it and removes it with `dev/clean/tools/remove-module.php`. List scenarios star/unstar synthetic records. `records` checks U's hidden and read-only fields, another user's record, a document file upload and a comment. |
| `task test:release` | Stage 21 checks native CRUD in every theme locale with the theme OFF and ON. Verify stored values in the same CRM without the theme. Removes MU21 records and restores personal preferences. |
| `task test:lifecycle` | Stage 20 on both clean instances: real 0.6.0 ZIP → candidate, all settings scopes, disable/enable, interrupted update, migration lock failure, recovery, missing asset and uninstall/reinstall. Fields, forms, permissions and screenshots for default/upgraded profiles and a new user. Restores original settings. See the [report and runbook](regression-lifecycle.md). |
| `task test:foundation` | Visual foundation (10, `design.md` §13.4): server tokens versus editor preview for default/changed settings, reset to the cloud font, Poppins 400/600 and pinned Cyrillic (system Arial or bundled Arimo) in RU/EN/DE, fonts loaded only from the CRM origin. Compares normal/hover/active/focus/disabled/error/loading/empty states of v7 and ModernUI editor buttons, fields, Select2, checkboxes, rows, menus, tabs, dialogs and notifications to cloud measurements (`frontend/e2e/foundation-reference.ts`). Includes densities and 200%. CRM read-only. Report: `.local/e2e-reports/<target>/foundation.json`. Included in `task test:e2e` and `task test:e2e:clean`. |
| `task test:cloud-records` | Stage 13: fields/actions versus v7, inline edits and comments, Quick Create/selection/unlink of related records, pagination and rows, languages/widths/permissions/failures. Removes synthetic MU13 records and restores settings. `MU_E2E_TARGET=dev\|c81\|c85`, `MU_RECORD_MODULES=A,B`. For identical native timestamps: `MU_RECORD_ORDER_BY='A=number_field&B=number_field'`. Included in full e2e. |
| `task test:cloud-forms` | Stage 14: create/edit/Quick Create, validation, pending/retry/cancel, duplicate, native redirects, custom CRUD, permissions/languages/widths. Uses synthetic MU14 and restores settings. `MU_E2E_TARGET=dev\|c81\|c85`, development matrix `MU_E2E_FORM_MODULES=A,B`. |
| `task test:cloud-settings` | Stage 15: settings directory versus native v7 menu (entries, URLs, summary), matching search results and a custom empty state, keyboard, “Back to CRM”, navigation and breadcrumb, seven internal pages (same actions, drag/drop, switches), dialogs without saving, RU/EN/DE, 1024/768/412 and 200%, failed shell/no JS/standard view. On the clean instance also tests a restricted user and real changes: create, edit and remove a role, user, field, picklist value and MU15 handler through native screens. `MU_E2E_TARGET=dev\|c81\|c85`. |
| `task test:settings-page` | Stage 16: ModernUI settings and personal preferences. Checks one header, sections in workflow order, scope before editing, inherited/custom values, preview/cancel/reset with explicit scope, switching scope with a draft, reconciling edits after a conflict and restoring a tab draft on reload. Tests the menu editor (search, catalog, dropping on groups, keyboard, empty/unknown modules), the result in the real mega menu, and preferences for the admin and, on the clean instance, a restricted user. RU/EN/DE, 1440/1024/768/412, 200%, keyboard and no JavaScript. Writes only ModernUI tables and restores everything. `MU_E2E_TARGET=dev\|c81\|c85`; included in full e2e. |
| `task test:layout` | New layout prototype (09, `architecture.md` A15): lists with no permanent module strip (all modules since 11), record and edit form above list, history, Escape/focus, double opening, AJAX reload, direct link, validation/cancel/one save with the same fields, failure paths. Enables/restores `layout.modules` and creates/deletes synthetic organizations `MU09-…` (`MU_LAYOUT_CLEANUP=<id,…>` removes leftovers after an interruption). `MU_E2E_TARGET`; included in `task test:e2e` and `task test:e2e:clean`. |
| `task visual:pairs` | Capture 1440×1000 screenshots and ModernUI element measurements for states in `dev/visual/states.json` to `MU_VISUAL_DIR` (private directory only on development; read-only, with `layout.modules` enabled during the run). |
| `task visual:compare` | “Cloud \| ModernUI” pairs and geometry table (`geometry.md`) against the frozen reference. `MU_VISUAL_REFERENCE` is the private reference directory, `MU_VISUAL_DIR` the output of `visual:pairs`. Tolerances/thresholds: `visual-parity.md` §5.1. `python3 dev/visual/compare.py --noise a.png b.png` measures repeat-capture noise. CI does not access the cloud. |
| `task visual:capture` | Capture candidate reference regions only on clean PACKAGE (`MU_E2E_TARGET=c81` / `c85`, default c81; `MU_REGRESSION_DIR` sets the output directory). |
| `task visual:regression` | Capture and compare against accepted synthetic references in `tests/visual/accepted`. The baseline is never overwritten. |
| `task test:visual-tools` | Negative tests for both comparison tools. |
| `task test:screens` | All instance screens (08, read-only): special core screens, all Settings entries, every module's list and first record, dialogs and popups, both themed and in safe mode. Reports missing/obscured actions, new errors, page scroll and theme level (`full`: skin and islands, `skin`: styles only, `standard`: no theme) in `.local/e2e-reports/<target>/screens-<label>.json`. `MU_E2E_TARGET`, `MU_SCREENS=prefixes`, `MU_SCREENS_EXTRA=<JSON with additional screens>` (private development screens in a file under `.local/`), `MU_SCREENS_SHOTS_DIR` (private directory only on development). |
| `task test:devcycle` | Demonstrates edit-to-result on development via temporary PHP, Smarty, dictionary, CSS and Vue changes (dedicated watcher) and a compilation error. Reverts everything. |
| `task test:devrecord -- create` / `-- delete:<id>` | Creates a synthetic record through the native themed form and removes it. Check instance integrations first. |
| `task baseline` | Baseline CRM screen behavior (metrics only) in `.local/e2e-reports/<target>/`; `MU_E2E_TARGET`: `dev`, `c81` or `c85`. |
| `task shots` | Screenshots of primary screens at 1440/1024/768/412 px with/without the theme. On development `MU_SHOTS_DIR` must be private because screenshots contain customer data; on clean instances use `.local/shots/<target>/`. `MU_SHOTS_ZOOM=2`: 200%. With `MU_SHOTS_LOCAL_BUILD=1` the browser loads local module assets and the instance stays untouched; this cannot establish a PACKAGE result. For scenarios use `MU_E2E_LOCAL_BUILD=1`. |
| `task measure` | Theme cost versus safe mode: FCP, DCL, load, shell readiness, CLS, requests/bytes, theme resource size, `Bootstrap` time and 304 in `.local/e2e-reports/<target>/measure-<label>.json`. Timings for transitions (list to record and back, another list, CRM settings), with/without theme, in `transitions-<label>.json`. Checks stage 19 budgets (see “Quality and budgets (19)”). |
| `task test:quality` | Stage 19: POST + CSRF + Referer for all mutating actions, errors without paths/SQL/traces, view checks, login-page parameters, logo uploads (clean instance), import, isolation of two users (clean instance), strict CSP without `unsafe-eval`, failures/recovery, axe-core against the same unthemed CRM, keyboard support for record overlay and menu, reduced motion and German text. `MU_E2E_TARGET`; included in `task test:e2e` and `task test:e2e:clean`. |
| `task test:stability` | Stage 19: 40 “list → record overlay → edit → cancel → related tab → close → Back/Forward → mega menu” cycles in one document. CDP measures heap, nodes, listeners, jQuery handlers and requests. AJAX list reloads compared to unthemed v7. `MU_STABILITY_CYCLES`. |
| `task test:browsers` | Stage 19: primary theme scenarios in the Chromium, Firefox and WebKit versions pinned by Playwright (one-time `npx playwright install firefox webkit`). Clean instance. Report with versions: `browsers-<browser>.json`. |
| `task crm:import-zip` | PACKAGE on development: `crm:unlink` and import the same ZIP through Settings → Module Manager → Import (Playwright). |
| `task clean:up` / `clean:install` / `clean:seed` | Clean 8.4.0: start, unpack release archive, use native installer and create synthetic data (`environments.md` §2). |
| `task clean:import-zip` / `clean:uninstall` | Import ZIP via each clean instance's Module Manager / remove via vtlib CLI and remove module files. |
| `task clean:verify` | Recreate the clean instance (deletes its data) and run full PACKAGE verification with a report. |
| `task clean:status` / `clean:logs` / `clean:hash` / `clean:meta` / `clean:down` / `clean:reset` | Report state, PHP log, CRM file hashes or database metadata; stop the environment or delete volumes, respectively. |
| `task privacy` | Check files intended for publication for private information (patterns from `PRIVATE.md`). |

Run browser scenarios sequentially on a given instance. Projects share an admin session (saved login state).
`task shots`, `task measure` and v7 comparisons toggle safe mode in that session (`modernui=off/on`).
Concurrent runs may see unthemed pages (found in stage 06). Different instances (development and `c81`/`c85`)
can run in parallel.

`task test:package` unpacks the ZIP using importer code from official tag `8.4.0`. Set `VTIGER_SRC_REPO` in
`.env` to a Git clone of the official Vtiger repository. Without it, the check is skipped and the test fails.
Read-only `dev/crm-links-for.php <CRM_ROOT> <user ID>` shows which ModernUI links core will display to that
user. It checks whether another user is affected without logging in as them. Read-only
`dev/crm-menu-for.php <CRM_ROOT> <user ID> [locale]` (stage 05) reports role and role-settings source,
appearance and menu using the same code as `Bootstrap`. It verifies every menu module against the user's
Vtiger permissions (exit 1 if the menu contains an inaccessible module) and prints only module names,
without personal data. For clean 8.4.0, see `environments.md` §2. Browser scenarios use `MU_E2E_TARGET`
(`dev` by default, `c81`, `c85`; see `environments.md` §5). Document new commands here and in `README.md` and `AGENTS.md`.

Select the instance in `.env` (see `.env.example`): `CRM_ROOT`, `CRM_URL`, `CRM_PHP`, `CRM_FPM_LOG` and
browser credentials `CRM_ADMIN_USER` with `CRM_ADMIN_PASS` or `CRM_ADMIN_PASS_FILE`. Only one instance can
be linked at a time. To switch, use `task crm:unlink`, edit `.env` and use `task crm:link`.

## Edit-to-result on the development instance

| What you edit | When it becomes visible |
|---|---|
| Module and settings PHP | On page reload. OPcache checks mtime every `opcache.revalidate_freq` (typically 2 s). |
| Smarty `.tpl` | On reload (Smarty recompiles on mtime change). |
| PHP dictionaries in `languages/*` | On reload (the stub includes the file again). |
| Vue, CSS, frontend dictionaries | After the watcher rebuilds (stage 02) and the page reloads. |
| `manifest.xml`, links, tables, settings schema version | Through `task crm:update` (native lifecycle), independently of linking. |
| A new path in the mount map (e.g. a new language) | After repeating `task crm:link`. |

Stage 03 measurements (`task test:devcycle`, development instance, PHP-FPM 8.5, OPcache revalidation 2 s):
PHP 1.2 s, Smarty 0.26 s, PHP dictionary 1.1 s, skin CSS 0.9 s (0.3 s rebuild), Vue 0.8 s (0.2 s rebuild),
recovery after a compilation error 0.5 s. These times run from writing the file to seeing the edit on the reloaded page.

Smarty and OPcache compare file modification times at one-second resolution. If a page compiles the first edit
and the same file is written a second time within that second, the second edit can escape detection until the
next write. This is rare in ordinary editing. Save the file again (or use `touch`) if an edit is invisible.
Scripts writing the same file repeatedly wait ≥ 1 s between writes.

The frontend build (stage 02) writes inside the linked directory (`src/layouts/v7/modules/ModernUI/resources/dist/`,
excluded from Git; see `architecture.md` §5) with no development-server URLs. Rebuilding is atomic: Vite writes
the manifest under a temporary name, then `frontend/build/atomic-manifest.ts` renames it to `manifest.json`
after all files have been written. Files older than ten minutes and unused by the two newest manifests are
removed. Open pages retain their chunks. A compilation error writes nothing and leaves the previous manifest
intact. No HMR is used: `task dev` runs `vite build --watch`. A dictionary edit was verified to produce a new
manifest and build ID; reverting it restored the original ID (deterministic build). The build command determines
development mode, independently of user URL parameters.

## Registering the module in the instance database

The link supplies files only. For Vtiger to recognize the module (`vtiger_tab`, HEADERSCRIPT/HEADERCSS links,
settings entry and its own tables), use the native lifecycle implemented in stage 02:

- `task crm:install`: `task package` → `crm:unlink` → `dev/crm-vtlib.php import` (the same `Vtiger_Package::import()`
  that Module Manager calls; the CLI acts as an active administrator) → `crm:link --force`. Files extracted by the
  import move to `.local/crm-replaced/<timestamp>/` and `src/` is linked again. An already registered module is
  rejected with a suggestion to use `task crm:update`.
- `task crm:update` follows the same process using `Vtiger_Package::update()`. The module lifecycle handler runs
  its settings migrations in `module.postupdate`. `MU_VERSION=X.Y.Z task crm:update` selects a different package version.
- `task crm:uninstall` uses `Vtiger_Module::delete()`. Under the policy in `settings.md` §10, settings tables
  remain. `task crm:uninstall -- --purge` removes them too. `task crm:enable` / `task crm:disable` control access.
  These commands do not alter the linked files.
- `crm:link --force` runs even if import or update fails (Taskfile `defer`).

Manual SQL is prohibited as a lifecycle substitute. `task crm:status` reports tabid, enablement, version, links,
settings entries and the module's own tables. Before the first registration, capture `task crm:status` baseline
(private details in `PRIVATE.md`).

Common cases:

- Bind mounts disappear after the computer restarts → `task crm:link`.
- Registration disappears after the instance database is recreated → `task crm:install`.
- `crm:unlink` warns if the module is enabled: Vtiger knows the module but its files are absent. Before anyone
  else works on the instance, disable the module in Module Manager or restore the link.
- For the first few seconds after `crm:unlink`, PHP-FPM workers still see the ModernUI files in OPcache
  (`file_exists()` through `opcache.enable_file_override`), yet the core link handler's `require_once` fails.
  A page can return an error in that window (stage 05, before the 2 s `revalidate_freq` elapsed).
  `task crm:import-zip` waits 5 s before opening Module Manager and the import scenario retries the page for
  up to another 45 s (the stage 08 window exceeded 5 s). Allow the same time during manual PACKAGE testing.
  In a normal installation, files do not disappear beneath a registered module.

## PACKAGE: testing the installable ZIP

**Clean instance** (`dev/clean/`, stage 03, `environments.md` §2): Docker project with pinned images,
the official SHA-256-verified 8.4.0 release archive, a fresh database and native installer. Two instances:
PHP 8.1 at the web root and PHP 8.5 in `/vtigercrm/`, with a mail trap and no internet access. No `src/` link,
watcher or Vite. `task clean:up` → `task clean:install` → `task clean:seed` → `task clean:import-zip` →
`task test:e2e:clean`. `task clean:verify` runs the whole sequence on a new instance. The 8.4.0 archive ships
only `en_us`. The theme must supply its own Russian and German text even though core will not gain those translations.

**Development instance with source unlinked:**

1. `task crm:unlink` (importing over the read-only link will fail halfway).
2. As an administrator, import the same ZIP through Settings → Module Manager → Import. `task crm:import-zip` combines steps 1–2.
3. Run the scenario checks.
4. Restore DEV with `task crm:link -- --force` (the installed copy moves to `.local/crm-replaced/`).
   Use `task crm:update` for a new schema version.

“Install the ZIP on both instances” in the stages refers to these two PACKAGE runs. Verify that the installed
theme works independently of repository files. Check for stubs and links with `task crm:status` and for development
URLs in network requests.

## Data on the development instance

- The database can be a copy of a production CRM with personal data. Before scenarios that write, confirm that
  outgoing integrations are disabled and mail goes to a trap (details in `PRIVATE.md`). Redirecting SMTP alone
  leaves telephony, accounting systems, messengers and webhooks active.
- Use synthetic records and remove only your own. Screenshots and exports containing customer data belong in
  the private directory specified in `PRIVATE.md`, outside Git.
- Other work may use this instance. CRM commands that recreate its database, stop services or run its migrations,
  and edits to its code, `.env` or configuration, require a user request.

## Evidence of non-interference

- Before and after linking, editing, the write scenario and unlinking, the theme must leave
  `git -C "$CRM_ROOT" status --porcelain` unchanged. Record, and preserve, concurrent changes made by others.
- `task crm:status`: all linked directories are `ro` in each PHP-FPM namespace.
- After module removal, no ModernUI links, settings entries or tables remain as specified by the removal policy
  (see the retention/purge distinction above). CRM business data and permissions stay untouched.
- The build and watcher write only to the theme directory.

Primary sources: [Vite backend integration](https://vite.dev/guide/backend-integration.html),
[Vite build](https://vite.dev/guide/build.html), [mount(8) bind mounts](https://man7.org/linux/man-pages/man8/mount.8.html),
[systemd ProtectSystem](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html#ProtectSystem=).

## Testing lists (stage 12)

`task test:lists` runs functional checks paired with v7, checks cloud-list geometry, expands/searches/creates/edits
a filter without saving it, and covers column configuration, the tags dialog, selected IDs, pagination,
RU/EN/DE, keyboard use and narrow screens. `MU_E2E_TARGET=dev|c81|c85`. On clean instances it also tests
a restricted user. Reports: `.local/e2e-reports/<target>/lists-*.json`. On development, `MU_LIST_SHOTS_DIR` must
be a private directory. `MU_LIST_MODULES=A,B` adds instance-specific modules to the `navigation` list check;
their names are kept private.

If PDFMaker is installed, use the `records` project scenarios `save: organization`, `documents of a record`
and `PDFMaker list integration`. These create and delete only synthetic MU07 records. They verify a real
PDF for two selected orders (parameters, templates, language and `pdftotext` output match v7). Confirm
that integrations are disabled before testing. Without the extension these PDF scenarios are skipped
and there is no empty button.

For V03–V04, use `MU_VISUAL_STATES=dev/visual/lists.json task visual:pairs` followed by
`task visual:compare -- --states dev/visual/lists.json`. Point `MU_VISUAL_REFERENCE` and `MU_VISUAL_DIR` to the
private directories for the corresponding cloud capture and candidate. These states exclude later record/form
work. Changes must also be installed and tested in PACKAGE.

`MU_SCREENS=list: task test:screens` checks discovered lists with/without the theme. Pointer hit testing uses
line boxes clipped by ancestors and nine interior points of the visible area (also the edges for native file
inputs). Partial and total obstructions are compared separately. An open popup is measured as its own region.
The audit opens global search, column search, filters, the Import split button, record actions and additional
details, and the related-tab menu. It measures actions inside the expanded area and closes it. Tab proxies are
counted by their original links; measuring the same DOM node again does not increase the count, while distinct
nodes sharing a key retain their multiplicity. After opening search, the auditor waits for the native floatThead
geometry to settle. On the clean instance, `MU_SCREENS_NEGATIVE=record-action` or `record-tab` removes an action:
the test must fail. The duplicate current-filter breadcrumb link is counted by its original panel link.
Each action has a bounded wait. A failure on one screen goes into the overall report.

Browser tests temporarily change the test administrator's settings. `modernui` saves the personal settings
document before the first reset and restores it in `afterAll`. The `foundation` density/language checks restore
it in `finally` and compare the entire document. Favorites must survive the run.

#### Testing record views in stage 13

Enable additional stage 20 regression profiles only for installed extensions. `MU_CONDITIONAL_MODULE`,
`MU_CONDITIONAL_FIELD` and `MU_CONDITIONAL_TITLE_FIELD` (default `name`) enable the `conditional layout:`
scenario in `cloud-records`. It creates a synthetic record via the native API, makes multiple inline picklist
edits, compares fields to the direct record view in OFF mode and deletes its own record.
`MU_SIGNATURE_FIELDS` is the comma-separated list of SalesOrder signature field names. The `signature fields:`
scenarios in `records` draw synthetic strokes, save the ordinary/overlay form and check the PNG after reopening.
Order setup uses its own catalog records. All these checks require outgoing integrations to be disabled.
Installation-specific module and field names belong only in `PRIVATE.md`.

`task test:cloud-records` compares available fields and original actions to the same CRM in safe mode and checks
inline save, comments, Quick Create, selecting/removing relationships, pagination, sorting and search. Preserve
real field and permission differences. Test collapsed actions and tabs through their menus. Stage 07 contracts
account for this change in presentation. `task test:layout` checks history, focus and the transition to a form.
The PDF scenario in `records` compares downloaded document text across off/on/overlay.

Previous/next comparisons preserve the original full list URL, including filter and sort. Imported records
may have identical modification times, in which case native default order can vary even with the theme off.
An instance profile can supply `MU_RECORD_ORDER_BY='A=number_field'` using a unique sortable field, applied
identically in OFF/ON. Checking previous/next links remains mandatory. Keep private CRM names out of the repository.

For V05–V06, use `MU_VISUAL_STATES=dev/visual/records-states.json` with `task visual:pairs` and the same file
in `--states` for `task visual:compare`. On development, use a private manifest copy with the synthetic record URL.
Cloud data/images and the output directory are private. After a production-build change, rebuild the ZIP and
import the same package on both types of instance. Updating an existing clean instance does not require recreating it.

#### Testing forms in stage 14

`task test:cloud-forms` creates synthetic MU14 records and exercises real Save/SaveAjax, errors/retry, Cancel/Back,
Duplicate and special redirects. Development selects its custom module using `MU_E2E_FORM_MODULES` from PRIVATE;
clean instances use Gadgets. Restricted users are tested on clean instances. All scenario settings, including
personal settings, are restored.

The `records` project covers inventory and extensions: OFF/ON forms, dynamic fields, widgets, two lines with
different discounts/taxes, shipping/currency where available, deletion/reordering, Save request and reopening.
Compare native server recalculations in OFF/ON separately from entered values. Compare saving an order in the
overlay to saving the direct native form.

For paired screenshots use `MU_VISUAL_STATES=dev/visual/forms.json task visual:pairs` followed by
`task visual:compare -- --states dev/visual/forms.json` with private `MU_VISUAL_DIR` and `MU_VISUAL_REFERENCE`.
Reinspect cloud and development in the user's Chrome through Playwriter. Automated scenarios use a separate
context. After the final build, run the same scenarios from the ZIP in PACKAGE on development and both clean
instances, then restore DEV.

#### Testing settings in stage 15

On development, `task test:cloud-settings` only reads the CRM and leaves existing roles, profiles, fields,
picklists and handlers intact. On clean instances, it creates and deletes synthetic MU15 objects through the
native settings screens and removes them by name after an interrupted run. To check every settings entry with
the theme on/off, run
`MU_SCREENS='core:settings,core:my-pref,core:calendar-settings,core:layout-editor,core:roles,core:workflow-new,core:picklist,settings,overlay:layout' task test:screens`
(on development, set `MU_SCREENS_EXTRA` for extension screens from the private list). V09 pairs:
`MU_VISUAL_STATES=dev/visual/settings.json task visual:pairs` and `task visual:compare -- --states dev/visual/settings.json`
using private `MU_VISUAL_DIR` and `MU_VISUAL_REFERENCE`. Capture the cloud reference in the user's Chrome via
Playwriter using the `cloud` selectors in the same file.

Native settings search (instaFilta) listens for keyup. Playwright inserts characters outside the active
keyboard layout (e.g. Cyrillic) without key events, so the scenarios press `End` after typing.

#### Testing the ModernUI settings page in stage 16

`task test:settings-page` changes only ModernUI's own tables (global document, a role profile created for
the scenario and personal settings). It restores the original values, including the administrator's favorites.
On clean instances it also signs in as a restricted user. With the editor active, the server-side controls
(enable/disable for yourself or everyone, recovery) are in Maintenance. Scenarios that need the original forms
open the page without the editor (`&editor=off`). V10 pairs: `MU_VISUAL_STATES=dev/visual/modernui.json task visual:pairs`,
then `task visual:compare -- --states dev/visual/modernui.json` with private `MU_VISUAL_DIR` and `MU_VISUAL_REFERENCE`.
Capture the cloud component reference in the user's Chrome via Playwriter using that file's `cloud` selectors.

#### Testing the remaining screens in stage 17

`task test:special-screens` compares the following against the same CRM in safe mode: calendar (calendars,
colors/checkboxes, toolbar, views, panel button with the same `toggleLeftPanel` request, shared calendar, date
selection and Quick Create), Home (tabs, More, Add Widget), reports (folders, Add menu, folder-change request
and extension requests, result actions and the same CSV export request, aborted before download), report wizard
(required field and step 2 without saving), import (fields and steps, upload a synthetic CSV up to duplicate
handling and cancel), recycle bin, duplicates, email templates and Mail Manager. Checks 1024/768/412 px and 200%
for horizontal scroll and obscured actions, RU/EN/DE and a page without JavaScript. Writes only the personal
theme language and calendar-panel preference, and restores both. After a click without navigation, it collects
requests until the network is quiet. Changing the reports folder triggers PJAX followed by the row-coloring
extension's request.

V11 pairs: `MU_VISUAL_STATES=dev/visual/special.json task visual:pairs`, then
`task visual:compare -- --states dev/visual/special.json` using private `MU_VISUAL_DIR` and `MU_VISUAL_REFERENCE`.
New `pairs.spec.ts` steps: `fc-view:<view>`, `open-import`, `import-csv`, `open-first-report`, `report-conditions`,
`calendar-add-event`, `dashboard-add-widget`, `open-mass-select`, `export`, `select-two`, `mass-edit`, `task-management`.
Capture the cloud reference in the user's Chrome through Playwriter using that file's `cloud` selectors and
`cloudSteps` (background tab: `Page.captureScreenshot` with focus emulation and retry). Special screens with
the theme on/off: `MU_SCREENS=core: task test:screens` (add `MU_SCREENS_EXTRA` on development).

## Visual acceptance and regression control (18)

Sources, limitations and calibration are in `visual-acceptance.md`. Sets 09 and 12–17 keep their cloud
reference IDs. For new measurements of the profile, open search and the empty menu, use
`MU_VISUAL_STATES=dev/visual/acceptance.json`. Create pairs and overlays/diffs at native size. A missing screenshot,
reference or style blocks comparison. `cx`/`cy` measure the element center.

`visual:pairs` and `visual:capture` save global and personal settings, including favorites, in private
`.local/visual-settings-<target>.json`, restore them and verify equality. After an interruption, the next
run stops. Use `MU_VISUAL_RECOVER=1` on the same instance to restore settings before a new run. Keep the
recovery file until recovery is complete. Run settings-changing scenarios sequentially per instance. Even two
OFF/ON audits must use separate saved login states if run concurrently: a shared state shares the server's
PHP session and its safe mode.

The public `dev/visual/regression.json` specifies states, language, viewport and regions of the real
interface. `task visual:regression` runs only on clean instances. Updating a baseline requires independent
cloud acceptance, manual review of synthetic candidates and repeat calibration. There is no automatic
accept/overwrite command. Checks run locally: native installer, `clean:seed`, ZIP import and
`task visual:regression` on both platforms. The maintainer explicitly disabled GitHub CI: push/PR triggers
were removed and the workflow disabled on GitHub. Enabling or running it requires a new explicit request.

Accepted runtime and threshold are in `tests/visual/accepted/manifest.json`: Ubuntu 24.04, the Chromium
version pinned by the Playwright lockfile, DPR 1, `--disable-lcd-text`, and two identical consecutive frames.
Threshold: 0.1% (RGB > 16). Check geometry separately. A browser change requires review. The same manifest
pins system Arial regular/bold and Noto Sans regular/bold by hash. The local environment needs
`ttf-mscorefonts-installer`, `fonts-noto-core` and `fonts-dejavu-core`. Before capture,
`dev/visual/check-fonts.py` checks Fontconfig's selected families and files. Without Arial the product uses
bundled Arimo, so captures cannot be compared to this baseline as the same environment. System fonts are
excluded from the ZIP and Git.

The capture browser loads `dev/visual/fontconfig.conf` separately: after Arial/Noto Sans, missing characters
use Noto Sans Math from `fonts-noto-core`. Its SHA and font selection for U+2197 are checked without changing
system configuration or product CSS. The process can access only seven accepted faces; preflight checks each
available file by SHA. FullCalendar arrows require Courier New bold, and color values require DejaVu Sans Mono
(`fonts-dejavu-core`). CDP checks the actual fonts rendering arrows in record views and the calendar: a
successful `fc-match` alone cannot establish Chromium's selection. A Chromium request with one locale and
no family is pinned before system aliases load. It is checked separately for EN/RU/DE, alongside requests
for specific families. A new set and the confirmation run before acceptance must pass on both PHP platforms.

## Quality and budgets (19)

- **Budgets** are checked automatically. Per CRM page the package test allows ≤ 125 KB gzipped JavaScript
  (loader, shell entry and statically imported chunks), ≤ 50 KB gzipped CSS (skin and islands) and ≤ 520 KB
  uncompressed skin. The shell must not include the editor chunk. `task measure` compares with the same CRM
  without the theme: FCP at most +80 ms, shell ready within 250 ms of `load`, list CLS ≤ 0.20 (other pages
  ≤ 0.1), ≤ 13 theme requests on a cold page and ≤ 5 KB on a warm page. Transition allowances above v7:
  opening a record from a list ≤ full-page v7 + 250 ms, closing +100 ms, another list +250 ms, CRM settings
  +300 ms. Measure PACKAGE only, independent of the watcher build. The user agreed on 2026-11-13 to the
  limits for list CLS, request count and record-opening overhead. The full “record → back” route must still
  be at least as fast as v7. Size checks use the largest skin variant. JSON reports record individual
  measurements and medians. For transitions the first measurement of each mode is labeled warm-up and
  excluded from the median of five repeats, as before.
- **Memory and subscriptions:** the record overlay runs the native view in one document. When the view
  leaves, the theme removes its handlers from persistent elements, unsubscribes related-list pagination
  from `app.event` and destroys v7 widgets through their own APIs (mCustomScrollbar, Select2, jQuery UI
  autocomplete). `test:stability` measures unthemed v7/extension growth separately: an AJAX list reload
  re-subscribes floatThead/pjax, for example, and an extension may subscribe on every AJAX request.
  A hidden BootstrapSwitch keeps a local interval even after `destroy`. Departing wrappers briefly move
  into an invisible measurement area so native `_init` finishes waiting for visibility, then the plugin
  and nodes are released. The values and handlers of switches in the open record remain intact.
- **CSP:** neither stock 8.4 nor the test instances send CSP. The scenario injects a policy without
  `'unsafe-eval'` or external hosts; the theme works and adds no violations. Native v7 needs `'unsafe-eval'`
  (jQuery executes AJAX-view scripts, CKEditor 4) and `'unsafe-inline'`. Chromium treats documents with a
  substituted policy as public. Its test-browser Local Network Access checks are disabled for this scenario,
  leaving the CSP itself unchanged.
- **Shell failure** after first paint: the loader sends `resize` so floatThead and v7 scrollbars remeasure
  without the theme's reserved space. Otherwise the floating list header covered the first record.
- **Referer** is checked by core (`Vtiger_Request::validateReferer`). Some 8.4 builds disable this in their
  configuration (SalesPlatform: `$sp_check_site_url`). Protection then depends on the CSRF token. The test
  detects the setting with a read-only check.
- **Browsers:** Chromium 1243 (accepted captures), Firefox 155.0 and WebKit 26.6 from Playwright 1.63.
  Updating Playwright changes the accepted screenshot browser and requires a review (`visual-acceptance.md`).

## Optional contributor workflow with pnpm

The release machinery in this revision uses `frontend/package-lock.json` and npm. Contributors can build
and test the frontend with pnpm. The following procedure was verified on the 1.1.1 source with the three
development dependency updates documented in [dependencies.md](dependencies.md), using Node 24.21.0 and
pnpm 12.3.4. Run the commands in `frontend/`, which contains the package manifest.

For a local pnpm checkout, create `pnpm-workspace.yaml` next to `package.json` with these settings:

```yaml
nodeLinker: hoisted
overrides:
  minimatch: "11.0.10"
```

Import the updated npm lockfile once, then install using the generated `pnpm-lock.yaml`:

```sh
pnpm import
pnpm install --frozen-lockfile --ignore-scripts
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
pnpm audit
```

On subsequent installations with the same validated lockfile, begin with `pnpm install --frozen-lockfile --ignore-scripts`.
Re-import and compare the result after upstream changes its npm lockfile. Keep the native pnpm override aligned
with the manifest override: importing the npm lockfile alone selected `minimatch` 10.2.6 in this check. The hoisted
layout is required by this revision because type checking the ESLint configuration needs a portable inferred type
and the build's license collector looks up transitive package manifests under the frontend's top-level
`node_modules`. The default isolated layout failed those two checks.

The two pnpm-specific files are `frontend/pnpm-workspace.yaml` and `frontend/pnpm-lock.yaml`. A local checkout also
generates `node_modules/` and build output. Package releases continue to use the upstream release process and its
canonical npm lockfile. A shared pnpm lockfile would require maintaining both resolutions in sync. The contributor
check verified 102 unit tests and 37 byte-identical frontend assets against the official 1.1.1 ZIP. PHP, ZIP
installation, browser scenarios and hosted CI are separate checks.

### Running the 1.2.0 contribution checks with pnpm

In `frontend/`, use the hoisted workspace and frozen lock described in the [optional contributor workflow](#optional-contributor-workflow-with-pnpm). On the verified Node 24 and pnpm 12 toolchain, the following commands run the same frontend scripts used by the project. The run option makes dependency installation an explicit, separate step.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm --config.verify-deps-before-run=false run typecheck
pnpm --config.verify-deps-before-run=false run lint
pnpm --config.verify-deps-before-run=false run test
pnpm --config.verify-deps-before-run=false run build
```

After preparing a disposable CRM with the project's fixtures, run the `lists` and `standard-header` Playwright projects with `pnpm exec playwright test --config e2e/playwright.config.ts` and the appropriate `--project` arguments. Use the settings, clean, modernui and public-auth projects for the related language and lifecycle scenarios. Install locally with Module Manager as described in [the test matrix](verification.md#list-locale-header-acceptance). The PHP tests and the Python packager have no JavaScript package-manager dependency.

## Language of release screenshots

For new public screenshots in `docs/images/`, use a synthetic account with the Vtiger CRM language set to English and the ModernUI language set to English. Check the visible native labels, module labels and sample records in the final crop. Capture other languages separately when verifying translations. Existing release images remain historical evidence.
