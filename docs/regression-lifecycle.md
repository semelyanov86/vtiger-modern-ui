# Regression and lifecycle checks — stage 20

Status: **COMPLETE**. The stage 19 quality requirements were met. Fixes and acceptance followed [prompts/20-quality-fixes-and-closure.md](prompts/20-quality-fixes-and-closure.md). Stage 21 was not started. All checks were local. The user disabled hosted GitHub Actions. The main acceptance fixes were published under separate, explicit user instruction. The stage 21 release was outside this work.

## Addendum, 2026-11-14: record action menu

After the main acceptance run, the user found that the “More” tab covered the menu, opening a nested list left an empty area, horizontal scrolling appeared and the navigation arrows lacked labels. This was a stage 20 fix. No new stage or prompt was created.

- Opening the menu now raises the entire header layer. A child panel's `z-index` could not escape the lower stacking context of its header and appear above the related tabs' “More” control.
- The buttons now use menu-item styling. Native `float` declarations took the buttons out of flow and allowed a nested list to cover them, while outer margins caused horizontal overflow. Both were removed. The nested list opens beneath its trigger.
- The native previous/next controls keep their DOM nodes, event handlers and disabled state. They now have visible and accessible labels in RU/EN/DE. When the view is torn down, the original ARIA attributes are restored.
- The regression test in `cloud-records.spec.ts` covers both expanded states, pointer hit-testing where the elements overlap, the position and dimensions of the submenu, horizontal overflow and labels. It checks the page and the overlay at 1440/1024/768/412 px. The original defect was reproduced.

The local ZIP for the addendum is **0.18.0**, 837203 bytes, SHA-256 `8f4882e5f2c2e6fa675e8f37e2a91052cf86a3b452c8a5da41632a50f4e5707f`. Acceptance testing used `7f8a12ac71e9f53db304a13ead07f35886517a15` with the fixes described above. The inventory of 373 files has SHA-256 `10bda0bf002222c1bf359051241f217d21dc9fcd659c8c22314fdc8c173ee489`. Artifacts for the addendum are in `.local/stage20/menu-fix/`.

Checks on this ZIP:

| Area | Result |
|---|---|
| Module Manager installation on dev and both clean PACKAGE instances | 89 files on each instance, 0 discrepancies |
| Record views on dev | 10 PASS, 2 skipped: the restricted role is tested on the clean instances, and no separate conditional-layout profile is configured here |
| Record views on clean PHP 8.1 / PHP 8.5 | 11 PASS on each, 1 skipped on each because the conditional-layout extension was absent |
| Chromium / Firefox / WebKit on both clean instances | 4 PASS on each: sign-in and opening a record, navigating its history, editing and canceling in all three engines |
| DEV, dedicated menu regression | 2 PASS with authentication; page/overlay × four widths |
| Lint, frontend, ZIP | PHP lint on 72 files × 3 versions, TypeScript/ESLint/ES5, 84 unit tests and 930 package checks — PASS |
| V, live cloud and dev in Chrome via Playwriter | Both menu states and the bottom items were inspected. No horizontal overflow. The menu collapsed correctly when toggled again. |

The functional reports show 0 unexpected failures and 0 flaky tests. Actions, fields, inline editing and relationships are compared against the same CRM with the theme OFF. Error states were deliberately exercised with 403/500 responses and missing scripts. The resulting log messages are recorded, so the run as a whole is not described as error-free. Settings in all original scopes and favorites matched, the records created by the tests were deleted, and the 20112 tracked files and Git state on dev were unchanged. Dev was returned to read-only DEV mode. The clean instances were left in PACKAGE mode. Screenshots and private parameters are kept only in the private log.

Checks for the addendum are reported separately from the main acceptance run below. The full matrix, measurements over 40 cycles, lifecycle and backup/restore tests belong to ZIP `e5f558ff…`. They were not rerun on ZIP `8f4882e5…`.

## Main acceptance candidate and reproduction details

- ModernUI **0.18.0**, ZIP SHA-256 `e5f558ff538db3cb2cfd55c3a7d0386fd44b27354570a752f40cdcd7086ae00b`: 90 entries, 836369 bytes. All 89 installable files matched across the three PACKAGE instances.
- The fixes were published in `7f8a12ac71e9f53db304a13ead07f35886517a15`. Acceptance testing used a working tree based on `0a49b2323adb4d80395152d8243a154ea078beeb`. The inventory of 373 source, test and tool files has SHA-256 `48f38c6e22176950687b26e5dcfbf5fe885377aa42f0e956373d1354ea30972b`. `source-inventory-final.json` covers `src/`, `frontend/`, `dev/`, `packaging/`, `tests/`, `.github/`, `VERSION`, `Taskfile.yml` and `.gitignore`. Documentation and generated files are excluded.
- Vtiger 8.4.0: dev on PHP 8.5.12, clean PHP 8.1.34 at the web root, clean PHP 8.5.12 in a subdirectory. Exact installations, roles and the additional matrix are documented only in `PRIVATE.md`.
- Previous actual ZIP 0.6.0: `e4096846458bacd0e903448d690350d695b6810b1e23adc6a7bb5f8d002f981c`.
- Artifacts from this acceptance run are in `.local/stage20/closure/`. Additional cloud comparisons are summarized in `.local/stage20/closure-final-<target>-summary.json`. Screenshots from dev and the cloud are stored only in the private directory. Results from the older `aa9cdc35…` and interim `9fbc…`/`2fe2564c…`/`2014d060…` candidates do not count toward the PASS for the main acceptance ZIP.

## Causes and fixes

1. **CLS and list layout recalculation.** The native loader runs at the end of the page. Layout that depended on attributes set by the loader appeared after the first frame. Structural `:has()` selectors on large containers also caused thousands of cells to be restyled when native widgets inserted elements or measured their size. The build preserves selector specificity and moves these conditions into attributes checked against the DOM. Five predefined skin variants reserve space for the route. Local hover/focus states remain in CSS, and checked/indeterminate properties are checked before the frame. On failure, with the theme OFF, or without JS, the native interface is restored. Global libraries are left in place.
2. **Opening and closing a record.** The redundant native overlay animation and repeated skin load were removed. The code waits for Bootstrap and the core to be ready in parallel. The narrowly scoped `RecordCounts` GET performs the original `RelatedRecordsAjax` checks. The base read action releases the PHP session before counting related records. An overridden action keeps its usual session lifetime. Forms and requests that modify data are not redirected.
3. **BootstrapSwitch.** A private 50 ms `_init` retained a hidden switch even after native `destroy`. The wrapper is now retained at initialization, before jQuery data is removed. Only the widget being torn down moves into an invisible measuring area. Its native initializer finishes waiting, after which the plugin and nodes are released. Tests covered immediate removal of a hidden widget, toggling a live switch, the form value and serialization.
4. **Navigation after the speed improvements.** Back/Forward started a redundant PJAX request for the same saved page. The next search interrupted the request and received a generic `pjax:error` with an empty result. Only the history request matching the ID, URL and container is canceled. Late navigation from a second click on a row was fixed separately: tests click links and cells 200 ms apart and check for a single record view and a single request. Native double-click for inline editing is preserved.

5. **List search focus.** When the search row opened, native floatThead moved the original `thead`, causing the field to lose focus to the body before Enter. The adapter restores focus to the same connected field after it moves and clears the saved target when another control receives focus or the user clicks elsewhere. The new test fails on the previous ZIP and passes on the final one. It covers focus, caret position, Enter and leaving another button's focus alone. The original full list capture was also repeated three times on each instance with the same expectations.

The main acceptance ZIP includes fixes from the previous pass, which were tested again. An incomplete update or migration timeout preserves the previous version and disables theme assets until Recovery. The Conditional Layouts adapter applies native rules in the overlay and after an inline save, and guards against a late response for a closed record. Metadata height accounts for expanded content. The email-template menu works without `btn-toolbar`. Signatures were checked by saving and reopening the form. The speed and memory-leak fixes added no user-facing strings. Navigation labels came later, in the addendum above.

## Functional matrix for the main acceptance ZIP

F compares behavior against the same CRM with the theme OFF. V is a separate visual acceptance check. Runtime checks do not establish V.

| Environment / role | Check | F | V | Artifact |
|---|---|---|---|---|
| Dev, admin | Full matrix, extensions, signatures, inline Conditional Layouts, navigation, forms, RU/EN/DE, security and accessibility | 163 PASS, 22 documented skips | Reported separately below | `regression-dev.json` |
| Clean PHP 8.1, admin/restricted/view-only | Full matrix, including CRUD, documents, inventory, permissions, custom module and core settings | 201 PASS, 7 documented skips | Reported separately below | `regression-c81.json` |
| Clean PHP 8.5, same roles | Same matrix in a subdirectory | 201 PASS, 7 documented skips | Reported separately below | `regression-c85.json` |
| Both clean instances, admin/restricted | Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6: list/record/history, forms, settings, menus/languages/widths | 13 PASS on each instance: authentication and 4 scenarios × 3 engines | Automated layout checks | `final-browsers-<target>.log` |
| Both clean instances, admin/upgraded restricted/new restricted | Actual 0.6.0 → 0.18.0 ZIPs, pilot rollout, disable/enable, update/lock failure, recovery, missing manifest, uninstall/reinstall | 3 PASS on each instance. Settings restored. | Profiles below | `lifecycle.json`, `final-lifecycle-<target>.log` |
| Both clean instances, synthetic user | Native password recovery via an isolated mail catcher | PASS in a separate run | Recovery page checked | `final-mail-<target>.log` |
| Clean PHP 8.5 | Negative control for the auditor: removal of Edit and the proxy for a related tab | Both defects rejected | Does not establish V | `screens-negative-controls.json` |

All three full matrices had 0 failures and 0 flaky tests. Dev skips comprised 21 clean-instance-only scenarios (synthetic restricted users, changes to roles/fields/lists/workflows, file uploads, the mail catcher and the test module) plus the core PDF feature, for which dev tests the installed extension instead. On each clean instance, six scenarios were skipped because their extensions were absent (PDFMaker, signatures and conditional inline editing with the project re-enabled). The mail catcher was run separately. Full reasons are in `acceptance-summary-final.json`.

| Additional check | F | V | Artifact |
|---|---|---|---|
| Unmodified CRM acceptance tool on dev, admin + test role | 111 pages each with the theme OFF and ON. Page sets, statuses and messages matched, with 0 pages reporting errors. | Does not check V | `host-audit-final.json`, private original report |
| Expanded metadata, buttons and related tabs on dev | 2 links, 8 buttons and 8 hidden tabs were reachable through actual user actions | Pointer hit-testing checked | `record-disclosures.json` |
| Cross-screen audit on dev / clean PHP 8.1 and 8.5 | 207 / 120 / 120 screens — PASS. 0 new errors, lost actions or issues. | No new overlaps or scrolling. This is not pixel-level acceptance. | `screens-stage20-closure-final.json` |
| Transfer from dev to clean instance and back to dev | PASS. Missing modules and roles were handled, personal data and permissions were not transferred, and the original settings documents were restored. | Does not check V | `transfer/report.json` |



## Performance and stability

PACKAGE measurements were taken sequentially with no competing runs: the standard five repetitions, one separately recorded navigation warm-up and 40 cycles in the same document. Raw values are in `quality-<target>/`, with a summary in `performance-summary-final.json`. The limits stayed the same: CLS ≤0,20 for lists and ≤0,10 for other pages; ≤13 cold theme requests, FCP +80 ms, shell ready by load+250 ms, warm transfer ≤5 KB, record +250 ms, back +100 ms, another list +250 ms, settings +300 ms, and total round trip ≤OFF. FCP/readiness/CLS use cold-load medians as in the original `measure.spec.ts`. Warm values are also in the raw report.

| Instance | Record OFF → ON, ms | Back | Another list | Settings | Full round trip | CLS for the two lists |
|---|---|---|---|---|---|---|
| Dev | 906 → 822 | 268 → 29 | 463 → 627 | 89 → 151 | 1174 → 851 | 0.005 / 0.009 |
| Clean PHP 8.1 | 620 → 806 | 238 → 16 | 108 → 181 | 66 → 111 | 858 → 822 | 0.008 / 0.006 |
| Clean PHP 8.5 | 624 → 812 | 244 → 14 | 108 → 173 | 69 → 109 | 868 → 826 | 0.008 / 0.007 |

All limits passed. The theme made 13 cold requests on dev and 11 on the clean instances. Warm transfer was 0,3 KB. Bootstrap returned 10/10 correct 304 responses on each instance, and tokens were read from cache again.

| Instance | Cycles 10 → 40: DOM | DOM listeners | Heap after GC, MB |
|---|---|---|---|
| Dev | 11840 → 11840 | 710 → 710 | 12.56 → 15.14 (+2.58) |
| Clean PHP 8.1 | 5977 → 5977 | 406 → 406 | 11.11 → 11.87 (+0.76) |
| Clean PHP 8.5 | 5977 → 5977 | 406 → 406 | 11.13 → 11.88 (+0.75) |

All instances completed 40 cycles without reloading the document. DOM and listener counts did not grow after warm-up. Heap change stayed below the established 5 MB limit. All snapshots at cycles 0/10/20/30/40 were saved.

A separate AJAX check compares growth in native list subscriptions against OFF. Repeated subscriptions from installed extensions are covered by the same comparison, without claiming zero heap growth for those extensions. The BootstrapSwitch cleanup check excludes no nodes or modules and keeps the full number of cycles.

## Visual matrix

| Area | V | F | Evidence |
|---|---|---|---|
| V01–V12, all three PACKAGE instances, default profile | 8 sets of cloud comparison pairs × 3 instances. Each had 1137 geometry checks, with 0 outside tolerance. | Full matrix above | `closure-final-<target>-summary.json`, `geometry-<target>.json`, private image pairs |
| Fresh official 8.4 installations: PHP 8.1 at the web root, PHP 8.5 in a subdirectory | 50/50 regions accepted on each, 100/100 in total | Native install/seed/import, 89 ZIP files on each instance with no discrepancies | `fresh-final-v2/summary.json` and `<target>/compare/result.json` |
| Default admin, upgraded restricted user, new restricted user; list/menu/Summary/Details/Edit/direct/settings | 42 screenshots. A sample of 21 was reviewed manually, covering every profile and screen family. | Fields OFF = overlay ON = direct ON. Save request body OFF = ON. Permissions and inheritance preserved. | `profile-visual-review.json`, `lifecycle-profiles/`, `lifecycle.json` |
| Live cloud and current dev PACKAGE in Chrome, 1440×1000 | Composition, fonts, spacing and placement of actions were inspected manually | Business data was unchanged. Separate scenarios establish F. | `manual-cloud-review.json`, `manual-dev-review.json`, private screenshots |

On each fresh instance, 46 PNGs were byte-identical. RGB channels differed by no more than 1 in two settings regions, within the existing color tolerance. Two Summary/Documents regions differed in approximately 0,0207 % of the pixels counted, against the existing 0,1 % limit. This check is separate from the cloud comparison. The ModernUI settings page uses component-level comparison pairs because the cloud has no equivalent page.

This follow-up manually re-reviewed only `V08-items.png`. An A/B comparison of two real ZIPs on a fresh instance found the same 80 element rectangles and text ranges. Computed styles differed only in the disabled fade. The difference affected text/icon rasterization. The live cloud screen and both PHP versions were checked. The other 49 images, geometry, fonts, masks and the 0,1 % threshold were retained. Evidence is in `visual-ab/diagnosis.json`, `docs/visual-acceptance.md` and the manifest of the accepted appearance.

## Integrity and limitations

- After lifecycle testing, all 89 installed files on each PACKAGE instance were checked again: 0 discrepancies. After the DEV cycle, 373 source files and all 89 ZIP payload files matched the recorded candidate.
- The separate `task test:devcycle` run had 9 PASS: PHP, Smarty, RU/EN/DE, CSS/Vue, and watcher failure and recovery. A synthetic Calendar record survived unlink/link and was then deleted with the native action. Dev ended with four read-only source mounts and language stubs. Settings in all scopes and favorites were restored on the three instances.
- The 20112 tracked dev files, its HEAD and original Git status were unchanged. On each clean instance, 12939 files outside ModernUI matched; 16 dictionaries were restored byte-for-byte using the native API to remove the tests’ own synthetic translations. No active records created by the current scenarios remained.
- Both temporary Docker projects and their volumes were removed. The main clean instances were retained. Disabled dev integrations were checked again, and the original workflow queue did not grow. Artifacts: `integrity-final.json`, `source-integrity-final.json`, `dev-final.json`, `own-records-final.json`, `temporary-cleanup-final.json`, `integrations-final.json`.
- The final PACKAGE PHP log had no messages originating in ModernUI files. Baseline core warnings were recorded separately. During an earlier DEV → PACKAGE switch before the final candidate, the native LinkHandler include briefly failed because of the path cache. A normal import retry succeeded. This does not establish that the entire session was error-free. See `php-logs-final.json`.

- PHP 8.1/8.4/8.5 suite: 55 × 3; MySQL in two encodings: 40 × 2; transfer: 45; frontend: 84; ZIP: 930; negative checks for V tools: 8 — PASS. Typecheck/ESLint/ES5 loader passed. `npm audit` reported 0 vulnerabilities for the lockfile tested.
- Contrast was checked with the previously agreed cloud-color exceptions from `design.md` §13.5/13.15. Keyboard support, ARIA, reduced motion, 200 % zoom and long German labels were checked separately.
- Untested installations and absent extensions are not claimed as compatible. Limitations of the native core, CSP and individual libraries are documented in `compatibility.md` and `dependencies.md`. Testing Chromium/Firefox/WebKit does not cover all branded Chrome/Edge/Safari versions.
- Interim failures were retained. A race involving two rows was found and fixed in `2fe2564c…`. The dev `MU_NETWORK` failure coincided with creation of the test Docker network. That timing is an observation, not proof of a network error code. The full new matrix ran after the networks were ready.
- Existing host limitations remain. Extensions also add AJAX subscriptions with the theme OFF. The native full Detail page opened directly can leave Summary active while showing the full set of fields. The theme does not change business logic to address those differences. `compatibility.md` lists the tested versions and core failures, including the PHP 8.5 Calendar behavior.
- On interim build `2014d060…`, search captures on dev and PHP 8.5 exposed a loss of focus when the native header moved. Retries with tracing masked the timing dependency. A dedicated regression test reproduced it before the fix. The final ZIP passed three repeats of the focus check and of the original full list capture on each of the three instances. Initial failures are in `interim-2014/`. New results in `focus-verification.json` and `lists-confirm.json` supplement the full final V/F matrix.
- Hosted CI did not run. The ZIP was checked locally, and the user authorized commit/push. Stage 21 was not started.

## Recovery and reverting to an earlier version

1. Before upgrading, save the ZIP with its SHA-256, a consistent backup of the CRM database and files, global/role/personal settings and the module registration state. Exporting the theme configuration does not back up the database or personal settings.
2. On failure, open `index.php?modernui=off`. An administrator opens `index.php?module=ModernUI&parent=Settings&view=Index&editor=off` or disables the module in the native Module Manager. This works without Vue.
3. If extraction did not finish or files are missing, reinstall **the same complete ZIP** through Module Manager. Do not copy individual files or run Recovery with a partial package. Once the lock is released, run “Recover.” Check the schema status, version, absence of errors and the ordinary-user scenario, then compare the settings documents.
4. Reverting to older code is permissible only after checking schema compatibility. If the database is newer than the code, the theme stays off (`MU_SCHEMA_NEWER`). There is no down migration. To restore the full state, recover the matching database and files from backup in an isolated instance and repeat acceptance testing. Do not restore the entire database over new user records without a separate decision.
5. Reinstalling after removal preserves tables and settings but turns the theme off. This is the normal reinstall policy. It does not roll back the database. Removal with purge is irreversible without a backup.

Steps 2–3, the reinstall policy and rejection of a newer schema were checked in PACKAGE and on a real temporary MySQL instance, respectively. The full backup includes the clean CRM database and files. The only exclusions are runtime cache contents, compiled templates and logs.

Full backup/restore for the main acceptance ZIP was tested on a separate isolated instance. Database dumps before and after restoration were byte-identical, `tar --compare` verified files, and the settings documents, roles/formats and module probe matched. After restoration the admin and restricted user signed in, opened a themed list and record, and opened the standard list. The clone’s settings were restored. Artifacts are in `recovery/report.json`, with raw dumps and archive in the local directory. The main clean instance was not overwritten.

Reverting to an older version by replacing files alone was not tested and is not proposed as a data rollback.
