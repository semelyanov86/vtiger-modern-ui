# ModernUI release history

An installable module for Vtiger CRM Open Source 8.4 with the standard v7 layout. Lists, record overlays,
forms, navigation, system settings and the ModernUI editor follow the cloud reference. The CRM retains
its business logic, permissions and save behavior.

The upstream baseline for this contribution is **1.1.1** (2026-12-02), tag **v1.1.1** under **GitHub Releases** in this repository.
This patch to 1.1.0 preserves the settings schema. Upgrade from 1.0.x or 1.1.0 with Module Manager's
native Update action to keep settings and preferences.

## Changes in 1.1.1

- **Tags in the ⓘ record information panel.** Clicking a tag's ✕, Add Tag or “N more” used to close
  the panel without completing the action. The theme dismissed it on `pointerdown` outside
  `.detailview-header`. Tags sit beside the header and disappeared with the panel before their native
  `click` could fire. The panel now includes tags in both the overlay above a list and the direct
  record page. The native Add Tag (MassTag) and All Tags dialogs and the tag editor popover also
  keep it open. Escape within the tags closes only the panel. Clicking elsewhere closes it as before.
- **The record overlay now refreshes tags after a change.** After deletion or a save in MassTag, native
  `Detail.js` requests its `Vtiger_Tag_Js` component. The overlay had no such component, so the refresh
  stopped at an error and “N more” and the header stayed stale until reload. The overlay now receives
  this component. It reuses the global handlers already registered by the list.

See [1.1.1 acceptance](#acceptance-for-111) for the checks.

## Changes in 1.1.0

- **Keep list search open (setting).** Settings → ModernUI → Appearance → Lists → Always show the
  column search (`layout.listSearch`, global settings or a role profile). The search row below the
  column headers is visible from the first frame and the magnifying-glass button is hidden. The
  table stays in place as the theme loads. The CRM still performs the search. The option is off
  by default, preserving the existing list view.

See [1.1.0 acceptance](#acceptance-for-110) for the checks.

## Changes in 1.0.1

- **Record header buttons.** The CRM assigns the action location: `DETAILVIEWBASIC` links are header
  buttons, and `DETAILVIEW` supplies its More menu. In 1.0.0 the theme left only Edit in the header
  and moved all other buttons, including those added by extensions and custom module models, into ⋮.
  All `DETAILVIEWBASIC` buttons now appear in the header in their original order. Buttons that do
  not fit beside the title collapse from the end into ⋮, alongside Follow, More and previous/next
  record. These are the original CRM nodes with their original handlers.
- **Stable alignment.** On the direct record page the buttons sat 17 px below PDF and ⓘ ⋮ ↗. The core
  skin sets `min-height: inherit` on the row and `margin: 1px !important` on the buttons. Everything
  now aligns in one row. Opening ⋮ keeps the buttons in place. Expanding ⓘ fields grows the header
  downward without moving them.
- **Tags on the direct page.** The Add Tag row was left-aligned below the header on the direct page.
  As in the overlay above a list, ⓘ now expands it below the record fields.

See [1.0.1 acceptance](#acceptance-for-101). The 1.0.0 results below apply to that release.

## Artifacts and download verification

Choose the following files under **Releases** in the repository:

- `ModernUI-1.1.1.zip` — installable module with production assets and notices.
- `ModernUI-source-1.1.1.zip` — source, lockfile, instructions and development tools.
- `ModernUI-1.1.1.SHA256SUMS` — SHA-256 of both archives.
- `ModernUI-1.1.1.files.txt` and `ModernUI-source-1.1.1.files.txt` — SHA-256, size and path of every file.
- `ModernUI-1.1.1.build.json` — tool versions, lockfile hash and results of two independent builds.

GitHub's automatic “Source code (zip)” is a Git snapshot. Upload only `ModernUI-1.1.1.zip` to Module Manager.

```bash
sha256sum --ignore-missing -c ModernUI-1.1.1.SHA256SUMS
```

## Platform and support boundaries

| Area | Support and verified scope |
|---|---|
| CRM | Vtiger Open Source 8.4, v7 layout. Tested on official 8.4.0 and a customized 8.4.0 development instance. |
| PHP | Code compatible with 8.1–8.5. Installation and browser scenarios on 8.1.34 and 8.5.12; lint/unit on 8.4.27. |
| Database | MySQL 8.4.13, utf8mb3 and utf8mb4. MySQL 8.0 and MariaDB were not separately tested. |
| URL | Web root and `/vtigercrm/` subdirectory. |
| Browsers | Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6. Chrome/Edge 105, Firefox 121 and Safari 15.4 are CSS minimums; older versions were not tested as a matrix. |
| Theme languages | RU/EN/DE with English fallback, including module-owned settings, errors and accessible labels. |

Vtiger 7.x, 8.0–8.3, 9.x and cloud SaaS are unsupported. Core, third-party fields and extensions need
their own CRM language packs. ModernUI's German and Russian work on a clean CRM with only `en_us`.

See [compatibility.md](compatibility.md) for known core limitations and the exact extension matrix. On official
8.4.0, PHP 8.5 can produce native calendar-date errors and deprecation notices with the theme disabled. ModernUI
leaves core alone. A mail client connected to an external mailbox was not tested. The theme supports a strict CSP
without `unsafe-eval`, although some v7 functions require it.

## Administrator installation

1. Make a consistent backup of the CRM database and files. Check version 8.4 and access to the native Module
   Manager. Start with a test copy of your installation.
2. Open Settings → Module Manager → Import Module, select the installable ZIP, verify **ModernUI** and version
   **1.1.1**, then confirm the import.
3. Open Settings → Other Settings → ModernUI.
4. Enable the theme for yourself in pilot mode. Open a working list, record and form. After verification,
   add pilot users/roles or enable the theme for everyone.

On first installation the theme is off for everyone. To install it, use the ZIP without npm, Node, Composer,
Phinx or a console. It includes JS/CSS, fonts, PHP, templates, translations and third-party licenses.
Resources load from your CRM without a CDN or access to the cloud reference.

The following addresses are relative to the root of **your** CRM, including its subdirectory if applicable:

| Page | Address |
|---|---|
| Settings | `index.php?module=ModernUI&parent=Settings&view=Index` |
| Personal preferences | `index.php?module=ModernUI&view=Preferences` |
| Standard view for the current session | `index.php?modernui=off` |
| Exit safe mode | `index.php?modernui=on` |
| Server-rendered recovery page | `index.php?module=ModernUI&parent=Settings&view=Index&editor=off&modernui=off` |

Safe mode keeps authentication, CSRF and permissions in force and affects only the current user's session.

## Appearance, menu and personal preferences

Choose global or role scope in the editor first. Configure color, density, text size, font, logo and its notice.
The Lists card can keep column search open. Preview before saving or cancel to retain previous values. Each
value shows its origin: default, global, role or personal.

In the menu section, customize groups, order, RU/EN/DE labels and icons, and hide or restore entries.
Move buttons support keyboard use. Verify the result in the live mega menu. New modules appear according to
CRM permissions; hiding an entry does not change authorization.

Personal preferences change only the current user's theme language, permitted appearance options, favorites
and compact view. “As in the CRM” clears the personal language override. Dates, currencies and the CRM
profile language remain unchanged.

Import and export transfer validated JSON for global/role settings with a preview. The editor lists unknown
modules/roles before applying changes. Enablement mode transfers only when explicitly selected. The export
excludes the logo, personal settings, numeric IDs and CRM data.

An administrator can install the login pages separately through Service → Apply sign-in pages. This
changes only two native templates, with backup and restore. Ordinary ZIP import leaves them intact.
See [auth-pages.md](auth-pages.md).

## Upgrading, backups and recovery

Before upgrading, keep the previous ZIP and SHA, a full consistent backup of the database and files, and the
ModernUI configuration JSON. Module data includes `vtiger_modernui_meta` and `vtiger_modernui_settings`,
`test/logo/modernui_*.png` and, if login pages were applied, `test/modernui-auth/state.php` plus the two current
templates. Configuration JSON is not a backup of all personal preferences and favorites. Keep backups private.

Upload the new ZIP through the same Module Manager and choose Update. Package migrations run automatically
and idempotently and preserve settings. After updating, check version/status in Maintenance, an ordinary
user's experience and the return to standard view.

If JS fails to load, use the server-rendered recovery URL above. After an interrupted update or missing files,
reimport **the same complete ZIP**, then click Restore on the server-rendered page. It works without Vue.
If the error persists, disable ModernUI with the native Module Manager switch and inspect your CRM's PHP log.

There is no down migration. Old code safely keeps the theme off on a newer schema. Full rollback restores
the matched database and files together, first on an isolated copy. Replacing newer production records
with an old backup requires a separate decision.

## Disabling and uninstalling

Use Standard view for a personal return. An administrator can disable the theme globally in settings or
disable the module in Module Manager. Both preserve settings data.

The Open Source 8.4.0 Module Manager does not fully uninstall extensions. To remove one, use the native
vtlib console from the CRM root as the CRM server user:

```bash
php -d auto_prepend_file=vendor/autoload.php vtlib/tools/console.php --remove=ModernUI
```

If login pages have been applied, restore them first using the adjacent Maintenance button. After successfully
removing registration, remove only ModernUI files listed in `dev/crm-mounts.txt` and the installable ZIP report.
Core does not remove these files itself. A leftover directory makes it offer an upgrade instead of a fresh
installation. On the development instance, `task crm:uninstall` and `task crm:unlink` manage registration
and linking separately. `task crm:uninstall -- --purge` also removes ModernUI tables and logos; use it only
after a backup. Without purge the tables remain. Reinstallation retains settings and disables the theme again.

## Building from the source archive

Requires Node 24/npm, Python 3.10+ and go-task 3. Full lint/test requires PHP 8.4/8.5 CLI and Docker
for PHP 8.1/MySQL. See [DEVELOPMENT.md](DEVELOPMENT.md).

```bash
unzip ModernUI-source-1.1.1.zip
cd ModernUI-source-1.1.1
task release
```

`task release` copies only allowlisted sources into two fresh temporary directories. Each runs
`npm ci --ignore-scripts` against the lockfile and builds for production. It then compares **both entire ZIPs**.
`packaging/release.json` pins ZIP time; file order, permissions and compression are normalized. Archives
exclude symlinks, dependencies, `.env`, private logs, runtime and CRM files. Only public synthetic visual
fixtures are included in the source archive.

For normal development use `task fe:install`, `task build`, `task lint`, `task test` and `task package`.
PHP lint also checks the actual files when `.git` is absent. `task test:package` requires a separate official
Vtiger 8.4 checkout in `VTIGER_SRC_REPO`, which the source ZIP excludes. The maintainer's privacy check
is `task privacy`. Without a local `PRIVATE.md`, it reports that its patterns are absent; a separate secrets
review is still needed.

## DEV: linking the sources

Copy `.env.example` to `.env`, set `CRM_ROOT`, `CRM_URL` and the test-account parameters. Keep passwords
and addresses local. The installation must run Vtiger 8.4.

```bash
task crm:link -- --force
task crm:status
task dev
# In another terminal, when you need to disconnect the sources:
task crm:unlink
```

The map in `dev/crm-mounts.txt` links four ModernUI directories read-only. Languages use PHP stubs with
require. PHP/Smarty/dictionary edits appear on page reload and Vue/CSS edits after the watcher rebuilds.
Edit the sources in this repository. The CRM's `realpath` check rules out symlinks. No manual file copying
is necessary. For registration in an empty database use `task crm:install`, and for schema/registration
changes use `task crm:update`.

For PACKAGE, first use `task crm:unlink`, then import the ZIP in Module Manager. The combined command is
`task crm:import-zip -- dist/ModernUI-1.1.1.zip`. After verification restore `task crm:link -- --force`.
To switch instances: unlink → edit `.env` → link. Never install a ZIP over read-only mounts.

## Extensions and visual differences

See [compatibility.md](compatibility.md#57-checks-on-the-dev-instance-stage-08-2026-11-06) and
[regression-lifecycle.md](regression-lifecycle.md) for verified public extensions and scenarios. They include
PDF Maker 4.60 (real PDF), Conditional Layouts 1.0.0 (dynamic fields and inline/overlay), Advanced Custom Fields
1.0.0, Related Blocks & Lists 1.1.0, Listview Colors 1.0, CRMTiger 1.3.12, vtDigiSign 1.0 (saved signature)
and public SalesPlatform extensions. Their code is excluded from the ZIP. Verification excludes disabled
extensions, Installer with its external vendor server and arbitrary new versions. Settings for a particular
installation are distributed separately.

[Visual acceptance](visual-acceptance.md) and [design](design.md) list permitted differences from SaaS by area:
native Open Source fields, actions, Summary and calculations; additional actions/tags on the direct record
page; the instance's FullCalendar/gridster/editors; absence of SaaS AI, ads and trial banners; open icons in
place of commercial illustrations; agreed focus/accessibility exceptions. The ModernUI settings page has no
cloud equivalent, so components with the same role are compared. Header structure, lists and how records open
have their own checks.

<a id="приёмка-111"></a>

## Acceptance for 1.1.1

The installable release archive is `ModernUI-1.1.1.zip`:

```text
SHA-256: af9b0aaa8d601db4a86ee7937eafd546db3710eaf65d420cbf9af6dfc4103544
840337 bytes; 90 files in the ZIP, comprising 89 installable files and manifest.xml.
```

The checks below used a `task package` build (`784d228b…ee70765`). The contents of all 90 files
are byte-identical to the release archive; only ZIP entry timestamps differ (the release pins them in
`packaging/release.json`). Two independent `task release` runs produced identical archives.

Verification targeted this fix. The full 1.0.0 matrix was not repeated. Changes affected the record's
ⓘ panel (`record/presentation.ts`) and startup of the native record-overlay controller
(`adapters/v7/record.ts`). CSS, settings schema and PHP stayed the same.

| Check | Result |
|---|---|
| New `cloud-records` e2e with real clicks on the direct page and in the record overlay: ⓘ → tag ✕ (`TagCloud` request with `mode=delete`, tag disappears, the next appears in its place, “N more” decreases, panel stays open) → Escape in tags closes only the panel → “N more” opens the native All Tags dialog → Add Tag opens MassTag, removing/creating tags and saving there (`saveTags`) updates the header with the panel open → clicking elsewhere closes it → on reload the server returns the same set | Failed on 1.1.0 (no delete request); passed on 1.1.1 on development and both primary clean instances, PHP 8.1/8.5. |
| Panel logic unit test (happy-dom, both tag layouts): tag elements, child `.modal` dialogs and `.popover` keep the panel open, clicks elsewhere or on the record overlay itself close it, Escape in tags closes only the panel | 8 PASS; 6 of 8 fail on the old `presentation.ts`. |
| Entire `cloud-records` suite (development includes its custom module and conditional layout profile) | Development: 13 PASS + 1 skip (restricted user only tested on clean). c81/c85: 13 PASS + 1 skip each (no conditional layout extension). |
| `stability` (40 record-overlay cycles with no growth in nodes, listeners or memory) | Development: 3 PASS. |
| PACKAGE: same ZIP through native Module Manager Update, development 1.1.0 → 1.1.1 (then tags, header buttons, actions menu and `layout`) and both primary clean instances 1.1.0 → 1.1.1 | Each instance's 89 installed files match the ZIP; development: 3 + 6 PASS. |
| `task test`: PHP 57×3, MySQL 40×2, configuration transfer 45, frontend 102, package 930; `task lint` | PASS. |
| PHP logs: messages originating in ModernUI files | None on development or either clean instance (only the known OPcache window between `unlink` and ZIP import on development). |

Page errors in the `cloud-records` logs were limited to the deliberate recovery scenario where `Detail.js`
fails to load. Visual regression, cloud pairs, the three-browser suite and performance measurements were
not repeated because CSS did not change. Synthetic test records and tags were removed and instance settings
were preserved.

<a id="приёмка-110"></a>

## Acceptance for 1.1.0

The installable release archive is `ModernUI-1.1.0.zip`:

```text
SHA-256: 915667064332964b4f6110b671ff9884f39e631a954979c4562f88166fee85d9
840122 bytes; 90 files in the ZIP, comprising 89 installable files and manifest.xml.
```

The checks below used a `task package` build (`1ee9bc66…922d25`). The contents of all 90 files are byte-identical
to the release archive; only ZIP entry timestamps differ (the release pins them in `packaging/release.json`).
Two independent `task release` runs produced identical archives.

Verification targeted the new setting. The full 1.0.0 matrix was not repeated. Changes affected the settings
schema (new key in `v:1` documents, no migration), token table, `Bootstrap`, list adapter, list skin and
settings editor.

| Check | Result |
|---|---|
| New e2e: select the checkbox in the editor → the search row appears in the first frame with the theme loader blocked and without the magnifier → native CRM search and its AJAX → standard view. With the checkbox cleared, the row is hidden. | Development and both primary clean instances, PHP 8.1/8.5: PASS. |
| Upgrade 1.0.1 → 1.1.0 through Module Manager's native Update on both primary clean instances: field present and off, then full `lists` and `settings-page` suites | 23 PASS each. |
| `lifecycle`: 0.6.0 ZIP → candidate preserves all settings scopes. New check: after upgrade the new key appears with its default in the editor and `Bootstrap`. | PHP 8.1 and 8.5: 3 PASS each. |
| Development (`task crm:update`, 1.0.1 → 1.1.0): `lists`, `settings`, `settings-page` | 10 + 1 skip, 11, 12 + 1 skip (restricted user only on clean). |
| `task test`: PHP 57×3, MySQL 40×2, configuration transfer 45, frontend 94, package 930; typecheck, ESLint | PASS. |
| PHP logs: messages originating in ModernUI files | None on development or either clean instance. |

The key is off by default: lists and accepted regression regions do not change (the new Lists card in the
editor is below the V10 frames). Visual regression, cloud pairs, the three-browser suite and performance
measurements were not repeated. Settings were restored after the checks. The checks created no CRM records.

<a id="приёмка-101"></a>

## Acceptance for 1.0.1

The installable release archive is `ModernUI-1.0.1.zip`:

```text
SHA-256: 5b45e5c4a92d811023fba046862d34d37b1c137c307d1859b73e23a606512b11
839379 bytes; 90 files in the ZIP, comprising 89 installable files and manifest.xml.
```

The checks below used a `task package` build (`620c6954…74ad04`). The contents of all 90 files are byte-identical
to the release archive; only ZIP entry timestamps differ (the release pins them in `packaging/release.json`).
Two independent `task release` runs produced identical archives.

Verification targeted this change. The full 1.0.0 matrix was not repeated. Only record header appearance
and behavior changed (`record/actions.ts`, `record/presentation.ts`, `_cloud-records.scss`). The module's
settings schema and PHP code stayed the same.

| Check | Result |
|---|---|
| New e2e: `DETAILVIEWBASIC` buttons in the header, collapse starting at the end, positions with ⋮ and ⓘ open, tags under ⓘ. Overlay and direct page, 1440/1024/768/412 px. | Development and both primary clean instances, PHP 8.1/8.5: PASS. |
| Entire `cloud-records` suite | Development 11 + 2 skips (clean-only conditions/profile absent). Clean PHP 8.1 and 8.5: each 12 + 1 skip (no Conditional Layouts). |
| `cloud-forms`, `layout`, `records` (header, narrow screen, save with line items and PDF Maker) on development | 8 + 1 skip, 7, 5: PASS. |
| Fresh official 8.4.0 (separate project, native installer and seed, ZIP import via Module Manager): fresh-install scenario | 11 PASS. |
| Accepted visual regression on that instance | 46/50 regions byte-identical. Four intended record-header changes reviewed and accepted ([visual-acceptance.md](visual-acceptance.md)). After acceptance, 50/50 on PHP 8.1 and 8.5. |
| Cloud pairs `records-states` and `states` on the same instance | 58 and 186 comparisons, 0 out of tolerance. |
| Development in PACKAGE: compare 89 files to ZIP, run header tests, check PHP-FPM log | Files match, tests PASS, no new log entries. |
| `task test`: PHP 55×3, MySQL 40×2, configuration transfer 45, frontend 90, package 930; typecheck, ESLint | PASS. |

The native Update action upgraded 1.0.0 → 1.0.1 on both primary clean instances and on development.
Global settings, pilot configuration and favorites were checked on development and survived. `DETAILVIEWBASIC`
actions from extensions and custom modules appeared in the development header (five order buttons) and
collapsed as the width decreased. The tests did not invoke actions such as sending a contract or recalculating;
their handlers remained untouched. Synthetic records were removed and settings restored. The full F/V matrix,
three browsers, lifecycle and performance measurements refer to 1.0.0 and were not repeated.

<a id="приёмка-100"></a>

## Acceptance for 1.0.0

All results below apply to the installable `ModernUI-1.0.0.zip`:

```text
SHA-256: 4c1d7ac97819802105229f9506a6a1abaf9c7517371bf7e9b2c7fecec3933dbb
Size: 837202 bytes; 90 files in the ZIP, comprising 89 installable files and manifest.xml.
```

Two fresh official 8.4.0 instances were installed through the native installer in a separate temporary
project with new databases/volumes: PHP 8.1 at the web root and PHP 8.5 in a subdirectory. ModernUI
was unregistered before import and its ZIP was imported through the Module Manager UI. Development
tested the same ZIP in PACKAGE. All 89 installed files matched the archive on each instance, with no
source links during PACKAGE checks.

| Final ZIP check | Development | Clean PHP 8.1 | Clean PHP 8.5 |
|---|---:|---:|---:|
| F: successful unique scenarios | 171 | 221 | 221 |
| Explained skips | 22 | 7 | 7 |
| RU/EN/DE CRUD, OFF/ON, included in F | 6 | 6 | 6 |
| Chromium/Firefox/WebKit, included in F | — | 12 | 12 |
| V: cloud states V01–V12 | 58 | 58 | 58 |
| V: successful geometry checks | 1137 | 1137 | 1137 |
| Synthetic regression against accepted appearance | — | 50/50 | 50/50 |

F compares with the same unthemed CRM: lists, menus, record views, forms, calculations/fields/documents,
system settings, ModernUI editor, personal preferences, import/export, errors, permissions, security,
accessibility and special screens. The new `task test:release` creates, reads, updates and deletes a
synthetic record in each language with the theme OFF and ON; the standard interface also reads back
the saved values. On the clean instances the checks covered enablement, pilot, disable and return
to standard view without a CDN or cloud CRM.

Development skipped changes to roles, fields, picklists and workflows, adding a widget, uploading a logo
and scenarios using the clean instance's synthetic users. Clean instances lacked PDF Maker, conditional
field profiles and signatures; development covered them. The release run did not repeat password-recovery
email delivery. Its separate mail-trap check is in the stage 20 report. Skips did not count as passes.

V ran separately from F against the frozen cloud references and accepted synthetic screenshots with unchanged
thresholds and masks. The cloud, clean instance and development instance were also inspected in the user's
Chrome through Playwriter: header/menu, lists, record, form and settings, including 1024/412 px on development.
Permitted differences are listed above. The verified matrix had no open blocking visual issues.

Some long-running wrappers ended with SIGTERM. Successful results were retained and the remaining tests ran in
separate groups. Results were reconciled with the full expected test list: no missing scenarios and no double
counting setup/login. Setup failures (empty dashboard on a new CRM and a dependent test run without its fixture)
were corrected during the run and original logs retained. The final matrix contains no unexplained failures.

Lint passed on 72 PHP files × 8.1/8.4/8.5, typecheck, ESLint and the ES5 loader. PHP unit 55×3, MySQL 40×2
encodings, configuration transfer 45, frontend 84, package 930: PASS. npm audit reported 0. During the verified
PACKAGE interval, the PHP logs contained no entries originating in ModernUI. Known core/third-party errors
were distinguished from theme errors.

The build ran twice in independent clean directories using the lockfile; both ZIPs matched byte for byte.
The source ZIP was then unpacked without `.git` and `task release` reproduced both archives. PHP lint passed
from that unpacked source. SHA-256, tool versions and the inventory accompany the release. The allowlist,
private patterns, signs of secrets and reachable Git history were checked. Archives exclude CRM code, commercial
source and private screenshots.

DEV was restored to the sources for the verified payload: nine PHP/Smarty/RU/EN/DE/CSS/Vue/watch checks
passed and the build matched before and after. Settings/favorites were restored and the project's synthetic
test records removed. Development CRM Git and all 20112 tracked files stayed unchanged, as did 12923 core files
on each clean CRM. The actual editor, preferences and server-rendered recovery URLs returned HTTP 200.

The previous 40 stability cycles, performance budgets and full upgrade/uninstall/reinstall/disaster recovery
remain tied to the earlier ZIP in [regression-lifecycle.md](regression-lifecycle.md). They were not rerun
for 1.0.0. Relative to the last 0.18.0 menu fix, only `manifest.xml` differs in the installable archive.
The maintainer disabled hosted CI; this acceptance run was local. Raw results and private screenshots were
kept outside the published archives.

<a id="list-locale-header-release"></a>

## Version proposal for shared list actions, Spanish locales and the standard header

**Proposed target from 1.1.1: 1.2.0.** This is a planning decision for the [maintenance entry](PLAN.md#list-locale-header-plan). The published version at this baseline is 1.1.1. The closest precedents in the 1.x release notes are 1.0.1, which restored native record-header actions, 1.1.0, which added the optional always-visible column search, and 1.1.1, which repaired tag interaction. These examples support a patch for a compatible fix and a minor release for a compatible new capability. The release-stage [brief](prompts/21-release.md) asks the maintainer to record the selected version. The choice of 1.2.0 is an inference from the release history. As a general reference, Semantic Versioning reserves a major increment for an incompatible change to the public contract. [Semantic Versioning](https://semver.org/).

A release containing only the shared button alignment would fit **1.1.2** from this base. The combined release also adds two selectable languages and a menu in standard view. It is designed to preserve saved settings, extension actions and native permissions when upgrading from 1.1.1. Confirm the upgrade and current upstream version before assigning the final number. The [release builder](../packaging/build-release.py) checks that `VERSION` matches `packaging/release.json` and uses three numeric components.

At acceptance, record the actual version, ZIP SHA-256, environment, fresh install, update, disable/re-enable, visual measurements, functional results and outstanding limits. Record which checks ran against that exact build. [Acceptance matrix](verification.md#list-locale-header-acceptance).

<a id="candidate-120"></a>

## 1.2.0 contributor candidate — 2026-12-03

This contributor build starts at upstream v1.1.1 (`a38dfe3`). The shared list fix, two regional languages and a v7 header menu ship together. The minor increment follows the decision above. The module's settings schema stays at version 1. Publication and tagging are decisions for the maintainer.

| Artifact | Reproducibility and acceptance |
| --- | --- |
| `ModernUI-1.2.0.zip` | 876,436 bytes. SHA-256 `c97791f5ecb014ab26eab75837b1ccebcb570700d95671d9d9f210687adefe5c`. Contains the manifest and 94 module-owned files. This exact digest was used in the browser and lifecycle checks. |
| `ModernUI-source-1.2.0.zip` | Built from the source allowlist. Its individual digest and the module digest appear in `ModernUI-1.2.0.SHA256SUMS`. Each archive has its own file list. |
| Build path | Node 24.21.0 and pnpm 12.3.4 installed the frozen contributor graph offline in two independent directories. Both builds used the project packager and produced byte-identical module and source archives. The contributor workflow retains the upstream package manifest and npm lockfile. [Development workflow](DEVELOPMENT.md#running-the-120-contribution-checks-with-pnpm). |
| Native install and upgrade | Vtiger Open Source 8.4.0 Module Manager performed a clean install at a subdirectory and upgraded 1.1.1 at the web root. The clean instance contained only current frontend assets. Ten hashed files from the official 1.1.1 ZIP remained in ModernUI's own asset directory after the native upgrade. All 94 files from the new ZIP matched their expected hashes. |
| Recovery | The normal disable path restores native v7. Use a consistent pre-upgrade backup of the database and CRM files to return to the exact previous installation, including the previous module assets and saved state. The standard-header menu uses the module hook. It does not require applying the optional sign-in-page customization. |

The first contributor package (`88bde90dd0ece3ed27ae21f20691a0c0c84d4458a458f13a85883f3a0916ff5d`) exercised native CRUD in all five languages with the theme on and off on both clean-package targets and on DEV-PACKAGE. The revised 1.2.0 moves the classic menu to the actions bar. The native Module Manager accepted an in-place update from the first 1.2.0 on PHP 8.1 and 8.5. An ordinary account kept its Spanish and view preferences through the update. A normal reload with the browser cache enabled fetched the revised icon. The cache key follows the standalone script contents. The [visual review](verification/1.2.0/design-qa.md) includes personal Preferences opened from the classic menu and the modern header after the same ordinary user returned.

The [implementation journal](PLAN.md#list-locale-header-plan), [acceptance matrix and observed measurements](verification.md#candidate-120-results) and [design QA](verification/1.2.0/design-qa.md) identify the evidence for this build.


## 1.3.0 — Dark appearance and native-layout corrections

The minor version adds a persistent personal display choice and independent administrator palettes to the 1.2.0 contribution. Existing light settings retain their values. The new keys use the module’s existing JSON settings store. The avatar control attaches to the native profile menu with the module’s existing shell mechanism.

For acceptance, update a 1.2.0 lab copy through Module Manager and run the `display-mode` project against the installed ZIP. Use synthetic English profiles for public screenshots. To return an account to light, use the avatar switch or Personal Preferences. Full package rollback uses the pre-upgrade file and database snapshot from the same instance. [Working plan](PLAN.md#dark-appearance-and-personal-display-mode-130) · [Design QA](verification/1.3.0/design-qa.md)

<a id="unreleased-changelog"></a>

### Changelog

- Add personal light/dark selection and independently editable global and role palettes with matching previews.
- Improve dark text, links, controls, comments, module cards and inventory line items.
- Fix list-text clipping at larger sizes, Module Manager action alignment and rows clipped when returning to v7.
- Improve filter/search contrast, dropdown surfaces and responsive settings-header spacing.
- Stabilize the initial menu, empty favorites, Create chevron, list headings, columns and stock logo while resources load.
- Keep native Create/Import available on full records and improve record navigation, with the full-record link only in quick view.

The owner accepted the final visual candidate on 2026-12-04. The released installer retains the exact tested payload. See the [acceptance record](verification/1.3.0/design-qa.md#maximum-text-startup-alignment) for checks and limits.

### Release-note convention

Every fork release includes a concise English changelog of observable changes actually shipped, installation/update instructions, the installable ZIP, a separate source ZIP, checksum/file manifests and the reproducible-build report. Link the verification record and disclose material limits. Proposed work stays out of the released changelog. Once published, retain the release artifacts unchanged and develop new features under the next compatible version.
