# ModernUI dependencies

Stage 01, 2026-11-01. Selection and rationale. Stage 02 pins exact versions (without `^`/`~`) in
`frontend/package.json` and `frontend/package-lock.json`. Stage 09 revisits the list, licenses and vulnerabilities.

## 1. Rules

- Ship only the production build in the ZIP. Developers need npm, Node and Vite. The module runs without
  a CDN or external requests.
- Bundled dependencies use MIT/ISC/Apache-2.0/OFL-1.1 licenses. The build collects their texts in
  `layouts/v7/modules/ModernUI/resources/dist/THIRD_PARTY_LICENSES.txt`.
- Commercial and source-available packages are prohibited, including Vtiger's cloud `app.css`.
- Leave the host's global libraries in place: jQuery 2.2.4, Bootstrap 3.4.1 + TODC, Select2 3.4.8, jQuery UI 1.12,
  bootbox, qtip and the v7 layout's CKEditor. Do not upgrade, replace or duplicate them. ModernUI bundles its
  own Vue and neither creates nor uses `window.Vue`. Some extensions already expose a global Vue 2.
- Disable package installation scripts (`npm ci --ignore-scripts`), except for any explicitly authorized in this document.

## 2. Component library: Reka UI and the module's own `Mu*` components

Decision: **Reka UI 2.11.0** (headless, MIT) supplies behavior, keyboard support and ARIA. A small set of
custom `Mu*` components uses px and the design tokens from `design.md`. The fallback is Element Plus 2.14.7.

### 2.1. Test method

In a separate directory outside the repository, each candidate received a Vite 8.3.5 production build
with the same components: Button, Input, filterable Select, Checkbox, Radio, Switch, Tabs, Dialog,
DropdownMenu, Tooltip, Popover, InputNumber, Slider, ColorPicker, Toast, a validated Form and a reorderable
list. The test pages were a clean page, a page with v7 CSS (actual development-instance files in
`Header.tpl` order, plus jQuery 2.2.4, Bootstrap 3.4.1 JS and Select2 3.4.8), and one with both v7 CSS
and extension HEADERCSS. Headless Chromium 1243 (Playwright 1.63.0) measured 29 computed-style checkpoints,
including overlays in `body`. The reverse test compared host styles (`.btn`, `.form-control`, `label`,
`table.table`, `.modal`, `.dropdown-menu`, `body`, `h1–h3` and `a`) before and after loading each library.

### 2.2. Comparison (2026-11-01)

| | Reka UI | Element Plus | Naive UI | PrimeVue |
|---|---|---|---|---|
| Version (date) | 2.11.0 (2026-10-05) | 2.14.7 (2026-09-30) | 2.45.3 (2026-08-27) | 5.0.4 (2026-10-22); v4: 4.5.5 (2026-04-08, last release) |
| License (file in tarball) | MIT | MIT | MIT | **5.x: PrimeUI License** (commercial, requires a key, prohibits redistribution for development); 4.5.5: MIT, branch frozen |
| CSS | None (custom styles) | Ordinary component CSS, 122 `--el-*` variables on `:root` | CSS-in-JS at start of `<head>`, global `body{font-size:14px;font-family:…;line-height:1.6}` | CSS-in-JS at end of `<head>`, `*{box-sizing}` |
| Units | px (custom) | px | px | **rem** (428 tokens): Bootstrap 3's `html{font-size:10px}` shrinks everything by 37.5% |
| Effect of v7 CSS on components (29 checkpoints) | **0** | 11, up to 23% (font, `label`); 3 rules → 0 | 5, up to 16%; 3 rules → 0 | 28, up to 38%; 17 remain after replacing rem with px |
| Effect of library on host | 0 | 0 | 0 with default order; changes the font of the **whole** page if its styles follow host CSS | 0 |
| Keyboard/ARIA | Best: Select (`aria-activedescendant`), Dialog (focus trap and return), Menu, Tabs (roving focus, Home/End), Tooltip on focus | Good; Tabs lacks Home/End, Tooltip does not open on focus | Weak: Tabs lacks roles and focus, menus lack ARIA, dialog lacks a name | Good; keyboard filtering in Select did not work |
| RU/DE | Almost no built-in strings; we own all text | `ru`/`de` provided, but 41/54 ARIA strings remained English | Nearly complete | External `primelocale` |
| JS gzip above Vue (Vue 24.1 KB) | **+86.8 KB** (includes 14.4 KB DnD), 1.8 KB CSS | +116.6 KB + 18.2 KB CSS | +156.0 KB | +124.1 KB |

Also ruled out: Vuetify 4.3.1 (global reset in `@layer`, v7 CSS wins over its layered styles, rem,
requires `v-app`), Quasar 2.35.2 (global `html,body`, a framework for a whole page), and Ant Design Vue
4.2.6 (no release for about two years at the time).

### 2.3. Why Reka UI

1. Isolation with no specificity workarounds: 0 differences under v7 CSS, 0 effects on the host, 0
   class-name collisions. Full TypeScript definitions (`dist/index.d.ts`) support strict mode (§5).
2. Best accessibility among the candidates, tested identically on the clean and host pages.
3. Our own tokens define the Vtiger Cloud appearance directly.
4. Our RU/EN/DE dictionaries (`vue-i18n`) own every interface string, avoiding partially translated library dictionaries.
5. Smallest size.

Sources: <https://reka-ui.com>, <https://github.com/unovue/reka-ui>,
<https://reka-ui.com/docs/overview/accessibility> (WAI-ARIA Authoring Practices; the developer supplies labels).

### 2.4. Risks and mitigations

| Risk | Mitigation |
|---|---|
| About 15–20 components need custom styling | `Mu*` in `frontend/src/components/`, about 7 KB CSS in the prototype; stage 05 visual tests |
| New `Form`/`Field` API (introduced in 2.11.0) and frequent releases | Pin the version; use a small custom validation wrapper. Native validation uses the browser's language. |
| Portals in `<body>` outside `.mu-root` | Set `to="#mu-overlay-root"` on every `*Portal` (container has class `mu-root`). |
| Reka modal layers set `body { pointer-events: none; overflow: hidden }` | Set `:modal="false"` for menus and header dropdowns. Use modality only for our own dialogs. |
| Tooltip closes on page scroll | Account for it in e2e tests; present critical text outside the tooltip too. |
| A v7 Bootstrap modal takes focus from any overlay (`enforceFocus`, checked with all candidates) | The adapter teleports an overlay opened from a modal into that modal's `.modal-content`. If that is impossible, detach its `focusin` handler for the lifetime of the overlay and restore it on close. |
| v7 skin has global `*:focus, *:active { outline: none }` | Use `box-shadow` on `:focus-visible` for the theme's focus rings, in place of `outline`. |
| `@layer` loses to v7 CSS throughout (primary-button color `#fff → #333`, focus ring disappeared in the test) | Keep theme and component styles outside cascade layers (`architecture.md` §9). |

### 2.5. Fallback: Element Plus 2.14.7

If maintaining custom components proves too expensive at stage 05, use per-component styles
(`element-plus/es/components/*/style/css`), `ElConfigProvider` with `locale` and `z-index`, three rules
to counter v7 styles and `default-first-option` on Select. Supply local RU/DE replacements for the
remaining English ARIA strings. Cost: +30 KB JS, +18 KB CSS, 122 global `--el-*` variables and custom
styling to match the cloud.

## 3. Dependencies

Stage 10 (2026-11-07) added `@fontsource/poppins` 5.3.0 and `@fontsource/arimo` 5.3.0 (OFL-1.1, published
2026-07-19, no dependencies or install scripts; `npm install --save-exact --ignore-scripts`). The build plugin's
`extraPackages` includes their LICENSE files in `THIRD_PARTY_LICENSES.txt`. The package test checks both entries.
Only eight woff2 files ship in the ZIP (Poppins 4 × ≈8 KB, Arimo 4 × 7–20 KB).

At stage 02 (2026-11-01), exact versions were pinned in `frontend/package.json` and the tree in
`frontend/package-lock.json`. Installation used `npm ci --ignore-scripts` (`task fe:install`). At that point
`axe-core` was **not yet installed**: it would be added with the accessibility checks in stage 19.
Stage 05 (2026-11-04) installed `vue-draggable-plus` 0.6.1 and `sortablejs` 1.15.7 (MIT; three packages
in the lockfile including types-only `@types/sortablejs` 1.15.8). Only module pages load these in the
`editor` chunk. The shell does not load them. `@types/node` 24.19.2 supplies types for build, test
and e2e configuration. A build plugin generates `THIRD_PARTY_LICENSES.txt` from modules in the chunks,
plus the font and the `vue` package whose code comes through `@vue/*`. The build stops if a license
is missing or outside MIT/ISC/Apache-2.0/OFL-1.1/BSD-2/3-Clause. Stage 02 shipped `vue`/`@vue/*` 3.5.44,
`vue-i18n`/`@intlify/*` 11.4.x, `reka-ui` 2.11.0 (+ `@floating-ui/*`, `@vueuse/*`, `aria-hidden` and
`defu`), `@lucide/vue` 1.66.0 and `@fontsource-variable/inter` 5.3.0 (latin, latin-ext, cyrillic and
cyrillic-ext subsets). PHP 8.1 lint used `php:8.1-cli@sha256:76e563191d1ade120313a8736df24154d21da5155c0756f147c0b01bd19d9087`
(PHP 8.1.34). ESLint 10 reads `eslint.config.ts` using Node 24's built-in type stripping
(`--flag unstable_native_nodejs_ts_config`), without `jiti`.

### 3.1. Shipped in the build

| Package | Version | License | Purpose |
|---|---|---|---|
| `vue` | 3.5.45 | MIT | Runtime for islands |
| `reka-ui` | 2.11.0 | MIT | Component behavior; transitive dependencies include `@floating-ui/vue` 2.0.1, `@internationalized/date`, `@internationalized/number` and `@vueuse/core` (MIT, via the lockfile) |
| `vue-i18n` | 11.4.18 | MIT | Runtime-only translations with precompiled messages (+16.6 KB gzip for three locales) |
| `vue-draggable-plus` + `sortablejs` | 0.6.1 + 1.15.7 | MIT | Dragging in the menu editor for mouse/touch; keyboard users have buttons and `Alt+↑/↓`. Added in stage 05 to the `editor` chunk. |
| `@fontsource/poppins` | 5.3.0 | OFL-1.1 | Cloud-view font (stage 10, `design.md` §13.4): cloud weights 400/600, latin (ä ö ü ß) and latin-ext. Official Google Fonts / Indian Type Foundry files packaged by Fontsource. |
| `@fontsource/arimo` | 5.3.0 | OFL-1.1 | Pinned Cyrillic font for the cloud view, metrically compatible with Arial (the cloud renders Cyrillic in Arial). Loaded only when system Arial is unavailable (`local()` first), weights 400/700, cyrillic and cyrillic-ext. |
| `@fontsource/open-sans` | 5.3.0 | OFL-1.1 | System settings font (stage 15, `design.md` §13.11). Cloud settings (v8 layout) use Open Sans Regular. The package contains 400 normal, latin, latin-ext, cyrillic and cyrillic-ext (4 woff2, ~63 KB). The browser loads it only on settings pages. Official Google Fonts files packaged by Fontsource, published 2026-07-19. |
| `@fontsource-variable/inter` | 5.3.0 | OFL-1.1 | The `appearance.font = inter` option (default before 0.8.0). The browser loads it only when selected. |
| `@lucide/vue` | 1.69.0 | ISC | Menu group and theme icons (tree shaking, allowlisted subset only) |

### 3.2. Development only

| Package | Version | License | Purpose |
|---|---|---|---|
| `vite` | 8.3.6 | MIT | Build (Rolldown), CSS target: browsers supporting `:has()` (§8) |
| `@vitejs/plugin-vue` | 6.0.10 | MIT | SFCs |
| `@intlify/unplugin-vue-i18n` | 11.2.8 | MIT | Dictionary precompilation |
| `typescript` | 6.0.3 | Apache-2.0 | Strict typing (§5). `typescript-eslint` 8.72.1 requires `typescript >=4.8.4 <6.1.0`, and `vue-tsc` compatibility with the 7.x native compiler was unconfirmed. |
| `vue-tsc` | 3.3.14 | MIT | SFC type checking (`typescript >=5.0.0`) |
| `@vue/tsconfig` | 0.9.1 | MIT | Base Vue `tsconfig` |
| `eslint` | 10.14.0 | MIT | Linter |
| `typescript-eslint` | 8.72.1 | MIT | `strictTypeChecked` and `stylisticTypeChecked` rules |
| `eslint-plugin-vue` | 10.12.0 | MIT | SFC rules (`flat/recommended`) |
| `@vue/eslint-config-typescript` | 14.9.0 | MIT | Vue and typescript-eslint integration |
| `sass-embedded` | 1.107.1 | MIT | SCSS for the skin |
| `postcss` / `postcss-selector-parser` | 8.5.32 / 7.1.7 | MIT | Compile structural skin conditions while preserving specificity. Stage 20 pins the installed transitive versions as direct development dependencies. Excluded from product JS. |
| `vitest` | 5.1.0 | MIT | Unit tests for locales, client-side settings merge and adapters |
| `happy-dom` | 21.0.4 | MIT | DOM for island runtime tests (`// @vitest-environment happy-dom`, stage 04); excluded from the build |
| `@playwright/test` / `playwright` | 1.63.0 | Apache-2.0 | e2e: 1.63.0 uses Chromium build 1243 (1.64.x requires 1248) |
| `axe-core` | 4.14.0 | MPL-2.0 (tests only, excluded from the ZIP) | e2e accessibility checks (`quality`, stage 19) |
| `minimatch` (override) | 11.0.5 at stage 19; 11.0.10 in the contributor update below | BlueOak-1.0.0 (tooling only) | Transitive dependency of ESLint and typescript-eslint. The stage 19 `overrides` entry addressed GHSA-g3hv-75wg-m249 (§7). |

PHP: the package has no Composer dependencies of its own and uses Vtiger 8.4 core classes only.
PHP 8.1 lint uses the official `php:8.1-cli` Docker image pinned by digest (see the start of §3).

## 4. i18n

- `vue-i18n` in Composition API mode (`legacy: false`), runtime-only. Messages ship as an AST, with no
  `new Function`/`eval`. Tested under `Content-Security-Policy: script-src 'self'` with 0 violations.
- Russian plurals use a custom `pluralRules['ru-RU']` based on `Intl.PluralRules('ru')` (one/few/many →
  indices 0/1/2). The default vue-i18n rule produces the incorrect “1 записи, 21 записей”. German uses the default.
- `fallbackLocale: 'en-US'`. `missingWarn`/`fallbackWarn` are off in production and on in tests,
  where a missing translation is an error.
- Sources: <https://vue-i18n.intlify.dev/guide/advanced/optimization.html>,
  <https://vue-i18n.intlify.dev/guide/essentials/pluralization.html>.

## 5. TypeScript and strict typing (maintainer decision, 2026-11-01)

All `frontend/` code uses strict TypeScript. `loader.js` is the only allowed `.js` file (ES5,
outside the build, checked with `tsc --checkJs`, `// @ts-check` and the same `strict` setting).

- `tsconfig`: `strict: true` (includes `noImplicitAny`, `strictNullChecks`, `useUnknownInCatchVariables`
  and others), plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`,
  `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`,
  `verbatimModuleSyntax` and `isolatedModules`. Use `skipLibCheck` only for `node_modules`.
- SFCs use `<script setup lang="ts">` and typed `defineProps`/`defineEmits`/`defineModel`.
  `vue-tsc --noEmit` must pass.
- ESLint (`typescript-eslint` `strictTypeChecked`) forbids explicit and implicit `any`, unsafe `as` casts
  to broader types, `@ts-ignore` (use only `@ts-expect-error` with an explanation), unused variables and floating promises.
- Server boundary: PHP responses (`Bootstrap`, settings and `MU_*` errors) have types in
  `frontend/src/api/types.ts` and are validated **at runtime** by custom type guards against
  `settings.md` §7. Network data is `unknown` until checked. Do not cast with `as Bootstrap`.
  A schema mismatch produces `MU_BAD_RESPONSE`, the island stays unmounted and v7 remains available.
- Host globals (`window.app`, `jQuery`, `_META`, `_USERMETA`, `csrfMagicToken`) have minimal `declare`
  types in `frontend/src/adapters/v7/host.d.ts`. Read them only through an adapter that checks their presence.
- The `en-US` dictionary schema types translation keys (vue-i18n `DefineLocaleMessage`): a typo is a
  compile error and `ru-RU`/`de-DE` dictionaries must have the same shape.
- `task lint` (stage 02) includes `vue-tsc --noEmit` and `eslint` with zero warnings (`--max-warnings 0`).
  A type error prevents ZIP packaging.

## 6. Host global libraries

| Host library | Implications for the theme |
|---|---|
| Bootstrap 3 CSS (`html{font-size:10px}`, normalize, `label{font-weight:bold}`) | Use px. Set inherited properties on `.mu-root`. |
| Bootstrap 3 JS modal and the `enforceFocus` override in `application.js` | Focus adapter (§2.4) |
| v7 skin `*:focus,*:active{outline:none}` | Focus rings via `box-shadow` |
| Select2 3.4.8 (`.select2-drop` z-index 9999), jQuery UI, pnotify (up to 10000) | Leave these alone. Our overlays sit below them, except for our own modal dialogs, which do not use Select2. |
| jQuery 2.2.4 + migrate 1.4.1 | Only the v7 adapter uses jQuery (`app.event` subscriptions and modal events). |
| `JSON.parse('')` → `null` (v7 override) | The API client does not rely on an exception. |

### 6.1. Host global library inventory (stage 19, clean 8.4.0)

These versions were read from the official 8.4.0 archive (`layouts/v7/lib`, `libraries`). ModernUI does
not replace, upgrade or load them again. New components require no second copy of any of them. Vue, Reka UI
and the icons live inside the module's bundle, which defines neither `window.Vue` nor `window.$`. A possible
migration is a separate CRM project outside the module lifecycle. Installing, upgrading or removing ModernUI
leaves these libraries alone.

| Library | Version in 8.4.0 | How ModernUI uses it | What constrains a CRM migration |
|---|---|---|---|
| jQuery + jQuery Migrate | 2.2.4 + 1.4.1 | Through the v7 adapter only: `app.request` (AJAX with csrf-magic), `app.event` (event bus), starting `Vtiger_Detail_Js`/`Vtiger_Edit_Js`/`Vtiger_RelatedList_Js` for the record overlay | Core and extensions rely on APIs removed in 3.x (`.bind/.delegate`, `.size()`, synchronous `ready`, `jQuery.parseJSON`). Migrate 1.x masks their use. `$.globalEval` executes AJAX-view scripts (requires `'unsafe-eval'` in CSP, verification §8). |
| Bootstrap JS/CSS + TODC | 3.4.1 | Core `#overlayPageContent` modal (record overlay). The module leaves `.modal`/`.dropdown` alone. Theme CSS isolation is covered in §6. | v7 templates rely on the BS3 grid and components (`panel`, `well`, `data-toggle`, `col-xs-*`). BS5 changes attributes (`data-bs-*`) and drops jQuery plugins and `html{font-size:10px}`. |
| Select2 | 3.4.8 | Styling only (`.select2-*` in the skin), preserving behavior and events | The incompatible 4.x API affects the validator and all reference/picklist fields (`initSelection`, `query` and a hidden `input` instead of `select`). |
| jQuery UI | 1.12.0 (custom) | Unused | `sortable`/`datepicker` in core and extension editors. 1.13 includes security fixes without an API change. |
| jQuery Validation + bootstrap-tooltip | 1.13.1 | Only field-error presentation; the validator remains authoritative. | Core rules and messages (`Vtiger_Validator_Js`). |
| bootbox / pnotify / qtip2 | 2.4.2 / 1.2.0 / 2.2.1 | Only styles core confirmations and notifications. | Global calls from hundreds of sites in core and extensions. |
| CKEditor | 4.3.1 | Leaves it unstyled (stage 08). | 4.x has no vendor support. 5.x changes API and license. Executes strings (`'unsafe-eval'`). |
| FullCalendar + moment | 3.1.0 + 2.10.2 | Leaves internals alone (stage 17). | 5/6 APIs are incompatible with `Calendar_Calendar_Js`. |
| floatThead, perfect-scrollbar, mCustomScrollbar | 1.2.13, 0.6.5, 3.0.4 | After a shell failure, the loader sends `resize` so they recalculate geometry (stage 19). | Initialized by core list templates. |
| gridster, jqPlot, handsontable, webui-popover, timepicker | 0.5.6, 1.0.2, 0.15.1, 1.1.3, 1.8.1 | Styles containers only. | Dashboard, report and import widgets. |
| Vue 2 from extensions (some installations) | Extension-dependent | Does not create or use global Vue. | — |

The new components need neither replacements nor duplicate host libraries. Upgrading jQuery, Bootstrap
or Select2 would break core and extensions before the theme. ModernUI's dependencies on the host are
limited to the adapter integration points listed here. They define the boundary of a future migration.

## 7. Stage 19 dependency audit (2026-11-12)

Sources: the npm registry (`npm view <package> time`, `npm outdated`), `npm audit`, the GitHub Advisory Database
(`gh api /advisories?ecosystem=npm&affects=<package>`), Vite 8.3.6–8.3.8 release notes and the before/after lucide files.

- **Update policy:** select compatible same-major versions that are at least seven days old on the decision date.
  A security fix may justify a newer release. Do not make major upgrades solely for `npm audit` or execute install scripts.
- **Updated:** `vue` 3.5.44 → 3.5.45, `vue-i18n` 11.4.16 → 11.4.18 (`@intlify/*` 11.4.18), `@lucide/vue` 1.66.0 → 1.69.0,
  `vite` 8.3.5 → 8.3.6, `vitest` 5.0.5 → 5.1.0 and `@types/sortablejs` 1.15.8 → 1.15.9; added `axe-core` 4.14.0 (dev).
  The geometry of all icons the theme uses stayed the same in lucide 1.69 (14 other icons changed; renamed `circle-alert`
  remains available as `CircleAlert` with the same geometry). skin.css was byte-identical after the update.
- **Held back, with reasons:** `typescript` 7.x (`typescript-eslint` requires < 6.1), `@types/node` 26 (runtime uses
  Node 24), `@playwright/test` 1.65 (accepted visual baselines use Chromium 1243 from 1.63; a different browser
  requires a new review, see `visual-acceptance.md`). Releases less than seven days old included `vite` 8.3.7–8.3.8,
  `vue-i18n` 11.4.19, `@lucide/vue` 1.70–1.72, `@vitejs/plugin-vue` 6.0.11, `eslint-plugin-vue` 10.12.1,
  `typescript-eslint` 8.72.2 and `sass-embedded` 1.108.x. None contained a security fix. Review again at stage 21.
- **Known vulnerabilities at the time:** 0 in build dependencies (`npm audit --omit=dev`). The selected versions
  already contained the vue-i18n fixes for GHSA-8rc2-428q-7ww3 and GHSA-83rm-6c8r-g728 (≥ 11.4.14; the theme also
  renders no translation as HTML and does not use `escapeParameter`) and the October 2026 Vite dev-server fixes
  (≥ 8.3.3; the project does not run the dev server). Nine moderate development-tool findings had one cause:
  `minimatch` 10.2.6 (GHSA-g3hv-75wg-m249, denial of service with glob patterns) through ESLint/typescript-eslint;
  there was no fixed 10.x at the time. With `overrides` → `minimatch` 11.0.5, ESLint inspected the same 137 files
  with the same rules and detected a deliberately invalid sample. `npm audit` reported 0.
- **Licenses:** the ZIP contained only MIT/ISC/OFL-1.1 (`THIRD_PARTY_LICENSES.txt`, verified by the build and package
  test). MPL-2.0 (`axe-core`) and BlueOak-1.0.0 (`minimatch`) apply to development tools excluded from the ZIP.

### 7.1. Release 1.0.0 re-audit (2026-11-14)

The audit repeated `npm audit --json`, `npm outdated --json` and `npm view <package> time`.
The entire tree, including development dependencies, had **0 reported vulnerabilities**. The release
kept its lockfile and shipped the same verified runtime.

All available compatible updates were less than seven days old: Vite 8.3.8 and sass-embedded 1.108.2
(11 November), plugin-vue 6.0.11 and postcss-selector-parser 7.2.1 (12 November), eslint-plugin-vue
10.12.1 and typescript-eslint 8.72.2 (9 November), ESLint 10.15.0 and PostCSS 8.5.33 (13 November),
lucide 1.73.0 and vue-i18n 11.4.20 (14 November). None fixed a known audit finding in the pinned tree.
The earlier reasons for retaining TypeScript 6, Node types 24 and Playwright 1.63 still held: tool
compatibility and the accepted visual-baseline browser. This was a decision for 1.0.0. Later updates
require their own checks, and a baseline change or hosted CI needs a separate decision.

### 7.2. Contributor check against 1.1.1 (2026-12-02)

The proposed lockfile update keeps all three development dependencies on their current major versions.
ESLint accepts `cross-spawn` 7.1.2 (previously 7.0.6) through `^7.0.6` and still calls `.sync()`.
The existing `minimatch` override moves from 11.0.5 to 11.0.10. Happy DOM accepts `ws` 8.23.1
(previously 8.22.1) through `^8.21.0`.
In the contributor check, the baseline had five reported findings and the updated full-tree audit
had zero. Type checking, lint, 102 unit tests and the frontend build passed with pnpm. All 37
generated runtime files matched the published 1.1.1 ZIP byte for byte. See the contributor workflow
in [DEVELOPMENT.md](DEVELOPMENT.md). This check covers the frontend. CRM installation is a separate verification step.

## 8. CSS build target (stage 19)

The skin and islands use `:has()`, so the minimum browsers are Chrome/Edge 105, Firefox 121 and Safari 15.4.
The previous `es2020` target made Lightning CSS duplicate every `:is()` rule as `:-webkit-any()`. Their
specificities differ: Chromium and WebKit applied both copies, Firefox one. `cssTarget` now matches those
browser minimums. Skin size dropped from 634 to 461 KB (gzip 42.6 → 38.8 KB), then to 449 KB after two
`:has()` conditions moved to adapters (`verification.md`, “Stage 19”). Equivalence was tested on clean PHP
8.1 across 18 states (lists, record and form overlays, mega menu, record views, forms, inventory, calendar,
reports, settings, ModernUI page, preferences, 1440/1024/412). The old and new skins were swapped on the
same loaded page. Computed styles of all elements and `::before/::after` matched (≈23,000 elements, 0 differences).
