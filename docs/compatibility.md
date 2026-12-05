# ModernUI compatibility

Stage 01, 2026-11-01. The default status is **untested**. Change it only after an actual check, with the date, instance (clean / dev) and a reference to the entry in `verification.md`. Private modules and site-specific customizations in the mandatory dev test matrix are documented in `PRIVATE.md`.

The 1.0.0 release was revalidated on 2026-11-14. See [release.md](release.md#acceptance-for-100): the same ZIP on dev and two fresh official 8.4.0 installations, separate V/F checks, RU/EN/DE and three browsers. The historical entries below retain their original dates and do not extend the stated support boundary.

Results up to stage 08 document F (functionality), not V (resemblance to the cloud interface). The new shell in stages 09–21 requires the affected adapters to be retested according to `visual-parity.md`. “It still looks like v7” does not justify a visual discrepancy. Fallback is acceptable for a specific, demonstrated incompatibility.

## 1. Platform

| Target | Status | Note |
|---|---|---|
| Vtiger Open Source 8.4.0, v7 layout, clean installation | Stage 03: release archive and native installer. ZIP import through Module Manager, activation, pilot, disable/enable, update, removal from the console and reinstall were verified (`verification.md` §3). | Screens: 04–08. New shell and repeat acceptance: 09–20. |
| Vtiger 8.4 with a customized core (dev instance) | Stage 02: registration, links, loader, shell and settings verified (`verification.md` §3) | Screens and extensions: 03–08, then 09–20. Core differences: §4. |
| Vtiger 7.x, 8.0–8.3, 9.x, cloud | Unsupported | `postinstall` leaves the theme off on versions outside 8.4.* |
| PHP 8.1 | Stage 03: verified on clean 8.4.0 with PHP 8.1.34 (Apache + mod_php). Lint and unit tests: stage 02. | Lower bound specified by the 8.4.0 composer.json |
| PHP 8.4 | Model lint and unit tests verified on 8.4.27 in stage 02 | Inside the CRM: stage 03, if this variant is available |
| PHP 8.5 | Dev instance (PHP-FPM 8.5): stage 02. Clean 8.4.0 on PHP 8.5.12 (`imap` from PECL): verified in stage 03. | On PHP 8.5, the 8.4.0 core logs warnings and deprecations (§3, stage 03 observations). None originated in ModernUI files. |
| MySQL 8.0 | Untested | Clean instance (variant) |
| MySQL 8.4 | Verified in stages 02–03 on dev (utf8mb4) and the clean 8.4.13 instance (installer database using `utf8mb3_general_ci`) | |
| MariaDB | Untested; no compatibility claim | |
| Smarty 4.5 (`composer.json` 8.4.0: `^4.3`) | Dev instance (4.5.8): ModernUI pages produced no warnings in stage 02 | Templates use only modifiers on the 8.4.0 tag’s `Vtiger_Viewer` list (`escape`, `vtemplate_path`) and the module’s own `{mu_t}` function |
| Installation at the web root | Verified on dev (stage 02) and clean `c81` (stage 03) | |
| Installation in a subdirectory (`/vtigercrm/`) | Verified on clean `c85` (stage 03): loader, shell, settings and pilot | |
| Browsers | Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6: four main scenarios in each engine on both clean PACKAGE instances, stage 20 | Local Playwright. This does not cover every version of Chrome/Edge or any specific Safari release. |
| JS disabled | Native UI, forms and server-rendered settings are available. Verified on dev and the clean instances. | No separate real browser without ES modules was tested |

## 2. Languages, roles and screens

| Dimension | Variants | Status |
|---|---|---|
| User’s CRM language | `en_us` (clean instance), `ru_ru`, `de_de` (when the language pack is present) | `en_us` in stage 03 (clean instance); `ru_ru` on dev in stage 02 |
| Theme language | ru-RU, en-US, de-DE, “Match CRM,” fallback en-US | Module text in all three languages on a CRM with only `en_us`, and “Match CRM” → en-US: stage 03 (clean instance, user U). Theme screens: stages 04–05. |
| Roles | Administrator; user with full viewing access; user with a restricted profile; user without access to some modules | Theme activation (pilot by user and role), denial of access for U on ModernUI admin pages, and profile restrictions remaining in force under the theme: stage 03 (clean instance, A, A2, U, G) |
| Screen types | Sign-in (unthemed); home/dashboards; list; record (summary, details, related); full form; Quick Create; overlay editing; record picker popup; import/export; reports; calendar; mail; documents; CRM Settings; extension pages with their own shell | Stage 04 (skin, clean instance and dev): home, list, record (summary, details, related tabs), full form with Select2/calendar/validator error, Quick Create, dropdown menus, notifications, reports, calendar, Settings and Module Manager produced no errors or regressions against the unthemed view (`verification.md` §3). Comprehensive list coverage: stage 06. Records and forms: 07. Other screens: 08. Stage 06 verified lists for Leads, Contacts, Accounts and SalesOrder, plus the Gadgets test module on the clean instance: filters, search, sorting, pagination, row selection, bulk actions, export, empty list, loading state and record picker popup (`verification.md` §3). Stage 07 (both instances, compared with the same page in safe mode): record summary and details, including header buttons, tabs, blocks, widgets, values and inline editing; full create and edit forms; Quick Create; inventory line items; save request body and persisted values; validation; server refusal and expired session during inline editing; cancel; a document with a file and a comment on the clean instance; and restricted-user form permissions on the clean instance. Verified in `verification.md` §3. Stage 08 (both instances, `task test:screens`, each screen with the theme and in safe mode): home and dashboards; calendar (week/month/day, shared calendar, list, event/task creation, settings); reports (list, results, chart, wizards, chart configuration); documents, import, export, duplicate search, recycle bin, mail, email templates and My Preferences; every Settings menu entry (users, roles, profiles, groups, sharing, field/list/menu editors, handlers, web forms, currencies, taxes, mail server, configuration and others) and their edit forms; the list and first record of each module; and dialogs for event Quick Create, mass edit, email, changing the assigned owner, comments, document upload, record selection, new field and dashboard widgets. No actions were lost or obscured, and no new errors or scrolling appeared. Printing, export, CKEditor, dragging calendar events and pages outside the main UI are `special` (§8, `verification.md` §3). |
| Width/zoom | 1440, 1024, 768, 412; 200 % zoom | Stage 04: screenshots at all four widths and at 200 %, with and without the theme. The theme adds no horizontal scrolling. At 768 px, the v7 module action bar also opens over the record header without the theme (native v7 behavior). |

## 3. Core v7 event catalog (tag 8.4.0)

`app.event` is a `jQuery({})` bus (`layouts/v7/resources/application.js:146–161`), independent of the DOM. Redrawing the DOM does not remove subscribers, but events stop arriving if the v7 controller functions are no longer called. The second group consists of jQuery events on elements. They bubble and require the original containers. Misspellings are part of the API (`Vtiget.Dashboard.PostLoad`, `Vtiger.Referece.Popup.Pre`, `…Messsage`).

| Area | Events (call site in 8.4.0) |
|---|---|
| Header, menu, Quick Create | `Vtiger.Post.MenuToggle` (`Vtiger.js:341,657`), `post.QuickCreateForm.show` (`Vtiger.js:509`), `post.QuickCreateForm.save` (`Vtiger.js:611`), `post.save.failed`, `post.overlayPageContent.hide` (`helper.js:74`) |
| Record picker popup | `post.Popup.Load` (`Popup.js:414`), `post.popupSelection.click` or the caller’s `eventToTrigger` (`Popup.js:390–397`), `pre.popupSelect.click` |
| Pagination | `Post.NextPage.Click<rnd>`, `Post.PrevPage.Click<rnd>`, `Post.PageJump.Click<rnd>`, `Post.TotalRecords.Click<rnd>` (`Pagination.js:28–120`) |
| Form | `Pre.Record.Save` (`Edit.js:141`, `Detail.js:302`), `post.editView.load` (`Edit.js:359`), `post.lineItem.New` (`Inventory/…/Edit.js:1646`), `Vtiger.Reference.Selection`, `Vtiger.PostReference.Selection`, `Vtiger.Reference.Deselection`, `Vtiger.Referece.Popup.Pre`, `Vtiger.MultiReference.Selection`, `Vtiger.PostReference.QuickCreateSave` (finds the field via its containing `td`), and validation messages `Vtiger.Validation.Show/Hide.Messsage` |
| Record | `PreAjaxSaveEvent`, `PostAjaxSaveEvent` (`Detail.js:1310,1389`), `post.relatedListLoad.click` (`Detail.js:410,659`, `RelatedList.js:133`), `pre.relatedListLoad.click`, `post.summarywidget.load`, `post.overlay.load` (`Detail.js:2570`), `post.overLayEditView.loaded` (`Detail.js:2634`), `post.RecordList.click`, `post.mail.sent`, `Request.AllTag.show`, `post.MassTag.save`, `post.documents.save` |
| List | `post.listViewFilter.click` (`List.js:464`, `SearchList.js:89`), `post.listViewMassEdit.click/loaded`, `post.listViewMassAction.loaded`, `post.listViewInlineEdit.click`, `post.listViewMassEditSave`, `Post.ListRow.Checked/UnChecked` (on `tr.listViewEntries`), `Post.ListSelectAll/DeSelectAll`, and sidebar filter events |
| Dashboards | `post.DashBoardTab.load`, `Vtiget.Dashboard.PostLoad`, `Vtiger.Dashboard.PostRefresh`, `Vtiger.DashboardWidget.PostResize`, `Calendar.Viewtypes.PostLoad.Event` |
| v6 compatibility | `app.notifyPostAjaxReady()` → `postajaxready` (the 8.4 core does not call it), `jQuery.triggerParentEvent()` (`v7_client_compat.js:74–104`) |

ModernUI rules:

1. Saving, loading, filtering, pagination and inline editing stay in the v7 controllers (`Vtiger_List_Js`, `Vtiger_Detail_Js`, `Vtiger_Edit_Js`, `Inventory_Edit_Js`, `Vtiger_Index_Js`). Those are the only places that emit the events above. ModernUI does not reimplement these flows in Vue.
2. Keep the containers for bubbling events: `tr.listViewEntries[data-id]` inside the list page, `.sourceField` inside the field’s `td`, widget containers and filter `li` elements.
3. ModernUI islands subscribe to `app.event` only through the adapter, unsubscribe on `unmount`, and never call `app.event.off(name)` without passing their own handler.
4. ModernUI uses `fetch` for its own requests instead of `jQuery.ajax`. Many extensions listen for the global `ajaxComplete` event and rescan the page after every jQuery request.

Core 8.4.0 behavior found in stage 02 (affects any extension):

- `WebUI.php` does not load csrf-magic for `mode=reset`, `mode=fromMig` or `action=Login`. An extension POST with these parameters fails at `validateWriteAccess()` (`csrf_check` is undefined). ModernUI does not use them (`tests/php/RoutesTest.php`).
- `Header.tpl` outputs `<input id="inventoryModules">` inside `<head>`. The v7 theme and all HEADERCSS consequently appear at the start of `<body>`, before page content.
- The v7 skin sets `.navbar-fixed-top { z-index: 1095 !important }`, with `.modal` at 1100 and `#overlayPage` at 1099. Extension dropdowns need a layer between 1095 and 1099.
- The label under Settings → Other is translated by the module for the current settings page. The item name should therefore be intelligible without translation.
- `PearDatabase::fetch_array()`/`query_result()` HTML-encode values. Read JSON from the database with `raw_query_result_rowdata()`.

Clean 8.4.0 behavior found in stage 03 (release archive, PHP 8.1 and 8.5). ModernUI works around or accounts for these core behaviors:

- The `8.4.0` Git tag does not include `vendor/`. Installation from the tag responds “Please install composer dependencies.” The release archive has the same code with `vendor/` and a newer `composer.lock` (Smarty 4.5.5).
- CLI scripts must load `vendor/autoload.php`, as `index.php` does. Otherwise the logger fails on `Monolog\Logger`. `vtlib/tools/console.php` omits this and silently exits with code 0. The workaround is `php -d auto_prepend_file=vendor/autoload.php …`. The argument is `--remove=<Module>`.
- For web requests, `config.php` leaves `error_reporting(E_ERROR…)` in effect. Warnings and deprecations are visible only with the standard `config_override.dev.php` (copied to `config_override.php`, log in `logs/phperr.log`).
- `vtws_create()` for documents containing inventory lines (SalesOrder and others) fails with “Id specified is incorrect.” The pre-save events require a record ID. The line item key is `LineItems`. The edit form works.
- The admin’s first sign-in opens the SystemSetup feature-selection wizard. Each user’s first sign-in opens UserSetup, and saving it regenerates that user’s privilege files.
- After module removal its files remain. Module Manager then offers only “Update Now” for the ZIP, which fails for an unregistered module (“ZIP File is corrupted or empty”).
- The newly installed database contains `HEADERSCRIPT` entries for missing files (`ExtensionStore.js`, `ModCommentsCommon.js`, `SMSNotifierCommon.js`). `Header.php` skips them. `bootstrap-legacy` refers to a missing `glyphicons-halflings.png` (404).
- Baseline core warnings: `modules/Inventory/models/Record.php` (order form), `LineItemsDetail.tpl` (`subprod_names`), `modules/Calendar/actions/Feed.php` and `include/utils/UserInfoUtil.php`. PHP 8.5 also reports “Cannot use string as array” in `Settings_Vtiger_Module_Model::getInstance()` on every settings page, including ModernUI’s, which inherits `Settings_Vtiger_Index_View`. Additional deprecations occur in `ExtensionStore/libraries/RestClient.php`, `GuardedArray.php`, `Services.php` and `VtigerLineItemOperation.php`.
- The installer sends registration to the vendor’s server and displays a statistics pixel. Network access is blocked on the clean instance, and the browser request is blocked.

## 4. Differences in customized 8.4 builds

The dev instance uses a customized v7 core (a SalesPlatform-based build with site-specific changes). The following differences matter to the theme:

- `Header.php` can skip assets from disabled modules, `Link.php` sorts links by `sequence`, and `PackageImport::import_CustomLinks()` has been fixed. ModernUI relies on none of these changes.
- Modified v7 templates include the `ModuleHeader.tpl` grid, the More menu replaced with an inline button group in `DetailViewActions.tpl`, `Pagination.tpl`, `Topbar.tpl` (additional markup and inline logo styles), `SidebarEssentials.tpl`, and the hidden `input[name=locale]` in `Header.tpl`. `JSResources.tpl`/`Basic.php` also include extra libraries (pnotify, visibility, inputmask).
- The core JS is modified: `Vtiger.js`, `Detail.js`, `Edit.js` (a second save path with the same `PreAjaxSaveEvent`/`PostAjaxSaveEvent`/`post.save.failed` events and custom overlays on `body`), `Popup.js` (v6 popup windows), `Utils.js` and `validation.js`.
- Inventory and some other modules have their own 7.x-era copies of `ListViewContents.tpl`.
- Some CSS in the core and libraries is inline or uses `!important` (stage 10, `design.md` §13.5). The SalesPlatform build’s `select2-bootstrap.css` sets the highlighted option to `#337ab7 !important`; the v7 skin gives `.fieldValue .value a` links `#1155cc !important`; and `uitypes/Boolean.tpl` gives form checkboxes `style="width:15px;height:15px"`. Modal backdrops are white. Only narrowly scoped selectors use `!important` for the corresponding cloud theme values. These selectors exclude rows and links with inline colors set by extensions. The same rules give the same result on clean 8.4.0 (the `foundation` scenario on both instances).

The skin therefore targets stable classes (`.listViewEntries`, `.fieldLabel`, `.fieldValue`, `.detailview-header`, `.btn`, `.modal`) and handles unknown markup neutrally, without relying on the stock templates’ exact DOM. The theme does not override core templates (`Viewer` would require copies to do this). The list of modified files on dev is in `PRIVATE.md`.

## 5. Public extension register

These observations are from the code of the extensions installed on dev (versions as of 2026-11-01). Risk is assessed for a theme that restyles screens with CSS and adds its own islands (`architecture.md` §6). Compatibility remains “untested” until the scenarios in stages 06–10 are run.

### 5.1. Header and menu

| Extension | Dependency | Risk | ModernUI rule |
|---|---|---|---|
| CRMTiger CTMobileSettings | On each page for admins, inserts a `li.dropdown` with inline styles at the start of the first `#navbar ul.nav.navbar-nav` | High if the header is replaced | The v7 header is retained (A6). Since stage 11 the same nodes form a single cloud-style row (`architecture.md` §7.8). Each `li` is a row item in v7 order, with a 36 × 36 icon. Stage 06 on dev: `#navbar` matched item by item with and without the theme (CTMobile menu, messaging integration icon from HEADERSCRIPT, Quick Create, calendar, reports, tasks and profile). The same 123 scripts loaded. Quick Create, the profile menu with sign-out, and global search worked. |
| CRMTiger CT* modules (settings) | Own copies of app menu JS (`.app-menu` inside `#page`, `.app-item[data-default-url]`) | Medium | Keep `#app-menu` visible on their pages when the adapter detects other handlers. Check for a duplicate menu. |
| GeoTools (Libertus) | Own copy of the page shell (Topbar, `.app-nav`, `#modnavigator`, `#sidebar-essentials`). Overrides `app.getModuleName/getViewName/getPageController`. | High for the header/menu | Exclude the screen from the shell by default and apply only the skin. Verify this behavior. |
| ITS4You PDFMaker, Installer; VTExperts VReports | Copies of the list/record/settings shells (`*PreProcess.tpl`) | Medium | CSS reaches these screens, but template changes do not. Apply the skin by class. |
| CRMTiger-based WhatsApp integrations | Inserts content into `#navbar li:eq(0)`, with global CSS for `.dropdown-menu`, `ul` and `.navbar-nav>li>a` | High when enabled | Test separately when enabled |
| QuotingTool (VTExperts) | Inserts a “Document Designer” button at the start of `#appnav ul.nav` and changes the module header’s column classes | Medium | Stage 11: `#appnav` stays in place and becomes the toolbar. The inserted button appears there (the e2e test inserts a button after startup and checks that it is visible and clickable). |
| ITS4You EMAIL Maker (ITS4YouEmails) | Rewrites `href` on `.module-breadcrumb a` links | Low | Stage 11: the first breadcrumb link becomes the title in the header row and keeps the same `href`. The other breadcrumbs are hidden but remain in the DOM. |
| Third-party services with their own Vue 2 | Use global `window.Vue` 2.x on their own pages | Medium | ModernUI uses its own bundled Vue, does not use `window.Vue` and creates no global names |

### 5.2. Record view

| Extension | Dependency | Risk | Rule |
|---|---|---|---|
| ITS4You PDFMaker | After loading, appends a `#PDFMakerContentDiv` button group to `.detailview-header` | High if the header is renamed or rendered asynchronously | `.detailview-header` is neither renamed nor rerendered. The buttons receive the common `.btn` style. Stage 07 on dev: buttons were present and exporting a synthetic order with the same template generated PDF files with identical text with and without the theme (`pdftotext`). |
| ITS4You EMAIL Maker (ITS4YouEmails) | On the email record view, rewrites the first two tabs `.nav.nav-tabs li:nth-child(1/2)` by position and rewrites `.module-breadcrumb a`. Replaces `#Emails_detailView_fieldValue_description` with an iframe. Listens for `post.relatedListLoad.click`, `post.listViewFilter.click` and `post.overlay.load`. | Medium | Keep the original tab order |
| VTExperts Comments (Advanced) | Global `ajaxComplete` and insertions into the comments block | Medium | Check the comments block |
| SalesPlatform SPSocialConnector | JS on every list and record view, with `DETAILVIEWBASIC` buttons using `javascript:` URLs | Low/medium | Render action buttons as supplied |

### 5.3. Forms and fields

| Extension | Dependency | Risk | Rule |
|---|---|---|---|
| VTExperts Conditional Layouts (ControlLayoutFields) | On every page: `td.fieldValue` → `.prev()` (label) → `tr`. Rearranges `td` elements in rows of `div.fieldBlockContainer table` (4 cells per row). Uses `<Module>_editView_fieldName_<f>` IDs and Select2 3.x. Listens for `post.overLayEditView.loaded` on each `ajaxComplete`. | High if forms are converted to div/grid layouts | Keep the table structure of forms intact (CSS only). Stage 07 on dev: for each of 13 picklist values, the instance’s hide/require field rules produced the same visible, hidden and required fields with and without the theme. Rules referring to deleted fields also have no effect without the theme. |
| VTExperts Related Blocks & Lists | Inserts pseudo-blocks after `.fieldBlockHeader` elements with the matching text. Uses `.fieldBlockContainer`, `.blockContainer`, `.detailview-table` and `.listViewEntriesTable`. Assumes the first `<form>` on the page is `#EditView`. Clears `window.onbeforeunload`, uses Alt+A, and disables `button[type=submit]` until the response arrives. Listens for `post.relatedListLoad.click` and `post.Popup.Load`. | High | Do not insert a theme `<form>` before `#EditView`, intercept `beforeunload` for v7 forms or bind Alt+A. Stage 07 on dev (list block and related-module block in an order): record blocks and form fields matched with and without the theme. The theme has no `<form>` of its own. |
| VTExperts Advanced Custom Fields | Field `tr/td` elements, inserted editors and upload controls, global `ajaxComplete`, CKEditor loaded on every page | Medium | CSS only. Stage 07 on dev: the extension’s fields in the order form had the same names, values and states as without the theme. |
| VTExperts Field Autofill (if enabled) | Removes `Vtiger.Reference.Selection` handlers and listens for `post.QuickCreateForm.show` | Medium | Leave reference-field events alone |
| SalesPlatform SPDynamicBlocks | After a record, overlay or tab loads, calls `.show()` on every `#detailView .block`. When `select.inputElement` changes in `#EditView`, calls `.show()` on every `.fieldBlockContainer`. Sets inline `min-height` on `.editViewPageDiv .content-area`. | High if blocks are collapsed or tabbed using `display` | Do not hide blocks with `display:none`. Use the native v7 collapse mechanism. Stage 07: the theme does not hide blocks. The module is active but has no configurations on dev. Changing the form picklist shows the same blocks as without the theme. |
| SalesPlatform SPKladr, SPTips; EEAddressAutocomplete | On `ready` when `_META.view == 'Edit'`, attach once using `[name=…]` and field IDs within `.editViewPageDiv`/`#EditView`. Dropdowns use jQuery UI / `.pac-container`. | Medium | The full form stays a full page. Dropdowns must have a higher z-index than the fixed header. |
| vtigress vtDigiSign | Global `ajaxComplete`: `span.value[data-field-type]` → `closest('td').attr('id')`, hides `.editAction`. Initializes the signature on `ready`. Global CSS for `.signature` and `html.touch #content`. | High if cells become divs or blocks are hidden | CSS only. Keep the blocks visible and preserve `td.fieldValue` with its ID. Stage 20 corrected the inventory: signature fields are present on dev. The earlier finding that they were absent was withdrawn. A parameterized test draws synthetic strokes, saves the native form, reopens it and compares the saved PNG. See the [report](regression-lifecycle.md). |
| Inventory line items (core and extensions) | `#lineItemTab`, `.lineItemRow`, `post.lineItem.New`, popup `post.LineItemPopupSelection.click` | High | CSS only. Stage 07, both instances: product and service popups, quantity, line and overall discounts, tax mode, adjustments, deletion and reordering of lines produced the same totals and request body as without the theme. The saved lines and amounts also matched. |

### 5.4. Lists

| Extension | Dependency | Risk | Rule |
|---|---|---|---|
| VTExperts Listview Colors; VGS Listview Colors | Applies inline colors to `#table-content .listview-table tr.listViewEntries[data-id]` (`background-color`, `color`) and recolors on `post.listViewFilter.click` | Medium–high | The skin does not set a background for rows with an inline background and uses no `!important` for row backgrounds/text colors. Hover uses `box-shadow`/outline, not `background`. Theme link colors apply only if the row, cell and link have no inline `color`. Stage 06 on dev (VTExperts Listview Colors, orders list): background colors for all 40 rows matched with and without the theme (29 were colored), including after AJAX pagination. |
| SalesPlatform SPPayments, inventory modules | Own copies of `ListViewContents.tpl` from 7.x | Medium | Apply the skin by class and test separately |
| crm-now “Search” (global search), crmtogo | Own search/mobile client | Low | Test search in the header |

### 5.5. Global extension styles

VTExperts Module & Link Creator (`.alert-warning`), VTExperts Customer Feedback (`.bold`, `.margin-bottom-20`, `.fa-star:hover`), vtDigiSign (`.signature`) and CT* (inline `<style>` for `.nav-tabs`) all override shared classes globally. The skin does not counter these rules with `!important`. The `:root:not(.mu-off)` selector gives the skin greater specificity, so screens using these modules need separate visual checks.

### 5.6. General observations

- Extension scripts read `_META` (`Header.tpl`) through `app.getModuleName()/getViewName()` and use `app.getRecordId()` (`#EditView [name=record]`, `#recordId`). The theme leaves `_META`, `#recordId`, `#EditView` and `#detailView` unchanged.
- Extension HEADERSCRIPTs load after the base v7 scripts and before `Vtiger.js`/the view’s scripts. The theme preserves this order.
- Some extensions install their own template copies in core directories (`Users/Login.tpl`, `Vtiger/uitypes/*`). The theme does not override templates, so it does not cause file conflicts.
- These extensions do not use `MutationObserver` or `DOMNodeInserted`. Rescanning on `ajaxComplete` is common.

<a id="57-проверка-на-dev-стенде-этап-08-2026-11-06"></a>

### 5.7. Checks on the dev instance (stage 08, 2026-11-06)

Versions come from `vtiger_tab.version` on dev (Vtiger 8.4.0 with a customized core, PHP 8.5). Verification used `task test:screens` in DEV and PACKAGE (extension lists, records, settings pages and their editors; the private screen list is outside Git) and the stage 06–08 scenarios. “Shared skin” means the screen runs under the theme without an adapter and matches v7 for actions, errors and scrolling. Extensions disabled on the instance were neither enabled nor tested.

| Extension | Module, version | Screens | Result |
|---|---|---|---|
| IT-Solutions4You PDF Maker | `PDFMaker` 4.60 | Template list, template editor, buttons and menus in the record header, batch export from the list, order PDF (stage 07) | `pdfmaker` adapter for editor tabs; shared skin elsewhere |
| IT-Solutions4You Emails, Styles | `ITS4YouEmails` 0.44, `ITS4YouStyles` 0.3 | Lists, records, style editor (CodeMirror) | Shared skin |
| IT-Solutions4You Installer | `ITS4YouInstaller` 0.53 | Not opened on dev: this page contacts the vendor’s server | — |
| VTExperts Listview Colors | `ListviewColors` 1.0 | List row colors (stage 06), settings and rule dialog | Shared skin (links in colored rows and header: stage 08 rules) |
| VTExperts Conditional Layouts | `ControlLayoutFields` 1.0.0 | Form rules (stage 07), list and rule wizard; field rules for a record displayed over a list (stage 20) | Shared skin + `controllayoutfields` adapter for the Detail overlay |
| VTExperts Advanced Custom Fields, Related Blocks & Lists | `AdvancedCustomFields` 1.0.0, `RelatedBlocksLists` 1.1.0 | Fields and blocks in forms and records (stage 07), settings pages | Shared skin |
| VTExperts Module & Link Creator, Customer Feedback | `ModuleLinkCreator` 0.1, `VTEFeedback` 1.0 | Module list, feedback settings, record | Shared skin |
| VTExperts Reports & Dashboards | `VReports` 7.0.0 | List, chart report, wizards, dashboard tabs | Shared skin |
| CRMTiger Mobile | `CTMobile`, `CTMobileSettings` 1.3.12; `CT*` modules | Header menu (stage 06), settings dashboard, fields, users, activity map, `CT*` module lists | Shared skin |
| SalesPlatform | `SPPayments` 1.2, `SPUnits` 1.1, `SPSocialConnector` 1.1, `SPTips` 1.0.0, `SPKladr` 1.0, `SPDynamicBlocks`, `SPVoipIntegration`, `SPPDFTemplates` | Lists and records, PDF templates and their editor, settings for hints, social media, telephony and dynamic blocks | Shared skin |
| Libertus GeoTools | `GeoTools` 3.3.1 | List with map, main screen | Shared skin (its own page shell does not interfere: islands mount according to v7 markup) |
| EE Address Autocomplete | `EEAddressAutocomplete` 2.0 | Settings | Shared skin |
| vtigress vtDigiSign | `vtDigiSign` 1.0 | The stage 07 finding that no fields were present was withdrawn after the stage 20 inventory | Synthetic signature drawing and saving: [current result](regression-lifecycle.md) |
| Umnico | `Umnico` 1.0 | Header icon, record button (stages 06–07), list | Shared skin |
| crm-now Search, crmtogo | `Search` 3.10, `crmtogo` 4.1 | Search settings. The mobile web client is unthemed (§8). | Shared skin |
| VGS Related Fields | `VGSRelatedFields` 2.0 | Related-field generator | Shared skin |

## 6. Portable and installation-specific adapters

| Type | Location | Example |
|---|---|---|
| Base behavior for the v7 core | ZIP, `frontend/src/adapters/v7/` | Header, app menu, modals, Select2, lists, forms |
| Portable adapter for a public extension | In the ZIP under `frontend/src/adapters/ext/<Extension>/`. Enabled when `vtlib_isModuleActive(<module>)` is true (list supplied by `Bootstrap`). | Aligning PDFMaker buttons in the record header; a rule for Listview Colors rows |
| Adapter specific to an individual CRM | Outside the base ZIP, in an optional, separate profile (stage 08). See `PRIVATE.md`. | Customer-specific modules and fields |

An adapter consists of CSS and observers, with no changes to third-party code or copies of third-party files. An extension’s adapter stays off when its module is inactive.

Implemented in stage 08 (`architecture.md` §7.6): the `ModernUI_Adapters_Model` registry checks that a module exists and is active, its version is within the tested range, its extension files and tables exist, and the administrator has not disabled it (“Compatibility” in the editor, `adapters.disabled` key). Adapter styles are delivered only in the token stylesheet for a user with the active extension. The client side is a separate chunk with a DOM check and `skin`/`standard` screen rules. A missing module, unsupported version, missing file or table yields the shared skin. If the check fails, all adapters are disabled for that request and the page continues working. Version 0.6.0 has one adapter, `pdfmaker` (PDF Maker 4.x). CRM-specific settings (such as hiding modules from a particular role’s menu) belong in that CRM’s ModernUI settings profile, a JSON file for Import and Export stored outside the repository. The package contains no code for the CRM’s own adapters.

## 7. Known limitations (as of 2026-11-01, updated in stage 08)

- Stage 08: adapters cover only verified extensions and versions. A newer extension outside the adapter’s range gets the shared skin until the adapter is verified against it. Compatibility with arbitrary unknown code is not guaranteed. An unknown screen gets the shared skin (or only styles if its shell does not resemble v7). Administrators can add a screen exclusion to return it to the standard view.
- Stage 08: the import page fails in v7 itself when opened directly (`view=Import` without the list overlay): its page controller cannot be found. The theme starts the shell after `load` and does not fix the page itself.
- Stage 08: when editing a web form, Save Sequence extends beyond the right edge even in v7 (33 px overflow). The button is 8 px wider with the theme.
- Stage 08: switches and wizard step indicators retain v7 markup and appearance, with the accent color replacing green on an enabled switch.
- Stage 08: a disabled primary theme button uses the accent fill at 0,65 opacity (pale green in v7). The cursor and `disabled` communicate the state independently of color. One example is PDF Maker batch export before a template is selected.
- Stage 08: on clean 8.4.0 under PHP 8.5, the core responds “Failed to parse time string ( )” when an event is created through Calendar Quick Create, although it does save the event. The core also stops the full event and task forms (`module=Events|Calendar&view=Edit`) with its own error window, even without the theme. Those pages have no v7 `app` object, so the theme only supplies styles. The forms work on PHP 8.1.
- Stage 08: on dev, opening the v7 login page while already signed in (`module=Users&view=Login`) fails in the build’s own header template. The login page does not receive theme assets.


- The v7 layout does not render `HEADERLINK` (vtlib header links) at all: only legacy `vlayout` templates use `Vtiger_Header_View::getHeaderLinks()`. The theme likewise does not display them. Dev had no such links (stage 06).
- At widths < 768 px, v7 header rows start 20 px to the left of the window even without the theme, partly clipping the v7 hamburger button and logo. The theme’s mega-menu button shifts into view, and the favorites bar is anchored to the window.
- The v7 app menu stays visible if it contains an extension’s own button (an item without a link). The theme’s mega-menu button stays alongside it (stage 06, `architecture.md` §7.1).

- Extension screens with their own copy of the page shell receive only the skin. The shell (theme navigation) may be absent on those screens, which is acceptable as long as functionality is preserved.
- The core and extensions show German/Russian text only when the CRM language packs are installed. The theme’s own strings are always translated (`I18N.md`).
- The CRM login page (`Users_Login_View`) receives no HEADERSCRIPT/HEADERCSS and is unthemed.
- Native v7 modals (Quick Create and others) keep their v7 geometry (30 px fields, header ≈ 51 px), because v7 calculates the modal body height using its own dimensions. On builds where the Quick Create body has `max-height` without mCustomScrollbar, the theme makes the body scroll. Otherwise long forms would cover the footer (stage 04).
- The related tabs on a v7 record have a fixed width (90 px). The theme sets labels to 12 px at weight 500, keeping their width comparable to v7. Long labels in adjacent tabs can touch, as without the theme (stage 07: no more than in v7).
- If the user leaves an inline edit open without saving or canceling, v7 saves it on navigation away, including without the theme. After a server rejection the value stays in the edit field (stage 07, `records` scenario).
- v7 submits a comment as `FormData` for the entire record form. As without the theme, this includes fields from the edit blocks for existing comments.

## 8. Screen levels (stage 08, 2026-11-06)

The theme selects a level for each screen (`architecture.md` §5.1, §7.3, §7.6). The `task test:screens` survey records the actual level for every screen (`full`/`skin`/`standard`) in `.local/e2e-reports/<instance>/screens-<label>.json`.

| Level | Screen contents | Screens |
|---|---|---|
| Full new view (`full`) | Skin, tokens and shell islands (mega menu, favorites, system menu, contextual navigation; from stage 11, the cloud-style header without a module bar) | Lists, records, forms, Quick Create, popups, dialogs, home and dashboards, documents, import/export, recycle bin, mail, templates, reports, My Preferences, core and extension Settings pages, ModernUI pages and the extension screens in §5.7 |
| Compatible styling (`full`, complex widgets retain their v7 appearance) | The theme styles the frame, buttons, fields and tables. The widget library renders its own internals. | FullCalendar grid (event and type colors, dragging), dashboard grid and widget charts, report charts and their settings, role trees, field/menu/handler/rule editors with drag-and-drop, CKEditor (unthemed editing area), CodeMirror, GeoTools and CRMTiger maps, wizard step indicators |
| Styles only (`skin`) | Skin and tokens without islands (`data-mu-level="skin"`) | A custom page shell unlike v7 (detected automatically, e.g. the native extension storefront on the clean instance); a page v7 aborted with its own error and no `app` object; an adapter `skin` rule; or shell startup failure |
| Standard view (`standard`) | No theme assets. Native v7 navigation works. | Administrative screen exclusions (`theme.excludedScreens`) and adapter `standard` rules (none in 0.6.0); safe mode and Standard View |
| Outside the UI (the theme never applies) | — | Login (`index.php` without a session, `module=Users&view=Login`), password recovery (`forgotPassword.php`), short links (`shorturl.php`), `public.php`, installer (`module=Install`), web forms (`modules/Webforms/capture.php`), mobile API (`modules/Mobile/api.php`), portal API (`modules/CustomerPortal/api.php`), web services (`webservice.php`), `crmtogo` mobile web client and report print view (`view=ExportReport&mode=GetPrintReport`). Tested both without a session and with an admin session (`special`, both instances). PDFs, CSV exports and browser print output contain the same content as without the theme. |

Unknown module: `Gizmos` (`tests/fixtures/gizmos`) was installed through Module Manager after ModernUI on the clean instance. It immediately got the full view and appeared under its app group in the menu. For a restricted user it appeared exactly when v7 granted access, including after a profile change. Disabling it in Module Manager removed it from the menu (same v7 response). After removal (`Vtiger_Module::delete()` and files), the menu, favorites and theme pages continued working without it (`extensions.spec.ts`).


## 9. Record over a list (stage 09, 2026-11-07)

The new layout (`architecture.md` A15, §7.7) uses the 8.4 core’s overlay views and events, so extensions see the record and form as they would in the related lists of a v7 record:

- `post.overlay.load` after showing a record and `post.overLayEditView.loaded` after showing a form are the same events emitted by `Detail.js`. Conditional Layouts (ControlLayoutFields) and similar subscribers work on a form displayed over the list.
- In Conditional Layouts 1.0.0, the **record** handler also checks for `view=Detail` in the URL. A record opened over a list keeps the list URL, so `ajaxComplete` alone was insufficient: rules for hiding and requiring fields were not applied. The `controllayoutfields` adapter (stage 20) calls the extension’s own `displayByClfOnDetail` and `registerInlineAjaxSaveClickEvent` when the record opens or its tab changes. After an inline save it reloads the active native tab. It ignores responses for views already closed or replaced. The extension retains control of condition formulas, data and permissions. Its files are unchanged. The adapter is limited to the tested 1.0.0 and does not run on the full page.
- Content is fetched with `app.request` (jQuery), so extensions’ `ajaxComplete` handlers run as they do after any v7 AJAX request. On dev, one extension registers its `post.overLayEditView.loaded` subscriber again on every `ajaxComplete` (+1 per request). The same buildup occurs on the list without the theme. On clean 8.4 growth was 0.
- Submission goes through v7 and extension validation and `Vtiger_Edit_Js.recordPresaveEvent`. ModernUI intercepts only the subsequent submission navigation, whether through the `submit` event or the extension’s `form.submit()` (used by the customized dev build), and sends the same `FormData`. It dismisses the Saving indicator shown by customized builds before navigation using the native `app.helper.hideProgress()`.
- Extension scripts that start only on `ready` when `_META.view == 'Detail'/'Edit'` (such as record-header PDF buttons or address autocomplete on the full form) do not start on a record over a list. Their actions are available on the full record page, one click away via the window’s View/Details button. Bringing these actions into the window is stage 13. A module that needs them there is not included in `layout.modules`.
- v7 accumulates handlers whenever it shows a modal (`focusin.modal` from its `enforceFocus`) or starts a form (`.modal .close/.cancelLink` buttons). ModernUI removes the newly added handlers when the record view closes, so they do not build up on a long-lived page (verified by `layout`).

### Lists and PDFMaker (stage 12)

Lists are rearranged in the `List` view when the standard container and `.listViewActionsContainer` are present, including customized inventory templates. The table must be outside the action container so the latter can move into the toolbar. CSS checks the same contract before JS starts as the adapter does at runtime. The filter panel, extension links, column search, tags, selected/excluded IDs, sorting, page size and pagination remain native. Additional counters keep their numbers and URLs, and their colors become card accents. Colored rows keep their colors.

The PDF Maker 4.x adapter now has a client component. A separate bulk-export button appears only when the native PDFMaker link is available, and calls its original handler. The extension still controls templates, language, permissions and documents. The test compares actual batch PDFs for two synthetic orders against v7, and also checks that no button appears without selected rows, that the dialog works without a selected template, and that a narrow screen works. The adapter is not loaded on a clean CRM without the commercial extension.

Special lists that do not meet this contract (the recycle bin with its own action bar, a table inside an extension’s action container, or a list inside another page view) do not get the normal list adapter. The screen inventory audit covers their actions and search. Cloud-style redesign of special screens belongs to stage 17.

### Records over lists (stage 13)

Integration map: `adapters/v7/record.ts` handles native Detail, metadata, JS/CSS and lifecycle; `record/presentation.ts` handles the shell and search across permitted fields; `adapters/ext/pdfmaker/index.ts` initializes PDF Maker’s public controller on `post.overlay.load`, since its ready handler on the original page sees List. The extension owns templates, permissions, downloads and signatures. Native actions are not removed to make the header more compact. `DETAILVIEWBASIC` buttons, including those added by extensions and modules’ own `DetailView` models, stay in the header as the same nodes with the same handlers. Buttons that do not fit move into the action menu from the end, alongside `DETAILVIEW` (More) links, follow and navigation (1.0.1, `record/actions.ts`). Two PDF Maker buttons remain beside the action menu. Its native dropdown retains templates and language. The core skin sets `.main-container .row { min-height: inherit }` and applies `margin: 1px !important` to header buttons. On the directly opened page these pushed the buttons down by 17 px and 1 px, respectively. The theme resets both.

Related Detail/Edit rows open in a separate browser tab at their original URL (§7.10 of the architecture). This preserves the parent record when the core has only one overlay container. Native handlers still control tables, creation, relationship selection/removal, search and pagination. Third-party Detail classes and their dependencies load dynamically. A startup error falls back to the direct record page. Compatibility with arbitrary global ready handlers from unknown extensions is not claimed.

The Open Source edition and installed extensions determine which widgets, fields and actions exist. Cloud AI, Analytics and absent widgets are not simulated. Separate export/signature actions are tested only where their module is installed. The clean installation receives no commercial code. PDF verification downloads the actual documents and compares their text. The scenarios do not legally sign documents or send them to third parties. Finding the original signature handlers available does not test an external signing service.

### Extension forms and fields (stage 14)

Create/Edit/Duplicate use the module’s real Edit view with its server-side permissions, return context, uitypes and events. Libraries declared in a field template (e.g. a signature field) load before inline initialization, just like header dependencies. Shared jQuery/Bootstrap/Select2/Vue are left in place. Quick Create keeps its native AJAX flow.

Conditional Layouts, Advanced Custom Fields, Field Autofill, dynamic blocks and related blocks retain their original tables, IDs/names, hidden/required/readonly states and handlers. Vue handles only the theme’s own navigation. Search does not reveal hidden fields or exempt required fields from native validation. Inventory uses the calculations and row handlers of the installed CRM. The theme does not correct differences between its server and client totals. Tests compare against that same CRM with the theme OFF.

### System settings (stage 15)

The Settings home directory uses the current CRM’s native settings menu. It contains exactly the entries the server renders for that administrator, including installed extensions (VTE, IT-Solutions4You, SalesPlatform and others), with their translations and URLs. Hidden or inaccessible settings do not appear. Search covers only the displayed entries. The summary uses native 8.4 counts (active users, active handlers and modules), without inventing cloud limits or storage figures. The native v7 shortcuts still support pinning and drag-and-drop.

Extension pages in the settings shell receive shared styles for the screen family (fonts, buttons, tables, tabs and dialogs). Their markup, scripts and windows remain in place. A page without the v7 settings sidebar retains the theme’s usual styling. The required dev matrix compared every settings menu entry (66 screens, including extensions) against the same CRM without the theme for actions, errors and scrolling.

Native 8.4 behavior left in place: the picklist editor writes new value labels to `languages/<language>/custom/<Module>.php` and does not delete them when a value is removed. Deleting a user requires confirmation and a record transfer dialog with a permanent-deletion checkbox. The small toolbar icons on v7 role tree nodes fail Playwright pointer hit-testing even in v7 (the scenario activates the link as a link). Below 992 px the settings sidebar is hidden as in v7.

### Other screens and extensions (stage 17)

Special core screens adopt the cloud layout (`design.md` §13.13, `architecture.md` §7.14) while preserving the same v7 nodes and handlers. Effects on extensions:

- **Colors.** Calendar colors (event type, user or group) come from the inline row color set by the server or `Calendar_Calendar_Js` and are displayed in the calendar’s checkbox. The theme does not recolor events, task priorities, report rows or list rows (VTE Listview Colors). Changing a report folder triggers the same Listview Colors row-coloring request as without the theme (`special-screens`).
- **Core lists with their own templates** (reports, recycle bin, email templates) follow the stage 12 list contract based on core markup. An extension with similar nested markup (a table inside the action bar, as in VReports) does not get this variant and retains its own layout. The theme makes no assumptions about its structure.
- **`fc-overlay-modal` windows** (import, export, mass edit and merge) use a cloud-style frame around the original markup. Steps, fields, uploads and buttons remain v7. Record/form windows from stages 13–14 and settings pages are unaffected. An unknown extension opening an overlay of this class receives only the window frame and footer button ordering.
- **Unknown module** (Gadgets, Gizmos on the clean instance): lists use the stage 12 layout, records and forms use 13–14, menus and permissions work as before (`clean`, `special-screens`). Pages v7 aborts on its own errors receive only styles (`skin`).
- Disabling the layout: an administrator can exclude any screen to return it to the standard view. Standard View and shell failure restore the original layouts for all screen families in this stage.

## 10. Screen-by-screen matrix for special screens (stage 17, ModernUI 0.15.0)

Level describes what the theme does on the screen. V compares it with the cloud (`dev/visual/special.json`, image pairs and measurements). F compares it with the same CRM without the theme. “Passed” refers to PACKAGE verification on dev and two clean instances (log in `PLAN.md`).

| Family / screen | Level | Cloud equivalent | V | F | Exceptions and scope |
|---|---|---|---|---|---|
| Calendar: week, day, month | Full view, FullCalendar grid | Calendar | Passed: sidebar, toolbar, grid header, axis and lines | `special-screens` (calendars and colors, toolbar, views and the same request from the sidebar button), `special` (dragging an event), `screens` | The stage 11 page bar sits above the calendar. The grid’s y position is not compared. |
| Calendar: agenda | Full view | — (no cloud counterpart) | Toolbar components | Views in `special-screens`. The panel is hidden as in v7. | — |
| Shared calendar | Full view | Team Calendar | Panel using the same components | User/group colors | — |
| Calendar: event/task list | Stage 12 list | Events | V03 | `lists`, `navigation` | — |
| Event editor, Quick Create | Stage 14 forms | Add Event | V07, `V11-event-quick` window | `cloud-forms`, `special-screens` | Core 8.4 date defect on the clean PHP 8.5 instance (§7) |
| Home (widget dashboards) | Full view, gridster/jqPlot widgets | Dashboard (Sales Insights) | Toolbar, selector, card, heading | `special-screens` (tabs, More, Add Widget), `special` (handles) | Widget contents remain v7. Cloud Dashboard is a different feature. |
| Reports: list | Stage 12 list (variant with the table inside the action bar) | Reports | V03 components | `special-screens` (folders, Add menu, folder-change request including extension requests) | — |
| Reports: result, conditions | Full view | Report detail, Show Conditions | Row, heading, buttons, cards | `special-screens` (actions, conditions, CSV request) | Actions retain the core’s labels instead of the cloud icons |
| Reports: wizard, chart wizard | Full view (window within the page) | Add Report | Window, steps, Next | `special-screens` (field validation, step 2 without saving) | The core wizard is a page rather than a dialog |
| Reports: print, CSV/Excel export | Outside the UI | — | — | `special` (unthemed print), CSV request | — |
| Import | Cloud-style window | New Import | Window, header, steps, Next | `special-screens` (fields, steps, upload as far as the duplicate-handling step) | < 768 px: v7 overlay. File type is selected with cards. |
| Export, mass edit, merge | Cloud-style window | Dialogs | Screenshot review | `special` (same export file), `screens` | — |
| Documents | List/record/form from stages 12–14 | Documents | V03, V05, V07 | `records`, `cloud-records`, `cloud-forms` | Folders are in the list panel. The cloud has a permanent column. |
| Recycle bin | Stage 12 list (variant) | Recycle Bin | Toolbar, module selector, Empty | `special-screens` (module links, actions after selection) | — |
| Duplicate search | Full view, tree in a collapsible panel | Find Duplicates (module selection) | — (different step in the flow) | `special-screens` (rows, Delete, panel, Escape) | — |
| Email templates: list | Stage 12 list | Email Templates | Toolbar, Add, table | `special-screens` (list/tile view) | — |
| Mail Manager (no mailbox) | Full view | Inbox | Image pair | `special-screens` (Create Mailbox opens a dialog) | The client with a connected mailbox was not tested: external mailboxes are not connected |
| Task management (header) | v7 panel | — | — | `screens` | Priority colors represent data |
| Record picker popup, notifications | Stages 10, 14 | — | `foundation`, V08 | `records`, `foundation` | — |
| Dev extension pages | Shared skin / `pdfmaker` adapter | — | — | `screens` with a private list, `special`, `records` | Private matrix: `PRIVATE.md` |

## 11. Browsers (stage 19, ModernUI 0.17.0)

Support follows `:has()`, which the skin and islands depend on: **Chrome/Edge ≥ 105, Firefox ≥ 121, Safari ≥ 15.4**. The CSS build targets those minimums (`dependencies.md` §8), and JS targets ES2020. Older browsers fall back to the standard v7 appearance where individual rules do not apply. That configuration is unsupported and untested.

Verified on the clean PHP 8.1 and PHP 8.5 instances with `test:browsers` (Playwright 1.63):

| Engine | Version | Result |
|---|---|---|
| Chromium | 153.0.8010.12 (build 1243, accepted screenshots) | PASS: 96 px header, Poppins loaded from the CRM, primary color `#3978fe`, no module bar; mega menu with mouse and keyboard (Escape restores focus); record window, Escape, Back/Forward, editing and canceling in the window; ModernUI editor and tabs, server-rendered form, preferences; safe mode; `Bootstrap` failure → working v7 with the first record unobscured |
| Firefox | 155.0 | PASS, same checks |
| WebKit | 26.6 | PASS, same checks |

Differences: in Firefox, `document.fonts.check()` without sample text includes unloaded font subsets, so the test checks the faces actually loaded. WebKit returns family names without quotes. These scenarios showed no other differences in appearance or behavior and no theme script errors in any engine. Before 0.17.0, Chromium and WebKit applied duplicate `:-webkit-any()` rules that Firefox did not recognize. All three now use the same cascade. Visual baselines were captured only in Chromium 1243. Changing browsers for the accepted screenshots requires another review (`visual-acceptance.md`).
