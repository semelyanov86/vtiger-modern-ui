# Research behind the ModernUI architecture

Verified on 2026-10-29. These observations informed the design. They predate implementation and do not establish that the resulting module works. Recheck details that may have changed on the target instances.

## Cloud and the existing interface

Playwriter was used to inspect the Leads list, record details, full form, quick-create window and menu in a Vtiger Cloud instance (address in `PRIVATE.md`). Its runtime loaded Vue 2.5.16, jQuery 3.7.1 and layouts/v9 assets. Cloud has its own component system. It cannot be installed as a ready-made v7 skin.

The reference uses accent color #3978fe, light surfaces, compact controls and Poppins. The font subsets loaded there lacked Cyrillic. The new module’s font selection must cover the Russian interface. The visual proportions are worth reproducing. Cloud panels and features that Open Source lacks are outside the requirement.

Cloud’s `app.css` (`layouts/v9/assets/app/app.css`) declares the Vtiger Commercial License 1.1. Browser access does not grant an open-source license. Implement new code from the visual reference and obtain open dependencies separately under their own licenses.

The 8.4 development instance used jQuery 2.2.4, Bootstrap 3.4.1, Select2 3.4.8, Smarty and layouts/v7. Bootstrap 3 checks and rejects jQuery 4. Extensions use legacy jQuery and Select2 APIs. Installing the theme must preserve those global libraries.

## Extension points verified against tag 8.4.0

The reference source is the official Vtiger repository, inspected with `git show 8.4.0:<path>` (see `PRIVATE.md` for the local clone). Verify portability against that tag as well as the development instance.

| Location | Verified behavior | Implication |
|---|---|---|
| modules/Vtiger/views/Header.php | getHeaderScripts/getHeaderCss read HEADERSCRIPT/HEADERCSS | A module can load assets without editing Header.tpl |
| vtlib/Vtiger/Link.php | addLink, deleteLink, tabid=0 and handler_path/class/method | Supports global links and a server-side condition for loading them |
| modules/Vtiger/models/JsScript.php | DEFAULT_TYPE = text/javascript | ES modules require an appropriate loader. A regular link does not set that type |
| vtlib/Vtiger/ModuleBasic.php, Module.php | Install/update/enable/disable/uninstall events call vtlib_handler | The extension implements its own lifecycle |
| vtlib/Vtiger/PackageImport.php, PackageUpdate.php | The manifest declares an extension, limits paths and maps settings/* | Build the ZIP for the actual importer instead of archiving a working directory |
| vtlib/Vtiger/PackageExport.php | Supports layouts/v7/modules/<Module> and Settings/<Module> | The package can include its own templates |
| modules/Settings/ModuleManager/models/Module.php | Native import and enable/disable routes | Verify installation from the interface |

Some modified installations have a Header.php that filters out disabled modules’ assets using an additional isLinkOfInactiveModule method. Tag 8.4.0 lacks that check. Some installations also sort links by sequence in Link.php. The inspected queries at tag 8.4.0 do not. The module must remove its links on disable/uninstall, check its active state and work independently of global link order. Its link handler must also tolerate lifecycle transitions.

Header.php calls file_exists on the part of some URLs before the question mark. A made-up loader URL will not suffice. The registered path has to pass the native check.

Viewer.php selects one layout and getTemplatePath searches for templates inside it. It does not implement automatic inheritance from a new theme to any missing v7 template. Do not copy all of layouts/v7 into a new directory or change core DEFAULTLAYOUT to install the module.

## Specific dependencies of third-party modules

| File | Dependency |
|---|---|
| layouts/v7/modules/ListviewColors/resources/ListviewColors.js | #table-content .listview-table tr.listViewEntries, data-id, .fieldValue .value |
| layouts/v7/modules/ControlLayoutFields/resources/ControlLayoutFields.js | #EditView, nearest td elements, legacy Select2 |
| layouts/v7/modules/AdvancedCustomFields/resources/AdvancedCustomFields.js | tr/td, field insertion, editors and uploads |
| layouts/v7/modules/RelatedBlocksLists/resources/RelatedBlocksLists.js | .fieldBlockContainer, .fieldBlockHeader, adding related blocks |
| modules/SPDynamicBlocks/resources/SPDynamicBlocks.js | #EditView, .fieldBlockContainer, .inlineAjaxSave, hiding/locking fields |
| layouts/v7/modules/CTMobileSettings/resources/CTMobileSettings.js | Inserts an item into #navbar ul.nav.navbar-nav |

Paths are relative to the root of the development CRM. `PRIVATE.md` lists dependencies of modules specific to that installation. These observations are the starting inventory. At the time of this survey the theme had yet to be built, so interface inspection could not establish its compatibility. Use instance metadata and the list in `PRIVATE.md` to identify the modules currently enabled.

## Environment and verification

The local environment at the time of the survey had Node.js 24.11.0 and npm 11.6.1. A ModernUI build did not yet exist. The official composer.json at tag 8.4.0 requires PHP >=8.1. The development instance runs PHP 8.5. A successful lint run under 8.5 alone cannot establish compatibility at the minimum version.

The development CRM may have its own acceptance tool (walkthroughs, CRUD, data comparisons, PDFs and calculations). `PRIVATE.md` records its location and invocation. It belongs to that installation. The distributed module is independent of it and its code must be preserved. For a clean 8.4 instance, maintain independent synthetic-data scenarios under this repository’s `tests/`. Keep CRM code and dumps out of the theme repository. Record the relevant findings in the theme’s own documentation.

## Environment and language follow-up

On 2026-10-29 the plan was to point the old instance’s address (Vtiger 7.1) at a separate private 8.4 runtime. That decision was reversed on 2026-11-01. Development now uses the 8.4 development instance directly, with read-only source mounts (`DEVELOPMENT.md`).

Verified with a probe module on the development instance on 2026-11-01:

- `checkFileAccessForInclusion()` (`vtlib/Vtiger/Utils.php`, `includes/Loader.php`, `includes/runtime/LanguageHandler.php`) checks the file’s `realpath()` against the CRM root. Symlinks to an external repository are rejected. A bind mount passes.
- PHP-FPM under systemd runs in its own mount namespace (`ProtectSystem=full`). A bind mount from the host appears writable there. `nsenter -t <pid> -m mount -o remount,bind,ro` makes it read-only. Unmounting on the host propagates into the namespace.
- The instance’s OPcache settings were `validate_timestamps=On` and `revalidate_freq=2`.
- At tag 8.4.0 `vtlib/Vtiger/PackageImport.php` extracts `modules/<M>`, maps `settings/{actions,views,models,connectors,libraries,handlers}` to `modules/Settings/<M>/…`, extracts `languages` and `layouts`, maps `cron` to `cron/modules/<M>` and maps `templates` to `layouts/vlayout/modules/<M>` (legacy path, avoid it).
- Tag 8.4.0 contains only `languages/en_us`. Installations with language packs also have ru_ru, de_de and other locales.

The theme’s PHP and Vue layers need their own translations. Installing the theme cannot translate unrelated modules. `I18N.md` defines the contract.

## Primary external sources

- [Extension Module](https://community.vtiger.com/help/vtigercrm/developers/extensions/extension-module.html).
- [Module Link and HEADERSCRIPT/HEADERCSS types](https://community.vtiger.com/help/vtigercrm/developers/vtlib/module-link.html).
- [vtlib console for import, update and removal](https://community.vtiger.com/help/vtigercrm/developers/vtlib/console-tool.html).
- [Ways of using Vue incrementally](https://vuejs.org/guide/extras/ways-of-using-vue.html).
- [Vite build for backend integration](https://vite.dev/guide/backend-integration.html).
- [Vue 2 end of support](https://v2.vuejs.org/eol/).
- [Upgrading to jQuery 4](https://jquery.com/upgrade-guide/4.0/).
- [Changes in Select2 4](https://select2.org/upgrading/new-in-40/).

The vtlib documentation includes older examples. Verify actual methods, permissions, call order and package paths against official tag 8.4.0 and an import test.
