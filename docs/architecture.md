# ModernUI architecture

Stage 01, 2026-11-01. This document was checked against the official Vtiger `8.4.0` tag (`0bb3774e7df04c40bc2cc81b1f910a6b1ae77be2`) and the code of the development instance, a third-party build of Vtiger 8.4.0 with modifications. Line numbers below refer to tag `8.4.0`. See `settings.md` for settings and menus, `design.md`, `dependencies.md`, `compatibility.md`, `environments.md` and `verification.md` for the acceptance matrix. The development contracts are `COMMON.md`, `DEVELOPMENT.md` and `I18N.md`.

**Correction, 2026-11-06:** this document describes the architecture after stage 08. For later development, `visual-parity.md` and A14 below define the target and the permitted layout changes. V7 remains the source of behavior. Its header, sidebar and full-screen layout can change. **Stage 09 (2026-11-07):** the mechanism was selected and demonstrated with a prototype. See A15 and §7.7.

## 1. Decision summary

| № | Decision | Rationale |
|---|---|---|
| A1 | The package is a vtlib module of type `extension` named `ModernUI`. It has no entity tables or `<parent>` field and does not appear in the application menu. | `PackageImport::import_Module()` (lines 473–529): `type=extension` → `isentitytype=false` |
| A2 | The **skin** loads via `HEADERCSS`. The **shell** uses `HEADERSCRIPT` to mount Vue in its own containers. Through stage 08, the v7 DOM and geometry were preserved. From stage 09, the token stylesheet controls the layout on first paint (A15), and the shell calls native v7 mechanisms such as the record overlay. | Load CSS before JS to prevent a flash of unstyled content. Preserve DOM ownership and event boundaries. Fixed v7 coordinates are unnecessary. |
| A3 | Register both global links with `tabid = 0` and the link handler `ModernUI_LinkHandler_Model::filter`. The handler decides whether to load the theme for each user and screen and appends the build identifier to the URL. | `Vtiger_Link::getAllByType()` calls `handler_class::handler()` before emitting the link (lines 229–241). The filter on permitted `tabid` values for non-administrators is independent of stale privilege files (§3.3). |
| A4 | Lifecycle code (`vtlib_handler`) creates and removes the links. The manifest’s `<customlinks>` section is not used. | In 8.4.0, `import_CustomLinks()` passes `handler_*` values with numeric keys, while `Vtiger_Link::addLink()` reads `path/class/method`, so the handler is lost (lines 853–873 and `Link.php` 118–123). |
| A5 | The loader is a small, unbundled ES5 script, `loader.js`. It reads `dist/manifest.json` and inserts `<script type="module">`. | `Vtiger_JsScript_Model::DEFAULT_TYPE = 'text/javascript'`. The link has no `type` field. The prototype was verified (§5.3). |
| A6 | Vue mounts only in its own `[data-mu-root]` elements. It never clones or recreates the DOM managed by jQuery. Extension buttons and handlers remain operational and accessible even if their coordinates change. Native 8.4 views and templates render record and form content above a list, and v7 classes supply the handlers. | `COMMON.md`, A14, A15 and `visual-parity.md`. Compatibility is verified by exercising the behavior. |
| A7 | Module-owned pages (administrator settings and personal preferences) are standard vtlib views with their own Smarty templates. PHP loads their Vue apps through the manifest. They work with the theme disabled. | Administrators need to be able to enable the theme from a page that works while it is disabled. |
| A8 | Settings live in module-owned `vtiger_modernui_*` tables. The package includes the schema version and idempotent migrations, which run during the module lifecycle. A schema-version mismatch prevents the theme from loading automatically. | `PackageUpdate::update_Module()` extracts files before `module.preupdate` and changes the version in `vtiger_tab` only immediately before `module.postupdate` (lines 136–181). |
| A9 | `index.php?…&modernui=off` enables safe mode for the current session. Users can also choose Standard view in their personal preferences. In either case the link handler stops supplying theme assets, so recovery works without JS. | §11 |
| A10 | The API client uses `fetch` and explicitly supplies `__vtrftk` and `X-Requested-With`. Server actions use standard Vtiger controllers with `validateWriteAccess()`. | `csrf-magic.js` patches only `XMLHttpRequest` and `jQuery.ajax`. It does not patch `fetch` (§3.9). |
| A11 | A third `HEADERCSS` link serves the user’s effective tokens from `index.php?module=ModernUI&action=Tokens&r=<key>` (option B, §5.1, stage 04). This render-blocking stylesheet uses an `immutable` browser cache keyed to the settings. The loader no longer caches tokens in `localStorage`. | Stage 04 measurements showed the defaults for 100–230 ms after first paint on a cache miss. A miss occurred after each settings change or module update and on every page when `localStorage` was blocked (§5.1). |
| A13 | The package maintains a registry of public extension adapters (`ModernUI_Adapters_Model`). An adapter runs only when the module is installed and active, its version is within the verified range, its files and tables exist and the administrator has enabled the adapter. Styles go into the token stylesheet. Client code loads as a separate chunk after a DOM check. Screen rules support `skin`/`standard`. Installation-specific adaptations stay outside the package. | Stage 08, §7.6. Without the extension, the adapter adds nothing to the page. A missing class, table or field falls back to the general skin. |
| A15 | Record details over a list (09 → 13): the Navigation API intercepts native row navigation. `ModernUI_Record_View` assembles the native Detail header, tabs and body inside `#overlayPageContent`. The original module supplies the data, permissions, metadata, JS/CSS and event handlers. Vue owns only the shell. Editing uses native `OverlayEditView` and submits the same `FormData` to `action=Save`. An individual operation that fails falls back to its direct Detail URL. | Mechanism and history: §7.7. Full record detail view, lifecycle and related records: §7.10. |
| A12 | Islands runtime (`frontend/src/boot/runtime.ts`): idempotent startup, per-screen capability checks, island-scoped subscriptions and timers, and remounts after v7 redraws. A single `MutationObserver` schedules one check per frame and a cap limits mount attempts. Only a mounted replacement gets `html[data-mu-replaced]`. Page levels are `islands`, `skin` and standard view. | Stage 04, §7.3 |

### A14. Target layout after stage 08 (mechanism A15)

- Navigation, lists, record and form overlays, and settings follow the Cloud reference. Earlier sections §7.1–7.2 and the description of stages 06–08 below describe the initial implementation. They do not prohibit changing the composition.
- Preserve CRM permissions, CSRF protection, fields, values, calculations and handlers. Do not clone a form, construct a second form through a generic CRUD API, or copy the core or commercial bundle into the module.
- Stage 09 first checks the native quick/detail/overlay mechanisms as well as alternative CSS approaches and adapter solutions for the underlying elements: delegated events, parent selectors, widget initialization/disposal, direct URLs, browser history, AJAX, and restoration functions. The specific implementation is chosen based on the functionality of the working prototype and is not declared compatible in advance.
- The criteria are independent of each other: “V” refers to the cloudiness and visibility, while “F” denotes the previous behavior of the CRM system. The unchanging DOM coordinates do not fall under the category “F”; similarly, runtime “`islands`” are not considered “V”. The required tables, IDs, and names that the extension actually relies on are either preserved or have been verified to be compatible with the new system.
- The identified incompatibility is limited in scope and lacks sufficient evidence to support it. Completely rejecting the new framework on the grounds that “v7 requires it” does not constitute a valid reason to cancel this phase of the process.

## 2. Module definition

- `vtiger_tab` identifies the extension with `name=ModernUI`, `isentitytype=0`, `customized=1` and `presence` 0/1 for native enable/disable in Module Manager. It has no entity tables, blocks, fields, filters, relations or web service operations.
- `Vtiger_Profile::initForModule()` adds a `vtiger_profile2tab` row with `permissions=0` for every profile. ModernUI does **not** use `isPermitted('ModernUI', …)`. Installing an extension does not regenerate user privilege files, so using them here would incorrectly deny access to restricted users (§3.3).
- Custom tables are only available through theme settings (`settings.md`): there are no CRM records or rights copies associated with them.
- The “Settings → Other Settings → ModernUI” option (`vtiger_settings_field`) calls `vtlib_addSettingsLink()` (`include/utils/VtlibUtils.php:955`), and removes the associated lifecycle handlers during uninstallation.

## 3. Vtiger 8.4.0 extension points and actual call order

### 3.1. Global CSS and JS

The sequence for a regular page (`Vtiger_Index_View` and its descendants: List, Detail, Edit, Settings):

1. `Vtiger_WebUI::process()` (`includes/main/WebUI.php:94`) → `checkPermission()` → `triggerPreProcess()` (only for non-AJAX requests) → `process()` → `triggerPostProcess()`.
2. `Vtiger_View_Controller::preProcess()` (`includes/runtime/Controller.php:268`) assigns `SCRIPTS = getHeaderScripts()` and `STYLES = getHeaderCss()`.
3. `getHeaderScripts()` is implemented hierarchically (each level calls `parent::` and combines the results).
   - `Vtiger_View_Controller::getHeaderScripts()` (page 325): The language used by the validation mechanism;
   - `Vtiger_Header_View::getHeaderScripts()` (`modules/Vtiger/views/Header.php:163`: This function adds all the `HEADERSCRIPT` files retrieved by `Vtiger_Link_Model::getAllByType(IGNORE_MODULE, ['HEADERSCRIPT'])`, but it excludes any links for which the value returned by `file_exists()` for the URL portion before `?` is false.
   - `Vtiger_Basic_View::getHeaderScripts()` (`Basic.php:120`) uses `array_merge(own, parent)` to put the view’s scripts before the parent’s. Thus the v7 core scripts (Header.js, Edit.js, List.js…) load **before** HEADERSCRIPT.
   - `Vtiger_Index_View` and the specific views add `Vtiger.js`, `<Module>.js`, `Detail.js`… **after** the main code.
4. `getHeaderCss()`: `Vtiger_Header_View::getHeaderCss()` (page 188) – retrieves the user’s theme, and then loads all the `HEADERCSS` files (again, using the `file_exists` check); `Vtiger_Footer_View` adds the timepicker/lazyYT components.
5. Output: `Header.tpl` – `<link>` tags for the core, theme v7 (`V7_THEME_PATH`), followed by `STYLES` (HEADERCSS). These are placed within the `<head>` section. In fact, in stage 02, tag 8.4.0, and development instance, before the v7 theme `Header.tpl` includes `<input type="hidden" id="inventoryModules">`. This allows the HTML parser to close the `<head>` section. Thus, the v7 theme, along with all HEADERCSS, is placed at the beginning of the `<body>` section – before any content on the page. Therefore, the styles still block the rendering of the content (animation: Q8, stage 04). `Footer.tpl` → `JSResources.tpl` – libraries (jQuery, Bootstrap, Select2, `helper.js`, `application.js`, `Vtiger.js`, etc.). Then, `SCRIPTS` is placed as `<script type="{getType()}" src="{vresource_url(src)}">` – **at the end of the `<body>` section**.
6. `vresource_url()` (`includes/runtime/Viewer.php:255`) appends `?v=<Vtiger version>` to relative URLs, including ones that already contain `?`. ModernUI URLs therefore end in `&z=`, which absorbs the `?v=8.4.0` suffix as its value.
7. In `application.js` (page 535), the code `jQuery(function(){ … window.app.controller(); })` is registered before HEADERSCRIPT. The readiness handler registered by the loader is executed **after** `controller.registerEvents()`.

Consequences: The HEADERCSS block prevents rendering, making it suitable for use in a skin layer without causing any flickering. The HEADERSCRIPT is executed after jQuery/Bootstrap/`app`, but before the page controller; its tag type is always `text/javascript` (as determined by `Vtiger_JsScript_Model::getType()` and `JsScript.php`; the `getInstanceFromLinkObject()` method copies the properties of the `Vtiger_Link` object, but the `type` field is not included in these properties).

Where HEADERSCRIPT is **absent**: the login page (`Users_Login_View` does not inherit from `Vtiger_Header_View`), AJAX responses (`preProcess` is not called), as well as print forms and exports. Where it **is present**: all full-screen views based on `Vtiger_Basic_View`, including the Settings page, as well as the full-screen Popup.

### 3.2. Link Handler

For each row, `Vtiger_Link::getAllByType()` (`vtlib/Vtiger/Link.php:180`) checks `handler_path` and `isFileAccessible()`. If the path is nonempty and accessible, it calls `checkFileAccessForInclusion()`, `require_once`, then `call_user_func([handler_class, handler], new Vtiger_LinkData($link, $current_user))`. A false result skips that link. `Vtiger_LinkData` provides `getLink()` (the same object), `getUser()`, `getModule()` and `getInputParameter()` (defaults to `$_REQUEST`). `Vtiger_Link_Model::getAllByType()` caches the result in `Vtiger_Cache`. This is in-memory storage for a single request (`includes/runtime/cache/Connector.php`), so one user’s handler result cannot affect another user.

`ModernUI_LinkHandler_Model::filter(Vtiger_LinkData $data)` (`modules/ModernUI/models/LinkHandler.php`):

1. The entire code is enclosed within `try { … } catch (\Throwable $e) { return false; }`: if the exception were not handled in this way, it would cause every page of the CRM system to fail.
2. The result is cached in a static field for the duration of the request.
3. Return `false` if the module is inactive (`vtlib_isModuleActive`), the Vtiger version falls outside `8.4.*`, the settings schema version differs from the code, the theme is disabled globally or excluded by user/role pilot settings, the user has selected Standard view, session safe mode is active (`modernui=off`), the requested screen is excluded (request `module`/`view`/`parent`), or the build file is missing.
4. Otherwise, it appends the build identifier `?b=<build>&z=` to the `linkurl` and returns `true`.

The handler runs on every full page. It reads models already loaded and issues one settings `SELECT` cached per request. It does not write to the database. Its only session write is the safe-mode flag. Changing `linkurl` relies on 8.4.0 passing the same link object to the handler. If a future core passed a copy, the registered URL would still point to a nonexistent file and the theme would stay unloaded. A stage 02 test checks this fallback.

<a id="standard-header-entry"></a>

#### Standalone standard header (1.2.0)

The [standard header menu](design.md#standard-header-menu) reuses the `HEADERSCRIPT` link already registered by [Lifecycle](../src/modules/ModernUI/models/Lifecycle.php). For an eligible, authenticated v7 page opened through a saved or voluntary session choice, the [link handler](../src/modules/ModernUI/models/LinkHandler.php) supplies one [standalone menu script](../src/layouts/v7/modules/ModernUI/resources/standard-menu.js). The URL carries a digest of the standalone script, so an update within the same module version refreshes its browser cache entry. The script inserts a separate action before the stock profile and its read-only Bootstrap request returns only the current user’s permitted items and localized messages. Both user-initiated changes use the existing CSRF-checked Preferences controller. The skin, tokens and full shell stay unloaded. Vtiger supplies the dropdown styling. This extends A9 for a voluntary choice only.

Keep explicit recovery (`?modernui=off`) independent of the ordinary menu command “Standard view for this session”. Recovery takes priority over both the saved preference and the voluntary session choice and suppresses every ModernUI asset, including the small script. Clearing recovery re-evaluates eligibility. For each request, check the current screen and account on the server. An excluded screen, a disabled module or theme, or an account outside the pilot receives the stock header. [Return states](settings.md#standard-view-return) · [T5 and candidate checks](verification.md#list-locale-header-acceptance).

### 3.3. Permissions

| What? | Location | Behavior 8.4.0 | The ModernUI solution |
|---|---|---|---|
| Global links | `Link.php:190–201` | For non-admin users without global read access, `tabid IN (getPermittedModuleIdList() ∪ {0})`. The filter does not apply to administrators. | ModernUI uses `tabid=0` and lets the handler decide (§3.2). |
| Permitted modules | `include/utils/UserInfoUtil.php:2165` | `$profileTabsPermission` comes from `user_privileges_<id>.php`. New extension modules only appear after privilege files are regenerated. `vtlib_toggleModuleAccess` regenerates them, but import does not. | Do not use `isPermitted('ModernUI', …)`. |
| Module view | `Vtiger_Index_View::requiresPermission()` | Requires `DetailView` permission on the requested module. | Module-owned views override `requiresPermission()` and check login and module activation. |
| Actions | `Vtiger_Action_Controller::validateRequest()` calls `validateReadAccess()` for the Referer check. Writes use `validateWriteAccess()` (POST + CSRF). | — | Every state-changing action requires POST and `validateWriteAccess()`. |
| Settings | `Settings_Vtiger_Index_View::checkPermission()` | Administrators only (`isAdminUser()`). | Administrative views and actions extend `Settings_Vtiger_Index_View` and `Settings_Vtiger_Basic_Action`, respectively. |
| Menu | `Settings_MenuEditor_Module_Model::getAllVisibleModules()` | `isAdminUser() \|\| hasGlobalReadPermission() \|\| hasModulePermission(tabid)` and `presence IN (0,2)`. | Source of menu modules (`settings.md` §6). |
| User | `Users_Record_Model::getCurrentUserModel()` | from the session | Personal settings are applied only in this way; the client’s ID is ignored. |

In version 8.4.0 of `WebUI::process()`, there is no such general check to see if the “module is active”; instead, each ModernUI controller checks `vtlib_isModuleActive('ModernUI')` itself.

### 3.4. vtlib lifecycle

| Event | Who is calling, and when? | What does ModernUI do inside `ModernUI::vtlib_handler()`? |
|---|---|---|
| `module.postinstall` | `PackageImport::import_Module()`, line 525, after writing `vtiger_tab`, profiles, `<tables>` and `<customlinks>` | Migrate to the current schema, initialize defaults (theme **off**), create the HEADERCSS/HEADERSCRIPT links and the settings entry. |
| `module.enabled` | `vtlib_toggleModuleAccess()` (`VtlibUtils.php:147`) is called after executing `UPDATE presence=0`; subsequently, the tabdata and permission settings are re-generated. | Synchronize the links (idempotently). |
| `module.disabled` | Same path, `presence=1` | Remove only the extension’s links. Preserve settings and tables. |
| `module.preupdate` | `PackageUpdate::update_Module()` on line 160 – **after** the new files have been extracted, but before the manifest is migrated and the version is changed. | Make no changes. Log the start of the update in the module log. |
| `module.postupdate` | Line 181, after `__updateVersion()` | Migrate the schema, resynchronize links and the settings entry, and preserve existing settings. |
| `module.preuninstall` | `ModuleBasic::__delete()`, line 228, before deleting `vtiger_tab`. The core then removes profiles, **links carrying the module’s tabid** and menu entries. | Remove the extension’s own `tabid=0` links and settings entry. Remove its tables according to the policy in `settings.md` §9. |

The scenario checks install → enable → disable → enable → update → uninstall → reinstall (`verification.md`). Between extraction and `postupdate` the code may be newer than the schema. Both the link handler and every action check the schema version during this window. A mismatch leaves the theme unloaded, settings actions return `MU_SCHEMA_OUTDATED` and the settings page offers to retry migrations (`Settings_ModernUI_Recovery_Action`).

Uninstallation: Module Manager in 8.4.0 has no Remove button (only Marketplace can remove its own extensions). The native paths are `Vtiger_Module::delete()` from the vtlib console and “Uninstall ModernUI” on the module settings page (same `delete()` method, with an export offer, stage 20). The console in the 8.4.0 release archive does not load `vendor/autoload.php` and exits silently with code 0 (“Class "Monolog\Logger" not found”). The argument requires `=` (verified on the clean instance, stage 03). This command works without editing files: `php -d auto_prepend_file=vendor/autoload.php vtlib/tools/console.php --remove=ModernUI`. The core leaves the module files on disk. Without registered links they do not affect the CRM, but while `modules/ModernUI` exists, Module Manager offers only “Update” for the ZIP, and updating an unregistered module fails. The module directories are therefore removed before reinstalling (`task clean:uninstall`, documented in `release.md`).

The Vtiger version is not verified during import (`vtiger_max_version` is only written to `vtiger_tab_info`). As a result, the `postinstall` script for versions other than `8.4.*` will register the module but leave the theme disabled without any links, and the configuration page will indicate that the version is not supported.

### 3.5. Module Manager, Manifest, and Extraction Paths

Import via the interface: `Settings_ModuleManager_ModuleImport_View::importUserModuleStep2()` (loading, `getModuleNameFromZip()`), followed by `Settings_ModuleManager_Basic_Action::importUserModuleStep3()` → `Vtiger_Package::import()`, or `updateUserModuleStep3()` → `Vtiger_Package::update()` for existing modules. The `checkZip()` method (page 181) requires `manifest.xml`, `type=extension`, and `dependencies/vtiger_version >= 6.0.0rc`. The regular expression `/manifest.xml/` will match any path that contains `manifest?xml`; there should be no other files with such names in the package (the Vite manifest file is named `manifest.json`).

`initImport()` (page 318) and `initUpdate()` only extract paths from the `include` list and rename directories using the **first** matching prefix (`Vtiger_Unzip::unzipAllEx()`).

| Path in the ZIP | Destination in the CRM | Used by ModernUI |
|---|---|---|
| `manifest.xml` | It doesn’t get unpacked. | yes |
| `modules/ModernUI/…` | `modules/ModernUI/…` | yes |
| `settings/actions/…`, `settings/views/…`, `settings/models/…` | `modules/Settings/ModernUI/{actions,views,models}/…` | yes |
| `settings/connectors`, `settings/libraries` | `modules/Settings/ModernUI/…` | no |
| `settings/handlers` | During import, it is available; however, during **update**, it is not available (it is not included in `include` or `initUpdate`). | Do not use. |
| `settings/<other>/…`, `settings/<file>` | `modules/Settings/<other>`, **outside** the module directory | Prohibited |
| `layouts/…` | As it is. | `layouts/v7/modules/ModernUI/…`, `layouts/v7/modules/Settings/ModernUI/…` |
| `languages/…` | As it is. | `languages/{en_us,ru_ru,de_de}/ModernUI.php`, `…/Settings/ModernUI.php` |
| `templates/…`, `settings/templates/…`, `images/…` | “`layouts/vlayout/…`” (obsolete layout) | no |
| `cron/…` | `cron/modules/ModernUI/…` | no |

The update simply overwrites the existing files without deleting anything; the outdated files from previous versions are retained. The code should not rely on the absence of these files, as the frontend build uses hashed file names anyway.

`manifest.xml` (a template located in `packaging/`, its version is determined during compilation):

```xml
<?xml version="1.0"?>
<module>
	<name>ModernUI</name>
	<label>ModernUI</label>
	<parent></parent>
	<type>extension</type>
	<version>X.Y.Z</version>
	<dependencies>
		<vtiger_version>8.4.0</vtiger_version>
		<vtiger_max_version>8.4.*</vtiger_max_version>
	</dependencies>
	<license><inline><![CDATA[…]]></inline></license>
</module>
```

Without `<tables>`, `<customlinks>`, `<crons>`, `<events>`: tables are used for module migrations, while links are used for the lifecycle management of modules.

### 3.6. Settings Page

- The line `vtlib_addSettingsLink('ModernUI', 'index.php?module=ModernUI&parent=Settings&view=Index', 'LBL_OTHER_SETTINGS')` checks for duplicates based on the `name` parameter; if no duplicate is found, it creates the entry `LBL_OTHER_SETTINGS`. The name used for this link is the product name, not a translation key. The settings sidebar translates the labels using the **current** page’s module (`vtranslate($MENU, $QUALIFIED_MODULE)`), but on other pages, the `LBL_*` keys would be displayed in their original form (this has been verified during stage 02).
- Route: `module=ModernUI&parent=Settings&view=Index` → `Settings_ModernUI_Index_View` (`modules/Settings/ModernUI/views/Index.php`); templates are located in `layouts/v7/modules/Settings/ModernUI/` (`Vtiger_Viewer::getTemplatePath()`, page 153: search for `modules/Settings/ModernUI/<tpl>`, then `ModernUI`, and finally `Settings/Vtiger`).
- The active item in the left-side menu settings can be found by searching for `Settings_Vtiger_Module_Model::getActiveBlockName()` among `linkto LIKE '%ModernUI%'` and `parent=Settings`.
- Non-administrators do not have access to the settings menu (`getSettingsMenuListForNonAdmin()` is protected within the core code). Personal preferences are managed through a dedicated page at `index.php?module=ModernUI&view=Preferences`, which can be accessed via the theme navigation or through an option added by the installer to the user menu in version v7 (§7.1), if the administrator has allowed users to enable the theme themselves.

### 3.7. Languages

- `Vtiger_Language_Handler::getModuleStringsFromFile()` (`includes/runtime/LanguageHandler.php:128`) loads `languages/<lang>/<Module>.php` and then the overrides at `languages/custom/<lang>/<Module>.php`. This native mechanism lets an administrator change text without editing the package.
- `getTranslatedString()`: The user’s language → `$default_language` from `config.inc.php` → the corresponding key. There is no default English setting built into the core; the ModernUI PHP code simply calls `getLanguageTranslatedString($lang, $key, 'ModernUI')` using the sequence “theme language → en_us”.
- Tag 8.4.0 contains only `languages/en_us`. Importing this tag will create `languages/ru_ru/` and `languages/de_de/` with ModernUI files; the list of CRM languages is derived from `vtiger_language`, so this process does not add any core interface languages. The theme texts in RU/DE can be used even without the core language packs (`I18N.md`).

### 3.8. v7 Menu

- The global application menu is defined in `partials/SidebarAppMenu.tpl` (`#app-menu`, which opens within `#appnavigator`): The list of available modules is obtained using `Settings_MenuEditor_Module_Model::getAllVisibleModules()`, and the specific menu items for each application are retrieved via `Vtiger_MenuStructure_Model::getAppMenuList()` (for categories such as MARKETING, SALES, INVENTORY, SUPPORT, PROJECT, TOOLS; the ANALYTICS category is omitted). The links for these menu items are generated using `getDefaultUrl()&app=<APP>`, and the icons are retrieved by calling `getModuleIcon()` (`vicon-*`).
- The modules of the current application are `partials/Menubar.tpl` (`#modules-menu`).
- The order and composition of applications are stored in `vtiger_app2tab` (the core menu editor). ModernUI does not change this: its own menu is merely a representation of the same permitted modules (`settings.md` §6).

### 3.9. AJAX, PJAX, Events, CSRF

- `app.request.get/post` (`layouts/v7/resources/application.js:60–135`) – uses `jQuery.ajax`; `app.request.pjax` – uses `jQuery.pjax` within the `#pjaxContainer` or a specified container (used for things like report lists, field editors, list dependencies, etc.). Parts of the page are updated without requiring a full reload, and the HEADERSCRIPT is not executed again.
- `app.event` – a driver for `jQuery({})` (`trigger/on/one/off`); the core event catalog is `compatibility.md`.
- `app.controller()` is created only once on the page; the modal windows use Bootstrap 3 (`.myModal`, bootbox). The core code overrides `jQuery.fn.modal.Constructor.prototype.enforceFocus` (page 544): focus that leaves an open modal window is re-applied to it. This has been verified by observing that the focus is removed from the overlay of all four potential libraries when a modal window is opened. Vue overlays that are opened inside a modal window are “teleported” into its `.modal-content` element; if this is not possible, the adapter temporarily removes the `focusin` event handler from the modal window and re-sets it when the modal window is closed.
- In version v7, `JSON.parse('')` returns `null` (this has been overridden at `application.js:576`).
- CSRF: `csrf-magic` is included in every request except for login requests (`WebUI.php:99`); the `csrfMagicToken`, `csrfMagicName`, and csrf-magic.js files are inserted into the full page. `csrf-magic.js` wraps around `XMLHttpRequest` and `jQuery.ajax` calls. The `fetch` method is not wrapped, as the ModernUI client explicitly passes the `__vtrftk` parameter. For AJAX requests (`X-Requested-With` or `X-PJAX`), response modification is disabled (`config.security.php`). The `Vtiger_Request::validateReferer()` method rejects foreign `Referer`s.
- The Frame-breaker csrf-magic component redirects the page into an iframe at the top of the screen; in fact, using iframes for integration is technically not even an option.

### 3.10. Differences in modified 8.4 builds (development instance)

On the development version, the differences compared to the standard version include the following: `Header.php` (omits the HEADERSCRIPT/HEADERCSS code for disabled modules, based on the `isLinkOfInactiveModule` check), `vtlib/Vtiger/Link.php` (`ORDER BY sequence` parameter), `PackageImport::import_CustomLinks()` ( corrected handler keys), `WebUI.php` (checks `site_URL` according to configuration settings), and `JSResources.tpl` (uses a localized Select2 component for the `ru_ru` language). ModernUI does not rely on any of these differences: it automatically checks the module’s status, the order of links is irrelevant, and links are registered directly through code. For a complete list of differences, see `compatibility.md` §4.

## 4. PHP components

| Class/file (`src/…`) | Purpose | Stage |
|---|---|---|
| `modules/ModernUI/ModernUI.php` — `class ModernUI` | `vtlib_handler($moduleName, $eventType)` This calls the `ModernUI_Lifecycle_Model`. | 02 |
| `modules/ModernUI/models/Lifecycle.php` | Synchronize links and settings, initiate migration processes, and implement uninstallation policies. | 02 |
| `modules/ModernUI/models/LinkHandler.php` — `ModernUI_LinkHandler_Model` | The `HEADERCSS`/`HEADERSCRIPT` processor (§3.2) | 02 |
| `modules/ModernUI/models/Activation.php` | The option “theme is active for the user and the screen” (pilot mode, personal selection, safe mode, exceptions, version, schema, assembly). | 02 |
| `modules/ModernUI/models/Schema.php`, `migrations/NNNN_*.php` | A version of the schematic depicting degenerate migrations (`settings.md` §5) | 02 |
| `modules/ModernUI/models/Settings.php` | Key specifications, validation, merging of areas, reading/writing with revisions. | 02 (Menu/branding keys — 05) |
| `modules/ModernUI/models/Db.php` | The `PearDatabase` wrapper reads the “raw” values; the `fetch_array` method encodes them as HTML. | 02 |
| `modules/ModernUI/models/Assets.php` | Reading “`dist/manifest.json`”, the build ID, the URL of the skin, and the tags for your own pages. | 02 |
| `modules/ModernUI/models/Locale.php` | Comparison of `ru_ru/en_us/de_de` ↔ `ru-RU/en-US/de-DE`, PHP translations with fallback options. | 02 |
| `modules/ModernUI/models/Client.php`, `actions/Bootstrap.php` | Data for Vue (§8, `settings.md` §7) | 02 |
| `modules/ModernUI/models/Tokens.php`, `actions/Tokens.php` | Formatting tokens derived from current settings (revalidation, calculation of `primary-strong`/`hover`/`soft`, density); the style rule `html:root:not(.mu-off){--mu-…}` for the third `HEADERCSS` link; the same pattern is used in `Bootstrap` (`appearance.tokens`). | 04 |
| `modules/ModernUI/models/Page.php` | Common elements on their pages: theme language, Smarty plugin `{mu_t}`, form submission messages, JSON responses. | 02 |
| `modules/ModernUI/actions/Preferences.php`, `views/Preferences.php` | Personal settings (`mode=save\|clear`) and the preferences page without JS. | 02 (Editor — 05) |
| `modules/Settings/ModernUI/views/Index.php` | Administrator settings page: status, enablement, restoration, frontend verification. | 02 (Editor — 05) |
| `modules/Settings/ModernUI/actions/{Toggle,Recovery}.php` | Enabling/Disabling for oneself, pilot mode based on user and role (functions `pilotAddUser`, `pilotRemoveUser`, `pilotAddRole`, `pilotRemoveRole`), re-executing migrations, and handling links (HTML forms). | 02, pilot — 03 |
| `modules/ModernUI/models/Pilot.php` | Who can access the pilot mode, as well as the existing roles and permissions for the settings page? Only read access to the CRM database is allowed. | 03 |
| `modules/Settings/ModernUI/actions/{Data,Save,Logo,Transfer}.php` | Editor data (GET); saving a section, previewing menus, deleting a role profile, resetting a user’s personal settings; uploading a logo; exporting, previewing, and applying JSON files (`settings.md` §13) | 05 |
| `modules/Settings/ModernUI/actions/Uninstall.php` | Removal from the interface | 10 |
| `modules/ModernUI/models/Menu.php` | The final user menu, consisting of permitted modules: Vtiger rights candidates, the pure `assemble()` assembly, and the editor catalog. | 05 |
| `modules/ModernUI/models/Adapters.php` | Register of public extension adapters: availability and status of the module, verified version range, extension files and tables, administrator switch; styles for active adapters used in token tables, data for `Bootstrap` and the editor, screen layout rules (§7.6) | 08 |
| `modules/ModernUI/models/Editor.php`, `Transfer.php`, `Branding.php` | Editor data and saving: revisions, pilot and role checks, conflicts; export/import without numeric IDs; logo (convert from GD to PNG and save in `test/logo/`), and name. | 05 |
| `modules/ModernUI/views/Record.php`, `layouts/v7/modules/ModernUI/Record.tpl` | The default rights and all details of the current entity module are displayed within its own framework above the list (§7.10); the fields and their values are managed by the CRM system. | 13 |

PHP 8.1–8.5 compatibility: `readonly` classes are not allowed; `enum` can only be used if they are used in the same manner in 8.1 (8.1 supports this), without the 8.2+ syntax (`readonly class`, DNF types, constants within traits), and without any deprecated constructs from 8.4/8.5 (such as implicitly nullable parameters or `${}` interpolation). Lint tools include PHP 8.1 (Docker), 8.4, and 8.5.

Templates: Smarty 4.5 (`composer.json` 8.4.0: `smarty/smarty ^4.3`) emits warnings for PHP functions that are not registered as modifiers. ModernUI templates only use modifiers that are registered by `Vtiger_Viewer::__construct()` (`vtranslate`, `vresource_url`, `escape`, etc.) as well as custom plugins registered within their respective views; all data processing is done in PHP.

## 5. Resources and Frontend Loading

### 5.1. Layers

| Layer | What? | How to connect it | Activation indicator |
|---|---|---|---|
| skin | CSS transformations for DOM v7: typography, backgrounds, buttons, tables, forms, Select2, modal windows | `HEADERCSS` → `dist/assets/skin-<hash>.css` inside the `<head>` section. | The handler’s decision regarding link processing: the file will not be displayed if the relevant theme is not activated for the user or screen. Additionally, all rules within `:root:not(.mu-off)` apply. |
| tokens | CSS variables for the user’s current text color, density, and font size. | The default values are stored in the skin; the current active values come from the `action=Tokens` style sheet (the second link `HEADERCSS`, inside the `<head>` section along with the skin), as well as the same values defined inline within the `<html>` tag, provided by the shell in response to `Bootstrap` requests (see below). | The selector `html:root:not(.mu-off)` |
| Shell | Vue islands provide the mega menu, favorites bar, theme system actions and screen-specific controls. | `HEADERSCRIPT` → `loader.js` → `dist/assets/shell-<hash>.js` (ES module) | `<html>` receives `mu-shell-ready` after mounting. |
| Module pages | Settings and preferences applications | Tags from the manifest file in your own `.tpl` files (PHP `ModernUI_Assets`) | own page |

The skin layer does not hide or move elements; it only changes their appearance, which is why its functionality is safe even without JavaScript. Everything that hides elements in v7 (for example, the app menu button replaced by the theme’s navigation) only takes effect when `html.mu-shell-ready` is true. If JavaScript loading fails, v7 will still appear with its modified design but remain fully functional.

From stage 08 onward, the same table also includes the styles of adapters for active public extensions (§7.6).

For administrator, role and user colors, density and text size (stage 04, decision A11), the skin declares default `--mu-*` tokens on `:root:not(.mu-off)`. The effective values arrive in `index.php?module=ModernUI&action=Tokens&r=<settings key>&z=`, the third `HEADERCSS` link, using the same handler (`file_exists('index.php')` in `Header.php` succeeds). Its single rule, `html:root:not(.mu-off){--mu-…}`, is more specific than the skin defaults, so link order does not matter. Standard view (`html.mu-off`) disables the rule. The key is 12 SHA-1 characters derived from the user, role, role settings source, scope revisions, schema version and build ID. It changes on any settings save, role change or module update. A matching key returns `Cache-Control: private, max-age=31536000, immutable`. A stale page receives current values with `no-store`. An inactive theme returns an empty stylesheet. Session headers `Pragma` and `Expires` are removed. `ModernUI_Tokens_Model` validates the values again, accepting only `#rrggbb`, enums and fixed strings and using defaults for invalid input. `Bootstrap` supplies the same map in `appearance.tokens`. The shell validates each token against its pattern and applies it inline to `<html>`, so a stylesheet failure still leaves the correct appearance. For the stage 05 preview, `frontend/src/boot/tokens.ts` calculates the same map in the browser. PHP and TypeScript are checked against shared `tests/fixtures/tokens.json` fixtures.

The measure used to choose this option is as follows: 04 stage, development instance, and clean instance. The administrator, list of organizations… According to 5, loading processes: The previous option A (cache `localStorage` in the loader) would show default values 10–20 ms after first paint, without any network delays. 100–230 ms occurred during RTT 100 ms (FCP 156–260 ms, tokens – 383–511 ms). When tokens were cached, they remained until first paint. Misses occur on the first page after every configuration change, after every module update (ID of the build in the key), and on every page when `localStorage` is blocked. Changing the density causes the layout to shift. Option B requires only one query for the configuration key (later – browser cache, `transferSize = 0`, verified by e2e). It doesn’t cause any flickering or shifting. e2e checks that when the shell is blocked, personal “compact density” and “110 %” already take effect from the first paint.

### 5.2. Build (stage 02)

- `frontend/` — Vite 8 + Vue 3.5, strict TypeScript configuration (`dependencies.md` §5), `@vitejs/plugin-vue`; entries include: `shell` (`src/shell/main.ts`), `settings` (`src/settings/main.ts`), `preferences` (`src/preferences/main.ts`, stage 05), `skin` (`src/skin/skin.scss`). Stage 05: Code common to `settings` and `preferences` (editors, their `i18n/locales/editor/*` dictionaries, and related functionality) is grouped under the `editor` category, with this group having higher priority than `common`. The shell components on CRM pages no longer load either the editor code or text files (after splitting, the `common` chunk size decreased from 86 KB to 33 KB after compression). Code for several entries (Vue, vue-i18n, basic styles) is combined into a single `common` chunk (`codeSplitting.groups`, `minShareCount: 2`); all single-page applications share the same Vue instance (a single module URL is used), so `window.Vue` is not created. The loader and PHP script (`ModernUI_Assets_Model::entryTags`) handle the loading of both the CSS entry file **and all the imported chunks** (as specified by the Vite backend integration framework).
- `base: './'`: Imports of chunks and pre-loading of dependencies are performed relative to `import.meta.url`. This works in both the root directory and subdirectories, without requiring knowledge of the CRM’s base URL (verified in §5.3).
- The output is located in `src/layouts/v7/modules/ModernUI/resources/dist/` (which is excluded by `.gitignore`); it is within a read-only subdirectory, so the development environment can see the compiled files immediately.
- `build.manifest` is written to a temporary file name; after all files have been generated, the plugin performs an `rename()` operation on `manifest.json` to update the version number atomically. The setting `emptyOutDir: false` ensures that the plugin removes files that are not referenced by the most recent two manifests and that are older than 10 minutes; this way, open pages will not lose their associated chunks.
- A compilation error does not affect the `dist/` directory (Vite does not generate any files when a compilation error occurs; in watch mode, the previous manifest is retained). The production build does not contain any references to the development server.
- `target: es2020` (Supported browsers: the latest versions of Chrome/Edge/Firefox/Safari; browsers that do not support ES modules will use version v7 with a skin).
- `vite build --watch` — this is the development mode; HMR is not used because it requires a dev server running on a different origin and modular loading, which is not compatible with the HEADERSCRIPT mechanism. The mode is specified by the build command.

### 5.3. The `loader.js` loader

The prototype has been tested using 2026-11-01 (headless Chromium 1243, Vite 8.3.5, Vue 3.5.44); the page containing the `<script type="text/javascript" src="layouts/v7/modules/ModernUI/resources/loader.js?b=abc123&z=?v=8.4.0">` tag can be found in the root directory of the website as well as in the `/vtigercrm/` subdirectory.

| Scenario | Result |
|---|---|
| root and subdirectory | The manifest file, entry points, CSS files, as well as the lazy-chunk CSS files have all been loaded via paths within the module’s resource directory. Vue has been properly installed, and both Cyrillic characters as well as the ä/ü/ß symbols are being displayed correctly. |
| Removed the lazy-chunk. | The main application functions properly; any failures in dynamic import are caught by the application itself. |
| Remote entry removed. | The `onerror` script → the waiting indicator has been removed; `data-mu-failed="entry-load"`; version v7 remains unchanged. |
| The manifest has been removed. | `data-mu-failed="manifest-invalid"` – Version v7 remains unchanged. |

Algorithm (ES5, dependency-free):

1. `document.currentScript.src` refers to the resource directory of the module and `b` (the build ID); a reloader on the same page (`html[data-mu-build]` is already present) does nothing.
2. If there is no support for `type=module` or if `modernui=off` is enabled, then exit.
3. Sets `html.mu-pending` (reserves the desired height for the selected column without hiding the v7 elements).
4. `XMLHttpRequest GET dist/manifest.json?b=<b>` (caches by the browser using a unique URL);
5. It inserts a `<link rel=stylesheet>` CSS entry for `shell` and a `<script type="module">` script entry.
6. Watchdog timer for 15 seconds: If the entry does not signal “`mu:ready`”, then remove “`mu-pending`” and set “`data-mu-failed`”; errors will be displayed in the console with the prefix “`[ModernUI]`”, without any `alert`s.

The entry `shell` sets `html[data-mu-runtime]` (the second copy of the entry; for example, `import()` with a different URL fragment will not initiate the second shell process). It then waits for `jQuery(ready)`, checks `Bootstrap`, sets the tokens, and determines the page level:   - If it’s `html[data-mu-level]` or `islands`, the corresponding template v7:`#page`, `nav.app-fixed-navbar #navbar`, `_META`, `app` is recognized;   - If it’s `skin`, an unfamiliar shell is used, but only stylesheets are retained.    At the `islands` level, the runtime islands (§7.3) are initiated, and `mu-shell-ready` is set before notifying `mu:ready`.   In case of any exception, the runtime must be stopped, the created resources must be destroyed, the markers must be removed, and only v7 along with its skin must be retained. The token cache in `localStorage` is no longer available to the loader (A11), and the `r` parameter from the loader’s URL is removed.

### 5.4. Base URL and caching

- All ModernUI URLs are relative. v7 pages open as `<base>/index.php?…`, so `layouts/…` resolves to the installation directory. Neither the loader nor its chunks use `site_URL`.
- The server’s actions are initiated using the format `index.php?module=ModernUI&action=…` relative to `document.baseURI`.
- Cache: Hashed files are cached permanently (with unique names); `loader.js` and `manifest.json` are cached with the query parameter `?b=<build>`. The build ID is determined by the hash of the manifest’s contents; these files are loaded from `ModernUI_Assets` on each request.
- Tests for stage 03: installing the clean setup in the `/vtigercrm/` subdirectory and at the root level.

## 6. DOM ownership boundaries

| DOM area | Owner | What ModernUI may do |
|---|---|---|
| `[data-mu-root]` containers (selected bar, button, and mega-menu, panels, module pages, `#mu-overlay-root` overlays). | ModernUI | Vue mounts/unmounts any changes that have been made. |
| v7 header `nav.app-fixed-navbar`, `#navbar`, `.global-actions`, search and the `.module-action-bar` module header | v7 + extensions | CSS, including the new arrangement of the same elements (Stage 11, §7.8: `display: contents`, order, positioning); inserting a custom container alongside them (not inside other `ul` elements); adding our own `data-mu-initials` attribute to the user’s link (which is removed along with the theme). |
| Application menus: `#app-menu`, `#appnavigator`, `#modules-menu` | v7 | CSS: Hide the `#appnavigator` button – only when “`mu-shell-ready`” and only if the adapter does not find any foreign elements in the menu (§7.1); the `#modnavigator` module strip is hidden by the initial rendering rules as long as the shell is still functional, and it reappears when no such elements are found (§7.8). |
| Lists, cards, forms, related lists, modal windows, Select2, datepickers. | v7 + extensions | Only CSS (colors, margins, fonts, borders); no reordering, `innerHTML`, cloning, changing `id`, `name`, `data-*`, or the order of form fields and their values. |
| `body`, `#page`, `.main-container`, `#pjaxContainer`, `.myModal` | v7 | Only class modifiers on `<html>` and CSS variables; Vue is not installed on them. |

The islands on the screens (stage 06–08) are inserted as new neighboring nodes connected to `data-mu-root` at locations that are not redrawn by the same jQuery code, or they are reinstalled by the adapter after the redrawing process (§7.3).

Stacking levels (corrected in stage 02 against the v7 skin CSS for tag 8.4.0): the v7 `.navbar-fixed-top` header uses **1095 !important** (Bootstrap uses 1030), `.module-nav` 1093, `#overlayPage` 1099, `.modal` 1100, qtip 1082 and Select2 10000+. Theme overlays such as dropdowns and the mega menu render in `#mu-overlay-root` with `position: relative; z-index: 1097`. Popper wrappers have `position: fixed` and create their own stacking contexts. Without a stacking level on the root they appear behind the header, as confirmed in E2E by `elementFromPoint` on a menu label. The stage 04 favorites bar sits between the header and overlays (1096). Inside a modal the overlay stays within its DOM. Select2 3.x and qtip are untouched.

## 7. Preserving extension elements

### 7.1. Header and menu

Initial behaviors 01–08; position/geometric constraints are replaced with A14 for phases 09–21.

1. The v7 theme does not allow for such replacements: CTMobile, phone-related functions, notifications, and other extensions continue to insert their buttons into `#navbar ul.nav.navbar-nav`, and they remain visible in their intended locations, receiving their respective event handlers as usual.
2. Skin uniformly adjusts the style of `#navbar > ul > li` elements (including size, spacing, and focus state) without altering their order or visibility; any elements with unknown tags are assigned neutral styling.
3. The Vue theme navigation system only replaces the application menu. Before hiding `#appnavigator`/`#app-menu`, the adapter compares the links `#app-menu a[href]` with the final theme menu: links that are not present in the menu (but have been added via extensions) are displayed in the “More” section of the mega-menu as regular links with the same `href` (not as invisible duplicates, but as full-fledged menu items); elements without an `href` (buttons with handlers) indicate that such a menu button from v7 cannot be hidden—it will remain visible, and the event will be logged to the compatibility log in the console.
4. The `MutationObserver` for `#navbar` and `#app-menu` (only using the `childList` and `subtree` properties) incorrectly applies rule 3 during subsequent insertions (that is, when extensions add buttons after the element has become “`ready`”).
5. In the v7 user menu, the “New Interface” option is inserted as a separate `li` element with `data-mu-root` only when independent activation is enabled (`settings.md` §3).

### 7.2. Forms, lists and record views

The original CSS approach remained in place until version 08. The target overlay and layout design were based on A14; below is a list of compatibility issues that still exist, but the restriction that “only CSS” could be used is no longer applicable to tested adapters.

- Only CSS: `#EditView`, `.fieldBlockContainer`, `td.fieldLabel/.fieldValue`, `#lineItemTab`, `.listViewEntries`, `.detailview-table`, and others, maintain the structure of tables and cells upon which ControlLayoutFields, AdvancedCustomFields, RelatedBlocksLists, SPDynamicBlocks, and ListviewColors rely (`compatibility.md` §3).
- Rows and cells with inline style extensions (`style="background…"`) are not overridden: the skin rules for row backgrounds use `:where()` with a specificity of zero, or they simply omit `[style*="background"]`.
- Hidden fields stay hidden: the skin does not set `display` on elements with `.hide`, `[hidden]` or `style="display:none"`.
- Buttons added by extensions in the action panel (`.detailViewButtoncontainer`, `.listViewActionsContainer`, `.btn-group`) are styled according to the general `.btn` rules.

### 7.3. Redrawing and the life cycle of the islands (implemented in stage 04)

`IslandRuntime` (`frontend/src/boot/runtime.ts`): one per page. The definition of an “island” is: `{ id, place(), create(scope), replaces? }`.

- `place()` – This function checks the capabilities of the screen and determines the appropriate placement location: either a new theme container (`insert`, which is removed when the module is unmounted) or a container already generated by the server (`existing`, i.e., the module’s pages). If `null` is returned, it means the screen does not support such placement; in this case, the “island” layout is skipped, and the screen remains as designed by v7. Note that if an “island” layout is marked as broken, it will not be attempted again.
- The `start()` method is idempotent: calling it again or registering the same `id` multiple times has no effect; a second Vue application cannot be installed in a container that already contains another Vue application.
- `scope` islands: `listen()` (addEventListener), `onAppEvent()` (`app.event` v7 – adding and removing this specific handler only; never `app.event.off(name)`), `timeout()`, `interval()`, `observe()`, `onDispose()`; all these handlers are released when the module is unmounted – re-mounting does not recreate these handlers (unit tests and e2e confirm this).
- Redesign: Use a single `MutationObserver` on the `body` element (`childList`, `subtree`). Its callback only serves to detect changes in the state; checks are performed no more frequently than once per frame (`requestAnimationFrame`), and only the registered elements are monitored: if a container is removed from the document, it is detached; if an insertion point is added, the element is attached. The document itself is not scanned, and no polling timers are used. After a `pageshow` event, the same checks are performed from the bfcache.
- Limit: The module can be installed on a page no more than `MOUNT_LIMIT = 5` times; if someone continuously removes a container, it will no longer reappear (a `[ModernUI]` warning is displayed in the console), but version v7 will continue to function normally.
- Replacing element v7: The `replaces` method adds the token to `html[data-mu-replaced]` only after successful mounting and removes it when unmounting before the container is deleted. CSS hides the original element only under this token; therefore, there is no moment when neither the original nor the replaced element exists (stage 05–06 use this mechanism for the app menu).
- An exception occurs during the creation/mounting of an island: the island is dismounted, its container and tokens are removed, while other islands and v7 are not affected. `html[data-mu-islands]` contains a list of the dismounted islands (for diagnostic purposes and in e2e scenarios).

The startup shell waits for the jQuery `ready` event queue to be cleared (after the v7 page controller process). In jQuery 1.x v7, the entire event queue is paused at the first exception encountered in the page handler code; this behavior is observed in certain v7 pages opened via direct URLs, such as those that use import functionality without any overlay. Starting from version 08, the shell continues to execute even after the `load` event occurs, provided that the `ready` handler has not been called yet (`hostReady()`, unit test). In such cases, the various components continue to operate within their respective containers and are no longer dependent on the page controller process. Previously, such pages would remain without any shell coverage (e.g., the loader watchdog would be triggered with `data-mu-failed=timeout`).

Checked on the dev environment (e2e `modernui`: Using PJAX to reload the search list via v7 (`app.request.pjax`) does not affect the islands. The removed container is returned only once; the second loader and the second copy of the entry do not result in the creation of a second island, a second `#mu-overlay-root`, or a second menu upon a single click.

**Implemented in stage 06** (`frontend/src/adapters/v7/appMenu.ts`, `shell/boot.ts`): The adapter collects all links from `#app-menu` (including `a[href]` and `data-default-url`, except for `#`) and compares them with the theme’s menu items. It covers modules from `menu.modules` (e.g., `Bootstrap`: all modules that the user can open, including those hidden in the menu – otherwise, hiding would be done via “More”). For administrators, it includes “CRM Settings” and “Users” (a system section), as well as ModernUI pages. The rest of the links (e.g., core extensions, extension items) are listed under the “More” section of the mega menu, with a label that is displayed by v7. From stage 08, the theme menu “covers” only links to a module's default view (`List`, `Index`, `DashBoard`, `Calendar` or the exact default URL in `Bootstrap.menu.entries`) with no extra parameters. Other views of the same module, such as the shared calendar and task list in the v7 calendar rail or a list filter, are uncovered, so the v7 rail stays. Previously the theme's module rail replaced the calendar view rail and two views disappeared. An interactive control without a link (`button`, `[onclick]` or an `a` with `#`/`javascript:`), other than standard v7 app markup, prevents replacement. The island's `replaces` makes the decision on mount (stage 06 runtime), the v7 button stays visible and the console logs `[ModernUI]`. The island's `MutationObserver` on `#app-menu` re-evaluates late insertions (`setReplaced()`). The module rail `#modnavigator` uses the same logic: any uncovered item keeps the v7 rail visible. No “New interface” entry was added to the v7 user menu (item 5). Preferences are accessible through the system menu, mega menu and favorites bar.

### 7.4. Islands of Stage 05

- `navigation` places the Modules button (`LayoutGrid`) in its own container in `#navbar`, left of the system menu. A nonmodal popover in `#mu-overlay-root` shows the user’s menu from `Bootstrap` (`src/menu/MenuPanel.vue`), including favorites (icons with `aria-label` in compact mode), groups and items. The native v7 applications menu is retained in this stage. The mega menu, favorites bar and module search belong to stage 06 and use the same menu data and settings.
- `brand` – This represents your logo and/or the name of the theme within the link to the logo header v7 (after its image is displayed). `replaces: 'logo'` Only when there is a logo: the image v7 is hidden by default, according to the rule `html[data-mu-replaced~="logo"]`. Without your logo and name, the island will not be registered.
- Module pages: the settings editor (`[data-mu-root="settings-editor"]`) and the preferences editor (`[data-mu-root="preferences-editor"]`) are existing containers for server-side templates; when mounted, they hide the server-generated forms using `data-mu-fallback`. Overlays (dialog boxes) are located in `#mu-overlay-root`, which is generated by the page itself (`boot/overlay.ts`) if the shell is not active.

### 7.5. Navigation Shell (Stage 06)

The “`module-rail`” island, the location of the system menu in the selected bar, and the dimensions of the header (42 + 42 px) were changed in Stage 11 (§7.8); below is the history of these changes in Version 06.

The shell islands on the screens of version v7 (`frontend/src/shell/boot.ts`) are: `system-menu` (stage 02), `mega-menu`, `favorites`, `module-rail`, `brand` (stage 05). The `navigation` island from stage 05, which contained a “Modules” button with a popover, has been replaced by the mega-menu.

| Island | Insertion point (its own container) | Replacing v7 (`data-mu-replaced`) |
|---|---|---|
| `mega-menu` | Before `#appnavigator` in its header line; otherwise, inside `#navbar` next to the system menu. | `app-menu` — hides `#appnavigator` if the v7 menu contains no additional buttons. |
| `favorites` | First node in `#page > nav.app-fixed-navbar` | — (its own space, reserved by the skin) |
| `module-rail` | The first node is `#modnavigator`, with the classes `hidden-xs hidden-sm`. | `module-rail` — hides the `.mod-switcher-container` v7 |
| `system-menu` | When the selected strip is active, it is the last node `#page > nav.app-fixed-navbar` (or `position: fixed`, at the right edge of the strip); when the strip is not active, it is the first node `#navbar`. The height of this node is 42 pixels, and when the mega-menu is displayed, this node is hidden at the position 768–991 pixels (the same options can be found in its “Services and Settings” section). | — |

The geometry of the selected sidebar (`frontend/src/skin/_shell.scss`, `design.md` §10): The variable `--mu-favorites-bar` is defined within the token table (`ModernUI_Tokens_Model::layout()`); it is not included in the `appearance.tokens` map. When the skin is applied using `@media (scripting: enabled)` and without the `data-mu-failed`/`data-mu-level=skin`/`mu-off` attributes, this variable is converted into `--mu-shell-bar`. This affects the `padding-top` of the sidebar header, the block `#page:has(> nav.app-fixed-navbar)::before`, and the `top` position of the fixed layers in the v7 layout (specific values: `#overlayPage` = 86 px, `.overlayPageContent.fade.in` = 83 px, `#helpMeNow` = 100 px — these are values from the v7 skin). Additionally, the `min-height` of the `.main-container` is also affected. The padding value of `#page` in the v7 layout (84 px) is not overridden; any adjustments are made in a additive manner. These same rules are also applied within the CSS for the shell layout.

The page context is `_META` (`module`, `view`, `parent`, `app`; for `app`, there’s an leading space). There’s also a backup description of the URL. The page section consists of the `app` application from v7, along with its module. Then, there’s any group containing the module, followed by the application group (`Bootstrap` assigns `app` to the group). All links are `index.php?…`, relative to `document.baseURI` (the installation directory works). There’s no `preventDefault`, and no own router. New tabs, history, updates, and direct links are the same as in v7. When `pagehide` occurs, the mega menu closes (the page doesn’t return from bfcache with the panel still open).

Assembly (Stage 06): The `editor` chunk group has `includeDependenciesRecursively: false` set. Previously, this group also included the dependencies of the editors (Vue, Reka, icons), and `common` would import the `editor` module; as a result, the shell on each CRM page would load additional 85 KB of editor code in gzip format. Now, the `shell` only imports the `common` module.

### 7.6. Public Extension Adapters (Stage 08)

The adapter is a component of ModernUI that knows only one public extension: styles for its own markup, as well as the client-side logic and screen layout rules, if necessary. The extension files themselves are not modified or copied. The specific features of a particular CRM system (its modules, fields, roles) are not part of the adapter package; they reside in a separate, optional profile for that CRM system (settings for ModernUI roles/screens, imported as JSON data, or as a separate package), and their documentation is located outside the repository.

**Registry** — `ModernUI_Adapters_Model::registry()`: `module` (the name in `vtiger_tab`), `title`, `vendor`, `versions` (`min`, `below` define the verified `vtiger_tab.version` range), and the extension's `files`, `tables` and `fields` (`{module, field}` in `vtiger_field`) on which the adapter depends. Classes are checked by file without loading them. Other entries are `style`, `script` and `screens` (`{module, view, parent, level}`, where `level` is `skin` or `standard`). Status is computed per request using a request-scoped cache and one `SELECT name, presence, version FROM vtiger_tab WHERE name IN (…)`:

| Status | When | What’s on the page? |
|---|---|---|
| `active` | The module is installed and active (`presence` equals 0 or 2, as indicated by `vtlib_isModuleActive`); the version is within the specified range, and all files and tables are in place. The administrator has not disabled it. | Adapter styles, client-side components, screen layout rules. |
| `disabled` | Disabled by the administrator (`adapters.disabled`, `settings.md` §4). | Nothing from the adapter; just a general skin. |
| `notInstalled` / `inactive` / `version` / `incomplete` | The module is not available / it is disabled in the module manager / the version is outside the supported range or is not numeric / no file (class), table, or field exists. | Nothing from the adapter; just a general skin. |
| `error` | An exception occurred during verification (an error occurred in the database query). | All adapters have been disabled for this request; the page is functioning normally. |

**Delivery.** The style of an adapter is defined in a separate entry in the build configuration (`frontend/src/adapters/ext/<id>/style.scss` → `assets/adapter-<id>-*.css`, with the key specified in the manifest). The server adds the styles of active adapters to the token stylesheet (`action=Tokens`, §5.1): this table already prevents rendering and caches styles by key, so extension-specific styles are applied immediately upon first rendering without any additional requests. The cache key (`ModernUI_Activation_Model::context()`) includes a list of active adapters along with their versions—changing an extension’s status (enable, disable, update) alters the URL of this table. The style selectors are based on the extension’s own markup (implied DOM checking): if the markup changes, the styles no longer match, but the general skin layout is still retained.

**Client-side component** (`frontend/src/adapters/ext/<id>/index.ts`, `ExtensionAdapter` interface: `supports(context)` – checks the DOM capabilities of the page; `start(scope, context)` – this is a separate chunk that the shell imports only if `Bootstrap.adapters[]` includes an adapter with `script: true` (`frontend/src/boot/adapters.ts`, loader registry `frontend/src/adapters/ext/index.ts`). Each component operates within its own scope (`createScope`); terminating it will only stop that specific component (with a warning in the console). The `html[data-mu-adapters]` attribute lists all the components that are currently running. Both the “standard” teardown process and any errors that occur within the shell will cause these adapters to stop functioning.

**Screen rules:**   `standard`: The server does not display the theme on the screen (except when the administrator accesses the screen, due to the `MU_SCREEN_EXCLUDED` reason);   `skin`: The shell does not install any “islands” and retains the `data-mu-level="skin"` style. This rule applies only while the adapter is active.

**Adaptors for version 0.6.0.** `pdfmaker` – IT-Solutions4You PDF Maker 4.x (`modules/PDFMaker/PDFMaker.php`, `layouts/v7/modules/PDFMaker/Edit.tpl`, table `vtiger_pdfmaker`): In the template editor, there were eight tabs that occupied two lines with a theme size of 14 px. The adapter returns these tabs to having 12 px in size for v7. Other public extensions for the development instance work with the same skin (`compatibility.md` §5, §8). The adapter is added only based on any differences that have been identified during testing.

**Adapter version 0.18.0.** `controllayoutfields` – Conditional Layouts 1.0.0: The native card processor checks the URL for the full Detail, and skips the window above the list. The client-side part on the list calls the API extension during `post.overlay.load`, and after the loading of the default tab is completed. After the inline SaveAjax, the active tab is updated. A single custom AJAX subscription is removed from the scope; the response is checked based on the version of the view, its DOM, and the active record before the native callback. The method of the transport is only replaced during a synchronous API call, and it is always removed in `finally`. The source code of the extension, its conditions, and rights are not copied; initialization errors are transferred to its full page. The registry checks the version, JS/PHP, and both tables of the extension.

### 7.7. New layout without a permanent module bar, with the record open over the list (stage 09, decision A15)

The prototype is narrow: the **Accounts** list when `layout.modules = ["Accounts"]` (the key for general and role settings, which is empty by default, see `settings.md` §4). It serves as the basis for stage 11–14, rather than being a separate demonstration; the same integration points are applied to the other modules as well.

**Verified integration points (tag 8.4.0 and development instance).**

| Point | Where is it in version 8.4.0? | What’s important | Conclusion |
|---|---|---|---|
| Header/module bar | `ListViewPreProcess.tpl`: `.main-container.main-container-<M>` > `#modnavigator.module-nav` (42 px, `absolute`), `#sidebar-essentials` (`left: 42px`, 240 px), `#listViewContent.listViewPageDiv.content-area` (`padding-left: 283px`, or 42 px with `.full-width`) | v7 already removes the bar for Documents/Reports (`.main-container-Documents .module-nav { width: 0 }`). | First-paint rules hide the bar the same way. Its functions move to the mega menu (§7.5). The bar returns if any items are unaccounted for. |
| List filter, page and search | `List.js` uses `loadListViewRecords()` (pjax/`ListAjax`). State is held in the DOM (`#pageNumber`, `#currentSearchParams`) and the `ListViewSession` session. | The list does not reload while the record is open. | Returning restores the same DOM. After a save, v7’s own `loadListViewRecords()` refreshes the list. |
| Opening a record from a list | `List.js:1058` `registerRowClickEvent`: a row click sets `window.location.href = data-recordurl` after 300 ms, except in the first column, on a checkbox, on selected text, or on a row being edited inline. A link in a row sets `window.location = href` after 500 ms. Double-clicking enables inline row editing (`registerRowDoubleClickEvent` clears the link timers). | v7 and its extensions decide whether to open the record. | The shell intercepts navigation itself (Navigation API `navigate`, `cancelable`), preserving v7’s click conditions. |
| Native quick view / overlay | `Detail.php:332` uses `displayMode=overlay` → `OverlayDetailView.tpl` (`DetailViewHeaderTitle`, `DetailViewFullContents`, `#recordId`, `related_uimeta`). `Edit.php:168` → `OverlayEditView.tpl` (`form#EditView`, `action=Save`). `Detail.js:2533–2655` (`registerRelatedRowClickEvent`, `showOverlayEditView`), `helper.js:359` `loadPageContentOverlay` (Bootstrap modal `#overlayPageContent`). | The core already uses this mechanism to show a related-list record over a parent record. List quick preview (`showQuickPreviewForId`) is a side summary without fields or editing. | Native overlay views power the record over the list. The list page lacks `Vtiger_Detail_Js`/`Vtiger_RelatedList_Js`, so the shell loads **the same core files** from the layout. |
| Detail/Edit handlers | `Vtiger_Detail_Js.registerBasicEvents()` (inline edit, blocks, links, dependencies), `registerOverlayEditEvents()` → `Vtiger_Edit_Js.registerEvents(false)` (`vtValidate`, `registerPageLeaveEvents`), `post.overLayEditView.loaded` event | After saving a related record, native `registerRelatedRecordSave` reloads the parent’s related list and adds a bus handler each time a record opens. | The shell calls the core functions in the same order except for that final save step. A navigation event containing `formData` intercepts form submissions allowed by v7/extensions and sends **the same `FormData`** to the same `action=Save` (`app.request.post`). |
| AJAX, CSRF | `app.request` (jQuery.ajax, csrf-magic). Automatic form rewriting with the token is disabled for AJAX. | Extensions rescan the page on `ajaxComplete`. | v7 content is requested through `app.request`, as in v7, and `__vtrftk` is added to `FormData`. |
| Modalities and focus | Bootstrap 3 `.modal` uses layer 1100. `application.js` overrides `enforceFocus` and attaches `focusin.modal` to `document` every time a modal is shown, without detaching it. Each time a form starts, `helper.registerModalDismissWithoutSubmit` adds handlers to all `.modal .close, .modal .cancelLink` elements. | The popup link field that is embedded is a separate `.modal` element. | Processors that are added by the core at the start of a window type and are associated with permanent elements (such as the frame, overlay, document, window, modal button elements), as well as the `focusin` event handler, are removed when the window type is changed; meanwhile, the `window.onbeforeunload` event handler of the form is re-established. |
| Delegated events and teardown | The nested modal’s `hidden.bs.modal` class is applied to the element with the ID `#overlayPageContent`. | — | The reaction is only in response to the occurrence of the overlay event itself; the subscription area (`createScope`) is cleared using the “Standard Method” and the shell function fails. |

**Options compared.**

| Option | Result of the check. | Decision |
|---|---|---|
| Restyle the full record page (`view=Detail`) to look like a dialog | There is no list behind it. The background would need a duplicate list or the user would lose filter, page and scroll position. Back reloads the list. | Rejected for opening from a list. Full-page direct links remain (V06) and receive the same internal layout in stage 13. |
| Load the full record page and move its DOM nodes into a dialog | Record extension scripts run on `ready` when `_META.view == 'Detail'`, which does not happen on the list page. Two v7 controllers would share the page. | Rejected. |
| iframe | The csrf-magic frame-breaker moves the page to the top (§3.9); its use is prohibited by `COMMON.md`. | Rejected. |
| Its own form/CRUD functionality. | Violates `COMMON.md`. | Rejected. |
| **Core overlay views plus navigation interception** | Works from the ZIP on the development instance and clean 8.4 (PHP 8.1/8.5). Core supplies the handlers, validation, save and form extension events (`post.overLayEditView.loaded`). | **Selected (A15).** |

**Device** (`frontend/src/record/overlay.ts`, `target.ts`, `frontend/src/adapters/v7/record.ts`): The layout rules apply until stage 11 of `ModernUI_Tokens_Model::layoutCss()`; from stage 11 onward, the skin rules in §7.8 are used. The window styles are defined in `frontend/src/skin/_layout.scss`.

1. (Stage 09.) The token table was generated for the `layout.modules` modules according to the list rules without any module bars; starting from Stage 11, no module bars appeared on any work screens (§7.8). The `layoutCss()` function was removed, and `layout.modules` was now used solely to determine whether a record should be displayed above the list.
2. The `navigate` function uses the `navigationType` push/replace to navigate to `index.php?module=<M>&view=Detail&record=<id>` (where `<id>` is the ID of the current record; only the `app` type is allowed). Before navigating, `preventDefault()` is called to prevent default link behavior. The timer associated with the link is also cleared, just as v7 does during a double-click event. Then, `Detail.js`/`RelatedList.js` are loaded once. Subsequently, `app.request.get(displayMode=overlay)` is executed, followed by `app.helper.loadPageContentOverlay(…, {backdrop: 'static', keyboard: false})`. Finally, `Vtiger_Detail_Js` is started in overlay mode, and the `post.overlay.load` event is triggered. While the current record is being loaded, any subsequent navigation attempts are blocked until the current page has finished loading.
3. History: Opening with `pushState` using the same URL and key `muRecord`; “Back” closes the page, while “Forward” reopens it; when using `reload`/`back_forward`, the list page corresponding to that key is reopened (the context is restored), whereas a normal navigation to the list does not do this. The page address remains unchanged, just like in the cloud version; the “View/Details” button takes you to the full record page.
4. **Edit.** The native Edit button (`Изменить`) opens `OverlayEditView` with the same edit URL plus `displayMode=overlay`, calls native `registerOverlayEditEvents()` and emits `post.overLayEditView.loaded`. v7 handles validation, the unsaved-changes prompt, Cancel and the close button. Whether triggered by `submit` or an extension’s `form.submit()`, a submission produces navigation with `formData`. That navigation is canceled and the same `FormData` plus CSRF is sent to `action=Save` using native `jQuery.ajax`. From stage 14 the actual redirect URL is read. On success the v7 indicator is hidden, the record is redisplayed and the list is marked dirty. On failure `post.save.failed` is emitted and Save becomes available again. An inline field save (`PostAjaxSaveEvent`) also marks the list dirty.
5. Closing the window (using Escape without a popup, Back button, or the close icon); removing any additional handlers added; restoring the `onbeforeunload` event; scrolling the window and table; focusing on the link in the row. If the list has been modified, then calling `loadListViewRecords()` v7 (same page, with filters, search options, and sorting capabilities).
6. Rejection: No Navigation API available – nothing is intercepted (version v7 displays the full page); script/error/processor issue – notification in RU/EN/DE and the full record page is displayed; shell failure or “Standard View” mode – the subscription section is removed.

**Verified** (`frontend/e2e/layout.spec.ts`, `task test:layout`, DEV and PACKAGE on the development instance, plus ZIP installs on clean `c81`/`c85`. See `verification.md` §3): the rail is hidden from first paint and remains present in Contacts. A record opens over the list without a page load. Escape/Back/Forward/the close button and focus work while preserving the list, page, search and scroll position. Two successive row clicks produce one request, and double-click uses native v7 inline edit. AJAX list reload was checked (page 2 / sort). Direct URLs preserve the header actions with the theme on or off. “(View)” opens the full page. Back returns to the record above the list. Editing retained v7 validation without a request, the v7 prompt and cancellation, and a nested reference-field popup above the overlay where the form had such a field. One save sent the overlay form fields and the new value appeared in both the list and the server. Failure of the overlay request or lack of the Navigation API opens the full page. Handlers did not accumulate after three cycles. On dev, the only increase was an extension subscription to `post.overLayEditView.loaded`, +1 per v7 AJAX request, also observed with the theme off.

**Prototype limitations and the stages that address them.** The native overlay header has only “(View)” and “Edit.” Extension buttons such as PDF are one click away on the full page. Moving `DETAILVIEWBASIC/DETAILVIEW` actions into the overlay is stage 13. The overlay lacks Summary/Details/related tabs (candidate: `mode=showModuleSummaryView` and native related tabs in the same overlay), also stage 13. The overlay form lacks the full form's hidden `mode` field (its value is empty and `Save` does not read it) and section navigation, both stage 14. Extension scripts that start on `ready` only at `view=Edit`/`Detail` do not run in the overlay. `layout.modules` stays disabled for such modules (a screen rule as for the adapters in §7.6). Browsers without the Navigation API get the full page.

### 7.8. Cloud header and navigation (stage 11)

Goal – V01/V02 (`design.md` §13.7): One main line of 56 px instead of two lines in v7. There’s no fixed bar for modules. The stage 09 mechanism (rules for first paint + standard v7 mechanisms) is applied to the header: **v7 nodes are not copied or cloned**. They are arranged by the CSS skin (`frontend/src/skin/_shell.scss`, `_header.scss`). Islands and adapters add their own elements.

| Part | How? | Why is it like this? |
|---|---|---|
| Main header row | `.global-nav > .row` is a flex row. Wrappers with no visual role of their own (`.app-navigator-container`, `#navbar`, `#navbar > ul.nav`) use `display: contents`, so their children become flex items. CSS `order` arranges the menu button, search, v7 and extension icons in native order, system menu, logo and user. | Extensions continue inserting into `#navbar ul.nav.navbar-nav` / `.global-nav .navbar-nav` (CTMobile, Umnico, VDWhatsapp `li:eq(0)`, ITS4YouInstaller `prepend`). Their items appear directly in the row. A code search found no `:visible` checks on those wrappers in the core or the development instance’s extensions. |
| Module name | The first column `.module-action-content` (crumbs v7) is positioned in the main line (at x=68); the continuation of those crumbs is hidden outside the “Settings” section. | The server renders the heading on first paint. `ListSidebar.js` and `Documents/List.js` continue updating the hidden filter name. |
| Instrument strip | `.module-action-bar` – located entirely below the header (52 px from the page background); the actions related to `#appnav` are placed on the right. | `#appnav` remains in place: the extension buttons (QuotingTool `#appnav ul.nav`) and the “Change” dropdown menu are still functional; `helper._initNotificationDefaults` reads data from `.module-action-bar`, and notifications from v7 are displayed under the rule bar according to the skin settings. |
| Reserved seating. | `#page { padding-top }` = The selected value is 2 + 56 + the width of the toolbar; the width of the toolbar is determined using the `:has()` selector to check if a button is present in the module header or context navigation. For the system menu slot before it is rendered, the pseudo-element `#navbar::before` is used. | Neither the lines nor the content are moved at all when the shell installs the menu button, the system menu, and the context navigation (e2e: the same coordinates before and after the shell starts). |
| Without the strip of modules. | `#modnavigator:has(> .mod-switcher-container)` is hidden, and the indentation of v7 beneath it has been reset (side panel, list contents, records, and forms: `.overlay-container-60`, `.modal-overlay-footer`); `.settingsNav` and the “My Settings” menu are not affected. | Modules are displayed in both the mega-menu and the selected section; the sidebar is reappeared (`html[data-mu-keep-rail]`) if it contains an element without a link. |
| Contextual navigation | The `context-nav` island (`ContextNav.vue`) is its own container located in the fixed sidebar on the left; its items are determined by the `contextEntries()` function (`adapters/v7/appMenu.ts`): these indicate the types of page modules that appear in the v7 sidebar (for example, if there is more than one type, such as a calendar), as well as any links that are not included in the theme menu. | Regular links v7 with the same `href`; the current state is determined by `li.active` v7. |
| Search | Field v7 (`.keyword-input`, `#adv-search`): a button with a size of 34 px that expands to 500 px when focused or when text is entered; pressing “`Escape`” removes the focus from this field. | Enter and use the advanced search function – these are v7 handlers (the same request as `Vtiger/ListAjax/searchAll`, used in e2e interactions); the width animation has been removed because Chrome would insert characters at the beginning of the input field during that animation. |
| Avatar and user menu | `a.userName` is a 36 px circle. `data-mu-initials` is derived from `_USERMETA.userlabel` by `adapters/v7/header.ts`. `.logout-content` is styled as the Cloud panel. | My Preferences and Sign Out are native v7 links. |
| The name of the place | The adapter determines the left boundary of the applicable actions (`ResizeObserver` lines, `MutationObserver` for `#navbar`) and sets `--mu-shell-actions`: the name of this parameter ends before any subsequent symbols, including those that are inserted later. | Without JS: 50% of the width. |
| Narrow screens | < 768: The v7 elements are arranged in a single line (menu button, logo, `.navbar-toggle` switches v7); the toggle panels expand below this line; the title is displayed in the toolbar. | All functions of V7 are still controlled via its own switches. |

The locking mechanism in all cases is the same as that for the selected sidebar: `@media screen and (scripting: enabled)` and `html:not(.mu-off):not([data-mu-failed]) :not([data-mu-level="skin"])`. Without scripts, after a shell failure, on an unfamiliar page, in “Standard View”, and during printing, the v7 header is displayed in two lines along with the module sidebar (e2e `modernui`: fails without JS, displays in Standard View). The `module-rail` component and the `ModuleRail.vue` file have been removed; the system menu is now always located in `#navbar` (previously it was at the right edge of the selected sidebar).

### 7.9. Lists in cloud-based layout (Stage 12)

`skin/_cloud-lists.scss` breaks down the original components `#listViewContent`, `#listview-actions`, `#appnav`, and `#sidebar-essentials`. These structures are identified through the DOM and available loaders, ensuring they are rendered from the very beginning. Without JavaScript, and even when `mu-off` is enabled or there are loading errors, the original interface is still maintained at the `skin` level.  `adapters/v7/lists.ts` only creates the buttons for expanding options such as “View”/“Filter”, “Search by Column”, and the “Add” button for importing data. The existing nodes, their ancestors, handlers, IDs, and list parameters remain unchanged. The state of filters, sorting options, search results, selected entries (including the ability to select all pages), pagination, columns, and tags are all managed by the core functionality of List.js.

The original list panel becomes an expandable area: containing personal/public filters, options for searching and configuring them, as well as tags and links to extensions. The “Escape” key closes the panel and restores focus; the original, semantically meaningless elements related to filter settings, columns, and row actions are now accessible via the keyboard. Searching via URL will expand the search bar after a “reload” or “Back” operation. The “MutationObserver” and list-related events update the content and layout after AJAX requests are processed. When returning the interface to its standard state, “IslandScope” removes any custom handlers, observers, and additional attributes that may have been added.

On resize, native floatThead moves the original `thead` and may move focus from the search field to the body. After the move, an observer restores focus to the same field if it is still connected. Focusing another control or clicking elsewhere clears the saved target. The value, caret position and Enter handling retain their native behavior. The test also checks that focus is not stolen from another button.

Additional counters, separate from the action panel, are stored in a dedicated area. Nodes with the original “link + number” structure are combined into a single card; their background color is retained in a CSS variable for use as a left-hand accent. The text, numbers, links, and colored extension fields remain unchanged. Nodes with unknown structures only have their outer layout modified. The code does not contain any custom module names, field names, or settings filter names.

The client-side adapter `ext/pdfmaker` is only loaded when the PDF Maker 4.x server contract is active and a valid mass-export link is available. The button next to the mass-action options triggers this link; PDFMaker handles the selected IDs, templates, language, export availability, downloading/pre-viewing, and other processing details. Its template-selection dialog retains an adaptive width, while the original form and Select2 components are preserved. When the adapter is disabled via AJAX, the corresponding button disappears from the interface. Without this extension, there would be no empty buttons or client-side requests related to it; however, the original menu option for this function would still be available.

### 7.10. Full record in the Cloud-style dialog (stage 13)

This is an extension to §7.7: instead of using a limited `OverlayDetailView`, the window now displays a **complete native Detail view**. `ModernUI_Record_View` checks the module, entity type, and ID, and then calls the `validateRequest`/`checkPermission`, `preProcess`, and `process` methods of the original Detail class. The custom `Record.tpl` only serves as a framework; the header, actions, tags, and tabs are generated by the module’s original templates, and the content is rendered using that same view. There are no copies of the core code or individual API methods for field editing/saving. The display of the full title, which some Inventory overrides use even when `display=false`, is omitted; duplicate global libraries are also not included in the output. The language context, module context, and the legacy `$_REQUEST` variable are only active during rendering and are reset in the `finally` block.

The client initializes the missing native Detail JS/CSS once, prepares the default `FIELDS_INFO`, and then runs the Detail class of the module along with `post.overlay.load`. During this process, the `app.controller`, `app.view`, `Vtiger_Detail_Js.detailInstance`, and related metadata all point to the card page. When making a PJAX call within a tab switch, the standard `app.request.get` method is used, preserving the URL of the list page. The service IDs used for searching, sorting, or paginating the background list are temporarily removed from its hidden input fields; otherwise, the legacy data processing mechanism would incorrectly interpret the filter settings. These values are restored before the list is updated. Additionally, any native uploader subscriptions or timers are cleared when the page is closed.

The counting of related records in the window is performed through the `ModernUI_RecordCounts_Action` method; only GET requests are allowed, along with the entity module and a valid ID. The `RelatedRecordsAjax` module class performs its own `validateRequest`/`checkPermission` checks and returns the result. For the base core class, after these checks, the PHP session is persisted and closed, so that lengthy reads of related records no longer block other widgets or subsequent navigation within the same session. For the overridden action method, the default session lifetime is maintained. URL rewriting is limited to synchronous calls to the specific card counting method; the previous request method is restored in the `finally` block. Any modified requests, widgets, or forms are not redirected.

`presentation.ts` only mounts Vue in its own designated components: close, context/action, tab overflow, section navigation, and search. The search function filters the already existing DOM content and does not read new fields. The original actions and tabs remain intact. The `layout.modules` list defines the scope of which Vue components are allowed to be rendered; if this list is empty, version 0.11.0 includes cards for all supported regular lists by default. Screen size restrictions and safe mode settings still apply as before.

The history, URL, and form navigation are handled according to §7.7. The direct Detail URL retains the same styling, functionality, and section-search capabilities. Editing a related record opens it in a new tab via its native URL; for the core component, there is only one `#overlayPageContent`, but its nested preview will not destroy the parent element. The current tab, card state, and background list are preserved. Options such as Unlink, creating a relationship, making selections in pop-ups, and quick creation remain unchanged. The form itself undergoes a complete redesign in Stage 14.

If there is an issue with the request, dependencies, or the initial handler, a direct notification card is displayed. In the absence of the Navigation API, a direct redirect is still available. This is a fallback for a specific operation only, and it does not cause the entire application to switch to another mode. Contracts and actual records are checked by the `test:cloud-records` test; history, forms, and repeated openings are checked by `test:layout`; PDF documents are handled by the `records` project.

**The lifecycle of a view is covered in one document (Stage 19).** The full v7 page releases everything when it is closed; the window above the list is not released. Therefore, when the view is closed (closed, moved to editing mode, or displayed as a full page), the jQuery handlers added at the beginning of the view are removed from the permanent elements (`tracked`). The subscriptions for `Vtiger_Pagination_Js` (`Post.*.Click<n>`) are also removed. These subscriptions were added to the `app.event` event bus after the view started running. The v7 widgets are destroyed using their own `destroy` method. The mCustomScrollbar’s cycle of updating every 60 ms kept the closed record open and still working. Select2’s live region, dropdown list, and MutationObserver in `body` are also removed. jQuery UI’s auto-complete feature is also removed from `body`. Back closes the window without affecting the history. Forward, on the other hand, opens the record after it has been hidden (before, closing would erase the state of the currently active record in history). If the native PJAX has already started reloading the same list state, `cancelOverlayHistoryLoad` will only cancel this history request until the next action is performed. The system checks the ID, URL, and container of the saved state, as well as the `push=false` flag and the ID/URL of the request; transitions to other list states are therefore allowed. Otherwise, the new search will interrupt the old request, and the core’s general `pjax:error` mechanism will also terminate the new request with an empty result. Delayed clicks on multiple entries will not replace the first card that has already been opened: available link timers are reset in the normal way, while anonymous cell timers are associated with a temporary ID queue. The core’s decisions regarding double-clicks, selected text, and text editing are retained; explicit links and buttons within the card continue to function as usual. Performing 40 cycles of “window → edit → tab → close → Back/Forward → menu” does not increase the number of nodes, DOM listeners, or handlers (`test:stability`).

### 7.11. Native forms in cloud composition (Stage 14)

`ModernUI/Form` delegates the access control checks and HTML generation to the actual Edit view module set to `displayMode=overlay`. The Create, Edit, and Duplicate operations receive the original fields, return context, metadata, and dependencies, including libraries from the uitype templates. This represents a separate presentation layer, rather than an API for data persistence—since it retains the default `action=Save` behavior. The Quick Create option, on the other hand, utilizes the standard `SaveAjax` mechanism.

`forms/presentation.ts` only adds custom containers for the sections, search, and messages. The original tables/fields remain in place; Vue is only responsible for handling the navigation. The search function does not affect the conditional visibility of elements and resets the form to its default validation state, including handling click events on filter options. The messages are retrieved using the native validation mechanism; navigating to an error message will display the scroll area accordingly.

The Navigation API passes the `FormData` already prepared by v7 to the same Save action using jQuery and CSRF. While the request is pending, the dialog prevents repeat saves and closing. The actual XHR response URL determines what happens next. A normal Detail redirect returns to the record, and a module-specific redirect is followed as supplied. An HTTP/JSON error or an unconfirmed response preserves field values and re-enables retry. If the server result is uncertain, the message asks the user to check what was saved before retrying. If the network loses an already successful response, the theme cannot guarantee server-side idempotence.

The direct “Edit” option remains the standard page with the same sections and predefined actions. Explicitly setting “`modernui=off`” always loads the standard page. When changes are canceled, the system retains the default checks for unsaved modifications; closing the window restores focus and the list context. The “`Inventory_Edit_Js`” function calculates totals, discounts, taxes, and currency amounts; the theme only affects the appearance and scrolling area.

### 7.12. System settings in the cloud configuration panel (Stage 15)

The family is identified through the DOM from the very first render: the page contains a sidebar for v7 settings (`#page > .main-container > #modnavigator.settingsNav`, available to administrators and users in their “My Settings” section). Its structure is the same as that of the header section (§7.8): no scripts, no `mu-off` or `data-mu-failed` attributes, and no `skin` level. In its absence, the default v7 settings are used (tree view, “Summary” section, shortcuts, two-line header).

| Part | How? | Why is it like this? |
|---|---|---|
| Header | `skin/_shell.scss` provides a 53 px row and 47 px bar, hides favorites and the menu button, and places the `settings-back` island (`SettingsBack.vue`) first in the row. | The native v7 settings module heading already contains the path and page actions, so it serves as the bar without moving nodes. |
| Return to CRM | `adapters/v7/settings.ts`: On pages outside of the shell configuration settings, the shell stores the CRM page URL in the `sessionStorage` of the current tab (only `index.php?…` is affected by this setting); the link then retrieves this URL; otherwise, it uses `index.php` by default. | Regular link: opens a new tab with the history and keyboard layout as usual; the URL from the repository is verified using `crmLink()`. |
| The most important thing is the catalog. | `skin/_cloud-settings.scss`: In the section `#modnavigator`, its wrapper elements `.settingsPageDiv` and `.settingsIndexPage` do not have the `display: contents` property applied; meanwhile, the `.main-container` uses a grid layout: summary → search field → accordion groups in CSS columns → fixed tabs. | The server already displays only the allowed items in the menu (along with their translations, URLs, and file extensions): the catalog is not duplicated or generated based on a standard list; the default instaFilta search function hides certain items and groups, causing the columns to overlap; and the drag-and-drop functionality as well as the v7 label pins remain in place on the same nodes. |
| Empty search. | The `startSettings()` method adds a custom node containing translations in RU/EN/DE to the `.settingsgroup`. The CSS code ensures that this node is displayed as long as the field is not empty and all other groups are hidden due to filtering. | InstaFilta does not report “no matches”; it performs the search, comparison (with synonyms of umlauts), and hiding of results—all in version v7. |
| The main keyboard. | “`tabindex="-1"`” is set for the accordion links within groups (this value is reset when the theme is removed). | Groups are catalog headings: The Tab button takes you from the search results directly to the settings themselves. |
| Internal pages | The navigation is fixed in place below the main content area (`position: fixed`, 180 px in height, with its own scrolling mechanism); the rest of the content is indented by 180 px. Tables, tabs, buttons, form fields, and dialog boxes all follow the same styling rules within the `.settingsPageDiv` container. | The templates, handlers, modal windows, and page builders remain unchanged; below 992 pixels, the navigation is hidden, just like in version v7. |
| Direct forms of configuration | The fixed layout of the “Stage 14” form’s container (`.editViewPageDiv.mu-form-host`) starts below the navigation bar and to the right of it, leaving space for the page’s footer. | Otherwise, the user/profile form would get hidden underneath the navigation; moreover, the heading tags for the form sections (`h4` tags without any class) would also be included in the section navigation. |
| ModernUI's own page | The layout framework is there—yes—but the Open Sans font and the content styling are missing (`.modernui-page`). | The editor is reprocessed at stage 16; its components are verified based on the results of stage 10. |

The font and accent are determined by tokens: on the settings pages, `--mu-font-cloud` specifies the Open Sans font stack (when using a cloud-based font); `settings-primary`/`settings-link` define whether to use the v8 cloud font or a darker variant of the default system color (`ModernUI_Tokens_Model::forAppearance`, `boot/tokens.ts`, `tests/fixtures/tokens.json`).

Failures: Occurred without scripts, after a shell crash, in “Standard View,” and during printing. The original v7 settings were used (this was verified by disabling chunk shells, using a JavaScript-free context, and setting `modernui=off`). The unknown extension page within the settings framework only received the general rules applicable to that extension family; its own markup, scripts, and dialog boxes remained unchanged. Tests conducted included: `test:cloud-settings` (catalog browsing, search, navigation, internal pages, dialogs, languages, width settings, restoration options; tested on both a clean setup and with a limited user account to verify actual changes), `test:screens` (all menu settings options, with and without a theme), and `visual:pairs/compare` using the `dev/visual/settings.json` file.

### 7.13. The ModernUI page within the settings framework (Stage 16)

| Part | How? | Why is it like this? |
|---|---|---|
| Title | The server-side `h4.modernui-page__title` is placed within `.modernui-page__header`. The editor uses `Teleport` to render the header tools (status, “My Preferences”, language) into its own empty template container `[data-mu-root="settings-header-tools"]`. | Just one title, and no JavaScript needed; Vue doesn’t generate a second one. |
| Service | The server block `[data-mu-server="service"]` (including states, Toggle/Recovery forms, pilot, browser check) remains in the template; when the editor is dismounted, it moves this same node to the “Services” section (`ServerPart.vue`: `append`ed with a comment tag, and moved back when the editor is re-mounted). | The forms, CSRF protection, and validation mechanisms are all working without any changes; these are built-in components of the module itself, not part of any CRM systems or additional extensions. |
| Fonts | `skin/_cloud-settings.scss`: Open Sans is now applied to the entire set of settings components, as well as to the ModernUI page framework. The contents of `.modernui-page` and `#mu-overlay-root` on the page are set to `--mu-font-cloud` = the Poppins font stack (`settings/editor.scss`) and `--mu-font-family` = the theme’s font token (`settings/pageFont.ts`: saved version, then the draft version). | The layout is the same on all setup pages; the content consists of the component family for Stage 10. The option to choose between the Inter font and the system font is retained. |
| Draft of the tab page | `sessionStorage` (`state.ts`: `snapshot`/`restore`/`rebase`) | The data is not lost during reboots or conflicts; it is stored in the tab storage mechanism, rather than in the settings cache. |
| Confirmations | `confirm.ts` + `ConfirmDialog.vue` inside `#mu-overlay-root` | `window.confirm` does not match Cloud's visual language and blocks the page. |
| Personal preferences | `#modernui-preferences-page.content-area`: No padding below the sidebar in v7 (283 px); column width up to 1120 px; full header title displayed (in v7, the `h4.module-title` is truncated to 160 px) – these rules apply only to this specific page. | The original page had a blank left sidebar and a truncated title. |

Without JavaScript, and in the event that the editor fails to load, or when `&editor=off` is specified, the page displays the previous server-side forms (title, status, switches, pilot, restore). No new server-side actions or keys are available.

### 7.14. Other screens in the cloud-based layout (Stage 17)

The same mechanism as used for headers and lists (§7.8–7.9): rules for the initial rendering are applied above the original nodes v7; the `scripting` closure is used; there are no `mu-off` or `data-mu-failed` states; the `skin` level is present, and a loader (`[data-mu-build]`) is available. The elements are identified by their DOM structure rather than the name of the extension module: `.main-container > #CalendarViewContent` (calendar and general calendar), `#page > .dashBoardContainer` (main dashboard), `.reports-content-area .reportsDetailHeader` (report results), `.editContainer > .row > .breadcrumb` (report editing and charting tools), `#overlayPageContent:has(.fc-overlay-modal)` without `.mu-record-overlay` (import, export, bulk editing, merging), `#findDuplicateContents` (duplicates), `.main-container-MailManager`.

| Component | Implementation | Rationale |
|---|---|---|
| Core lists with their own templates | The stage 12 contract (`skin/_cloud-lists.scss`, `adapters/v7/lists.ts`) supports the `.recordDependentListActions` container in Recycle Bin and `.btn-toolbar` in Email Templates. For Reports and Recycle Bin the table is inside `#listview-actions`, so only its action row `#listview-actions > .row` moves into the toolbar. The table remains in document flow. Recycle Bin has no `#view` and is identified by `.main-container-RecycleBin`. | A search of tag 8.4.0 found no core script measuring `#listview-actions`. The rule is limited to the two native modules. Extensions with the same nesting, such as VReports, retain their own layout. |
| Calendar color | `adapters/v7/special.ts` copies the v7 calendar row’s inline `background-color` to `--mu-feed-color` on its checkbox, then gives the row a transparent background. A MutationObserver handles the AJAX-loaded panel and user color changes. | CSS cannot copy an inline color into another property. Each color belongs to the user and matches that calendar’s events. The checkbox remains the original `input` with its data and handlers. |
| Calendar toolbar | FullCalendar 3 toolbar wrappers use `display: contents`. CSS `order` positions the buttons. | FullCalendar builds the toolbar once, then changes classes and text. Handlers remain on the original buttons, and slot heights and event positions are preserved. |
| Home | The tab bar uses `position: fixed` in the toolbar (z 1094, below the header menu). The active tab’s Add Widget button sits on the right. The adapter measures its width in `--mu-dashboard-add` using ResizeObserver and updates it on tab changes. | jQuery UI sorts the tabs and AJAX loads the tab panel, so the nodes stay in place. |
| Report result | `form#detailView` is a grid. The heading (three v7 columns ordered by CSS) and Modify Conditions share a 64 px row, with conditions in a card underneath. | The native `modify_condition`, `reportActions` and `generateReport` handlers still operate on the same nodes. |
| Wizards | Steps from `BreadCrumbs.tpl` use chevrons drawn with `clip-path`. `.editContainer` is the dialog, and its step footer uses `position: sticky` inside it. | v7 fixes the footer to the viewport separately from the form. Buttons and `window.history.back()` remain under v7 control. |
| `fc-overlay-modal` dialogs | `#overlayPageContent` itself becomes a centered dialog at y 28, up to 1140 px wide, growing with its content up to the viewport height. Its header and footer are `sticky`. The file-type selection step’s inline `margin-bottom: 100%` is removed. | Loading, steps and `cancelLink` belong to `Vtiger_Import_Js`/`Vtiger_List_Js`. Stages 13–14 record and form windows (`.mu-record-overlay`) and settings pages (§7.12) are unaffected. |
| Duplicates | The list tree uses the same disclosure panel as lists, with a Lists and Tags button, Escape and outside click. Button styling uses the shared `list-controls` mixin. | No workspace screen has a permanent filter column (D03). |
| Module title | `h4.module-title` is free of v7’s 160 px width limit. Breadcrumbs wrapped in `span` (Reports, Recycle Bin) are hidden as they are in other modules. | Cloud displays the complete module title and does not repeat the breadcrumb. |

Fallback to the original v7 screens applies without scripts, after a shell failure, in Standard view, when printing and at the `skin` level (`special-screens`: JavaScript-disabled page and `modernui=off`). For narrow screens see `design.md` §13.13. No new server actions, tables, settings keys or migrations were introduced.

## 8. Server actions

Actions return `Vtiger_Response` (JSON `{success, result | error}`). Errors use `MU_*` codes and parameters, with messages translated by the client. Every action checks three things: the user is signed in, `vtlib_isModuleActive('ModernUI')` succeeds, and the schema version is valid.

| URL (`index.php?…`) | Method | Who | Checks | Purpose |
|---|---|---|---|---|
| `module=ModernUI&action=Bootstrap` | GET | Any signed-in user | Referer, ETag | Effective user settings, menu, locale and flags. |
| `module=ModernUI&action=RecordCounts&sourceModule=…&record=…` | GET | User with normal access to the source record | Active entity module, record ID and native `RelatedRecordsAjax` checks | Native related-record count, with the main read after saving and closing the session (§7.10). |
| `module=ModernUI&action=Tokens&r=<key>` | GET (`<link rel=stylesheet>`) | Any signed-in user | Referer and settings key | Token stylesheet (§5.1). A matching key uses `immutable`, otherwise `no-store`. The stylesheet is empty when the theme is inactive. |
| `module=ModernUI&action=Preferences&mode=save` | POST | Any signed-in user | CSRF, revision, allowed keys | Save personal preferences. |
| `module=ModernUI&action=Preferences&mode=clear` | POST | Any signed-in user | CSRF | Reset personal preferences. `mode=clear` is used because `WebUI.php` skips loading csrf-magic for `mode=reset`, `mode=fromMig` and `action=Login`, which would make this request fail CSRF validation. Discovered in stage 02 and covered by `tests/php/RoutesTest.php`. |
| `module=ModernUI&view=Preferences` | GET | Any signed-in user | — | Personal preferences page. |
| `module=ModernUI&parent=Settings&view=Index` | GET | Administrator | `Settings_Vtiger_Index_View` | Settings page with an HTML form for enabling/disabling the theme and safe mode without JavaScript. |
| `module=ModernUI&parent=Settings&action=Save` | POST | Administrator | CSRF, revision, validation | Save shared and role settings and the menu. |
| `…&action=Data` | GET | Administrator | Referer | Editor data: documents with revisions, roles, users and the module catalog (stage 05). |
| `…&action=Save&mode=previewMenu\|deleteRole\|resetUser` | POST | Administrator | CSRF | Preview a draft menu with admin permissions, delete a role profile (with its revision), or reset a user’s preferences (stage 05). |
| `…&action=Transfer&mode=export` | GET | Administrator | Referer | JSON export (`settings.md` §9, §13). |
| `…&action=Transfer&mode=preview\|apply` | POST | Administrator | CSRF, size ≤ 256 KB, schema, `fingerprint` | JSON import with a preview report and single-transaction apply. |
| `…&action=Logo&mode=upload` | POST | Administrator | CSRF, PNG/JPEG/GIF ≤ 512 KB, `getimagesize` and GD re-encoding | Store the theme logo in `test/logo/modernui_<sha1>.png`. Unused logos are removed automatically (`settings.md` §13.3). |
| `…&action=Toggle` | POST | Administrator | CSRF | Enable or disable the theme using an ordinary HTML form that also works without Vue. |
| `…&action=Recovery` | POST | Administrator | CSRF | Retry migrations and resynchronize links. |
| `…&action=Uninstall` | POST | Administrator | CSRF, confirmation | Call `Vtiger_Module::delete()` under the policy in `settings.md` §9. |

The API client uses `fetch(url, {method:'POST', credentials:'same-origin', headers:{'X-Requested-With': 'XMLHttpRequest'}, body: URLSearchParams + __vtrftk=window.csrfMagicToken})`. It checks `success` on responses and displays “Session expired” with a login link on a 401/expired session. Module-owned requests avoid `jQuery.ajax` because about ten common extensions listen to the global `ajaxComplete` event and rescan the page after every jQuery request (`compatibility.md` §3).

## 9. CSS isolation

The `frontend/build/page-contexts.ts` file replaces the structural `:has()` queries in three major containers (`:root`, `#page`, `.main-container`) with attribute-based condition checks. Otherwise, inserting or measuring these default widgets would cause the styles of thousands of cells to be recalculated. The `loader.js` script retrieves these definitions from the inactive CSS rules and checks the DOM in parallel before the CRM’s ready handlers are executed, then applies the changes in batches. No additional requests, `eval` statements, inline code, or new CSP policies are required. The specificity of these queries is preserved; local `:has()` checks, as well as focus/pointer state, remain native to the browser. For `:checked` and `:indeterminate` properties, additional condition checks are performed only before rendering—the `.prop()` method, even when no event is triggered, is still taken into account. The observer is released when the wrapper element is discarded or the theme is switched off.

The five different skin variants all follow the same underlying rules but use different hints to determine the initial geometry to display: normal screen, list view, settings view, configuration catalog, and ModernUI page. The server simply selects one of the predefined variants based on the specified route; the loader then replaces these hints with appropriate DOM conditions before initializing the controls. Unknown conditions are not inferred. The shell only activates the backup geometry if the primary skin fails to load properly; moreover, the card window will not attempt to load a second variant of a skin that is already in use.

- There are no reset/preflight settings; rules for elements like `*`, `html`, `body`, `a`, `button`, `input` are applied without any restrictions. For the skin, rules based on classes/IDs v7 are applied within `:root:not(.mu-off)`; for theme components, these rules are applied within `.mu-root` (the class of each container) and `[data-mu-root]`.
- Cascade layers (`@layer`) are not used for theme styles: the non-structured CSS core of v7 overrides any layered rules, regardless of their specificity.
- Bootstrap 3 sets `html { font-size: 10px }` by default—using `rem` units within the theme is not allowed (or the library’s tokens are redefined to use `px` instead); for more details, see `dependencies.md`.
- Within `.mu-root`, inherited properties are defined (font, line-height, color, letter-spacing, box-sizing for descendants) – to ensure that the `body` element in version v7 does not “leak” into its child components; global Bootstrap rules for elements such as `label{font-weight:bold}`, `button`, `input`, and `table` are also overridden specifically within `.mu-root`.
- The overlays of the library are rendered in `#mu-overlay-root.mu-root` (not directly within the `body`); for the dropdown elements in the header, a non-modal mode is used (Reka sets `body{pointer-events:none}` while the modal layers are displayed).
- Skin v7 includes the rule `*:focus, *:active { outline: none }`—the focus circles for the theme are created using `box-shadow` on the `:focus-visible` state.
- Components – Reka UI + a custom set of `Mu*` units in pixels (`dependencies.md` §2). Verified by 0 regarding the effects of CSS v7 on components, and 0 regarding the effects of components on the host.
- The semantic colors of status indicators and extension strings remain unchanged; Bootstrap’s global classes (`.btn-success`, etc.) apply the theme’s colors only to buttons, not to data labels.

## 10. Multilingualism

- Locale map (`ModernUI_Locale` and `frontend/src/i18n/locale.ts`, with the same table tested on both sides): `ru_ru, ru, ru_RU, ru-RU → ru-RU`, `en_us, en_gb, en, en-US → en-US`, `de_de, de, de_DE, de-DE → de-DE`. All others fall back to the theme's global default language and then to `en-US`.
- Priority: Personal choice of theme language → User’s CRM language setting → Default language of the theme → `en-US` (`I18N.md`).
- Vue: `vue-i18n` (Composition API, `legacy: false`); a runtime-only build. Messages are precompiled using `@intlify/unplugin-vue-i18n` – without using `new Function` at runtime. `fallbackLocale: 'en-US'` a custom plural rule is defined for `ru-RU`. The use of HTML in messages is prohibited (`v-html` with translated text is not allowed). The dictionaries are stored in `frontend/src/i18n/locales/*.json`.
- PHP/Smarty: `languages/{en_us,ru_ru,de_de}/ModernUI.php` and `…/Settings/ModernUI.php` contain only server-rendered text, including the settings menu entry, pages without JS and lifecycle messages. The server sends error codes to the client rather than text, so PHP and Vue have very few shared strings. The tests check key and placeholder parity within each set, empty strings, and identical de/en translations against an explicit list of permitted matches.
- Module and field names come from CRM translations (server-side `vtranslate` in the user's CRM language). When the theme language differs, system names stay in the CRM language. Acceptance checks document this behavior (`I18N.md`).
- The formats for dates, numbers, and currencies remain unchanged; the theme does not format the business values in version v7.

## 11. Failures and recovery

| Failure | Behavior |
|---|---|
| JS is blocked / error in `loader.js`. | The skin and token table are functioning correctly; version v7 is fully operational. The `mu-pending` status is not being set, nor is the `mu-shell-ready` status (e2e stage 04 with JS disabled). |
| No skin available (404), or token table not found (500; HTML instead of CSS). | The browser does not use it; the shell is launched, and the tokens are inserted inline from `Bootstrap`. The islands function correctly (e2e stage 04). |
| 403/404/500 for manifest or chunk | “`data-mu-failed`” has been removed; “`mu-pending`” is no longer active; version v7 is now functional. Repeat the process on the next page. |
| An exception occurs during mounting | The island is unmounted and its markers removed. |
| 403/500 in `Bootstrap` | The shell does not get installed (no menu data is available), and the skin remains unchanged. |
| The shell fails after the first rendering attempt (403/500 for `Bootstrap`; no common chunk available, timeout occurs). | The loader sets “`data-mu-failed`”; the rules for the initial rendering are discarded, and “`resize`” is sent. The floatThead and scroll bars in version v7 recalculate their geometry without using any padding or margins (stage 19: without this, the floating header of the list would cover the first item). |
| The session expires during use | When a record dialog request returns the login page, CRM login is shown instead of leaving an empty or stuck dialog (`test:quality`). |
| Error in the link handler. | `catch (\Throwable)` → `false`: No themes are available on the page; the CRM is functioning normally. |
| Incompatibility between the circuit diagram version and the updated components. | The theme does not connect; the settings page offers “`Recovery`”. |
| incorrectly saved settings | Validation during reading: Unknown/broken values are replaced with default values, and an alert is sent to the administrator. For unreadable general documents, default values are used (the theme is disabled); for personal documents, general values are applied. The administrator can fix these issues by simply saving the file at the current revision (stage 19, test using a temporary MySQL instance). |
| Poor theme settings are interfering with its proper functioning. | `index.php?modernui=off` – This sets a flag in the session; the theme’s resources will not be displayed until `modernui=on` is set again or until the user logs out. This mode represents the “standard view” for regular users. For administrators, it is an HTML form called “`Toggle`” located on the settings page, and it does not use Vue. |
| The settings page also won’t open. | Module Manager → Disable ModernUI (links are removed using `module.disabled`); as a last resort, use the vtlib console command `--remove`. |

The safe mode does not affect login requirements, CSRF protection, or permissions; it simply stops displaying the resources associated with that theme.

## 12. Structure of the repository and package

```
src/                                   CRM path layout (dev/crm-mounts.txt, unchanged)
  modules/ModernUI/                    ModernUI.php, actions/, views/, models/, migrations/
  modules/Settings/ModernUI/           actions/, views/ (models/ as needed) → ZIP settings/{actions,views,models}/
  layouts/v7/modules/ModernUI/         *.tpl, resources/loader.js, resources/dist/ (build output, .gitignore)
  layouts/v7/modules/Settings/ModernUI/ *.tpl
  languages/{en_us,ru_ru,de_de}/ModernUI.php, Settings/ModernUI.php
frontend/                              package.json, package-lock.json, vite.config.ts, build/ (build plugins),
                                       src/{shell,settings,skin,styles,i18n,api,adapters,boot}, tests/ (vitest), e2e/ (Playwright)
packaging/                             manifest.xml.tpl, build-zip.py, allowlist.txt
dev/                                   crm-link.sh, crm-mounts.txt, crm-info.php, crm-vtlib.php, crm-links-for.php, crm-menu-for.php, check-private.sh
tests/                                 php/ (models, i18n and routes; db/ runs migrations against a temporary MySQL instance), package/ (ZIP contents,
                                       extraction by the 8.4.0 importer), fixtures/ (shared by PHP and TypeScript)
dist/                                  ModernUI-X.Y.Z.zip, .zip.sha256, .files.txt (outside Git)
VERSION                                module version for manifest.xml (or MU_VERSION at build time)
```

The TypeScript unit tests and e2e tests are located in `frontend/` because they rely on `node_modules` as well as the TypeScript configuration files for those packages. The common assets such as locale files and shared PHP/Vue texts are stored in `tests/fixtures/`.

The `src/` directory is compiled into a ZIP file using `packaging/build-zip.py`, and this process is validated against the `initImport()`/`initUpdate()` functions from version 8.4.0.

| `src/` | ZIP |
|---|---|
| `modules/ModernUI/**` | `modules/ModernUI/**` |
| `modules/Settings/ModernUI/{actions,views,models}/**` | `settings/{actions,views,models}/**` |
| `layouts/v7/modules/ModernUI/**` (including `resources/dist/**` from the production build) | the same thing |
| `layouts/v7/modules/Settings/ModernUI/**` | the same thing |
| `languages/<lang>/ModernUI.php`, `languages/<lang>/Settings/ModernUI.php` | the same thing |
| `packaging/manifest.xml.tpl` | `manifest.xml` |

The ZIP build checks that only allowlisted paths are present. Within `dist/assets`, only files in the current manifest are included. The archive excludes `.map`, `node_modules`, development URLs (`localhost`, `:5173`), absolute paths, `*.php` outside `modules/` and `languages/`, and any other `manifest?xml`. After `initImport()`/`initUpdate()`, each file's path must match its path under `src/` using the same prefixes and rename order as 8.4.0. `task lint` runs `php -l` under 8.1/8.4/8.5 before the build. The SHA-256 and file list accompany the ZIP. ZIP timestamps use `SOURCE_DATE_EPOCH` or the last commit's time. Rebuilding the same tree yields a byte-identical archive (`task test:package` also extracts it with the actual `PackageImport`/`PackageUpdate`/`Unzip` implementations from tag 8.4.0).

`dev/crm-mounts.txt` matches the expected structure; no changes to the map are required (verified using `task crm:status` on 2026-11-01).

## 13. Stage 02 commands

| Command | Purpose |
|---|---|
| `task fe:install` | `npm ci --ignore-scripts` in the `frontend/` directory. |
| `task build` | The frontend is compiled in `src/layouts/v7/modules/ModernUI/resources/dist/`. |
| `task dev` | `vite build --watch` (produces the same output but updates the manifest file atomically) |
| `task package` | `lint` → `build` → `packaging/build-zip.py`: Create a ZIP file in `dist/` that includes the files, their SHA-256 hash, and a list of files included (either `VERSION` or `MU_VERSION` version). |
| `task crm:install` | `package` → `crm:unlink` → `dev/crm-vtlib.php import` (the same `Vtiger_Package::import()` as used by the module manager) → `crm:link --force` (the extracted files are stored in `.local/crm-replaced/`). |
| `task crm:update` | The same thing happens through `Vtiger_Package::update()`. |
| `task crm:uninstall` | `Vtiger_Module::delete()` The tables are still there; `-- --purge` is used to remove them as well; the files are not affected. |
| `task crm:enable` / `task crm:disable` | `vtlib_toggleModuleAccess()` — acts like a toggle switch for the module manager. |
| `task lint` | `php -l` for versions 8.5, 8.4, and 8.1 (Docker container `php:8.1-cli` with a fixed digest); `vue-tsc`, `eslint --max-warnings 0`, and ES5 syntax in `loader.js` (using acorn parser). |
| `task test` | Compilation, PHP testing on versions 8.5/8.4/8.1, migrations to temporary MySQL 8.4 databases (using utf8mb4 and utf8), `vitest` framework, package testing. |
| `task test:e2e` | The playwright is located on the development server (`CRM_URL`, specified in `.env`). |

`dev/crm-links-for.php <CRM root> <user id>` — Read-only: which ModernUI links will be displayed to this user (allows checking “no other user will be affected” without logging in as that user).

## 14. Open questions and stage 02–03 checks (status at the end of stage 03)

| № | Check | Stage |
|---|---|---|
| Q1 | Changes to `linkurl` in the handler take effect in `Header.php` on both clean 8.4.0 and the development instance. On failure, the theme does not load. | 02: Development environment – yes; 03: Pure version 8.4.0 (PHP 8.1 and 8.5) – yes (e2e: `skin-<hash>.css?b=…&z=?v=8.4.0`, `loader.js?b=…&r=…&z=…`) |
| Q2 | A non-admin user with a limited profile receives `tabid=0` links immediately after import, without the need to reconfigure their permissions. | 03: Yes — U receives the theme via the pilot; the time associated with the `user_privileges` file does not change before and after the script is executed (`task clean:verify`). The file is recreated during the first user login process (UserSetup), but it is not imported again. |
| Q3 | Using the “`module.disabled`”/“`enabled`” options in the module manager removes/restores these links; on a clean 8.4.0 installation, the link is immediately removed when the module is disabled. | 02: Development environment – yes (CLI); 03: Pure version 8.4.0; module manager switch – yes. The theme disappears for users A and U on the next page but reappears with the previous settings. |
| Q4 | `Vtiger_Package::update()` using a ZIP file of the new version: The migration is performed in the `postupdate` phase; settings are preserved, and the “new code/old schema” window does not cause any page layout issues. | 02: The dev environment was updated from 0.1.0 to 0.1.1 — yes. 03: The “Update Now” option in the module manager was used to apply the same ZIP file to both the clean environment and the dev environment; settings and registrations were preserved. At that time, no further migration steps were required. The current update is version 0.6.0; the candidate version is currently under testing in stage 20. |
| Q5 | `vtlib_addSettingsLink` on clean 8.4.0: the `LBL_OTHER_SETTINGS` block exists, and the menu entry is visible and highlighted. | 03: Yes (e2e: the option is located in “Other Settings”, under `settingsgroup-menu-color`; the relevant section is expanded). |
| Q6 | Do the module-owned tables use the same encoding/collation as the database on the clean installation (8.4.0 installer) and development instance? | 02: development `utf8mb4_general_ci`. 03: clean 8.4.0 database `utf8mb3_general_ci`, ModernUI tables `utf8mb3_general_ci`. |
| Q7 | The loader on the actual page is version 8.4.0: `?b=…&z=?v=8.4.0`, with the subdirectory `/vtigercrm/`; its order relative to `app.controller()` is… | 02: development instance at the URL root — yes. 03: clean 8.4.0 at the root (PHP 8.1) and under `/vtigercrm/` (PHP 8.5) — yes. |
| Q8 | In `<head>`, the skin does not cause the v7 indicator to flash during transitions; the CLS bars for the selected option are displayed when `mu-pending` ≤ 0.1. | 04: See `verification.md` §3 (measurement of “`task measure`”); 06: The space for the sidebar is reserved by the token table from the very beginning – e2e “`navigation`” mechanism; the shell rendering is delayed, but the height of the header and the content area remain the same before and after rendering; measurement of “`task measure`”: `verification.md` §3. |
| Q9 | “`Bootstrap`”: less than 50 milliseconds on the development server; ETag response: 304. | 04: See `verification.md` §3 (measurement of “`task measure`”). |
| Q10 | The Vue overlay inside a Bootstrap 3 modal does not conflict with the `enforceFocus` behavior. | 07 |
| Q11 | Re-exporting/importing roles between the production environment and the development environment. | 05: Yes – the role names are used in the path below the root directory, without considering the case sensitivity (MySQL: two databases with different IDs but the same root name, `TransferTest.php`); e2e – a file used for testing purposes on both the development and production environments; unknown roles and users are listed in the report, and these roles are applied without using numerical IDs (`verification.md` §3). |
| Q12 | Removal via the vtlib console and the module’s settings button: no links, configuration options, or tables (related to policies). | 03: The console is on a clean test setup; no links or items missing, tables are intact, and there are no errors on the pages. The module button and `--purge` option are both used – result: 10. |
