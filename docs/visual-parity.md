# ModernUI visual acceptance after stage 08

On 2026-11-06 the user requested an interface as close as possible to current Vtiger Cloud, including
layout and how records open. A coherent restyling of v7 alone does not meet that requirement. This
document defines stages 09–21. Stage 09 froze the reference (§5.1–5.2) and demonstrated how to open
a record above its list (`architecture.md` A15). See `ui-audit.md` for observations about that revision
and `PLAN.md` for sequence and status.

## 1. Requirement precedence

- Stages 01–08 remain the record of the implemented infrastructure and compatibility tests.
  Completing them did not establish visual acceptance of the new interface.
- Fixed v7 geometry, a permanently visible module strip/filter panel and exclusively full-page records
  and forms are no longer design requirements. `design.md` §2, §5, §9–12 and `architecture.md` A2/A6, §7
  describe the original implementation. This contract governs later stages wherever they differ.
- Retain the standalone extension ZIP, no core patches/copies or commercial source code, server-side
  permissions, Vtiger business logic, RU/EN/DE, DEV/PACKAGE and the required development-instance matrix.
- Vue owns only its containers. Do not clone forms/jQuery widgets or recreate them with `innerHTML`.
  CSS layout, module-owned wrappers and verified adapters of original nodes are allowed. Before moving
  a node, demonstrate that delegated events, `closest`/ancestor selectors, ID/name/data, widget lifecycle,
  form serialization and full restoration all survive.
- Retain the function even when its position changes. Hide an original element only after a working,
  accessible equivalent is present. Keep unknown extension actions reachable. A hidden old block
  and an empty new button do not satisfy the requirement.
- A direct link must still open the full record page. Supported transitions from a list must open the record
  above the list, as in the cloud, through a mechanism verified in stage 09. Document the full-page fallback
  for an incompatible extension separately. It does not establish visual parity for native Accounts,
  Contacts, Leads or inventory modules.

## 2. Two independent acceptance criteria

**V — visual parity:** compare with a frozen cloud reference. Check structure, hierarchy, position,
size, surfaces, palette, typography, icons and interaction states.

**F — functional compatibility:** compare with the same Vtiger 8.4 instance with the theme disabled.
Check access, actions, validation, events, saving, values, calculations, documents and integrations.

A UI stage is complete only when both V=PASS and F=PASS for its scope. `task test:screens` checks accessible
actions and errors; its `full`/`islands` classifications do not establish V=PASS. Passing unit/e2e tests,
a screenshot count or an error-free JS console does not by itself establish visual parity with the cloud.

## 3. Freezing the reference

Stage 09 builds on the existing audit:

1. Inspect the live cloud in an authenticated Chrome session via Playwriter. Record date, language,
   appearance setting, density, zoom, viewport and DPR. If the cloud shows a different variant,
   establish why. Keep variants separate and document any change in target.
2. Main desktop viewport: **1440×1000, 100% zoom, DPR 1**. Also check 1920×1000 and 1024×900.
   At 768×1024, 412×915 and 200% zoom, provide working responsive behavior without reproducing cloud defects.
3. Capture the same states: menu closed/open, list/selection/filter, record Summary/Details/relationship,
   edit/create/quick create, search/dialog and settings. Wait for fonts, data and animations to finish.
   Verify ModernUI is active and rule out safe mode or a broken source link.
4. Choose comparable capabilities: matching field types, similar column counts, label lengths and
   synthetic records. Lists with different fields or amounts of data cannot yield a meaningful pixel diff.
   Retain working fields. Save the comparison settings and restore them afterward.
5. Keep screenshots, DOM measurements, record links and the reference manifest only in the private directory
   specified in `PRIVATE.md`. Publish neutral screen IDs and measurements. The manifest records ID,
   route/steps, role, language, viewport/DPR/zoom, state, theme version/build hash, screenshot path and
   SHA-256, and masks.
6. Save “cloud”, “ModernUI before”, “ModernUI after”, the measurement table and side-by-side comparison
   separately. Preserve the original cloud reference. Updating it requires a reason and retention of the
   previous version. A failing test alone does not justify replacing the baseline.
7. If live access is unavailable, work from dated frozen evidence. A required screen that has never been
   examined stays `unverified`. Do not invent its appearance or mark it complete. Neither the shipped
   module nor ordinary CI should require cloud access.

Trial banners, ads, account data, the logo of a particular organization, record text and commercial cloud
functions are outside the copying requirement. Define their exclusions before comparing. Masks must not
cover a header, panel, field, table, button or other area of disagreement.

## 4. Required screen matrix

| ID | Screen and states | Expected result | Stage |
|---|---|---|---|
| V01 | Header, favorites, global search, user menu | One primary row at the cloud height. Search/title/logo/actions in their intended places, without the two additional v7 rows. | 10–11 |
| V02 | Mega menu: groups, search, no results, long menu | Cloud geometry, groups and columns, colored icons, active section and working links for permitted modules. | 11 |
| V03 | Leads/Contacts/Accounts: list, empty, loading, selected rows, filter, sort, pagination | Compact toolbar, table and expandable view selector without a permanent global module strip or filter tree. | 12 |
| V04 | SalesOrder/Quotes/Invoice/PurchaseOrder: list | Same frame. Preserve additional counters, buttons and semantic colors without letting them dictate the whole module's appearance. | 12, 17 |
| V05 | Record from a list, Summary, Details, history, relationship, documents | Cloud-style container, header, tabs, summary, panels, sections and scroll region. Return to the previous list state. | 13 |
| V06 | Full page by direct URL, reload, new tab, Back/Forward | Same internal record layout. Native link works and the context is correctly and explicitly restored. | 13–14 |
| V07 | Create/edit, inline edit, quick create, errors, read-only | Cloud fields, blocks, section navigation, header/footer and working Cancel/Save. Recoloring the outside of the old form is insufficient. | 14 |
| V08 | Inventory: line items, selection, taxes, discounts, currency, totals | Consistent table and popups, with native calculations and extensions. | 14 |
| V09 | CRM settings: home, search, users, roles, fields, picklists, workflows, Module Manager | Cloud organization of the settings directory and a common page frame, exposing actual Open Source capabilities only. | 15 |
| V10 | ModernUI: appearance, menu, scope, compatibility and transfer; personal preferences | A full cloud-style product page with clear hierarchy and Save behavior. Remove duplicate headers and undifferentiated technical details. | 16 |
| V11 | Home, calendar, reports, documents, import, mail, selection popups, notifications | Shared frame and consistent presentation for corresponding functions. Complex widgets remain operational. | 17 |
| V12 | Required extension matrix, unfamiliar module, fallback, narrow screen, RU/EN/DE | Keep workflows and available actions; demonstrate narrowly scoped exceptions. Preserve the main appearance on other screens. | 17–20 |

This list is a minimum. Use the inventory of actual installed screens from stage 08 for coverage. Apply
the common design for a custom module's screen type even if it has no cloud counterpart. A SaaS-only
function is an exception for that function, not the entire v7 record view.

## 5. Measurable acceptance

At stage 09, build a table of element → reference → tolerance → method → evidence. Initial observations:
56 px primary cloud header, roughly 42 px favorites bar, primary color `#3978fe`, white surfaces, pale gray
background, Poppins for Latin and a modal with 12 px radius. Use these as starting points and measure the
remaining tokens. The reference varies across screen families: the cloud system settings examined used OpenSans,
with no sidebar on the settings home page and one on its Users page. Record typography/layout per family.
A universal Poppins or “no sidebars anywhere” rule would be incorrect.

- **Structure is required:** match the target's lack of an extra global sidebar, number of header rows,
  placement of actions/tabs/sections, record-opening behavior and scroll region. An overall pixel-difference
  percentage cannot compensate for the wrong structure.
- **Geometry:** heights and spacing of typical elements ±2 CSS px, positions of major regions ±4 CSS px for
  the same viewport and comparable data. Use measured breakpoints for relative widths. Prevent overflow
  and overlap.
- **Color:** computed primary surfaces, accent, text and dividers match the reference. List contrast/semantic
  color exceptions per element and measure the smallest necessary variation. A general accessibility claim
  does not justify darkening the whole interface.
- **Typography:** record family or licensed equivalent, size, weight and line height separately. Obtain
  Poppins from an official open distribution after checking the license; do not extract it from a commercial
  bundle. Select a Cyrillic fallback against the live reference and record it. Coverage of three languages
  alone does not establish that Inter looks the same.
- **States:** check normal/hover/focus/active/disabled/loading/error independently. The primary list action
  must look primary. An inherited `.btn-default` class does not justify a white button.
- **Screenshots:** inspect pairs and overlays by region. Measure header, toolbar, table, record, form and
  settings individually. An overall similarity percentage is not an acceptance criterion. For comparable,
  deterministic regions, stage 09 sets a threshold after two repeat captures of the reference. For differing
  data, use measurements and manual per-element assessment.
- **Automation:** local regression screenshots protect accepted ModernUI appearance. An independent comparison
  with the cloud is still required. CI uses only publishable synthetic fixtures, without a signed-in cloud session,
  development screenshots or secrets. Stages 09/18 implement and document missing tools. Report a command
  as passed only after the tool exists and the check has run.

### 5.1. Thresholds and tooling (stage 09, 2026-11-07)

- **Reference noise:** two captures of a cloud state (list after reload, record overlay reopened) showed
  0 differing pixels out of 1,440,000. A repeat is stable if ≤ 0.1% of pixels in a comparable region have
  a channel difference > 16. Otherwise recapture after resolving animation, data or banner changes.
- **Cloud ↔ ModernUI:** data and language differ, so there is no pixel percentage. The geometry table for
  named elements (`dev/visual/states.json`) uses size ±2 px, position ±4 px (offset page-flow elements for
  the excluded trial strip), and exact computed styles. Structure is mandatory. An extra sidebar fails the
  start-of-list position (`listLeft`: 0 in the cloud, 257 px with the theme's filter tree, 299 px with the strip).
- **ModernUI ↔ accepted ModernUI appearance** (regression after stage 18): per region, ≤ 0.5% of pixels with
  a channel difference > 16.
- Commands: `task visual:pairs` (theme screenshots and measurements in `MU_VISUAL_DIR`, a private directory for
  development) → `task visual:compare` (`MU_VISUAL_REFERENCE` is the private reference directory), producing
  “cloud | theme” pairs and `geometry.md`. `python3 dev/visual/compare.py --noise a.png b.png` measures repeat
  noise. CI does not access the cloud.

### 5.2. V01–V12 reference (frozen 2026-11-07, private manifest)

| ID | Reference | Gaps (owner) | Verification method |
|---|---|---|---|
| V01 | Header and favorites on lists, measurements. Stage 11: user menu, global search open (private measurements). | — | Geometry table and pairs (`V01-header`). |
| V02 | Menu open, search with/without results. Stage 11: long menu (columns and scrolling), hover, active section. | — | Pairs and panel/column measurements (`V02-menu`, `V02-menu-search-empty`). |
| V03 | Stage 12: Organizations, normal list, selected rows, filter, sort, empty, actual loading; 1440 × 1000. | None in stage 12 scope. | `dev/visual/lists.json`, paired screenshots and geometry. Loading caveat in `design.md` §13.8. |
| V04 | Stage 12: SalesOrder with a synthetic order and the empty list after its deletion. | Special inventory functions: 17. | `dev/visual/lists.json`. Compare instance templates and counters to v7 separately. |
| V05 | Stage 13: Summary, Details, history and Documents above the list, re-inspected in Chrome. | None in stage 13 scope. Open Source feature set documented separately. | `dev/visual/records-states.json`, 58 measurements on each PACKAGE instance and manual inspection of pairs. |
| V06 | Stages 13–14: direct record page and form, refresh/new tab, Back/Forward. | None in stages 13–14 scope. | Direct pages, `layout`, `cloud-records`, `cloud-forms`. URLs: `architecture.md` §7.10–7.11. |
| V07 | Stage 14: create/edit, error, confirmation, quick create, full form, inline and read-only. | None in stage 14 scope. | `dev/visual/forms.json`, geometry and real-save scenarios. |
| V08 | Stage 14: line items, selection, taxes/discounts, currency and totals. | None in stage 14 scope. | Pairs and measurements, native inventory, requests and reopening with theme OFF/ON. |
| V09 | Stage 15: settings home, search with/without matches, Users, Roles, Profiles, Layouts & Fields, Picklists with dialog, Workflows, Module Manager (v8, OpenSans), 2026-11-08. | None in stage 15 scope. | `dev/visual/settings.json`, 266 measurements and pair review on each PACKAGE instance. F: `cloud-settings`, `screens`. |
| V10 | Stage 16: no exact page counterpart. Same-role components: v8 settings frame/header (Configuration Editor), record tabs/secondary button, list toolbar/view selector, edit-dialog cards/labels/fields/footer, confirmation, Personalize and its Add modules panel, 2026-11-09. | None in stage 16 scope. | `dev/visual/modernui.json`: 118 measurements on each PACKAGE instance plus a review of the overall composition in RU/EN/DE across widths. |
| V11 | Stage 17, 2026-11-11: calendar (week, month, Add Event), reports (list, result, conditions, Add Report dialog), New Import dialog, Dashboard, Recycle Bin, Email Templates, Inbox. | Home returned a cloud routing error (Dashboard is the counterpart). No instance had a connected mailbox for Mail Manager. | `dev/visual/special.json`: 12 pairs, 181 measurements and pair review on each PACKAGE instance. |
| V12 | 1024 and font sample. Stage 18: RU/DE in current cloud, 1920/1440/1024/768/412 and 200%. | Full F/lifecycle: 20. | `visual-acceptance.md`, synthetic captures and width/language scenarios. D33 fixed. |

See `design.md` §13.3 for discrepancies D01–D35 and their assigned stages.

### 5.3. Foundation (stage 10, 2026-11-07)

Check tokens, type and component states independently of the page frame. The `foundation` scenario
(`task test:foundation`, both instance types) measures the computed style of a real v7 element or island
with the corresponding role and compares it to cloud measurements (`frontend/e2e/foundation-reference.ts`
stores only numbers and colors; private source: the stage's `cloud-states.json`). Styles match exactly and
dimensions within ±2 px. Intentional differences receive an `exception` and reason (`design.md` §13.5).
This establishes V for the foundation. Stages 11–17 and `task visual:compare` cover V for screen layout.

### 5.4. Navigation (stage 11, 2026-11-07)

V01 and V02 use `V01-header`, `V02-menu` and `V02-menu-search-empty` (`dev/visual/states.json`).
Header, favorites, menu button, title, search, avatar, toolbar, menu panel/strip, columns, entries and footer
were within tolerance. Instance data (logo, initials) was excluded. Functional scenarios are `navigation`
(stage 11), `modernui` (failure, no JS, standard view), `layout` and `screens` (v7 strip entries in contextual
navigation). Results and table: `design.md` §13.7.

## 6. Deviations and blockers

Keep a register: ID → screen/state → cloud → expected result → current result → reason → evidence of
technical constraint → stage assigned to the fix → V/F status. Statuses: `not started`, `in progress`,
`unverified`, `passed`, `agreed exception`. Link every `passed` entry to its supporting artifact.

- **P0:** theme will not activate, blank screen, loss of data/permissions/actions, inaccessible Save/Cancel.
- **P1:** wrong frame/sidebars, old record/form/settings layout, wrong primary action, materially different
  main colors or font, missing required state/screen.
- **P2:** local spacing, non-primary icon, shadow or secondary detail out of tolerance.

A visual stage cannot close with a P0/P1 inside its scope. Fix P2s in their stage too. A residual issue must
be a specific, agreed exception; a general promise of later polishing is insufficient. Ordinary edits do
not need individual approval. Ask the user when a demonstrated constraint changes the promised result, and
bring options and evidence first. An unavailable browser or difficult adapter does not establish agreement
to deviate.

Permitted categories: absent SaaS function, security/permissions, proven accessibility need, a specific
incompatible extension screen, or responsive behavior that improves on the cloud. Keep each exception within
its scope. Disabling one adapter locally must preserve the cloud layout on other screens.

## 7. Evidence required at the end of each stage

- Implemented matrix IDs and resolved discrepancies. Give the reason and next stage for remaining items.
- “Cloud/result” and “before/after” pairs, measurements, viewport, locale, theme state and build.
- Independent V/F results, commands and verification limits. Code and static artifacts alone do not establish
  live-screen behavior.
- For UI changes, exercise DEV and the installed ZIP in PACKAGE on development and clean 8.4, with PHP 8.1
  at the web root and 8.5 in a subdirectory per the existing matrix. Use the same artifact, then restore DEV.
  Stage 09's short prototype must also be tested from an installed ZIP on both instance types.
- Update `PLAN.md`, the current specification and private journal, and run `task privacy`. In the final response,
  credit a stage only for criteria actually met. Leave the next stage for its own session.

### Stage 12 lists

`dev/visual/lists.json` links V03–V04 to same-day cloud captures without the trial banner.
Select it with `MU_VISUAL_STATES` for `visual:pairs` and `--states` for comparison. Table width/start,
header/row height, buttons and the open panel are checked separately. Differences in row count, fields,
language, extra counters and extension actions have specific explanations in `design.md` §13.8. Verify
their functionality in F. Development screenshots remain private.

Stage verification: six state pairs and 156 geometry/type comparisons on development and each clean
instance, with coordinates ±4 px, dimensions ±2 px, exact listed styles and no missing reference.
The frame, filter panel, selected row, inventory and empty results were also inspected in pairs. See
`design.md` §13.8 for native-action differences and the empty-state illustration.

### Stage 13 record views

The cloud sequence list → Summary → Details → Documents → Updates → close was repeated in the user's Chrome
via Playwriter, and the direct record page was opened. Five screenshots were frozen. Previous shell measurements
were rechecked. Choose `dev/visual/records-states.json` through `MU_VISUAL_STATES` for `visual:pairs` and
`--states` for `visual:compare`.

PACKAGE 0.11.0 on development and both clean instances produced five pairs and 58 in-tolerance comparisons
per instance, with 0 out of tolerance and 0 missing references. Checks covered the overlay, header, tabs,
section navigation, search and Details values. Summary, empty Documents and history were also reviewed as
compositions. The direct Detail page has a separate manually reviewed pair: it uses the same internal
design while preserving additional module actions and Open Source tags (`design.md` §13.9). Its absolute
coordinates are outside the 58 comparisons. The stage 09 prototype screenshots remain as “before”, and
the private manifest records material hashes.

F was confirmed separately: native DOM/actions/permissions and requests against the same unthemed CRM,
saved values, relationships/comments/documents, errors, browser history and return to list. `cloud-records`
covers RU/EN/DE, 1440/1024/768/412 and 720 CSS px (200%). There is no claim of pixel equality between
different data. The full form was checked separately in stage 14 below.

### Stage 14 forms

In the user's Chrome via Playwriter, the full form, create, Quick Create, required-field error, discard-changes
confirmation, inventory and its popups were remeasured. `dev/visual/forms.json` contains six V07–V08 pairs.
PACKAGE 0.12.0 on development and both clean instances had 148 measurements per instance: coordinates ±4 px,
dimensions ±2 px, exact specified styles; 0 out of tolerance, 0 missing references. Screenshot inspection by
region also revealed an overlay dimming layer and confirmation-button order absent from the measurements.
Both were corrected.

The full form has section navigation, search, cards and a sticky footer. Quick Create has its own compact
dialog. Direct Edit preserves the native module action bar above the form. The field set, Quick Create height,
additional actions, inventory columns and popups depend on Open Source and extensions. `design.md` §13.10
defines the comparison limits. Different data calls for measurement and manual review rather than one
whole-window similarity percentage.

F compares the same unthemed CRM: field DOM and values, required status/dependencies, original Save/SaveAjax
request, reopening and deletion of synthetic records. Inventory uses the tests' own active products/services
with taxes: two saved lines with different taxes and discounts, currency, shipping, adjustment, deletion and
reordering. OFF/ON totals match. Separate checks covered permissions, pending state/double click, HTTP 500/retry,
Cancel/Back, duplicate, a special redirect, documents and native widgets. e2e covers RU/EN/DE, 1440/1024/768/412
and 200%; Chrome additionally covered the 1920 px wide form and narrow inventory. Command results and the package
are recorded in the journal.

### Stage 15 settings

The user's Chrome and Playwriter covered the cloud settings home, search (matches and “No matches found”),
Users, Roles, Profiles, Layouts & Fields with a selected module, Picklist Field Values with a module and Add
Value dialog, Workflows and Module Manager. CDP captured the background tab with focus emulation without bringing
the tab forward. `dev/visual/settings.json` contains 11 states and their `cloud` selectors. Reference measurements
and screenshots are private.

PACKAGE 0.13.0 on development and both clean instances had 266 values in tolerance per instance, 0 outside
and 0 without a reference (coordinates ±4 px, size ±2 px, exact specified styles). Pair inspection led to fixes
for the directory group header row (+6 px), empty-result spacing, root role, tabs, picklist-value table labels
and width, layout editor field cards, Module Manager checkboxes and direct-edit form position. `design.md`
§13.11 documents differences due to Open Source versus SaaS, language and installed extensions. Compare the
frame and components individually; absolute coordinates cannot compare differing entries and data.

F checks the same unthemed CRM: directory entries, addresses and summary, search matches, page actions/handlers,
drag and drop, switches, dialogs without saving, restricted-user permissions and real changes on the clean
instance (role, user, field, picklist value, handler). Verify each effect and use native deletion.
`test:screens` covers all settings menu entries with and without the theme.

### Stage 16 ModernUI page

There is no exact cloud settings page for this module. The reference therefore compares components serving the
same role. In the user's Chrome via Playwriter on 2026-11-09 at 1440 × 1000, this included Configuration Editor
(view and edit without saving), Customer Portal, My Preferences, record edit and discard-changes dialogs (edit
canceled, record unchanged), record tabs, list toolbar and the mega menu's Personalize and “Add modules to …”
panels (closed without Update). Nothing was saved in the cloud. `dev/visual/modernui.json` contains 8 ModernUI
states, each with its own same-role cloud reference. Only page frame and title use coordinate comparisons. For
other elements compare dimensions (±2 px) and computed styles (exact).

PACKAGE 0.14.0 on development and both clean instances: 118 measurements in tolerance per instance, 0 outside,
0 unreferenced. V09 controls (`dev/visual/settings.json`) stayed within tolerance for all 266 values: changing
the ModernUI page frame's font had not affected other settings pages. The first iteration fixed the scope bar
background (same `#eff0f2` as the list bar), favorites tile width 160 px and gap 8 px, Favorites label 14 px
regular, Add Modules button 32 px / 12 px / radius 3.2, module selection panel (`#dee2e6` border, radius 4,
shadow) and footer buttons 36.5 px high. The active-tab indicator uses the stage 10 component's 3 px inset
shadow. The cloud uses a bottom border of the same thickness and color; `foundation` checks the color.

The overall composition was assessed using all section/dialog screenshots: RU (development), EN and DE (clean),
1440/1024/768/412 and 720 CSS px (200%). One title, scope shown before editing, preview leaves room for the form,
footer always visible and no horizontal scroll. F uses `test:settings-page` and existing `settings`, `modernui`,
`foundation` and `cloud-settings` against the same unthemed CRM and the page's server-rendered forms
(`&editor=off`, no JavaScript).

### Other screens in stage 17

In the user's Chrome via Playwriter on 2026-11-11 at 1440 × 1000: Calendar (week, month, day, Add Event),
Reports (list, result, Show Conditions, Add Report dialog), New Import, Dashboard, Recycle Bin, Email Templates,
Inbox, Actions, Events and Find Duplicates. CDP `Page.captureScreenshot` captured the background tab with focus
emulation and retry. Nothing was saved. `dev/visual/special.json` defines 12 states with cloud selectors and
steps (`cloud`, `cloudSteps`). Reference and screenshots are private.

Compare corresponding components: calendar panel (x, width, title, 18 px checkbox, label), calendar toolbar
(x, height, background), Today and date range, grid header (53 px, uppercase, current day), axis and lines;
report list as V03; result row (y, 64 px, background), 18/400 title, Edit Conditions, `#f9f9fa` page, criteria
and data cards; wizard dialog (surface, radius, shadow), steps (35 px, colors) and Next; import dialog (y, width,
radius, shadow, 51 px header, title, steps, 33.5 px Next); Dashboard toolbar/selector and widget card/title;
Recycle Bin bar, module selector and Empty Recycle Bin; templates toolbar, Add and table; Quick Create Event
dialog. The stage 11 page toolbar stays above the calendar, so the calendar grid's y coordinate is excluded
(`design.md` §13.13). Only screenshot pairs apply to Mail Manager because cloud Inbox is a different function.

PACKAGE 0.15.0 on development and both clean instances: 181 in-tolerance values per instance, 0 outside, 0
without reference; pairs reviewed. Screenshot review led to corrections to the wizard step's inner gray border,
the wizard footer outside its dialog (v7 anchors it to the viewport), the import dialog height (the file selector
had inline `margin-bottom: 100%`), dialog footer-button order, Reports/Recycle Bin breadcrumbs in the header
and module title truncation at 160 px. Control sets from previous stages (lists, records-states, forms, settings,
modernui) stayed unchanged. In the original stage 09 `states.json`, three values outside tolerance (list-toolbar
background, prototype overlay button, focused-field border) had the same results on 0.14.1. Stage 12–14 sets
superseded them.

F uses `test:special-screens` and earlier `special`, `lists` and `navigation` against the same unthemed CRM.
`test:screens` checks all screens in these families with and without the theme.

### Overall stage 18 acceptance

See [visual-acceptance.md](visual-acceptance.md) for results and outstanding limitations. Eight sets connect
58 states with 1137 geometry/style comparisons per PACKAGE instance. `acceptance.json` adds the current
profile menu, open search and empty mega menu to the frozen references. Before, after and cloud captures
remain separate, identified by version and SHA-256.

`task visual:capture` and `task visual:regression` check the accepted result only on clean synthetic instances.
They also check scene composition, viewport, language, region coordinates and absence of masks. Stable capture
requires identical consecutive frames; the test project pins Chromium's antialiasing mode. There is no scaling
or automatic acceptance. The baseline manifest records the calibrated threshold, browser and repeat results.

50 synthetic baselines were accepted. Maximum observed noise was 0.082816%, with a threshold of 0.1% at RGB
difference > 16. All three comparisons passed (two PHP platforms and one repeat). Deliberate corruption of a
real capture failed as expected. Changing browser requires reviewing the baseline, not increasing tolerances.

### Stage 19 quality

Changes in 0.17.0 addressed functional defects, accessibility and the CSS build. Tests showed the new CSS
target was visually neutral: replacing the old skin on the same loaded page left computed styles of every
element and pseudo-element unchanged across 18 states. `design.md` §13.15 lists local accessibility changes
and their effect on V. E4 is the only new exception: links in v7 footer text and the module's own pages are
underlined (the cloud has no footer). See “Stage 19” in `visual-acceptance.md` for the repeat of stage 18 and
accepted-snapshot regression. The dependency update did not overwrite the accepted images.

### Release 1.0.0, stage 21

The installable ZIP `4c1d7ac97819802105229f9506a6a1abaf9c7517371bf7e9b2c7fecec3933dbb` passed all eight
sets again: 58 scenes / 1137 comparisons on development PACKAGE and two new official 8.4.0 installations.
Hashes of frozen cloud sources were checked before capture. Both clean instances passed local regression
for all 50 synthetic regions with the same baseline and tolerance. The live cloud and installed package
were also inspected in Chrome via Playwriter. See [release.md](release.md) for the final F scope and instructions.
Previous reports remain tied to their original ZIPs.
