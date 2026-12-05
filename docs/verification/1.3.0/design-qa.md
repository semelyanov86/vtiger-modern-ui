# Design QA for ModernUI 1.3.0

On 2026-12-03 the candidate was installed through Vtiger Module Manager in two isolated Vtiger Open Source 8.4.0 copies with layout v7, one on PHP 8.1.34 and one on PHP 8.5.12. The copies started with the 1.2.0 contribution. An administrator and an ordinary sales user exercised the compiled package in Chromium. These screenshots use English for both Vtiger and ModernUI, with synthetic names.

## Personal switch

Open the avatar in the main header. The switch sits at the upper right of the native card, above the account actions. The sun marks light and the moon marks dark. The outline in the second capture is the visible keyboard focus indicator.

| Light | Dark, focused with the keyboard |
|---|---|
| ![Light mode in the ordinary user's avatar menu](../../images/light-mode-avatar-en-1.3.0.png) | ![Dark mode selected in the same menu](../../images/dark-mode-avatar-en-1.3.0.png) |

The ordinary user switched with Space. The administrator’s page stayed light. Reloading, signing in again and loading a fresh page with the shell loader blocked all retained the ordinary account’s dark scheme. On the native contact form, switching with the pointer preserved the unsaved surname. Personal Preferences could preview and save a return to light even when the shell script was held back during initialisation. The standard-view escape path had the v7 header and no ModernUI palette stylesheet or avatar switch.

At 320, 390 and 1024 CSS pixels, the entire card remained on screen with the switch 10 pixels from its right edge. The native list assignee and footer text also reached 4.5:1 on the selected dark palette.

## Independent palette preview

The administrator kept a light session, selected the dark palette and changed its background to `#202b36` and panels to `#34414d`. Cancel restored the saved values, changing the selected palette preserved the draft, and Save carried the dark colours into the ordinary account. The dark panel rejected both black and white. The browser measured at least 4.5:1 for the sample row in each palette and for the text in the native dark contact field.

![Editing the dark palette in a light settings session](../../images/dark-mode-colors-en-1.3.0.png)

![The dark preview with English sample data and visible text, tabs, actions and rows](../../images/dark-mode-preview-en-1.3.0.png)

## Reproducing the images

On a disposable seeded stand, set the Vtiger user language to English and use synthetic English names for the administrator and ordinary user. Sign in again after editing the accounts. The display-mode test sets ModernUI to English. Run the `display-mode` Playwright project with `MU_DISPLAY_MODE_IMAGES` pointing to a private output directory. Before exporting a crop the test checks both effective languages and the rendered fixture text. Review each image and copy the approved PNGs to `docs/images/`.

The existing 1.2.0 images document that release. The four new crops exercise the saved settings of the 1.3.0 candidate. [Acceptance matrix](../../verification.md#personal-display-mode-acceptance-130) · [Settings reference](../../settings.md#16-light-and-dark-palettes-130)


## Native lists, records and settings

On 3 December 2026 we repeated the walkthrough against the original dark-mode candidate and the corrected installer. The English Vtiger 8.4.0 installations used synthetic records and Chromium. We captured 27 desktop views or interaction states per palette at 1440 × 940. Seven of these views were also opened with an ordinary account, and five were repeated at 390 × 844.

| Area | Views and interactions |
| --- | --- |
| Lists | Products, Quotes, Contacts, Opportunities and Sales Orders. Read prices, quantities, status, organization and assignee. |
| Records and inventory | Product and contact details, quote details by direct link and overlay, saved quote lines, quote edit form and its editable lines. |
| Organizations | Summary with recent comments, full discussion, opening the reply editor, related contacts and update history. Open the same organization from the list. |
| Settings and navigation | Module Manager with and without hover, settings catalog, user list and module menu. At 320, 390 and 767 px the settings breadcrumb cleared the module heading. |
| Other screens | Reports, Calendar, empty Documents, Dashboard and its widget picker. |

Contrast was calculated from rendered foregrounds and composited backgrounds. Each pair below refers to the same element and state with the default dark palette. The automated test also exercises muted custom colours on tinted record fields.

| Element | First candidate | Revised candidate |
| --- | ---: | ---: |
| Products, unit price | 1.24:1 | 10.89:1 |
| Quotes, draft status | 1.24:1 | 10.89:1 |
| Quote detail, assigned user | 1.58:1 | 5.14:1 |
| Organization, comment text | 1.07:1 | 11.95:1 |
| Module Manager, Products tile | 1.07:1 | 11.95:1 |
| Saved quote line, linked product | 1.24:1 | 6.37:1 |
| Empty Documents, Create link | 1.87:1 | 7.96:1 |

![Quotes list with a readable draft status, total and assigned user](../../images/dark-native-quote-list-en-1.3.0.png)

![Contact, organization and assigned user in the quote details](../../images/dark-native-references-en-1.3.0.png)

![Organization discussion with the author, message and reply action](../../images/dark-native-comments-en-1.3.0.png)

![Module Manager cards in the dark palette](../../images/dark-native-modules-en-1.3.0.png)

To reproduce the four crops, open Quotes, open the quote's full record, open its organization’s Comments tab, then visit Settings → Module Management → Modules. The positive text threshold is 4.5:1. In light mode, 990 matching text samples retained the same foreground/background pairs. The English screenshots above show the revised build.

The installer was reimported through Vtiger’s Module Manager on PHP 8.1 and 8.5. On each stand, all 9,432 installed files tracked in the Vtiger source inventory had the same SHA-256 before and after reimport, including the v7 sign-in and password recovery templates. The optional sign-in customization was left inactive. The walkthrough covers native screens in Chromium. Third-party extension screens and other browser engines remain separate checks.

## List controls and stock view handoff

Tested the installable candidate through Module Manager on Vtiger Open Source 8.4.0 with PHP 8.1 and 8.5, including updates from 1.2.0 on separate copies. Browser measurements used seeded records and an ordinary English-language account.

| Surface | Observed result |
| --- | --- |
| Search submit | The glyph keeps the button foreground in both palettes, including direct hover over the glyph. |
| List selector and search toggle | Keyboard focus, pointer hover and disclosure remain distinguishable. |
| Filter search | The dark field uses the panel surface and keeps typed text and placeholder legible. |
| Native filter actions | Duplicate and Default use the active menu palette on hover and focus. |
| Module Manager | Configuration opens inside its cell across all three densities at 90, 100, 110 and 125 percent. The long Project Milestones row also fit at 800, 1280 and 1920 CSS pixels. |
| Product and quote lists | At 125 percent, Poppins and Inter both leave more than 3 CSS pixels below the measured ink in Ggjpqy. The value line box grew from 20 to 25.19 CSS pixels. |
| First stock list render | On the previous candidate the viewport was 92 pixels for a 134-pixel table. The updated ordinary profile showed a 133-pixel viewport for a 132-pixel table, identical after refresh. Automated tests cover both the temporary and saved choices and the return to ModernUI. |

The stock table can change height again after ModernUI hands control to the native floating header. The extension observes the table and invokes Vtiger’s own list reflow when its stored height is stale. [Dark filter actions in the English test profile](../../images/list-filter-actions-dark-en.png)

Checks included 106 frontend unit tests, lint, type checking and 984 package assertions. All 94 installed payload files matched the candidate on each PHP target. All 9,432 tracked native file hashes on each stand matched the pre-upgrade inventory. Owner visual acceptance remains pending.

## List reload and record header

Reproduced with the original 1.1.1 installer on Vtiger Open Source 8.4.0 and the previous contributor candidate. Across Quotes, Products, Services, Accounts and Contacts, a native Import button appeared before the split menu mounted. PBX Manager had no such action. On the original, the hamburger's inner wrapper was RGB(44, 59, 73), and the full Product badge measured 80 by 80 CSS pixels before settling at 34 by 34.

The candidate keeps the hamburger on its blue surface and hides the standalone Import during shell initialization. In Chromium, a 1.2-second Bootstrap delay kept the native action inside the split menu. Failing the request or blocking loader.js restored the stock Import. The full record now opens the same disclosure, and its back link uses the CRM-provided list URL. The quick-view arrow closes its overlay. Permissions, native handlers and the user’s module-specific actions are retained.

The desktop record badge measures approximately 34 pixels throughout startup, with a 20-pixel module glyph. Expanded field rows no longer inherit negative Bootstrap row margins. Favorites, the list selector, the search toggle and the personal menu still require the active user's response. The exercise measures visible transitions; it does not establish uniform response times across servers.

## Filter at startup and record navigation

An owner retest found a horizontal shift after the previous reload fix. With a delayed Bootstrap response in Quotes at 1440 × 900 CSS pixels, the left edge of Create moved from 762 to 850 px in the previous package. The hidden Import still participated in the native action row. The action-group width also changed as the UI font and pager settled.

The early filter draws the funnel before its name is known. The adapter adopts the same button and enables it with the actual list name and native sidebar. The magnifier follows the column-search preference. The regression in `frontend/e2e/lists.spec.ts` holds the authenticated response and checks button identity, label, positions and keyboard-accessible native controls.

The back arrow closes an overlay and follows the native module-list URL on a full record. Only the overlay provides the diagonal link to a full record. Both strokes are 3 CSS pixels inside a 36 × 36 CSS pixel target. Favorites and the ModernUI account menu still need the profile response. Owner visual acceptance remains open.

On the final installer, Create remained at x = 807 px in every measured frame on both PHP 8.1 and 8.5. The filter and magnifier kept their positions while Bootstrap was delayed by 650 ms. The authorized Import action remained accessible in the split menu, or through v7 if Bootstrap failed or the loader was blocked. Only the initial no-loader recovery uses a two-second grace period. Both record arrows were exercised on Products and Quotes at 390 and 1440 CSS pixels on each stand. The installed payload matched all 94 module file hashes and all 9,432 native file hashes per stand matched the pre-upgrade inventory.

## Owner retest of header startup

The owner reproduced visible changes with the previous candidate. Live Cloud observation confirmed that its initial list selector contains a funnel and chevron and expands when the active list name arrives. The earlier fixed-width selector in this contribution has been replaced by that interaction.

The initial and mounted hamburger use the same 14 × 12 px drawing inside the 36 × 36 px target. The authenticated token stylesheet supplies the empty-favorites message in the selected theme language, and the interactive favorites bar takes its place. The five PHP labels match the existing shell dictionaries. Changing the native CRM language invalidates the startup stylesheet.

The initial Create segment has the same caret and height as the interactive split. The single-button rule now identifies the native absence of Import before the shell starts. The reservation for pagination belongs inside the recognized list action group, leaving a measured 12 px gap between Customize and More.

The regression in `frontend/e2e/navigation.spec.ts` delays Bootstrap and compares the menu drawing and position, the empty label, filter width, Create caret and action spacing. The lists regression checks the initial button identity and its name after mounting. Owner visual acceptance remains pending.

On the two PHP targets, the list suite passed 15 checks and the selected navigation suite passed six checks, including authentication. A final narrow-header and startup run passed three checks on each target. At 1440 px with standard density and 1920 px with comfortable density and text at 125 percent, the menu and Create boxes kept their measured positions and dimensions. The Customize-to-More gap measured 12 px in light and dark. At 390 px, the native and mounted menu both measured 36 × 36 px at the same position.

The final package passed 984 importer, archive and size-budget assertions. PHP syntax checks and all 60 PHP tests passed on 8.1 and 8.5. Frontend lint, type checking and 106 unit tests passed. Slow Bootstrap, a failed response and a blocked loader preserved access to the authorized native Import action. Quick and full record navigation remained usable at 390 and 1440 px. All 94 installed module files matched the ZIP, and each stand retained all 9,432 inventoried native hashes. The sources were built with pnpm.

[Light initial header](../../images/list-startup-light-pending-en-1.3.0.png) · [Light mounted header](../../images/list-startup-light-ready-en-1.3.0.png) · [Dark initial header](../../images/list-startup-dark-pending-en-1.3.0.png) · [Dark mounted header](../../images/list-startup-dark-ready-en-1.3.0.png)

## Cold-resource list dimensions

A further owner review reported size changes during reload and requested smaller record arrows. The earlier startup check warmed the icon font and the logo while signing in. This review also delayed images and fonts by 900 ms, enabled classic scrollbars in Chromium and selected the system text font, comfortable density and 100 percent text size.

Before the correction, the stock logo image measured zero by zero before loading and 150 by 37.5 px afterward. Sorting-glyph advances changed from approximately 10.1 to 7 px when FontAwesome arrived, redistributing the columns. With the correction, all observed column widths remained equal from the first visible row through startup, and the logo retained its 150 × 40 px box. The exercise covered an initial navigation, refresh and an 800 ms delayed Bootstrap response.

The back and full-record drawings are approximately 10–15 percent smaller. Their stroke remains 3 px and their click targets remain 36 × 36 px. The frontend regression holds the image and font requests until it has measured the native logo and populated list, then verifies the same dimensions after the requests finish. Owner visual acceptance remains open.

The list suite passed 16 checks on each PHP target. The selected navigation checks passed four and the logo upload/stock-logo recovery scenario passed two per target, including authentication. The final cold-resource regression passed again on both installed candidates. Lint, type checking, 106 frontend unit tests and 984 package checks passed. The archive remained within the established stylesheet and compressed payload budgets.

Quick/full record navigation and native Import recovery passed on both targets. Both stems were measured at 18 and 20 px; the 3 px strokes and 36 px targets were retained. All 94 installed payload hashes matched the final installer, and all 9,432 native hashes per target matched the inventory. Two isolated pnpm builds produced identical module and source archives.

[Initial list with resources pending](../../images/list-cold-assets-pending-en-1.3.0.png) · [List after resources load](../../images/list-cold-assets-ready-en-1.3.0.png) · [Reduced record arrows](../../images/record-navigation-smaller-en-1.3.0.png)

## Maximum text startup alignment

**Owner follow-up, 2026-12-04.** The 125 percent reload still showed a half-pixel favorites handover, a Create chevron changing from 13 to 15 px, and a one-pixel horizontal shift when the native floating header started. The earlier checks compared control boxes and column widths but did not fully cover these transitions.

The skin now matches the empty favorites line's bottom border and vertical centering to the mounted bar. Both phases paint the same SVG background: identical geometry alone had left a small rasterization difference. The Create chevron uses one CSS drawing in its reserved 27 px segment, independent of the icon font. The borderless cloud list overrides floatThead's unconditional one-pixel left margin. All changes remain in the module's skin; native handlers and recovery paths are retained.

The 17-check list suite passed on each PHP target during this follow-up. After the final star-paint adjustment, six navigation checks and three cold-resource checks passed per target, including authentication. The navigation regression compares the initial and mounted favorites geometry, image, Create chevron and floating-header alignment at both 100 and 125 percent.

A final trace matrix covered Quotes and Products at 1440 and 1920 px, all three densities and both text scales, on PHP 8.1 and 8.5: 48 cases. Fonts and images were delayed 900 ms and Bootstrap 650 ms. Header-cell and label rectangles, Create position and chevron geometry remained equal across the recorded startup frames. Four 125-percent screenshot pairs (light/dark, 390/1920 px) showed no differing pixels in the visible empty-favorites strip, excluding the browser scrollbar. This does not claim that asynchronously loaded list names never appear; the filter still intentionally gains its active name.

Lint, type checking, 106 frontend unit tests and 984 package checks passed. Native Import remained available after Bootstrap failure or a missing loader. The final installed module's 94 file hashes matched its ZIP on both targets, and each target retained all 9,432 native file hashes. No core patch, login-template application, schema migration or version cut is part of this follow-up. Owner visual acceptance and the accumulated commit remain pending.

[Light before mounting](../../images/maximum-text-light-pending-en-1.3.0.png) · [Light after mounting](../../images/maximum-text-light-ready-en-1.3.0.png) · [Dark before mounting](../../images/maximum-text-dark-pending-en-1.3.0.png) · [Dark after mounting](../../images/maximum-text-dark-ready-en-1.3.0.png)

## Owner acceptance and release cut

On 2026-12-04 the owner confirmed the final visual correction and authorized the fork release. This closes owner review for the accumulated dark-appearance and native-layout block described above. The installer is the same 95-entry archive that was installed and verified, with SHA-256 693c0869d3213f3eb781c277687b8e3290857c9411664a13ab388c81b85525e6. Publication documentation changes do not alter the module payload. The release includes the installable and source archives, manifests and reproducibility report. This is fork acceptance; it does not assert upstream approval or production validation.
