# Interface audit after stage 08

Date: 2026-11-06. The goal was to revise the remaining tasks against the actual Cloud reference. The ModernUI implementation did not change during this session. `PLAN.md` gives the revised sequence, `visual-parity.md` the criteria and `prompts/09-*.md` … `prompts/21-*.md` the assignments.

## 1. What was checked and what the evidence establishes

Playwriter in an authenticated Chrome session was used to inspect Cloud lists, the mega menu, opening a record, Summary/Details, the Edit form, Settings Home and the inner Users page. On the development instance, the audit covered the Contacts list, record detail, entry into Edit, general settings and the ModernUI page. Evidence included screenshots, the accessibility tree, computed styles and geometry, current documents and the theme source. Private materials, routes and precise instance details are in `PRIVATE.md` and the private directory.

On the first visit, the development instance lacked its ModernUI source mounts after an environment restart. The usual `task crm:link` restored them and `task crm:status` confirmed read-only mounts. The theme comparison took place **after** restoring the mounts and confirming that the runtime was active. The initial unthemed v7 display was not recorded as a theme styling defect. Tracked CRM files did not change.

This was a visual audit of the current 0.6.0 build and its settings. It did not run the full compatibility suite again: business-data saves, all roles/modules, PACKAGE and lifecycle were outside this session. Functional preservation is supported only by the individual checks recorded previously. Comparable screenshot pairs are unavailable for some states. The precise artifact inventory is private. Task 09 covers a complete V01–V12 reference, synthetic data and a working integration prototype.

## 2. Main discrepancies

Severity describes the impact on visual fidelity. It does not imply data loss.

| ID | Cloud reference | ModernUI after 08 | Finding / stage |
|---|---|---|---|
| A01 / P1 | One 56 px main header row and a separate favorites bar of about 42 px. The trial banner is outside the theme. | Favorites were added above the two 42 + 42 px v7 rows. The measured `nav` height was 126 px. | The underlying layout still differs. 10–11 / V01 |
| A02 / P1 | Work lists have no permanent vertical module rail. App groups open within the mega menu. | Permanent dark `#modnavigator`, 42 px wide, next to a 240 px `.sidebar-essentials` filter tree | The list loses 282 px of usable width. Remove the permanent areas and relocate their functions. 11–12 / V02–V04 |
| A03 / P1 | Poppins in the work area, primary accent `#3978fe` and specific normal/hover states | Inter. Primary buttons are deliberately darkened to `#315dff`. The list's Add action remains a white 34 px button. | A single matching token is insufficient: the button role, state and font differ. 10, 12 / V01–V08 |
| A04 / P1 | A record opens in a large overlay above the list, with a header and actions, horizontal tabs, and distinct Summary and Details views. | Full-page Detail with the old wide record header, a row of actions and large related-tab icons. The left rail remains in place. | The CSS skin does not change the user flow or composition. Prototype 09, implementation 13 / V05–V06 |
| A05 / P1 | Details has contextual sections, block cards and two columns of values. The form has a large shell with sections and a fixed action on the right. | Fields and forms retain their v7 structure and placement. The earlier specification explicitly kept the centered footer and original dimensions. | Separate record and form adapters are required to retain native behavior. 13–14 / V05–V08 |
| A06 / P1 | Settings Home has its own “Back to CRM” header, summary metrics, search and a multi-column category directory with no sidebar. | The settings landing page still shows the v7 tree, Summary and Settings Shortcuts. | Redesign system settings as a whole, including screens outside the module's own page. 15 / V09 |
| A07 / P1 | The inner Cloud Users page has its own dark contextual navigation, breadcrumb, table and actions. | The common ModernUI shell has the v7 header and extra elements of its own. There is no single accepted Settings reference. | The settings landing page and inner pages need different layouts. 15 / V09 |
| A08 / P1 | There is no exact Cloud counterpart to ModernUI's own settings page, but real field, section and settings references exist. | The page and editor headings repeat. The old settings tree, tabs and scope controls sit beside a long appearance screen with a preview. | Give the page its own composition in Cloud's design language while preserving the functional editor from 05. 16 / V10 |
| A09 / P2 | Tab density and widths depend on the actual font and text length. | Two text tabs ran together in the observed record. The earlier check allowed v7's existing crowding. | “No worse than v7” is not a visual acceptance criterion. 10, 13, 18 |
| A10 / process P1 | Fidelity requires matching Cloud pairs, measurements and state checks. | Checks in 07–08 compared the theme mainly with the same CRM in safe mode. `full`/`islands` described runtime behavior. | Add an independent V track and prohibit using the project's own baseline to establish Cloud parity. 09, 18–21 |

The measurements apply to the observed elements and profile. They do not cover all modules and settings. The Cloud Save button measured about 36 px, and the outer record/form overlay radius was 12 px. Repeat measurements and breakpoints are pinned in 09. The two instances showed different list data and languages, so no overall pixel-similarity percentage was calculated or claimed.

## 3. What must be preserved during the fixes

- Removing a permanent **global** rail from lists does not preclude contextual side sections in forms, Details or inner settings. Cloud uses these sections and they belong in the target layout.
- Cloud itself varies between families. Work pages use Poppins and the inspected system settings use OpenSans. Applying one list's typography everywhere would misrepresent the reference.
- Open Source has different fields, extensions and capabilities from SaaS. Keep working fields and actions, and avoid adding empty Analytics or AI blocks merely to match a screenshot.
- Server authorization, jQuery handlers, dynamic fields, inventory calculations, documents, links and forms must keep operating normally. The new shell must not become a second CRM frontend with simplified CRUD.
- The theme does not copy an account's logo or data, the trial banner or advertising. The package must not include proprietary CSS/JS source or fonts from the commercial bundle.

## 4. Why the earlier plan produced this result

The requirements explain the discrepancy without speculating about what a previous agent saw. Earlier versions of `PLAN.md`, `design.md` §10–11 and `architecture.md` A2/A6, §7 explicitly called for the following:

1. Retain the 42 + 42 px v7 header and replace its module rail with one of equal size.
2. Retain full-page record views and forms and their geometry, with a CSS skin.
3. Use Inter and several systematic departures from the Cloud palette and borders.
4. Accept the result by checking preserved DOM/actions and safe-mode behavior.

These choices are reflected in `frontend/src/shell/ModuleRail.vue`, `frontend/src/skin/_header.scss`, `_lists.scss`, `_records.scss`, `frontend/src/styles/_fonts.scss` and `frontend/src/settings/SettingsEditor.vue`. They delivered a functioning foundation for the extension but fell short of the user's requested result. The new plan removes the geometry restrictions and retains the compatibility constraints. The historical checks remain valid for what they tested and have not been removed.

## 5. Correction sequence and verification

| Stage | Verifiable outcome |
|---|---|
| 09 | Pinned reference and a real, narrowly scoped record/form flow without core patches |
| 10 | Measured tokens, correct fonts, and component roles and states |
| 11–12 | Cloud-style navigation and lists, reclaimed width and access to all previous actions |
| 13–14 | Cloud-style record views/forms, direct URLs, return to list, saving and calculations |
| 15–16 | The whole CRM settings area and a separate redesign of ModernUI settings |
| 17 | Other screen families and extensions without unexplained reversion to the old shell |
| 18 | Complete V01–V12 visual acceptance and corrected discrepancies |
| 19–21 | Quality, functional regression, update and release of the same accepted design |

`visual-parity.md` defines the mandatory criteria, tolerances, exception rules and evidence.

## 6. Record detail check after stage 13 (2026-11-07, 0.11.0)

The original table above is retained as the audit of version 0.6.0. Current findings for record detail views follow.

| Finding | Result | Evidence |
|---|---|---|
| A04 / P1 | Closed: a record opens over a supported list with the full native header and actions, separate Summary and Details, and working related tabs. | Five V05–V06 pairs, 58 measurements on each of the three PACKAGE instances, plus `layout` + `cloud-records` |
| A05 / P1, Details | Closed for viewing: sections, search within permitted fields, block cards and two columns. Inline edits keep the original handler. | Details pairs, search, save and reopen, and a restricted profile |
| A05 / P1, full form | Closed in stage 14. See addendum below. | Large shell, sections, two columns, cards and fixed Save, with a separate Quick Create |
| A09 / P2 | Closed for record views: tab labels do not overlap, excess tabs remain accessible in a menu and the overflow button shows when its tab is active. | RU/EN/DE, 1440/1024/768/412, 200%, clicks and keyboard |

Summary uses the actual Open Source key fields, events, comments and widgets. Absent Analytics/AI features and commercial illustrations are not recreated. Direct Detail retains the module's extra actions and tag row. Absolute vertical alignment is not claimed for that page (`design.md` §13.9). Functions were compared separately against the same CRM with the theme off, including PDF and related records. Other audit findings belong to their respective stages, and full V01–V12 acceptance remains in stage 18. Passing tests, screenshot counts or saying it “looks like Cloud” are insufficient to close a stage.

## 6. Stage 09 addendum (2026-11-07)

- The “other view” seen in Cloud on 2026-11-03 came from URLs of the form `index.php?module=…`. Cloud serves these with its older v8 layout (OpenSans). The main v9 UI uses `/view/…` routes. The pinned reference uses v9 for the main UI. Cloud system settings use v8 and remain the reference for their own family (`design.md` §13).
- A01–A10 moved into inventory D01–D30 (`design.md` §13.3) with measurements and stages. The prototype partially closed A02: with `layout.modules` enabled, the Accounts list has no module rail from first paint. The filter tree is D03 (stage 12).
- A04: opening a record over its list was demonstrated (`architecture.md` A15, §7.7). The overlay's internal Cloud-style layout belongs to stage 13 (D10–D14).
- A reproducible method for gathering screenshot pairs and a geometry table was added (`visual-parity.md` §5.1).

## 7. Stage 10 addendum (2026-11-07)

- A03 closed for the foundation: Cloud's Poppins (Cyrillic in Arial/Arimo), primary `#3978fe` without darkening, hover `#315dff`, list Add assigned the primary role, and component states matching Cloud measurements (`design.md` §13.4, `foundation` scenario). The Add split button and its position belong to stage 12 (D05).
- A09: 13 px regular tabs sized to the actual font. The fixed 90 px related tabs in v7 belong to stage 13.

## 8. Stage 11 addendum (2026-11-07)

- A01 closed: one main 56 px Cloud row below the 42 px favorites bar (96 px header instead of 126 px), module name in the row and module actions in the page toolbar (`design.md` §13.7, D01).
- A02 closed for the module rail: all work screens (lists, record, form, calendar, reports and documents) reclaim the space from the permanent rail. Calendar views move to contextual navigation. The Settings menu remains. The 240 px list filter tree belongs to stage 12 (D03).
- The mega menu was checked against Cloud for geometry, groups, columns, search and footer (D20).

## 9. Stage 12 addendum (2026-11-07)

- A02 closed for work lists: there is no permanent filter tree and the table uses the work area's width. Original personal/shared filters, tags and extension actions are accessible from the toolbar button (D03).
- A03 closed for the list: split Add with native Import, correct action bar, 50 px header and 40 px rows, plus separate column search (D05–D07).
- The reference now includes selection, sorting, filters, an empty list and loading. Inventory was captured using a synthetic order (D21–D22). The contract and differences in data/functionality are in `design.md` §13.8.
- Extra counters use neutral cards with their original colors as accents. PDFMaker retains its own handler and templates and remains available among bulk actions. Parameters and PDF output are compared against v7.
- Fix 0.10.1: the profile menu appears above the entire list toolbar, the page-jump field and button align, and duplicate scrollbars were removed. At 768–1100 px, actions and pagination occupy separate rows. Checks covered button bounds, pointer hit testing across the entire menu and scrolling with the sticky header.
- This result does not close the acceptance criteria for record details, forms or the special screens in later stages.

## 10. Stage 14 addendum (2026-11-08, 0.12.0)

- A05 closed for Create/Edit: a large form with contextual sections and search, block cards, two columns of fields and a fixed primary action on the right. Quick Create follows its separate compact Cloud reference. Direct Edit links retain the module actions above the form.
- D15–D19 closed within V07–V08: fields, errors and navigation to the affected section, footer actions, cancel confirmation and the real inventory table were checked. Search does not reveal conditionally hidden fields. It is cleared before saving so the native validator can check every permitted field.
- Images revealed other discrepancies in the confirmation layer, button order and corner radii that numeric measurements alone had missed. These were fixed. `design.md` §13.10 describes differences in field sets, Quick Create height, the native qtip and the inventory popup.
- Functions were compared with the same CRM with the theme off: Save/SaveAjax and stored data, extension fields, two sets of inventory taxes/discounts, permissions, files, widgets, errors, resubmission and return to the original context. Checks cover RU/EN/DE, keyboard, narrow screens and 200%.
- Full acceptance of the other V01–V12 families remains in stage 18. This change does not start stage 15.

## 11. Stage 15 addendum (2026-11-08, 0.13.0)

- A06 closed: the settings landing page now uses the Cloud directory (Back to CRM header, breadcrumb bar, summary tiles, search and groups in four columns) instead of the tree, Summary and shortcuts. The directory uses the actual settings menu of the current CRM with its permissions and extensions. V7 shortcuts are retained after it. The UI does not simulate Cloud SaaS entries or limits.
- A07 closed: inner pages share a header and breadcrumb bar, fixed 180 px dark navigation and v8-family tables, tabs, buttons, fields and dialogs (Open Sans and `#448aff` accent). The pages retain their v7 templates and handlers.
- Pairs and measurements are under “Stage 15 settings” in `visual-parity.md`. `design.md` §13.11 describes the screens. Functional coverage includes `cloud-settings` and an audit of every settings menu item with the theme on and off. ModernUI's own page (A08) remains in stage 16.
- Two issues outside settings were also found and fixed: the hover color of an inactive record tab (stage 13), and section navigation in forms whose blocks have a plain `h4` heading. The `navigation` “filter → sort” scenario failed on dev and clean instances with stage 14 code/ZIP as well, independently of settings. Manual filter switching gave the same extension behavior with the theme on and off. Stage 20 identified obsolete expectations for export geometry and the Detail URL after the overlay opened. They were aligned with the accepted interface. Theme handlers are checked separately from native v7 handlers. The `navigation` rerun passed on both clean instances and dev.

## 12. Stage 16 addendum (2026-11-09, 0.14.0)

- A08 closed: the ModernUI page is now one coherent screen within the stage 15 settings shell. It has one header showing the saved state, sections in working order (activation, appearance, menu, users and roles, compatibility, transfer), and separate Maintenance (status, immediate switches, recovery, browser check). The scope is visible before editing. Each value shows its origin below it: default, changed, inherited or role-specific. The preview is a sticky card beside the form. The footer remains visible.
- The menu editor follows Cloud's “Personalize” composition and the result is checked in the actual mega menu. Personal preferences use the same cards and footer and clearly state “only for you.” Cloud has no equivalent page. Comparisons use components serving the same role (`visual-parity.md`, “Stage 16 ModernUI page,” and `design.md` §13.12).
- The preferences page also lost a redundant 283 px blank area on the left and its module title is no longer clipped at 160 px in the header.

## 13. Stage 17 addendum (2026-11-11, 0.15.0)

- The other families no longer revert to the v7 layout. Calendar has neither the dark type panel nor the dark grid header. Reports, recycle bin and duplicate records have no permanent column (folders/modules/lists open from the toolbar). Report results use a Cloud-style row and cards, wizards and import use overlays with chevron steps, and the home page has a tab bar and widget cards (`design.md` §13.13).
- Other fixes: selecting rows in a Cloud-style list hid its module name in the header (stage 12), contextual calendar navigation overlapped Add Event at 768–1100 px (stage 11), and v7 truncated the module name at 160 px.
- Event, calendar type, user, task priority and report row colors remain data. Charts, gridster, CKEditor and FullCalendar still render themselves. §13.13 lists the remaining differences from Cloud and explains each.

## 14. Stage 18 addendum (2026-11-12, 0.16.0)

- All V01–V12 families were compared again with their pinned Cloud sources. Current Chrome was checked separately. `visual-acceptance.md` and `design.md` §13.14 record coverage and limits.
- D31–D35 closed: full menu empty state, centering of the empty settings directory, and overlap between filter and module name at 412/720 px. The overlap was found manually while reviewing CI candidates. Positive button clickability checks had missed the title hidden underneath. The record title row was aligned to its 30 px line-height, eliminating overflow and the fractional baseline that caused unstable rasterization.
- The tests corrected selectors that measured the wrong toolbar surface, a hidden Edit action and a field while focused. This was a measurement fix. Cloud values were unchanged. Required references/screenshots/styles, actual overlays/diffs and element centers were added. Cloud and development-instance screenshots remain private.
- Extended pointer hit testing found that Create List and Close overlapped on the duplicate records screen. The header spacing and the native minimum height that pushed the panel bottom outside the viewport were fixed. An F check and separate visual scene were added. The tool uses actual line boxes, ancestor clipping and 9 interior points of the visible region (the edges are also checked for a native file input). Existing partial overlaps are compared OFF/ON and recorded separately from new theme defects.
- Acceptance of synthetic captures requires manual inspection and calibration. The new Actions check does not access Cloud or overwrite the baseline. It stops when evidence is missing.

## 15. Stage 19 addendum (2026-11-12, 0.17.0)

- The issues concerned functionality and accessibility. After shell failure (403/500 from `Bootstrap` or a missing shared chunk), the floating list header covered the first record. Each time the record overlay opened it retained the previous view (≈ 720 DOM nodes and an endless 60 ms mCustomScrollbar loop), left Select2 live regions and autocomplete menus in `body`, and retained related-tab pagination subscriptions on `app.event`. A quick Forward while closing the overlay did not open the record. All were fixed in 0.17.0 with coverage in `quality`/`stability`/`browsers`. This work addressed quality rather than a new appearance.
- Accessibility (`design.md` §13.15) includes names for the row’s “⋮” action and list selector, underlining in-text links in the footer and module pages (exception E4), Summary labels in the Cloud gray without extra opacity, roles in the settings directory and reduced motion. Contrast below AA remains only for measured Cloud colors (§13.5).
- The CSS build now targets browsers that support `:has()`. The skin is 27% smaller and computed styles were unchanged in 18 states. Duplicate `:-webkit-any()` no longer causes Chromium/WebKit and Firefox to apply different cascades.


## 16. Stage 20 addendum (2026-11-13, candidate 0.18.0)

- Fixes addressed Conditional Layouts rules in the record overlay, metadata links obscured by tags, and the email template actions menu (whose native markup lacks `btn-toolbar`). Fields and actions are compared against the same CRM with the theme OFF.
- The general auditor now opens search, filters, actions, details and related tabs. It hit-tests the proxy tab but counts the original link and its href. Separate nodes with identical action keys retain their multiplicity. Remeasuring the same node does not increase its count. Opening search waits for dimensions to stabilize after native floatThead resize. Negative checks that remove Edit or a tab proxy still fail, as expected.
- With final ZIP `e5f558ff…6ae00b`, Cloud and dev were inspected again through Playwriter in Chrome. Eight sets of pairs on each of three PACKAGE instances returned 1137 passing geometry checks per instance. Fresh synthetic regression passed 100/100. In this continuation, only V08-items was reviewed manually after an A/B comparison of the actual ZIPs (`visual-acceptance.md`). Thresholds, masks and geometry were retained.
- Retention through the hidden `BootstrapSwitch._init` was fixed. Only the wrapper being removed temporarily receives measurable offscreen geometry, so the native initializer can finish before destroy. After warmup, DOM and listener counts did not grow over 40 cycles on any of the three PACKAGE instances. Heap usage stayed below the previous limit.
- First paint on lists and expensive structural selectors were corrected without changing Cloud geometry. The speed/CLS budgets passed. Loss of search focus when native thead was moved was fixed. The full matrix, manual sample of 21/42 profiles and acceptance boundaries are in [regression-lifecycle.md](regression-lifecycle.md). Stages 19/20 were complete. Stage 21 had not been started.
- Additional user finding on 2026-11-14: the related-tab button covered the actions menu, nested More obscured the first actions and a horizontal scrollbar appeared. Stacking context, native float and outer margins were corrected. Previous/next received RU/EN/DE labels. ZIP `8f4882e5…4e5707f` was checked separately in live Chrome/Cloud, on full pages and overlays at four widths across three instances, against native F contracts and in three browsers. Earlier full measurements apply to `e5f558ff…`. The same report records the limits of the new run. No new prompt was created.

## 17. Release 1.0.0 — 2026-11-14

Stage 21 completed: final ZIP `4c1d7ac9…933dbb` was imported into dev and two fresh official 8.4.0 instances using Module Manager. For V01–V12, each instance passed 58 states/1137 geometry checks, and synthetic regression passed 50/50 on each clean instance. Live Cloud and installed pages were inspected in Chrome through Playwriter, with no changes to thresholds, masks or accepted images. F was tested separately against the same CRM OFF. No required checks were deferred to the next stage. Exact results, permitted differences and the scopes of historic runs are in [release.md](release.md).
