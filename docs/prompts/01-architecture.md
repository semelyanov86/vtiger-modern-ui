# ModernUI 01 — Environment, module name and architecture

Work from the root of this repository. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md` and `docs/RESEARCH.md`. The common requirements apply. Prerequisite: preparation (stage 00) is complete, including the repository, documents and `task crm:link`. If work on this stage has started, resume from the journal.

## Verify the environment first

1. Repository: use `git rev-parse --git-dir --git-common-dir` to confirm it has its own `.git` and no remote. Verify that the history and working tree are free of CRM code, `.env`, vendor dependencies, dumps and commercial modules, and that `task privacy` passes.
2. Development instance: use `task crm:status` and `task crm:smoke`. Record the Vtiger version, CRM branch and SHA (in `PRIVATE.md`), whether the address is reachable, the state of ModernUI’s paths and that the module is unregistered. If the instance is unavailable, consult `PRIVATE.md`. Do not repair the CRM as part of this stage.
3. Module name: check `ModernUI` against the instance database (`vtiger_tab`, `vtiger_links`, `vtiger_settings_field`), its directories, official tag `8.4.0` and available information on Vtiger Marketplace extensions. Resolve a naming conflict before creating the package. Rename consistently in the documentation, `dev/crm-mounts.txt` and `MU_MODULE` in `.env.example`, and record the decision in the journal.

## Objective

Design a standalone installable ModernUI module for Vtiger Open Source 8.4. The full sequence should deliver a working interface modeled on Vtiger Cloud, Vue 3 and Vite, theme/menu settings, RU/EN/DE support, compatibility with extensions and rapid verification on the development instance. This stage delivers a verified specification. Leave the module unregistered in the instance database.

## Tasks

1. Compare extension points in the development CRM with official tag 8.4.0: global assets, link handlers, permissions, lifecycle, Module Manager, manifest, extraction paths, settings, languages, menu and AJAX/PJAX. For each chosen mechanism, identify the file and actual call order. Account for installation-specific core changes (`RESEARCH.md`: `isLinkOfInactiveModule` and link sorting).
2. Use Playwriter to refine the visual reference (instance in `PRIVATE.md`): menu, list, record, form and popup. Keep commercial source code out of the project. Write design.md with dimensions, palette, fonts covering Cyrillic and ä/ö/ü/ß, density, states and screen-level criteria. If Cloud is unavailable, use `RESEARCH.md` and available captures and state the limits.
3. In architecture.md cover the extension module without customer entity tables, its own settings, Vue containers, v7 adapter, server actions, CSS isolation, loader for `text/javascript` HEADERSCRIPT, base URL including subdirectory installations, lifecycle, recovery and DOM ownership boundaries. Explain separately how buttons inserted by extensions into the header and forms are preserved.
4. Choose one Vue component library or justify a minimal custom set. Record official sources, license, CSS isolation from Bootstrap 3, accessibility, RU/EN/DE locales and build size in dependencies.md.
5. In settings.md specify global/role/personal settings, exact precedence, JSON schema, schema version and migrations, preview, save conflicts, transfer between instances and behavior at defaults, disable, update and uninstall. Build the menu from modules the current user may access.
6. In compatibility.md cover clean 8.4, the development instance, PHP 8.1/8.5, MySQL, RU/EN/DE, roles, screen types and public third-party extensions. Default to “untested”. Identify critical modules’ DOM dependencies (`RESEARCH.md` starts the inventory and `PRIVATE.md` holds the required development-instance matrix). Separate portable adapters from CRM-specific ones and document the latter in `PRIVATE.md`.
7. Specify the repository structure: `src/` (CRM paths as in `DEVELOPMENT.md`), `frontend/`, `packaging/`, `dev/`, `tests/` and `dist/`. Cover module-owned migrations, dictionaries and the `src/` → ZIP mapping (`settings/…` for `modules/Settings/ModernUI`). Check it against `vtlib/Vtiger/PackageImport.php` at tag 8.4.0. If it differs from `dev/crm-mounts.txt`, correct the map and verify `task crm:status`. Describe where Vite writes inside the mounted directory and outline the stage 02 commands (`build`, `dev`/watch, `package`, `crm:install`, `crm:update` and tests).
8. Design the stage 03 clean instance (the theme’s Docker project, images, source of 8.4.0, PHP 8.1 and if possible 8.5, and a dedicated address) and the PACKAGE run on the development instance.
9. Build the acceptance matrix: action → expected result → role → instance (clean/development) → verification method. Include saving forms, permissions, menu settings, lifecycle, three languages, editing a file and seeing the result on the development instance, and preserving the CRM Git working tree.

## Completion criteria

- The environment was checked, the instance version recorded and the module name confirmed available or changed consistently.
- The installation procedure is implementable without core patches, with an explicit asset and package layout.
- DEV (mounts on the development instance and lifecycle registration) and PACKAGE (clean instance and unmounted development instance) are described down to the commands.
- The architecture and tests include RU/EN/DE from the first stage.
- Settings and menu specifications describe testable behavior, including permissions and transfer.
- Open questions have been resolved in code or turned into specific checks for stages 02–03.
- If a required feature appears to need a core patch, investigate the available extension points and state the constraint. The architecture is incomplete until there is a solution.

Close the stage according to `docs/COMMON.md`. Final line: ModernUI 01: COMPLETE or INCOMPLETE.
