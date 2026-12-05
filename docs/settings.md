# Theme and menu settings

Stage 01, 2026-11-01. This is the behavioral specification for stages 02 (schema, migrations and lifecycle) and 05 (settings and menu UI). Architecture is in `architecture.md` and languages in `I18N.md`. See the paragraphs headed “Implemented in stage 05” and §13 for the actual stage 05 behavior as of 2026-11-04.

Stage 16 revised the editor’s appearance and composition under `visual-parity.md` V10 (see §14 below and `design.md` §13.12). The common CRM settings area was redesigned in stage 15 (V09). The permissions, scopes, revisions, transfers and saving behavior below remain the functional contract. Stage 16 did not change the schema (version 1, no new keys or migration needed). Settings from 0.6.0 and later are read as before.

## 1. Settings scopes and who can change them

| Scope | Scope key | Who can change it | Where |
|---|---|---|---|
| `default` | — | Package code (constants and schema version) | `ModernUI_Settings::defaults()` |
| `global` | `''` | Administrator | Settings → ModernUI |
| `role` | Vtiger role's `roleid` | Administrator | Settings → ModernUI → Roles tab |
| `user` | User `id` **from the session** | The user can change only permitted keys. An administrator can only reset them. | Theme preferences |

A Vtiger user has exactly one role (`vtiger_user2role`). Subordinate roles inherit settings only when the parent role's record has `inherit: true` (off by default). If the user's own role has no record, walk up `parentrole` and select the nearest role whose record has `inherit: true`.

## 2. Precedence

For each key the order is `default` → `global` → `role` → `user`. A later scope overrides an earlier one **only if that key is permitted in the later scope** (table in §4). A `null` value or missing key means “unset: inherit from the previous scope.” On read, unknown or invalid values are discarded with a warning to the administrator, so that merging can continue.

Composite values:

- If set in the `role` scope, `navigation.groups` and `navigation.hidden` replace the entire inherited values. Merging two menu trees would make the result unpredictable for administrators.
- `theme.excludedScreens` takes the union of `global` and `role`.
- `navigation.favorites` is valid only at `user` scope.

## 3. Enabling the theme

`theme.mode` (`global` only): `off` | `pilot` | `all`. The initial value after first install is `off`.

| `theme.mode` | The theme is active for a user when |
|---|---|
| `off` | Never |
| `pilot` | The user belongs to `theme.pilot.users` or their role belongs to `theme.pilot.roles` (including subordinate roles if `includeSubordinates` is set), and the user has not selected “Standard view.” Alternatively, `theme.allowSelfEnable` is set and the user has enabled the theme through `user.selfEnabled`. |
| `all` | The user has not selected “Standard view” (when `theme.allowOptOut` is enabled). |

The theme is also inactive if the module is disabled, the Vtiger version is outside 8.4.*, the database schema version differs from the code version, session safe mode is on (`modernui=off`), the current screen is in `theme.excludedScreens`, or no production build is present. `ModernUI_LinkHandler` makes this decision on every full page (`architecture.md` §3.2).

The “Enable for me” button on the settings page changes `off` to `pilot` and adds the current administrator to `pilot.users`. In `pilot` mode it only adds the administrator. This meets the requirement for the administrator to try the theme personally before enabling it for others.

The same page includes “Pilot users and roles” (stage 03, HTML forms without Vue, CSRF-protected POST, administrator only). It shows `pilot.users` and `pilot.roles` with Remove buttons and allows selecting an active user or a role (except root `H1`) and choosing Add. Only existing active users and existing roles are accepted. Adding an entry while `off` switches the mode to `pilot`, as with “Enable for me.” A deleted user remains listed by ID so the entry can be removed. The section is hidden when `theme.mode = all`. The full users and roles editor follows in stage 05. The forms remain available without JavaScript.

Screen exclusions use `{ module, view, parent }`. Each field takes a name (`^[A-Za-z0-9_]{1,50}$`) or `*` and matches the full-page request parameters. For example, `{ "module": "Reports", "view": "*", "parent": "" }` always leaves reports in standard view.

## 4. Version 1 schema keys

| Key | Type and permitted values | Default | global | role | user |
|---|---|---|---|---|---|
| `theme.mode` | `off`/`pilot`/`all` | `off` | Yes | — | — |
| `theme.pilot.users` | List of user IDs (≤ 500) | `[]` | Yes | — | — |
| `theme.pilot.roles` | List of role IDs (≤ 200) | `[]` | Yes | — | — |
| `theme.pilot.includeSubordinates` | bool | `true` | Yes | — | — |
| `theme.allowSelfEnable` | bool | `false` | Yes | — | — |
| `theme.allowOptOut` | bool | `true` | Yes | — | — |
| `theme.excludedScreens` | List of `{module,view,parent}` entries (≤ 100) | `[]` | Yes | Yes | — |
| `adapters.disabled` | List of extension adapter IDs (`^[a-z0-9][a-z0-9-]{0,39}$`, ≤ 50) | `[]` | Yes | — | — |
| `layout.modules` | Limit record overlays to these modules (`^[A-Za-z0-9_]{1,50}$`, ≤ 50). An empty list means all supported ordinary list views (stage 13). | `[]` | Yes | Yes | — |
| `layout.listSearch` | Boolean: always show the column-search row in lists and omit the magnifier button (1.1.0). | `false` | Yes | Yes | — |
| `policy.userOverrides` | Subset of keys marked “user” | `["locale","appearance.density","appearance.fontScale","navigation.compact","navigation.favorites"]` | Yes | — | — |
| `locale.default` | `auto`/`ru-RU`/`en-US`/`de-DE` | `auto` (the user's CRM language) | Yes | Yes | — |
| `locale` | `auto`/`ru-RU`/`en-US`/`de-DE` | `auto` | — | — | Yes* |
| `appearance.primaryColor` | `#rrggbb`. Primary buttons use the color itself if white text on it meets the Cloud reference (≥ 3.9:1, `#3978fe` gives 3.97:1). Otherwise use a darker shade with contrast ≥ 4.5:1 (`design.md` §13.5). Colors with brightness > 90% are rejected because they are indistinguishable on white. | `#3978fe` | Yes | Yes | Yes* |
| `appearance.background` | `#rrggbb`, brightness ≥ 85% (light theme) | `#eff0f2` | Yes | Yes | Yes* |
| `appearance.surface` | `#rrggbb`, brightness ≥ 92% | `#ffffff` | Yes | Yes | Yes* |
| `appearance.density` | `comfortable`/`standard`/`compact` | `standard` | Yes | Yes | Yes* |
| `appearance.fontScale` | `90`/`100`/`110`/`125` (%) | `100` | Yes | Yes | Yes* |
| `appearance.font` | `cloud` (Cloud Poppins, Arial/Arimo for Cyrillic, `design.md` §13.4) / `inter` / `system` | `cloud` (`inter` before 0.8.0) | Yes | Yes | — |
| `branding.logo` | `company` (logo from Company Details), or `custom` + filename `modernui_<sha1>.{png,jpg,gif}` in `test/logo/` | `company` | Yes | — | — |
| `branding.title` | `company` or a `{ru-RU,en-US,de-DE,*}` label map of ≤ 60 characters | `company` | Yes | — | — |
| `branding.noticeEnabled` | Boolean: display the notice in the header and on login pages | `false` | Yes | — | — |
| `branding.notice` | `{ru-RU,en-US,de-DE,*}` label map, ≤ 60 characters, no HTML | “Коммерческая тайна” / Trade secret / Geschäftsgeheimnis | Yes | — | — |
| `navigation.groups` | Menu tree (§6) | `null` → v7 app groups | Yes | Yes | — |
| `navigation.hidden` | List of module names | `[]` | Yes | Yes | — |
| `navigation.favoritesEnabled` | bool | `true` | Yes | Yes | — |
| `navigation.compact` | Boolean (icons-only favorites bar) | `false` | Yes | Yes | Yes* |
| `navigation.favorites` | List of module names (≤ 30) | `[]` | — | — | Yes* |
| `user.standardView` | bool | `false` | — | — | Yes (if `theme.allowOptOut`) |
| `user.selfEnabled` | bool | `false` | — | — | Yes (if `theme.allowSelfEnable`) |

`*` means only if the key is in `policy.userOverrides`. The `theme.*` flags govern `user.standardView` and `user.selfEnabled`. A user cannot enable the theme for themselves when `mode=off`.

`adapters.disabled` (stage 08, `architecture.md` §7.6): public extension adapters disabled by the administrator in the editor's Compatibility section. An ID unknown to this version is retained so that a document from a newer version preserves the choice. A disabled adapter is omitted from both the token stylesheet and `Bootstrap`, and the stylesheet cache key changes. The new key fits existing `v:1` documents, so the schema version does not change.

`layout.modules` (`architecture.md` §7.10): a nonempty list restricts record overlays to the named modules. Since 0.11.0, an empty list means all supported ordinary lists. Previously an empty list disabled the stage 09 prototype's test scope. An explicitly saved nonempty list still acts as a restriction. The key fits `v:1` documents without a change to the database schema. It is returned in `Bootstrap.layout.modules`. There is no dedicated editor field yet. Normal JSON export/import transfers the setting. The module rail has been independent of this key since stage 11.

`layout.listSearch` (1.1.0): “Appearance → Lists → Always show column search”, in global settings and the role profile. When enabled, the render-blocking token stylesheet (`action=Tokens`) sets `--mu-list-search: table-row` so that the skin displays search at first paint without shifting the table. `Bootstrap.layout.listSearch` tells the list adapter to keep the row open and hide the magnifier. `List.js` still handles the actual search. The key fits `v:1`: code supplies the default, with no migration. After upgrading an older version the editor immediately shows the field switched off. Saved documents stay unchanged (`lifecycle.spec.ts`, ZIP update step). If an older version is restored, it ignores the unfamiliar key.

**Implemented in stage 05** (`ModernUI_Settings_Model::spec()`):

- `branding.logo` takes `company` or `modernui_<sha1>.png`. The server selects the filename and always re-encodes the upload as PNG using GD (§13.3). It accepts JPEG and GIF as input and stores them as PNG.
- `branding.title` takes `company` (no theme title, the header retains the native CRM logo) or a map of labels. The editor only displays the organization name from Company Details beside the “as in CRM” option.
- `navigation.groups` is the group list in §6.1, an array without a `{groups, hidden}` wrapper. `navigation.hidden` is a separate key (≤ 500 module names).
- Labels (`label`, `branding.title`) support `ru-RU`, `en-US`, `de-DE` and `*`. Control characters and line separators become spaces and repeated spaces are collapsed. The trimmed length is 1–60 **characters**, not bytes. `<`, `>`, `javascript:`, `vbscript:` and `data:text/html` are rejected with an error naming the field path (`navigation.groups[0].label.de-DE`). Empty variants are removed. A route entry needs at least one variant.
- Group and item icons come from 66 Lucide names (`ModernUI_Settings_Model::$menuIcons`, `frontend/src/menu/icons.ts` and shared fixture `tests/fixtures/menu-icons.json`).
- An unknown key (`MU_UNKNOWN_KEY`) or an unknown field in the menu (`url`, `href` or a route parameter outside `app/viewname/mode/parent`) causes the entire input to be rejected. The field is not silently dropped.

**Stage 10: new defaults and saved settings (0.8.0).** Fresh installations use the Cloud appearance without a data migration. Defaults live in code (`ModernUI_Settings_Model::spec()`, `default` scope). Scope documents contain only explicitly set keys. The editor saves a key only if the administrator selects it. Reset section, or `null` in a transfer, removes the key.

| | New installation and scopes without the key | Explicitly saved value (global / role / user) |
|---|---|---|
| `appearance.font` | `cloud`: Poppins with a fixed Cyrillic fallback | Retained (`inter` or `system`). Updating does not change the value. |
| `appearance.primaryColor/background/surface/density/fontScale` | Previous defaults (`#3978fe`, `#eff0f2`, `#ffffff`, `standard`, `100`) | Retained |
| Fixed tokens (labels, borders, buttons, checkboxes, menus and shadows, `design.md` §13.4) | Cloud values | Not configurable. All users receive the new values. |
| Primary button fill | `#3978fe` (previously darkened to `#315dff`) | Custom color follows the 3.9 / 4.5 rule above. |

The schema version remains 1. The new `cloud` value fits `v:1` documents and earlier documents remain valid. An older ZIP reading `cloud` ignores the unsupported value (§2) and displays its own default font. The `foundation` scenario verified that an administrator's Inter selection is retained, removing the key restores `cloud`, and server tokens match the preview for defaults and three sets of settings.

Do not store arbitrary HTML/JS/PHP, CSS code, off-CRM URLs, secrets or CRM record data. Labels are plain text, rendered as text, with `\p{Cc}` removed and a length of 1–60 after trimming.

## 5. Storage, schema version and migrations

Migration `0001` creates the tables using `ENGINE=InnoDB`. Character set and collation follow the database (`SELECT @@character_set_database, @@collation_database`), defaulting to `utf8mb4`/`utf8mb4_general_ci`:

```sql
vtiger_modernui_meta(name VARCHAR(64) PRIMARY KEY, value TEXT NOT NULL)
-- schema_version, installed_version, last_migration_at, last_error

vtiger_modernui_settings(
  id INT AUTO_INCREMENT PRIMARY KEY,
  scope VARCHAR(8) NOT NULL,              -- global | role | user
  scope_key VARCHAR(64) NOT NULL DEFAULT '',
  data MEDIUMTEXT NOT NULL,               -- scope document JSON, {"v":1,...}
  doc_version SMALLINT NOT NULL,          -- document format version
  revision INT NOT NULL DEFAULT 1,        -- optimistic locking
  updated_by INT NULL, updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_scope (scope, scope_key)
)
```

The clean 8.4.0 installer creates a `utf8`/`utf8_general_ci` database (`modules/Install/models/Utils.php:391`). The development instance uses `utf8mb4`. Therefore `data` is written with `json_encode()` **without** `JSON_UNESCAPED_UNICODE`: Cyrillic, umlauts and other non-ASCII characters are represented as `\uXXXX`. The document is pure ASCII regardless of the table's character set. `scope_key` is ASCII by definition.

Migrations are in `modules/ModernUI/migrations/NNNN_<name>.php`, with class `ModernUI_Migration_NNNN` and method `up(PearDatabase $db)`. They:

- Are idempotent. They use `CREATE TABLE IF NOT EXISTS`, query `information_schema` for columns/indexes before `ALTER`, and convert only rows with an older `doc_version`.
- Change only `vtiger_modernui_*` tables and the module's own registrations (links and settings entry).
- Run from lifecycle events (`postinstall`, `postupdate`, `enabled`) and the `Recovery` action.
- The runner acquires `GET_LOCK('modernui_migrate', 10)`, applies outstanding migrations in order, and writes `schema_version` after each success. On an exception it stops, writes `last_error` and leaves the theme unloaded until a successful retry.
- Downgrading the schema is unsupported. When the database schema is newer than the installed code (older ZIP), the theme does not load and the settings page displays “The settings schema is newer than the installed module.”
- The scope document stores `v`. `ModernUI_SettingsUpgrade` converters upgrade old documents and also handle JSON imports from earlier versions.

## 6. Menu

### 6.1. Configuration model

```json
{
  "groups": [
    {
      "id": "sales",                       // ^[a-z0-9_-]{1,32}$, unique
      "source": { "app": "SALES" },         // optional: the group corresponds to a v7 app
      "label": { "ru-RU": "Продажи", "en-US": "Sales", "de-DE": "Vertrieb", "*": null },
      "icon": "briefcase",                  // from the allowed icon set
      "collapsed": false,
      "items": [
        { "type": "module", "module": "Leads", "label": null, "icon": null },
        { "type": "route", "id": "my_calls", "label": { "ru-RU": "Мои звонки", "en-US": "My calls", "de-DE": "Meine Anrufe" },
          "icon": "phone", "route": { "module": "Calendar", "view": "List", "params": { "viewname": "12" } } }
      ]
    }
  ],
  "hidden": ["ModComments"]
}
```

Limits: ≤ 30 groups, ≤ 100 entries per group, ≤ 1 level of nesting (group → entries). For a `route`, `module`/`view` must match `^[A-Za-z0-9_]{1,50}$`. `params` accepts only `app`, `viewname`, `mode` and `parent`, with values matching `^[A-Za-z0-9_:-]{1,64}$`. The server constructs `index.php?module=…&view=…&…`, so external URLs and `javascript:` cannot be supplied. A `route.params.viewname` filter ID cannot be transferred between CRM installations. Import flags the entry with “check the filter.”

### 6.2. User's resolved menu (server, `ModernUI_Menu`)

1. Candidates `C` are modules with `presence IN (0,2)` where the user satisfies `isAdminUser() || hasGlobalReadPermission() || hasModulePermission(tabid)`. Sources are `Settings_MenuEditor_Module_Model::getAllVisibleModules()` (v7 apps), active entity modules with a list view, and Home/Dashboard where permitted. App modules use the native `getDefaultUrl()` plus `&app=<APP>`.
2. Group entries are filtered by `C` for modules and by route permissions (`route.module ∈ C`, and `parent=Settings` is administrator-only).
3. Modules in `C` that appear in neither a group nor `hidden` are assigned **automatically** to the group whose `source.app` matches their v7 application. Otherwise they go into a system “Other modules” group at the end. Newly installed modules can appear without editing the menu.
4. `hidden` removes entries from the menu. Vtiger still determines access, and authorized direct URLs continue to work.
5. Empty groups are omitted. Missing or deleted configured modules are skipped without error. The editor marks them “not in this CRM.”
6. Favorites appear first and are filtered by `C`.
7. The system section cannot be configured or hidden. It contains Theme preferences, Standard view (where permitted), and ModernUI Settings and CRM Settings for administrators. Access to settings and standard view is retained.
8. Group labels resolve in this order: `label[theme locale]` → `label["*"]` → system label (`LBL_<APP>` for a `source.app` group) → `label["en-US"]` → first nonempty variant. Unless an entry `label` is set, modules use the CRM translation (`vtranslate(label, module)`). A missing translation does not remove an entry.

Without configuration (`groups = null`), the menu follows the v7 apps in the order provided by `Vtiger_MenuStructure_Model::getAppMenuList()` and `vtiger_app2tab.sequence`.

**Implemented in stage 05** (`ModernUI_Menu_Model`. Assembly rules are in the pure function `assemble()`, with unit tests in `tests/php/MenuTest.php`):

- Candidates include app modules from `getAllVisibleModules()`, limited to apps in `getAppMenuList()`. Native v7 does not display rows for other apps (`SETTINGS`, `ANALYTICS` or the empty app used by some extension installers). Such modules are treated as outside the app menu. Additional candidates with their own screens are Home (`Dashboard` permission as in `SidebarAppMenu.tpl`), `Calendar`, `Documents`, `MailManager`, `Reports`, and entity modules with `presence IN (0,2)` except `Emails`, `Events`, `ModComments`, `Webmails` and `Users`. The same `isAdminUser() || hasGlobalReadPermission() || hasModulePermission()` check applies. A module whose `vtiger_app2tab` entries are invisible or belong to an app outside the v7 menu (hidden by a CRM menu administrator or registered that way by an installer) is still a candidate, but stays hidden until explicitly placed in a group. With no configuration, the theme menu shows only what v7 offers or what has its own screen.
- App group labels and “Other modules” use theme dictionaries (RU/EN/DE: `menu.apps.*`, `LBL_MENU_APP_*`). An unknown app uses the CRM translation `LBL_<APP>`. Modules are translated by the CRM. Default group icons are MARKETING `megaphone`, SALES `target`, INVENTORY `package`, SUPPORT `life-buoy`, PROJECT `briefcase`, TOOLS `wrench`, and `layout-grid` for the rest.
- A module can appear in multiple groups (as Contacts/Accounts do across v7 apps), once per group. A new module is added to all groups whose `source.app` matches one of its apps, otherwise to “Other modules.” The `other` group is created at the end.
- An item's icon can be the `vicon-*` font, an image at `layouts/v7/modules/<M>/<M>.png`, the first two module letters for `source=custom` (as in `getModuleIcon()`, without HTML), or a configured Lucide icon.
- Use the module's `getDefaultUrl()` (if it does not match `^index\.php\?…`, fall back to `index.php?module=<M>&view=List`) with the group's `&app=<APP>`. A route is `index.php?module=…&view=…&<params>`.
- If reading CRM modules fails while building the menu, the module logs to vtlib and returns an empty menu with the system section still present.

### 6.3. Menu editor (stage 05)

Reorder groups and entries by dragging or using Up/Down/Move to group. With keyboard focus on a row, `Alt+↑/↓` moves it, `Enter` edits it and `Delete` hides it with undo. Label fields accept RU/EN/DE and a common variant. Icons come from a searchable set. “Not in menu” lists accessible modules outside the configuration.

**Implemented in stage 05** (`frontend/src/settings/sections/MenuSection.vue`): `vue-draggable-plus` handles dragging of groups and entries and moving entries between groups. Row buttons and keyboard actions perform the same operations, with `Alt+↑/↓` for a focused group. Hidden entries stay crossed out in place. Show restores them there. “Unplaced” lists entries that will appear automatically and identifies their group. “Hidden from menu” also includes modules hidden in the CRM menu editor and provides a Place button. Configured modules absent from the installation are marked “not in this CRM” and can be removed. “Add CRM view link” takes a catalog module, view (`List`) and filter number, with no URL entry. The right-hand preview is built by the server from the draft using the current administrator's permissions and the selected RU/EN/DE language. A role profile can use the global menu or its own. “Set role menu” copies the current menu.

## 7. Data sent to the client (`action=Bootstrap`)

```json
{
  "v": 1,
  "build": "<build ID>",
  "user": { "isAdmin": true, "crmLanguage": "ru_ru" },
  "locale": { "effective": "ru-RU", "source": "crm|personal|global|fallback" },
  "theme": { "active": true, "canOptOut": true, "canSelfEnable": false, "revision": 17 },
  "appearance": { "primaryColor": "#3978fe", "background": "#eff0f2", "surface": "#ffffff",
                  "density": "standard", "fontScale": 100, "font": "inter" },
  "branding": { "logoUrl": "test/logo/…", "title": "…" },
  "menu": { "favorites": [ … ], "groups": [ { "id": "sales", "label": "Продажи", "icon": "briefcase",
            "items": [ { "id": "m:Leads", "label": "Обращения", "url": "index.php?module=Leads&view=List&app=SALES",
                         "icon": { "vicon": "vicon-leads" }, "active": false } ] } ],
            "system": [ … ] },
  "personal": { "values": { … }, "allowed": ["locale", "appearance.density", …], "revision": 3 }
}
```

Only data for the current user is returned. The client does not need the user's ID, so it is omitted. `ETag` is a hash of scope revisions, schema version, user privilege-file mtime, language and build. The response uses `Cache-Control: private, no-cache`.

**Implemented in stage 02** (`ModernUI_Client_Model`, client checks in `frontend/src/api/guards.ts`): `v`, `build`, `module` (module version), `user`, `locale`, `theme` = `{active, reason, mode, canOptOut, canSelfEnable, cacheKey}` (instead of a numeric `revision`, `cacheKey` hashes the user, scope revisions, schema version and build. The loader also uses it to identify cached tokens in `localStorage`), `appearance`, `menu.system` (system section only: `{id, url}` or `{id, action}`, with links limited to `index.php?…`), and `personal`. `branding` and menu groups were scheduled for the editor in stages 05–06. At this stage, `ETag` hashes the response body (304 on a match). Measurement and, if needed, revision-based hashing were scheduled for stage 04 (Q9). Blocking conditions (disabled module, Vtiger version or schema) return HTTP 409 with a `MU_*` code.

**Stage 05.** Added `branding` = `{logoUrl, title}` (`null` means “as in CRM”. `logoUrl` must have the form `public.php?type=logo&key=modernui_<sha1>.png`), `menu.groups` (`{id, label, icon, items: [{id: m:<module>|r:<route>, module, label, url, icon}]}`), `menu.favorites`, `menu.favoritesEnabled`, `menu.compact`, `locale.default` and `personal.inherited`. The last field contains the allowed values excluding the personal scope (“as set by the administrator”). The client validates each field (`frontend/src/api/guards.ts`): item URLs must start with `index.php?…`, labels exclude `<>`, icons come from the allowed set, and icon images can only be `layouts/<layout>/modules/<M>/<M>.png`. Menu labels arrive already in the user's theme language. The response body and `ETag` vary with language and permissions.

**Stage 06.** `menu.groups[].app` is the group's v7 application (`MARKETING`, etc., or `null` for custom groups and Other modules). The shell uses it to determine the page's app (`app=` in the v7 URL) and open the matching mega-menu section. Until stage 11, it also selected the module rail. `menu.modules` lists every module the user can open under Vtiger permissions (§6.2 candidates, including modules hidden in the theme or CRM menu editors). The shell compares native v7 app-menu links against this list, so extension links remain available and “More” does not reintroduce hidden modules (`architecture.md` §7.1). The admin system section gained `users` (`index.php?module=Users&parent=Settings&view=List`), previously present in the v7 app menu. The token stylesheet (`action=Tokens`) also emits `--mu-favorites-bar` (`42px`/`0px`, `ModernUI_Tokens_Model::layout()`) when favorites are enabled and the user has favorites or `navigation.favorites` is in `policy.userOverrides`. This reserves space from first paint (`design.md` §10). The variable is outside the `appearance.tokens` map. The shell sets it inline according to what actually mounted. The stylesheet cache key changes with personal settings, so adding the first favorite also changes the reserved space. The settings schema remains version 1 with no new keys.

**Stage 10.** The `appearance.tokens` map gained `primary-check` for selected checkboxes and radio buttons: `#2e81ff` with the default primary color, and `primary-strong` otherwise. `font-family` uses `var(--mu-font-cloud|inter|system)` and `appearance.font` accepts `cloud`/`inter`/`system`. With the default primary color, `primary-strong = #3978fe` and `primary-hover = #315dff`, as measured in Cloud.

**Stage 04.** `appearance` gained a `tokens` map of CSS variables without the `--mu-` prefix. The server derives their values from the resolved settings (`ModernUI_Tokens_Model`: `primary`, `primary-strong`, `primary-hover`, `primary-soft`, `bg`, `surface`, `font-scale`, `font-family`, `row-height`, `table-head-height`, `input-height`, `button-height`, `cell-padding`, `menu-item-height`, `icon-button`). The client checks every token's name and value pattern. The `action=Tokens` stylesheet emits the same map (`architecture.md` §5.1). `cacheKey` now includes the user's role and the source of its role settings. Otherwise changing to a role with an equal document revision would have kept the key. It identifies the token stylesheet URL. Tokens are no longer cached in `localStorage`. The personal preferences page without JS gained Density and Text size when `appearance.density` / `appearance.fontScale` are in `policy.userOverrides` (the default). The empty “As set by the administrator” choice removes the personal value. Other appearance settings belong to the stage 05 editor.

## 8. Preview, saving, conflicts and reset

- **Preview**: the draft lives on the client. Colors, density and font apply to the current page through CSS variables. For the menu, `action=Save&mode=previewMenu` builds it on the server with the **current** administrator's permissions and saves nothing. It does not impersonate another user. A role-menu preview shows the structure with a note that entries inaccessible to the role will be hidden. Cancel restores saved values. Leaving the page with a draft requires confirmation.
- **Save**: the request includes the scope, document and `baseRevision`. After validation, the server executes `UPDATE … SET revision = revision + 1 WHERE scope=? AND scope_key=? AND revision=?`. If 0 rows are affected, `MU_CONFLICT` returns the current revision, author and change time. The client offers “Load current values,” “Compare” or “Overwrite” (repeat the request with the new revision).
- **Reset**: deleting the scope restores the preceding level of precedence. For `global` this restores defaults while retaining `theme.mode`. A user can reset only their own settings.
- Changing theme settings does not modify profiles, roles, `vtiger_app2tab` or a CRM user's language and formatting preferences.

**Implemented in stage 05:**

- For appearance preview, draft `tokensFor()` values are set inline on the current page's `<html>`, including the editor itself. Leaving restores the saved state. Menu preview uses `action=Save&mode=previewMenu` (only `navigation.*` keys are allowed) and returns the menu and a list of unknown modules.
- Save submits the **entire document** for the scope (`values` is a flat map, plus `baseRevision` and, for a role, `inherit`). A conflict returns HTTP 409 `MU_CONFLICT` with `{revision, updatedBy: “Name (login)”, updatedAt}`. The dialog compares the draft's saved base against the current server values, shows what changed on the server and in the draft, and offers “Load current values” (discard the draft) or “Overwrite with mine” (retry using the new revision). Invalid values return HTTP 400 `MU_INVALID_VALUE` with up to 20 paths, and the fields are highlighted in their sections.
- Reset section restores inherited values in the draft: global reverts to defaults and role to global. Saving applies the change. In global settings, resetting Users and roles preserves `theme.mode`, `theme.pilot.users` and `theme.pilot.roles`. A role profile can be deleted with its button (`mode=deleteRole` with the revision). An administrator can only reset another user's personal settings (`mode=resetUser`).
- After changes to mode or pilot membership are saved, the page reloads so that the server-rendered status and forms show the saved values.
- Personal preferences (Vue, `frontend/src/preferences/`) are saved with the personal scope revision (`Preferences&mode=save&baseRevision=…`). If another tab or session saves in between, the user gets `MU_CONFLICT` and a “Load current values” button instead of a silent overwrite. The no-JS server form continues to merge keys using `update()`.
- Favorites must be menu candidates for the current user (`MU_INVALID_VALUE` at `navigation.favorites[i]`), so favorites cannot be used to discover inaccessible modules.

## 9. Transferring settings between CRM instances (JSON export/import)

```json
{
  "format": "modernui.settings",
  "formatVersion": 1,
  "exportedAt": "2026-11-01T10:00:00Z",
  "source": { "module": "1.0.0", "vtiger": "8.4.0" },
  "global": { "v": 1, "theme": { "mode": "pilot", "pilot": { "users": [ { "userName": "anna" } ],
              "roles": [ { "path": ["Organisation", "CEO", "Sales Manager"] } ] } }, … },
  "roles": [ { "role": { "path": ["Organisation", "CEO", "Sales Manager"] }, "inherit": false, "settings": { "v": 1, … } } ],
  "users": [ { "user": { "userName": "anna" }, "settings": { "v": 1, … } } ]
}
```

- No numeric IDs are used. Users are identified by `user_name`, roles by the path of names from the root (`parentrole` → `rolename`), and modules by name. The logo is not exported. The import report says “upload the logo.”
- For export the administrator selects the parts (global, roles, personal). Personal settings include only keys allowed by `policy.userOverrides`.
- Import accepts a JSON file ≤ 256 KB with the expected `format` and a supported `formatVersion` or earlier. Converters upgrade older versions. A **preview** then shows proposed changes, unknown modules (retained and flagged), unresolved roles/users (skipped), and invalid values with their paths. Selected parts are applied in one transaction. Existing scopes outside the selection stay unchanged.

**Implemented in stage 05** (`ModernUI_Transfer_Model`, `Settings_ModernUI_Transfer_Action`). `tests/php/db/TransferTest.php` checks two MySQL databases with different IDs. Browser coverage is in `e2e/settings.spec.ts`:

- Export uses `GET …&action=Transfer&mode=export&parts=global,roles,users`, returning the attachment `modernui-settings-<timestamp>.json`. `source` = `{module, vtiger, schema}`. Pilot users use `{userName}` and roles `{path}`. Deleted users/roles are omitted. The logo is not exported (`"omitted": ["branding.logo"]`). The personal part contains only keys from `ModernUI_Settings_Model::userOverridableKeys()`, excluding `user.standardView/selfEnabled`. The file contains no numeric IDs, real names, email addresses, passwords or CRM records. Login names are the only user data, and exporting the personal part is a separate choice.
- Match roles by case-insensitive path of names **below the root**, whose local name varies (Organisation / Organization / local name). Multiple roles matching one path are ambiguous and skipped. Match users by case-insensitive login. Keep unknown menu modules because they may exist in a different CRM. Flag routes with `viewname` as “check the filter.”
- Preview (`mode=preview`, `json` body) writes nothing. It returns a report and `fingerprint` hashing the current revisions of all affected scopes. Apply (`mode=apply`, `parts`, `includeMode`, `fingerprint`) repeats the analysis. If any scope changed after preview, it returns `MU_CONFLICT` and writes nothing. Writes occur in one transaction (`START TRANSACTION … COMMIT`, with `ROLLBACK` on error).
- The imported `theme.mode` is applied only if “Also apply the new interface mode” is explicitly selected. The report shows its before → after value separately. The destination CRM keeps its logo. Imported global settings replace the entire document except mode and logo. A role profile is replaced in full, including `inherit`. Personal settings replace permitted keys while preserving the user's `user.standardView/selfEnabled`.
- Rejections: invalid JSON, a list, an incorrect `format`, an extra top-level key or a document lacking `v` returns `MU_IMPORT_FORMAT` with the path. An unsupported newer `formatVersion` returns `MU_IMPORT_VERSION`. More than 256 KB returns `MU_IMPORT_TOO_LARGE`. Invalid or unknown values within documents do not reject the entire file: the report lists their paths and they are not applied.

## 10. Lifecycle and data

| Event | Settings and tables | Links and settings menu entry |
|---|---|---|
| install | Migrations. `global` starts with `theme.mode=off`. | Create links (the handler still returns `false` when `off`) and the settings menu entry. |
| disable | Unchanged | Remove the links. The settings entry remains, but the page reports “module disabled.” |
| enable | Unchanged | Restore the links. |
| update | Migrations run without resetting values. | Resynchronize |
| Default uninstall | **Tables are retained** so reinstalling can recover the settings. | Remove the links and settings entry. |
| Uninstall with “Delete ModernUI data” | `DROP TABLE vtiger_modernui_*` and remove `test/logo/modernui_*`. Offer export first. | Same as above (stage 02: `ModernUI_Lifecycle_Model::$purgeOnUninstall`, and `task crm:uninstall -- --purge` on the test instance. The button belongs to stage 20). |
| Reinstall with existing tables | Migrate to the current version and recover the settings, but force `theme.mode` to `off` and notify the administrator. | Create them again |

Uninstallation preserves data belonging to other components, including core rows and files outside `test/logo/modernui_*`. Links to removed files do not remain: uninstall removes those links, and when a file is removed without uninstalling, `Header.php` omits links to missing files.

## 11. Settings permissions

- Administrative views/actions use `Settings_Vtiger_*` (`isAdminUser()` only). Stage 05 provides `Settings_ModernUI_Data_Action` (read-only GET, Referer), `…_Save_Action` (`save`, `previewMenu`, `deleteRole`, `resetUser`), `…_Logo_Action` (multipart `upload`) and `…_Transfer_Action` (GET `export`, `preview`/`apply`). All extend `Settings_Vtiger_Basic_Action`. Core checks admin status, and writes require POST + CSRF (`validateWriteAccess()`). JSON parameters are read with `getRaw()` to avoid core sanitization altering label text, then checked against the schema.
- Any authenticated user can change personal settings. `scope_key` is the ID from the session. Keys outside the allowed set are rejected with `MU_FORBIDDEN_KEY`.
- No setting expands access. The menu is built from modules the user can open under Vtiger's rules. Hiding an entry affects presentation only.
- The pilot and its exceptions only choose which appearance to display. They do not grant access to data.
- Stage 19 audit (all module actions/views, separate `test:quality` requests): every state-changing action (all modes of `Save`, `Toggle`, `Recovery`, `Logo`, `AuthPages`, `Transfer preview/apply` and `Preferences save/clear`) rejected GET, a missing token, a token from another session and, where the core checks Referer, an unrelated Referer. State remained unchanged. Errors returned `MU_*` codes without paths, SQL or traces. `Record`/`Form` accept only an entity module name matching `^[A-Za-z][A-Za-z0-9_]*$` and a numeric ID. Native Detail/Edit perform authorization. Core itself returns 400 for `record=1 OR 1=1`. Database queries use parameters (`pquery`), table names are constants and `include` loads only packaged migration files. There is no `eval`, `unserialize` or command execution. GD decodes and re-encodes logos as PNG named `modernui_<sha1>.png`. The audit checked a PNG+PHP polyglot, SVG, HTML, `shell.php` and oversized/undersized files. A pattern restricts `branding.logo` paths, and transfers exclude them. Import: ≤ 256 KB, JSON depth ≤ 64. Extra top-level keys, including `__proto__`, produce `MU_IMPORT_FORMAT`. Markup, scripts, external routes and `customCss` are listed in the report and left unapplied. A MySQL test verifies that corrupt documents fall back to defaults.

## 12. Verifiable behavior (summary for stages 05 and 10)

1. After installation the theme is off for everyone, including administrators.
2. “Enable for me” turns on the theme for the current administrator only.
3. With a role pilot, users in that role get the theme on their next page. Users in another role do not.
4. A user's “Standard view” selection disables the theme only for that user. With `allowOptOut=false` the toggle is unavailable.
5. Role color/density override global values. A personal text size overrides the role only when permitted.
6. Hiding a module removes it from the theme menu. Authorized users can still open its direct URL. An inaccessible module appears in no menu even if named in the configuration.
7. A newly installed module appears automatically in its app group or in Other modules.
8. If two administrators save concurrently, the second gets a conflict and the first administrator's changes are retained.
9. On export from one CRM and import into another, roles and users are matched by name, unknown entries appear in the report and existing settings remain intact.
10. Group labels use RU/EN/DE and the fallback in §6.2 item 8. JSON preserves every variant.
11. Disable → enable and update preserve settings. Uninstall retains tables by default.
12. `modernui=off` restores standard view for the session without JavaScript.

## 13. Stage 05: settings interface (implemented behavior, 2026-11-04)

### 13.1. Pages

- Settings → ModernUI (`index.php?module=ModernUI&parent=Settings&view=Index`): a Vue editor (`settings` entry) at the top has sections for **Appearance**, **Menu**, **Users and roles**, **Compatibility** and **Import and export**. The server-rendered area below provides status, Enable/disable for me, Disable for everyone, safe mode, Recover and a browser UI check. The server-rendered pilot forms are hidden while the editor is working. The same list appears in Users and roles. `&editor=off` opens all server forms without Vue. Links to it appear on the page and in Compatibility. With an up-to-date schema, the editor works even when the module is disabled so an administrator can prepare the theme before enabling it.
- ModernUI preferences (`index.php?module=ModernUI&view=Preferences`): the personal preferences editor (`preferences` entry) mounts above the server form. After mounting it hides the form. `&editor=off` shows only the form.
- Editor code and dictionaries are in a separate `editor` chunk (`vite.config.ts`) that the shell does not load on CRM pages.

### 13.2. Scopes in the editor

Appearance, Menu and Compatibility edit the selected scope: “Everyone (global settings)” or a role profile. Roles are indented by hierarchy and exclude root `H1`. In a role profile, each value is either explicitly set for the role or inherited from global settings and shown disabled. “Also apply to subordinate roles without their own profile” controls `meta.inherit`. Switching scopes or leaving with unsaved changes requires confirmation. Users and roles and Import and export apply only to global settings. The role-profile table shows each role's source: its own profile, an inheritable ancestor profile, or global settings.

### 13.3. Logo and title

- Upload: `POST …&action=Logo&mode=upload` (field `logo`, ≤ 512 KB. The client rejects larger files first). The server checks `is_uploaded_file` and `getimagesize()` (PNG/JPEG/GIF only, dimensions 16–4096 px per side), decodes with GD (`imagecreatefromstring`), re-encodes as PNG retaining transparency and scales down to fit 600×200. It names the result `modernui_<sha1 PNG>.png`, writes a temporary file, then calls `rename()` in the CRM's `test/logo/` directory. The native `public.php?type=logo&key=…` serves the image. Neither the client filename nor path is used. SVG, PHP disguised with a `.png` extension and corrupt images return `MU_LOGO_FORMAT`. Missing GD returns `MU_LOGO_UNSUPPORTED`. An unwritable directory returns `MU_LOGO_STORAGE`.
- Uploading leaves settings unchanged. The draft receives `branding.logo` and the file takes effect after Save. Unreferenced `modernui_*.png` files older than one day are removed when global settings are saved or another logo is uploaded. Uninstalling with “Delete ModernUI data” removes all such files. The CRM logo (`vtiger_organizationdetails`), documents and PDFs remain unchanged.
- In the header, the theme inserts its `brand` island after the image inside the native v7 logo link. Only `html[data-mu-replaced~="logo"]` hides the v7 image, while the island is mounted. Extension badges in the same link remain visible. A custom title appears alongside the logo with an ellipsis and the full text in `title`.

### 13.4. Theme language

- In the settings editor, selecting “As in CRM / Russian / English / Deutsch” in the header immediately saves the administrator's personal `locale`, provided the policy allows `locale`. Editor text changes without reloading, and the draft and preview are retained.
- In preferences, selecting a language immediately changes the editor text. It is saved with the other preferences and unsaved fields are retained. Only the personal ModernUI scope is written. The CRM profile's language and formats do not change.
- Menu labels in `Bootstrap` and preview use the theme language according to §6.2 item 8. The menu preview can switch between RU/EN/DE independently of the editor language.

### 13.5. Caching

The token stylesheet's `cacheKey` includes user, role, source of inherited role settings, scope revisions, schema and build. An e2e on the clean instance confirmed that changing a user's role gives the next page a new stylesheet URL and menu. `Bootstrap` uses `private, no-cache` and a body-based `ETag` (the body includes language, permissions and menu). Settings and menus are not cached in `localStorage`.

## 14. Stage 16: ModernUI page and personal preferences (2026-11-09, 0.14.0)

Composition is described in `design.md` §13.12 and architecture in `architecture.md` §7.13. Permissions, scope precedence, revisions, transfers and server actions stayed unchanged. Presentation and browser-side draft behavior changed.

### 14.1. Sections and scopes

| Section | Keys | Scopes |
|---|---|---|
| Activation | `theme.mode`, `theme.pilot.*`, `theme.allowOptOut`, `theme.allowSelfEnable` | Global only |
| Appearance | `appearance.*`, `locale.default`, `layout.listSearch` (Lists card, 1.1.0). `branding.*` is global only. | Global and role profile |
| Menu | `navigation.groups`, `navigation.hidden`, `navigation.favoritesEnabled`, `navigation.compact` | Global and role profile |
| Users and roles | `policy.userOverrides`, role profiles (delete), personal user settings (reset) | Global only |
| Compatibility | `theme.excludedScreens`. `adapters.disabled` is global only. | Global and role profile |
| Transfer settings | JSON export/import (§9) | — |
| Maintenance | Server-rendered page forms: status, enable/disable for yourself and everyone, recovery, safe mode and browser check | — (take effect immediately) |

The scope is visible before editing. The “Settings for” bar offers All users, a role profile (searchable roles with an “own profile” marker), or Only for me (link to personal preferences). When a role profile is selected, global-only sections hide their fields and provide a link to global settings. An ordinary user cannot open the administrator's page (`Settings_Vtiger_*`, as before).

### 14.2. Inheritance

The origin appears under each value. In global settings an explicitly set value differing from the default reads “Changed. Restore default (module value).” A role profile shows “Inherited from global: …” or “Custom role value · Restore global (…).” Editing an inherited role value makes it role-specific without a separate override checkbox. Restore global removes the key from the profile. The role menu is inherited or replaced as a whole (“Set role menu” / “Use global menu,” §2). Personal preferences show “As set by the administrator: …” or “Your value. The administrator set: …”.

### 14.3. Drafts, resets, scope changes, navigation and conflicts

- One draft belongs to the open scope and is shared across all its sections. Moving between sections retains the draft. A dot marks a section with changes.
- Preview applies the draft tokens to the whole page and the sticky preview card. No settings are sent to the server before Save. Cancel restores the saved state. “{scope}: reset ‘{section}’” restores inherited values only in the draft, without resetting global mode or pilot settings (§8).
- Switching scopes with an unsaved draft opens a dialog with Stay / Discard changes / Save and continue. The draft is not silently lost.
- Each tab stores its draft in its own `sessionStorage` (`modernui.settings.draft.<admin ID>`: scope, revision, draft base/values and timestamp) and removes it after save or cancel. On reload or returning to the page, the user can Restore draft or Discard. If the scope was saved in the meantime, draft changes are applied to current values and keys changed on both sides are listed. A draft for a deleted role is discarded with a message. This is not a settings cache. It holds only the tab's unsaved work, and the server remains authoritative. If browser storage is blocked, the browser still prompts before leaving.
- On a revision conflict (§8), “Apply my changes to the current version” loads current values and reapplies the draft as during restoration. After review, save normally. “Load current values” discards the draft. “Overwrite with mine” saves the draft over the current values, retaining the previous behavior.
- Removing a menu group or role profile, resetting personal settings, applying an import and “Restore CRM menu” use theme confirmation dialogs in place of `window.confirm`.

### 14.4. Menu editor

Cloud “Personalize” layout: groups on the left (drag or Alt+↑/↓ to reorder and Add group), selected group tiles on the right (drag or Alt+arrows to reorder, Enter to edit RU/EN/DE/common labels and icon, Delete to hide with undo). Move a tile by dragging it onto a group on the left or choosing “Move to group…” in the tile menu. “+ Add modules” opens a searchable CRM module directory with checkboxes. “CRM view link” follows §6.1. Search across all groups can jump to a module tile. The column has separate Unplaced entries (automatically appear in the appropriate app group or Other modules) and Hidden entries, including those hidden in the CRM menu editor. Unavailable modules are marked and can be removed with a button. An empty group is displayed with a note that it does not appear in the final menu. Preview opens separately: the server builds the menu from the draft in the selected language with the current administrator's permissions. Access is unchanged. The server builds the final menu under Vtiger permissions (§6.2).

### 14.5. Personal preferences

`index.php?module=ModernUI&view=Preferences`: “My interface preferences” (Preferences in the system menu). The first line explains that changes affect only this user's interface. CRM data, permissions, language and formats stay unchanged. Within `policy.userOverrides`, the sections cover theme language, density and text size (plus colors when permitted), favorites (tiles, drag-and-drop, Alt+arrows, Delete, add from the user's own menu), compact view, standard view and trying the theme. Save, cancel, reset with confirmation and conflicts between two tabs work as in stage 05. The no-JavaScript form (`&editor=off`) is unchanged.

<a id="standard-view-return"></a>

## 15. Standard-view menu and Spanish language choices (1.2.0)

On 1.1.1, an ordinary account that opted out can restore the theme by opening the module’s personal Preferences page directly and clearing **Use the standard view** when permitted. The monitor icon immediately before the profile in the v7 global actions bar links to that same form. On small screens, open the actions grid to find it. Present **Preferences** first and at most one applicable return action next. For an administrator, follow those with the existing ModernUI settings, CRM settings and Users destinations, in the order supplied by the [system menu](../src/modules/ModernUI/models/Client.php).

| Why v7 is showing | Action offered | Effect |
| --- | --- | --- |
| Saved personal choice, user eligible and policy permits changing it | Return to ModernUI | Clear only the signed-in user’s `user.standardView` choice through the existing personal preferences action. The choice persists across sign-in. |
| Voluntary standard view for this session only | Return to ModernUI for this session | End the session exception and re-evaluate activation. Personal settings stay in effect. |
| Voluntary session choice and a saved standard-view choice | Exit temporary mode | Explain that the saved choice still applies. After the session exception ends, offer the persistent return if permitted. |
| Explicit recovery (`?modernui=off`), disabled module or theme, account outside the pilot, or excluded screen | Stock v7 header | No ModernUI assets or controls load. In explicit recovery, `?modernui=on` or logout clears the recovery flag. All other activation rules still apply. |

In 1.1.1 the ordinary menu command **Standard view for this session** points to `?modernui=off`. In 1.2.0 it sets a separate, account-scoped session choice. Returning from that choice clears only its session flag. For a saved choice, send only `user.standardView=false` through the existing [personal save action](../src/modules/ModernUI/actions/Preferences.php) with its permission and CSRF checks. Derive the return action from the [activation rules](../src/modules/ModernUI/models/Activation.php) for the actual screen and account. Reuse the registered [header script](architecture.md#standard-header-entry). Return to the current permitted list with its filters. On a form or editor, give the user a way to keep unsaved work before changing views.

Both Spanish regions are available at each language selector. The editor-header selector saves an allowed personal choice. In personal Preferences, including the plain form, Save applies the choice to the signed-in account. Appearance’s default-language selector controls the module default. Verify the effective language after reload and after a new login. [Language contract](I18N.md#spanish-locales-and-menu-copy) · [Header design](design.md#standard-header-menu) · [Acceptance matrix](verification.md#list-locale-header-acceptance).


## 16. Light and dark palettes (1.3.0)

In **Appearance → Colours**, choose **Light** or **Dark** under **Palette to edit**. Each palette has its own accent, page background and panel surface. The preview follows the selected palette as you type. **Cancel** discards the draft. **Save** applies the edits within the selected settings scope. Changing the palette being edited leaves the administrator’s personal display mode in place.

| Setting | Default | Allowed relative luminance |
|---|---|---|
| Light background | `#eff0f2` | 0.85–1 |
| Light panels | `#ffffff` | 0.92–1 |
| Light accent | `#3978fe` | 0–0.90 |
| Dark background | `#1b222b` | 0.006–0.065 |
| Dark panels | `#29333e` | 0.012–0.09 |
| Dark accent | `#87b4ff` | 0.25–0.90 |

Luminance uses a 0–1 scale. The server and the editor check each six-digit hexadecimal colour. A dark blue and a dark grey can both qualify. Pure black and white fall outside the dark surface ranges. The preview uses a safe default for invalid input and the editor identifies the field to correct.

Open the **user avatar** and use the sun/moon switch to change the signed-in account immediately. The same choice is available in **ModernUI Preferences**, including its plain form. Existing accounts start in light mode. Administrator and role palettes use the existing settings hierarchy. The choice between them belongs to the account and persists across sign-ins. [Visual examples and checks](verification/1.3.0/design-qa.md)
