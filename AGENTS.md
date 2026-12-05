# AGENTS.md — ModernUI

This is the canonical guide for AI agents working on ModernUI, including Claude Code, Codex and
Cursor. `CLAUDE.md` includes this file. Edit `AGENTS.md` to keep a single authoritative copy.

## Project ID

**Project ID: `vtiger-modern-ui`** identifies this repository in `shared-memory`.
The root entity is `Project:vtiger-modern-ui`. Name other entities
`<Type>:vtiger-modern-ui:<Name>`. Before creating an entity, look for an existing one in this
namespace. Update it if it already describes the object. Keep other projects' knowledge in their
own namespaces.

## 0. Public repository and PRIVATE.md

This repository is public. If **`PRIVATE.md`** exists at the root (it is in `.gitignore`), read it
first. It identifies the actual environments, paths, access details, restrictions and required
development test matrix, and contains the private log. Its rules supplement this guide and take
precedence for matters specific to the environment.

Keep company and customer names, domains, hosts, IP addresses, local machine paths, usernames,
database names, containers and ports out of tracked files (README, AGENTS.md, `docs/`, code, tests
and configuration). The same applies to private repository SHAs and paths, the cloud reference URL,
installation-specific CRM modules and fields, data and screenshots. Put these details only in
`PRIVATE.md`, `.env`, `USAGE.md` or `.local/`. Use neutral terms such as “development instance”,
“clean instance”, `$CRM_ROOT` and `$CRM_URL`. Run `task privacy` before ending a session and before
committing.

## 1. About the project

**ModernUI** is a standalone, installable extension module for **Vtiger CRM Open Source 8.4**. It
provides a new interface modeled on Vtiger Cloud, built with Vue 3 and Vite. The **Settings →
ModernUI** page covers appearance, menus and personal preferences. Theme text is available in
Russian, English and German. The deliverable is a ZIP that the standard Module Manager can install
on any clean 8.4 instance.

The CRM used for development is a test environment. The module must work independently of that CRM.

## 2. Starting and ending a session

1. Read `PRIVATE.md` if present, `docs/PLAN.md` for requirements, decisions, status and the log, and
   `docs/COMMON.md`. Stages involving code and verification also require `docs/DEVELOPMENT.md` and
   `docs/I18N.md`. Look up the affected area in shared agent memory (§8).
2. The stage assignment is in `docs/prompts/NN-*.md`. Work only on that assignment. If a stage has
   already started, resume from its log. From stage 09 onward, read `docs/visual-parity.md` and
   `docs/ui-audit.md`. These revise the v7 geometry decisions from stages 01–08. Verify visual
   similarity to the cloud reference (V) and preservation of functionality (F) separately. A
   `full` or `islands` runtime state does not establish visual readiness.
3. At the end, add an anonymized entry to the log in `docs/PLAN.md` and update the stage status in
   its table. Put private details in the log in `PRIVATE.md` and lasting findings in shared agent
   memory (§8). Then run `task privacy`. The user's instructions for running the prompts in order
   belong in the local `USAGE.md` (listed in `.gitignore`).
4. End a stage response with “ModernUI NN: COMPLETE” or
   “ModernUI NN: INCOMPLETE — run this prompt again”. See `docs/COMMON.md` for the criteria.

## 3. Repository layout

| Contents | Path | Write access |
|---|---|---|
| Module source, laid out as it will be in the CRM after importing the ZIP | `src/` (build output in `src/…/resources/dist/`, outside Git) | Yes |
| Vue/Vite frontend, dictionaries, unit and end-to-end tests | `frontend/` (`tests/`, `e2e/`) | Yes |
| ZIP build | `packaging/`, output in `dist/` (outside Git) | Yes |
| Environment tools | `dev/` (`crm-link.sh`, `crm-mounts.txt`, `crm-info.php`, `crm-vtlib.php`, `crm-links-for.php`, `crm-menu-for.php`, `check-private.sh`). Clean instance in `dev/clean/`, visual comparisons with the cloud reference in `dev/visual/` | Yes |
| Tests | `tests/` | Yes |
| Documentation | `docs/` | Yes, anonymized |
| Local configuration and state | `.env` (`.env.example`), `.local/`, outside Git | Yes |
| Private information | `PRIVATE.md`, `USAGE.md`, outside Git | Yes |
| Development instance | `$CRM_ROOT` → `$CRM_URL` from `.env` | Only via `task crm:*`, ZIP import and the module lifecycle |

## 4. Development cycle on the development instance

```bash
task crm:link      # Expose src/ on the development instance: read-only directory bind mounts and PHP require stubs for language files
task crm:status    # Show the instance, version, CRM Git HEAD, path status (read-only in the PHP-FPM namespace) and database registration
task crm:unlink    # Disconnect the sources; keep the instance database and module registration
task crm:smoke     # Run the instance's smoke test if the CRM provides `task smoke`
task build         # Production Vue/CSS build in src/…/resources/dist (outside Git); task dev runs the watcher
task package       # Lint → build → dist/ModernUI-<VERSION>.zip + .sha256 + .files.txt
task release       # Two independent clean builds from the lockfile; installable and source ZIPs, SHA-256 and reproducibility report
task crm:install   # Register in the instance database using Vtiger_Package::import() on that ZIP, then link again
task crm:update    # Use Vtiger_Package::update() for migrations; MU_VERSION=X.Y.Z selects another version
task crm:uninstall # Vtiger_Module::delete() retains the tables; -- --purge removes them; enable/disable with crm:enable/crm:disable
task lint          # php -l on 8.5, 8.4 and 8.1 (Docker); vue-tsc, ESLint with zero warnings, ES5 loader.js
task test          # PHP 8.5/8.4/8.1, migrations on temporary MySQL, Vitest and package checks (VTIGER_SRC_REPO in .env)
task test:e2e      # Playwright on the development instance (login from .env): modernui + settings (stage 05), navigation (06 and 11: mega menu, favorites, cloud header, no module rail), records (07: detail pages and forms compared with v7, synthetic MU07 records), special (08: adapters, pages outside the interface, print, export, calendar), layout (09) and foundation (10). Leaves the theme enabled for the administrator
task test:screens  # Read-only stage 08 check of all instance screens with the theme on and off: actions, errors, scrolling and theme level; on the development instance MU_SCREENS_SHOTS_DIR is private
task test:layout   # Stage 09 prototype: lists without the module rail, Accounts record and form over a list (core overlay views), history and saving; synthetic MU09 records
task test:foundation # Stage 10 foundation: server tokens match the preview, offline Poppins and a pinned Cyrillic font, v7 component and editor states against cloud measurements, densities and 200% scale
task test:lists    # Stage 12: cloud list layout, filters, requests/IDs compared with v7, columns/tags, RU/EN/DE, narrow screens and permissions
task test:cloud-records # Stage 13: cloud-style detail view, fields/actions, inline editing, relations, history, errors and permissions; synthetic MU13 records
task test:cloud-forms # Stage 14: create/edit/quick create, errors and retry, custom CRUD, permissions and widths; synthetic MU14 records
task test:cloud-settings # Stage 15: settings catalog, search, navigation and detail pages compared with v7, dialogs, languages and widths; real MU15 changes on the clean instance
task test:settings-page # Stage 16: ModernUI settings and preferences, one heading, scope, inheritance, drafts/conflicts/recovery, menu editor and actual mega menu, U on the clean instance, languages, widths and JS disabled
task test:special-screens # Stage 17: calendar (colors, views, toolbar), dashboard, reports (folders, results, export, wizard), import, recycle bin, duplicates, templates and mail compared with v7; widths, 200%, RU/EN/DE and JS disabled
task test:quality  # Stage 19: CSRF/method/Referer checks on every state-changing action, errors without leaks, uploads, import, user isolation, strict CSP, failures, axe-core, keyboard, reduced motion and German
task test:stability # Stage 19: 40 record-window cycles in one document without node/listener/memory growth; list AJAX compared with v7
task test:lifecycle # Stage 20: ZIP 0.6.0 → candidate, settings preservation, failure/recovery, disable/uninstall/reinstall on both clean instances
task test:release   # Stage 21: saved CRUD in RU/EN/DE with the theme on and off; synthetic MU21 records, restore preferences
task test:browsers # Stage 19: core scenarios in Chromium, Firefox and WebKit on a clean instance
task visual:pairs  # Capture ModernUI screenshots and measurements for dev/visual/states.json in MU_VISUAL_DIR (private on the development instance)
task visual:compare # Pairs and geometry table against the pinned, private cloud reference MU_VISUAL_REFERENCE
task visual:capture # Stage 18 reference-region candidates on a clean PACKAGE installation only; keep the baseline intact
task visual:regression # Compare against the accepted synthetic appearance; MU_E2E_TARGET=c81/c85
task test:visual-tools # Negative tests for the visual comparison tools
task test:devcycle # Edit → observe on the development instance (PHP, Smarty, dictionary, CSS, Vue); reverts all changes
task shots         # Screenshots at 1440/1024/768/412 with the theme on and off; on the development instance, only use MU_SHOTS_DIR from PRIVATE.md
task measure       # Theme cost relative to safe mode (time, CLS, bytes, Bootstrap/304, navigation) and stage 19 budgets
task crm:import-zip # PACKAGE on the development instance: unlink, then import the ZIP through Module Manager; return with crm:link -- --force
task clean:up      # Clean 8.4.0 environment (dev/clean) from the release archive; PHP 8.1 at the root and 8.5 under /vtigercrm/
task clean:install # Standard installer; clean:seed adds synthetic roles, users, records and the Gadgets module
task clean:import-zip # Import the ZIP through Module Manager on the clean instances; task test:e2e:clean runs the scenarios
task clean:verify  # Recreate a clean instance (deletes data) and run the full PACKAGE verification of the ZIP, with a report
task privacy       # Check published files for private information
```

- Edit files only in `src/` in this repository, then reload the development instance. PHP changes
  appear within two seconds (OPcache). Smarty and language changes appear immediately. Vue and CSS
  changes appear after the watcher rebuilds.
- ModernUI paths under `$CRM_ROOT` are read-only directory mounts and stubs. Edit the source here.
  Do not edit the mounted files or copy files into the CRM by hand.
- Symlinks do not work because Vtiger checks the `realpath()` of included files against the CRM root.
- ModernUI paths are excluded in the CRM's `.git/info/exclude` and do not appear in its `git status`.
- Register the module in the database (vtiger_tab, links, the settings entry and module tables)
  only through the standard lifecycle: `task crm:install` / `task crm:update` (stage 02), ZIP import
  or Module Manager. Manual SQL is prohibited.
- After a machine restart, run `task crm:link`. After recreating the instance database, run
  `task crm:install`.
- To test the ZIP (PACKAGE) on the development instance, run `task crm:import-zip` to unlink and import
  through Module Manager. Run the checks, then restore `task crm:link -- --force`. Never import a ZIP
  over mounted source files.
- The project owns the clean instance (`dev/clean/`, `docs/environments.md`). Use only the standard
  installer, Module Manager, the vtlib console and CRM APIs. Leave its core files intact and avoid
  manual SQL.
- Smarty and OPcache track file modification times to the nearest second. If an edit does not
  appear after reload, save the file again.
- See `docs/DEVELOPMENT.md` for details. The specific instance, login, logs and database read access
  are documented in `PRIVATE.md`.

Before running a scenario that changes settings, save the original shared settings and the test
user's personal values, including favorites. Restore them after the run, even if a check fails.
If a test needs a settings reset during setup, restore the user's original state afterward.

The development database may be a copy of a live CRM containing personal data. Use synthetic
records, delete only records you created, and check that integrations are disabled before any scenario
that writes data. Run CRM commands that recreate its database, stop services or run migrations only
at the user's request.

## 5. Coding rules

- Target Vtiger 8.4, PHP **8.1–8.5** and MySQL 8.x. Code must run without warnings or deprecation
  notices. Check syntax with `task lint`.
- Do not patch the core or other modules, include copies of core files in the package, replace
  global jQuery/Bootstrap/Select2, or introduce a second global Vue. Scope CSS to the active-theme
  marker and the module's own components.
- The single agreed exception (2026-11-10) is an administrator button in the theme settings that
  can replace `Users/Login.tpl` and `Users/ForgotPassword.tpl` through `AuthInstaller`. Only those
  two templates are eligible. It backs them up, keeps their original contents as a fallback and
  checks for external changes. An adjacent button restores them. Importing the ZIP does not change
  them. See `docs/auth-pages.md`.
- Mount Vue only in containers it owns. Preserve the DOM managed by jQuery.
- Keep the package independent of a specific installation. Do not hard-code tabid/roleid/userid,
  `cf_*` fields, domains or absolute paths.
- Provide all theme text in RU/EN/DE from the outset (`docs/I18N.md`), with English as the fallback.
- Use tabs for PHP and Smarty, as in the Vtiger core. Write comments and identifiers in English.
  The project's working language for conversations is Russian.
- Use a versioned schema for the module's settings and include idempotent migrations in the package.

## 6. Git

- The branch is `main`. The maintainer configures the `origin` remote. Do not add or guess other remotes.
- **Commit and push only at the user's request.** Use Conventional Commits. Run `task privacy` before
  committing.
- `README.md` is the developer guide in English. Update it along with `docs/DEVELOPMENT.md` whenever
  commands or environments change. Keep instructions for running prompts in the local `USAGE.md`.
- Keep `.env`, `PRIVATE.md`, `USAGE.md`, `.local/`, secrets, dumps, customer data and screenshots,
  `node_modules/`, `dist/`, the instance's CRM code and third-party commercial modules out of Git.

**Proposed documentation convention for upstream review.** Use English for public developer guides,
stage prompts and project logs. Keep interface translations, test fixtures and quoted application
messages in the language they exercise.

## 7. Prohibited actions

- Leave all servers listed as off-limits in `PRIVATE.md` alone, including production and staging.
- Do not commit, switch branches, reset, stash or merge in the development instance's CRM repository.
  Do not edit its tracked files or add migrations for the theme there.
- Connect the module only to Vtiger 8.4 installations.
- Avoid `mode=reset`, `mode=fromMig` and `action=Login` in the module's requests. `WebUI.php` skips
  csrf-magic for those routes, which causes POST to fail (`tests/php/RoutesTest.php`).
- Keep the cloud product's commercial `app.css` and other third-party commercial source code out
  of the package.
- Complete the actual checks before declaring a stage complete.
- Keep secrets, personal data and temporary debugging details out of shared agent memory. Do not
  copy private observations from memory into tracked files (§8).

## 8. Shared agent memory

All agents (Claude Code, Codex and Antigravity) use a common knowledge graph through the
`shared-memory` MCP server. The graph is local and outside Git. It supplements the documentation.
`docs/PLAN.md` remains the record of anonymized requirements, stage status and the stage log.
`PRIVATE.md` holds private details. Resolve discrepancies by checking the code first, then these
documents. Correct stale observations in memory.

**Names.** Use the repository name `vtiger-modern-ui` as the namespace: `Project:vtiger-modern-ui`
and `<Type>:vtiger-modern-ui:<Name>`. The entity types are `Module`, `Decision`, `Convention`,
`Environment`, `Integration`, `Workflow`, `Testing`, `Stage`, `KnownIssue`, `Limitation` and
`TechDebt`. Write each observation as one short fact in English with a file path. Mark it `[code]`
when verified in code, `[doc]` when documented only, `[private]` when sourced from `PRIVATE.md`, and
`[assumption]` when unverified. Date time-sensitive facts.

**Before a task**, use `search_nodes`/`open_nodes` to look up the affected architecture, known
issues and limitations, and prior decisions. Check observations against the code and `docs/PLAN.md`
because they can go out of date.

**After a task**, record lasting findings: architectural decisions and their rationale, non-obvious
implementation details, defects and their root causes, and integration or platform limitations.
Update existing entities with `add_observations`, correct stale facts, and link new entities to the
project and affected modules with `create_relations`.

**Exclude from memory** all secrets, passwords, tokens and access keys, personal data such as employee
or customer names, email addresses and CRM record contents, and temporary debugging details or
individual run counts unless they establish a baseline. Instance-specific details require the
`[private]` marker. As with `PRIVATE.md`, keep these details out of tracked files (§0).
