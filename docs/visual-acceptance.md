# Stage 18 visual acceptance

Acceptance for version **0.16.0** on Vtiger Open Source 8.4.0. This report distinguishes Cloud visual comparisons (V), functional checks against the same CRM without the theme (F), and subsequent regression checks for the accepted design. The stage is complete: V01–V12 were accepted and the affected functions were verified. No P0/P1 issues remained open within the scope of this stage.

## Reference and reproducibility

The original stage 09 manifest and all screenshots/measurements used for 09 and 12–17 are pinned by SHA-256 in the private manifest. Version 0.15.0 before fixes, intermediate runs and the final 0.16.0 ZIP were saved separately. Theme screenshots did not overwrite the Cloud reference. The primary comparison uses 1440 × 1000, DPR 1, 100%, with the same state and language. Administrator settings and favorites are saved, restored and checked against their original values. Public screenshots use only new clean instances and synthetic data from the standard `clean:seed`.

Final ZIP: **84 files, 705516 bytes**, SHA-256 `16f76421e0576d9b10a54d64c17389c75523947cbeb7737e0e8d5284447f340c`. The ZIP was imported through the native importer on the development instance, two existing clean instances and two new instances used to reproduce CI. On the three primary instances all 83 installed files matched the ZIP.

In the user's Chrome session, Playwriter was used to recheck the header, search, profile, mega menu, list and record views in RU/DE. The current Cloud build 9.26.10.2 differs from the pinned 9.26.10.1. No change to the geometry of the main components was found. The trial banner was explicitly excluded. Separate set 18, `dev/visual/acceptance.json`, adds numeric checks for open search, the profile and an empty menu. The original Cloud profile language was restored after the check.

Paired screenshots are saved at their actual sizes without stretching either to fit the other. Each explicitly listed region gets an overlay/diff and a `regions.json` file with its original rectangles. Position is checked separately against the table. There is no global pixel score across different CRM data. Widths and text are not masked, and `full` does not count as evidence of visual acceptance. A missing reference, capture or measured style now blocks comparison.

## Discrepancies fixed

| Area | Before | After and regression coverage |
|---|---|---|
| V09, empty settings search | Two elements with `grid-row: 3` created an implicit second column. On the clean instance the message center was at 1288.5 instead of 720 px. | Both elements occupy an explicit column. The message width matches the directory, including with Chrome's regular scrollbar. A check for the center was added alongside the existing checks for height and color. |
| V02, search with no results | The message appeared at the top of the module column, with empty headings and groups around it. | The empty state fills the menu's work area. Text at 1440 × 1000: x=23, y≈595, w=811, h=27. Cloud: 23/595/811/27. The theme uses its own open icon in place of the commercial illustration. Search still includes utility links. |
| V12, list at 412/720 px | The filter and search controls obscured the beginning of the module name. The button clickability test did not catch it. | The module name and filter occupy separate halves of the row. In Chrome at 412 px, the filter has x=12, w=126, and the heading x=263, w=115. The test now checks their relative positions in RU/EN/DE. |
| V05, record title row | With native spacing the row was 29 px high at a line-height of 30 px, y=41.5. Text rasterization was unstable. | The row is 30 px high, with no bottom margin, at y=41. The text fits on one line. The diagnostic check produced 12 identical text captures. Repeat pairs and F checks passed on the final package. |
| V11, duplicate records panel | The Create List and Close buttons overlapped by 8 × 8 px. The native minimum height pushed the bottom of the panel beyond the viewport. | The native minimum height was reset and the panel constrained to the viewport. Right-side header spacing: Create x=236..267, Close x=279..307. Independent checks cover bounds and native actions, with a dedicated synthetic region. Cloud has no directly equivalent screen. The checks assess the panel's visual language and functionality. |
| V01/V05/V07 checks | The measurements targeted a transparent panel parent, a hidden first action and the field's focused state instead of its ordinary state. | The checks now use the actual `::before` surface, visible Edit action and field after focus leaves it. The existing Cloud reference was retained. |

## V01–V12 coverage

The `reference`/`screenshot` JSON fields specify the reference ID. The private manifest links it to its file, hash, build, language and state. After ZIP installation, all sets run on the development instance in PACKAGE mode and on clean PHP 8.1 (URL root) / 8.5 (subdirectory) instances.

| Set | States | Comparisons per instance |
|---|---:|---:|
| `states` | 7 | 186 |
| `lists` | 6 | 156 |
| `records-states` | 5 | 58 |
| `forms` | 6 | 148 |
| `settings` | 11 | 267 |
| `modernui` | 8 | 118 |
| `special` | 12 | 181 |
| `acceptance` | 3 | 23 |
| Total | 58 | 1137 |

The full set passed on three PACKAGE instances after D34. The subsequent D35 changed only the duplicate panel CSS. Only the skin CSS and its manifest entry changed in the ZIP. All other files were identical. On the final package, the entire affected V11 family was rerun on all three instances (181 PASS on each), along with an extended 50-region check. The original full results are preserved separately from the reruns.

| ID | Sets and areas checked | Comparison scope |
|---|---|---|
| V01 | `states`, `acceptance`: favorites, main row, actions, expanded search and open profile menu | The profile menu height depends on available features. Its width, surface and typography are compared exactly. |
| V02 | `states`, `acceptance`: groups, search, empty state, links, active state and long groups | The commercial illustration is not copied. Open Source utility links remain available. |
| V03 | `lists`, `regression`: Accounts/Contacts/Leads, filters, selected rows, sorting and the empty state. Component states are covered by `foundation`. | Columns and records differ. The comparison checks structure and measurements without a global pixel score. |
| V04 | `lists`, `regression`: SalesOrder/Quotes/Invoice/PurchaseOrder | Counters and extension actions are retained. Data is not removed to obtain a screenshot. |
| V05 | `records-states`: Summary, Details, documents and history. `states` covers the overlay and header. | Native Open Source Summary and related records, with no simulated SaaS One View. |
| V06 | `records-states`, `regression`: direct record detail page, sections and ordinary links | The direct page keeps its native actions and tags. Overlay coordinates do not apply to it. |
| V07 | `forms`: create/edit, validation error, Quick Create and confirmation. `foundation` covers hover/focus/disabled/readonly. | Native validation and field types are retained. Additional core messages remain visible. |
| V08 | `forms`: inventory, options, fields and totals | Native calculations, columns and widgets remain functional rather than being represented by a SaaS screenshot. |
| V09 | `settings`: home, search matches/empty state, Users/Roles/Profiles, Layouts, Picklists/dialog, Workflows and Modules | Available entries and functions depend on the Open Source installation and permissions. |
| V10 | `modernui`: frame, tabs, scope, fields, menu/directory, confirmation and preferences | Cloud has no directly equivalent page. Components are compared by role, and composition is assessed separately. |
| V11 | `special`: calendar, widgets, reports/conditions/wizard, import, recycle bin, templates, event and mail | Native FullCalendar/gridster/wizards. No mailboxes were configured. Dashboard is compared by role with Cloud Home. |
| V12 | `regression`, width/language scenarios and the OFF/ON screen catalog | 1920/1440/1024/768/412, 200% represented by 720 CSS px, RU/EN/DE, the unknown Gadgets module and the extension matrix |

The specific exceptions from earlier stages remain in `design.md` §13.8–13.13. They apply to particular functions or widgets. They do not permit the old header, a permanent global sidebar or opening list records only as full pages. No new exceptions to these requirements were introduced.

## Regression checks

`task visual:capture` creates candidates only on the clean instance. `task visual:regression` compares them with the reviewed images in `tests/visual/accepted`. `dev/visual/regression.json` specifies regions, states, languages and viewports. Region geometry is checked to the pixel without masks. Missing captures or a changed scene inventory fail the check. There is no command that automatically updates the baseline.

The 50 regions cover expanded menus, tables and selected rows, empty states, record headers and fields, create/edit/error/Quick Create, inventory, settings directory/dialog, the complete ModernUI page with navigation, calendar, import, the report wizard and the open duplicate panel. Additional widths are 1920, 1024, 768, 412 and 720. The menu is covered in RU/DE. No text or sidebar is masked.

During calibration the first capture caught unstable title rasterization (up to 1.37% of the region differed). Waiting for one stable frame was insufficient. The cause was the fractional baseline in D34 and was fixed in the interface. The diagnostic frames were not accepted as baselines. Capture also waits for two identical consecutive frames and stops after ten unsuccessful attempts. Chromium is pinned to a mode without LCD antialiasing. Text remains unmasked. The row defect was fixed in the UI. The revised threshold for arrow noise is documented below. The baseline manifest records Chromium 153.0.8010.12 / Playwright 1.63.0, Ubuntu 24.04 and rerun results. In the final 50 scenes, comparing PHP 8.1 with 8.5 gave a maximum of 80 pixels (0.082816%). Repeating PHP 8.1 gave 20 pixels (0.020704%). Only the back arrow's antialiasing differed. Text and geometry matched. The accepted threshold is **0.1%** with an RGB channel difference > 16. All three comparisons passed. Initial calibration of 49 regions found 28 pixels and set a threshold of 0.04%. The extended run stopped at 80 differing pixels in the Unicode arrow in x=21..43/y=31..40. Separate inspection showed that only the raster of this character changed. Text and all other regions matched. The threshold was revised based on that measurement, and the previous 49 PNGs were not overwritten. Changing the browser version requires a separate review. A deliberate change to the mobile screenshot (0.752427%) was rejected. The original baselines remained unchanged after the checks.

**Maintainer decision on 2026-11-12:** GitHub CI was disabled and the current hosted run was canceled. The push/PR triggers were removed. Enabling CI or starting a run requires a new explicit request. The local scenarios and accepted baselines were retained. The last full local rerun returned 100/100 PASS across the two PHP platforms. No successful hosted check is claimed.

The retained `.github/workflows/visual.yml` describes the ZIP build, native installation of two CRM instances, synthetic data setup, import of the same ZIP and comparison of both platforms with the accepted set. Actions are pinned to full SHAs. No Cloud login, private files or development data are needed. On failure, difference images are uploaded only from the synthetic results directory. The same process was checked locally with separate empty volumes. An independent build using fresh dependencies and the same `SOURCE_DATE_EPOCH` produced a ZIP with an identical SHA-256. At the time of initial acceptance, hosted Actions had not yet run: publishing the branch was outside the request. The local evidence extends only that far. Results after publication require a separate Actions run.

The first hosted attempts exposed two test-environment dependencies. Without system Arial/Noto Sans there were 15 text differences despite matching geometry. A visible installer button could also be clicked before its native handler was bound. The fonts are now pinned and their hashes checked before capture. The installer test waits for the handler. The race was reproduced by delaying the script on a separate empty instance and was fixed in the test scenario. The fixes changed no images, tolerance or product code.

The next hosted run returned 99/100 PASS. In the remaining header, 80 pixels differed in the right arrow and 20 in the back arrow. The original Chromium used Noto Sans Math for the right arrow, and DejaVu Sans reproduced the hosted rendering. The capture environment gained an explicit fallback order in `dev/visual/fontconfig.conf` and a SHA check for Noto Sans Math. That rule applies only to the capture browser. The tolerance, images and product CSS remain unchanged.

The next hosted run showed that fallback order alone was insufficient: Chromium still chose DejaVu Sans from the full set of system fonts. The capture process is now limited to seven accepted faces. Every available file is verified by SHA. CDP checks the actual rendered fonts for the record and calendar arrows. The environment check changes no DOM, CSS, PNGs or tolerance. Hosted CDP then identified DejaVu Sans Mono for the right arrow: Chromium builds a general list for a single locale without a family ([Chromium source](https://raw.githubusercontent.com/chromium/chromium/main/ui/gfx/font_fallback_linux.cc)). The rule for that query is pinned before the system aliases and checked for EN/RU/DE. In the reproduced case the chosen DejaVu Sans Mono changes to Noto Sans Math after the rule, while queries for specific families still work.

Affected functionality: `navigation` covers module and utility-link search, keyboard use and all native links. `cloud-settings` covers identical OFF/ON results, the empty search and its centering, system pages, dialogs, and actual changes followed by removal of synthetic data. `lists` covers matching requests/IDs, sorting, selection, columns/tags, PageJump, the profile menu above the actions, a restricted user, AJAX failure and responsive behavior. `settings-page` checks save/reset, inheritance, drafts and recovery. `foundation` checks component states and fonts. See [verification.md](verification.md) for counts and platforms.

The screen catalog is compared OFF/ON. Findings about long links use visible line boxes rather than text clipped by an ellipsis. The attachment field also partially overlaps with the theme off, and both buttons remain accessible. Dedicated tests confirmed correct replacements for collapsed record controls: links retain their href/onclick, native buttons remain accessible, and the menu actually opens hidden related tabs. The extended diagnostic pass across 207 screens does not establish a full F pass. The older visible-action counter did not recognize the record menu and flagged the hidden originals. Dedicated scenarios verified record detail views. Updating the generic auditor belongs to full F acceptance. This run found no unexplained page errors or new horizontal scrolling. The original catalog of 111 screens had 103 PASS and 8 findings. All eight were included in the targeted rerun after D35 and the measurement fix. The final ZIP was checked on 14 screens: 14 PASS, with no lost actions, new overlaps, JS errors or horizontal scrolling. This was a targeted rerun. It does not establish a full F pass for the extended catalog.

Full F/lifecycle acceptance belongs to stage 20. This stage requires checks for every affected function.

DEV was restored with the standard `crm:link -- --force`. The read-only source mounts, registration at 0.16.0 and HTTP 200 were verified. CRM Git status matched the original state, and no incomplete settings backups remained. Documentation and the log were updated. `task privacy` and `git diff --check` passed. Stage 19 had not been started.

## Stage 19 (2026-11-12, 0.17.0, verification incomplete)

Historical entry. The remaining requirements were met in the continuation of stage 20 on final ZIP 0.18.0. The final V/F matrix is in `regression-lifecycle.md`.

The 0.17.0 changes left Cloud's font, palette and geometry untouched. Changing the CSS target was shown to have no visual effect: computed styles matched in all 18 states. Local accessibility changes are in `design.md` §13.15. New exception E4 (underlining in-text links in the v7 footer and the module's own pages) is outside accepted regions. Regression checks of 50 regions on the main clean instances after functional runs found differences only in data (order of synthetic records by last modification time). Styles matched. The fresh-instance and Cloud-pair reruns were deferred until the performance work was complete (`verification.md`, “Stage 19”). Accepted captures were not overwritten.

## Stage 20 — review of two regions (2026-11-13, 0.18.0)

Candidate `aa9cdc35554bd7bdb88d7784b7aa81da203e6344eeabb1b0d3c9c3b3de6a25bd` was installed on a separate fresh Vtiger 8.4 instance. After manual inspection of Cloud Summary in Chrome and both synthetic frames, exactly two changes were accepted. For `V05-summary-fields` the contrast correction in `design.md` §13.15 uses Cloud's label color without additional v7 opacity. `V10-tabs` now includes the newly verified Conditional Layouts adapter in the compatibility directory. This page has no direct Cloud equivalent. Its layout and components retain stage 16 acceptance. PHP 8.1 and 8.5 frames for both regions were byte-identical.

The previous images and manifest are preserved in revision `af905ee` and a local copy. `tests/visual/accepted/manifest.json` records the earlier SHAs, reasons and new package version. The other 48 PNGs, geometry, fonts, unmasked captures and 0.1% tolerance are unchanged. Contacts now uses native sorting by record number so row order no longer depends on matching seed creation timestamps. This makes the scenario reproducible without changing CRM data or the reference PNG. Final V/F results are in `regression-lifecycle.md`.

## Stage 20 — quality fixes, V08 region (2026-11-13)

Only `V08-items` was manually reviewed for candidate `2fe2564c13b8bd3efec1a6b75c1a519ee0f34891fd14dd41d0a91145c54fed92`. Removing the Bootstrap delay when opening the overlay changed label and icon rasterization in this region (1.066640% of pixels at the previous threshold). Installing the actual old and new ZIPs on a separate clean instance showed that the old capture matched the previous PNG byte for byte. All 80 element rectangles, text ranges and computed styles matched, except that the overlay's `transition-duration` changed from 0.3s → 0s. Field sizes and positions stayed the same. A single capture and a full run on both PHP versions produced the same new frame.

The live Cloud form was inspected with Playwriter in Chrome without entering or saving data. Labels still used Poppins, 13 px, weight 400 and line-height 19.5 px. The previous and new synthetic frames were also inspected separately. The manifest records the previous SHA and the reason. The other 49 PNGs, geometry, masks, fonts and 0.1% tolerance were unchanged. A/B evidence is in `.local/stage20/closure/visual-ab/`, and full captures are under `fresh-final/` in that directory. Cloud pairs remain a separate V check. Results are in `regression-lifecycle.md`.

The final 0.18.0 ZIP `e5f558ff538db3cb2cfd55c3a7d0386fd44b27354570a752f40cdcd7086ae00b` was installed again on a further fresh synthetic instance. PHP 8.1 and 8.5 each returned 50/50 PASS against the same accepted images. The 89 installed files on each instance matched the ZIP. Artifacts are in `.local/stage20/closure/fresh-final-v2/`. No further baselines changed.

## 1.0.1 — record header (2026-11-24)

Package 1.0.1 (build `620c6954…74ad04`, contents identical to release `5b45e5c4…12b11`) was installed with Module Manager on fresh official Vtiger 8.4.0 instances, using a separate temporary project, the native installer and seed, PHP 8.1 and 8.5. Of 50 regions, 46 matched the accepted images byte for byte. All four differences were intentional: in `V05-summary`, `V06-documents` and `V06-updates`, the Send Email button (the core `DETAILVIEWBASIC` link) sits in the header next to Edit. On the direct page, `V06-direct`, the tag row no longer sits below the header (the ⓘ control opens it, as in the overlay) and the section bar sits 19.5 px higher. The PHP 8.1 and 8.5 frames were byte-identical. Captures and the V05 Cloud pair were inspected manually. Cloud pairs `records-states`/`states` had 58 and 186 comparisons within tolerance. Previous SHAs and reasons are in `tests/visual/accepted/manifest.json`. The other 46 PNGs, geometry, masks, fonts and 0.1% tolerance were unchanged. After replacement the result was 50/50 on both PHP versions.
