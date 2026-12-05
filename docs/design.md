# ModernUI visual language

Stage 01, 2026-11-01. Styling rules and screen-level acceptance criteria. The skin and Vue islands implement the design (`architecture.md` §5–7). Color, density and font settings are specified in `settings.md`.

**Correction, 2026-11-06:** the measurements and implementation from 01–08 are preserved below. `visual-parity.md` defines the current target for subsequent stages, and `ui-audit.md` records the differences found. The table in §2 and the [A] exceptions no longer justify retaining the earlier composition. During 09–18, revisit Inter in place of Poppins, the fixed 42 + 42 px header, the permanent module rail, full-page record views and dark field borders. Stage 09 updates the measurements and stage 10 the actual tokens. Historical results must not be rewritten to suggest the new version was already complete. Functions and permissions must still be preserved.

The reference varies by page family: Poppins was measured in the main work area and OpenSans in Cloud system settings. The settings home page is a directory without a sidebar. The inner Users page has a contextual sidebar. Compare each page before applying the same typography or navigation rule throughout.

**Stage 09 (2026-11-07):** §13 defines the current target (pinned reference, measured tokens, composition, states and an inventory of differences D01–D34 with their stages). §2–§12 preserve the history and inputs of implementation 01–08.

**Stage 10 (2026-11-07):** §13.4 documents the visual foundation (tokens, fonts, component roles and states, and a “Cloud / ModernUI” comparison). §13.5 covers exceptions and contrast. The tables in §3–§4 describe the initial implementation 01–09 and no longer apply.

## 1. Sources and limits

| Source | Evidence provided |
|---|---|
| Vtiger Cloud measurement on 2026-11-01 (Playwriter, user's Chrome, separate tab, read-only. Nothing was created or saved. Leads module, 1919×902 window, DPR 1). | Computed styles (`getComputedStyle`, element dimensions, `document.fonts`) for the header, mega menu, list, record detail view, edit form, Quick Create and dropdowns. Responsive behavior was checked by emulating 1440/1024/768/412. Captures with synthetic records are in the private directory (`PRIVATE.md`), outside Git. |
| `RESEARCH.md` (2026-10-29) | Cloud has its own component system (Vue 2, v9 layouts, Bootstrap 4 + BootstrapVue, Select2 and a custom icon font). It is not a v7 skin. |
| Project calculation | WCAG 2.x contrast for all colors below |

Notation: **[M]** means measured in Cloud. **[A]** marks a departure from Cloud for accessibility (AA) or v7 compatibility. Unmarked values are project design decisions. Cloud's commercial `app.css` was not read or copied. The values were obtained from the rendered page.

Not measured (requires preservation or other modules): pop-up notifications, full-form error messages, selected text, empty lists, kanban systems, button states and keyboard focus, inline editing on cards, real mobile devices. Details to be provided at stage 04 and 06–07, following the same rules.

## 2. Original decisions 01–08 (revised by the visual-parity contract)

| Cloud | ModernUI | Rationale |
|---|---|---|
| The top panel is 56 pixels in height, white in color with a slight shade. On the left is the menu button and the module’s name; on the right are the action icons, the logo, and the avatar. | Reformatting the v7 header to fit these proportions; the “Core” and “Extensions” buttons, as well as the `#navbar` element, remain in their original positions. | Compatibility (`architecture.md` A6) |
| 42 px favorites bar above the header, with module tabs | The “Favorites” island (Vue) is located above the header; its content is `navigation.favorites`. | — |
| The main menu is a “mega-menu” that occupies approximately 60% of the screen width, accessible via the “hamburger” button. It includes a dark search bar, a vertical row of apps with colored icons, and columns for modules and settings. The menu can be closed using the “`×`”/“`Esc`” keys. | The mega-menu for the theme (Vue, located in `#mu-overlay-root`) replaces the `#app-menu` from version 7; groups are managed by `navigation.groups`, and module search is available within the system section. | Cloud has no permanent sidebar, so the theme has none either |
| Switch apps by hovering over a row | Hover **and** click/keyboard (arrow keys, `Enter`) | [A] Keyboard and touchscreens |
| The card and edit form are displayed in a modal window above the list; the URL remains unchanged. | The card and form remain as full pages in V7, designed using the Cloud Language. | [A] Extensions (`_META.view`, autocomplete and PDF buttons), bookmarks and browser history depend on the full page. |
| Tooltips use only the browser's `title` | The `title` and `aria-label` attributes are used for icons; custom pop-up tooltips are only available on tablets. | — |
| Only on the desktop: when the screen resolution is 768 pixels, the tabs are displayed in the “More” section; when it’s 412 pixels, the header overlaps the content. | Meets 768/412 and 200% requirements (§6) | [A] `COMMON.md` |
| Poppins lacks Cyrillic. Russian text is rendered in Arial. | Font with Cyrillic coverage (§3.2) | [A] |

## 3. Original implementation tokens (superseded by §13.4 in stage 10)

CSS variables `--mu-*`; default values are defined in the skin file, while current values are determined by the settings (`settings.md` §4).

### 3.1. Colors

| Token | Value | Cloud | Use and contrast |
|---|---|---|---|
| `--mu-primary` | `#3978fe` (configurable) | [M] primary | Highlights: active tab (highlighting), bar indicating the active item, icons that appear when hovering, selection boxes. On a white background with a ratio of 3.97:1, only graphics (with a ratio of ≥ 3:1) and large text are displayed. |
| `--mu-primary-strong` | “`#315dff`” is used for the default value; to achieve its desired color, the contrast ratio must be reduced to ≥ 4.5:1, with white as the background color. | [M] primary button hover | [A] The main buttons are labeled with white text (5.07:1); the text of the action links is also in white. |
| `--mu-primary-hover` | `--mu-primary-strong` at −8% brightness | — | Primary button hover |
| `--mu-link` | `#0065ff` | [M] links | Links on white: 4.88:1 |
| `--mu-primary-soft` | `#e7f1ff` | [M] row hover, active section | Background. Text on it uses `--mu-text`. |
| `--mu-bg` | `#eff0f2` (configurable) | [M] list page background | — |
| `--mu-surface` | `#ffffff` (configurable) | [M] cards, table, header and modals | — |
| `--mu-surface-subtle` | `#f9f9fa` | [M] favorites bar, record detail body | — |
| `--mu-surface-block` | `#f6f7f8` | [M] background behind record and form blocks | — |
| `--mu-surface-readonly` | `#eff0f2` | [M] read-only fields and menu-item hover | — |
| `--mu-btn-secondary` | `#f0f1f3`, hover `#dfe1e6` | [M] gray buttons | Text `--mu-text` |
| `--mu-nav-dark` | `#2c3e50`, close button `#465f79`, text `#fafbfc` | [M] mega-menu search bar | 10.98:1 |
| `--mu-menu-bg` | `#f1f3f6` | [M] mega-menu background | — |
| `--mu-text` | `#1c2121` | [M] headings and values | 16.29:1 |
| `--mu-text-body` | `#212529` | [M] table text | 15.43:1 |
| `--mu-text-heading` | `#2c3e50` | [M] table header and header icons | 10.98:1 |
| `--mu-text-2` | `#595d5d` | [M] secondary text | 6.67:1, or 5.85:1 on the background |
| `--mu-text-label` | `#6b6f75` | Cloud `#7b7f85` (4.03:1) | [A] Field labels and inactive tabs: 5.05:1 on white |
| `--mu-text-muted` | `#6b6f75` | Cloud `#8e9093` (3.2:1) | [A] Hints, placeholders and “Not set” |
| `--mu-divider` | `#f0f1f3` | [M] card borders and dividers | Decorative |
| `--mu-border-value` | `#ebecf0` | [M] value border in a record detail view | Decorative |
| `--mu-border-input` | `#8c95a5` | Cloud `#dfe1e6` (1.31:1) | [A] Field, checkbox and Select2 borders: 3.02:1 (WCAG 1.4.11) |
| `--mu-focus` | `#237afe` border and 2 px `rgba(0,123,255,.8)` ring | [M] `#237afe` border, 1.28 px ring | [A] 2 px ring instead of 1.28 px to make focus visible |
| `--mu-required` | `#c94c05` | Cloud `#e55907` (3.64:1) | [A] Required-field asterisk, 4.65:1 |
| `--mu-danger` | `#d70a2a`, error ring `#f85c75` | [M] | Error text 5.29:1 |
| `--mu-success` | Text `#1d7a43`, border `#2e9a5e`, status dot `#5ed092` | Cloud `#43b576` (2.59:1) | [A] text contrast 5.36:1, border contrast 3.56:1 |
| `--mu-warning` | `#b45309` | — | 5.02:1 |
| `--mu-app-*` | `#26c6da`, `#877cff`, `#fe8d49`, `#f472d0`, `#00ced1`, `#97adc3` | [M] application icon colors in the mega menu | Icons only, with an adjacent label |
| `--mu-avatar` | `#fe8d49` | [M] Circle with initials | The initials are white, 12 px at weight 600. Large text is unnecessary because the full name appears alongside. |
| Modal backdrop | `#000` 50 % | [M] | — |

The theme does not override the semantic colors of data elements (such as status indicators, inline colors for extension fields, and colors of selected list items). Its `primaryColor` undergoes the same calculation as defined by `--mu-primary-strong`; meanwhile, the background and other surfaces are limited to light color tones (see `settings.md` §4). A dark theme is not available in the first version of this theme.

### 3.2. Typography

- Cloud [M]: Poppins and a system font stack, base 13/19.5 px, weights 400/500/600/700, no added letter spacing. Its Poppins font lacks Cyrillic, so Russian text is rendered in Arial.
- ModernUI [A]: **Inter** (OFL-1.1, variable; `@fontsource-variable/inter` 5.x; subsets include latin, latin-ext, cyrillic, cyrillic-ext; provided in `woff2` format, `font-display: swap`) – provides consistent visual appearance for Russian, English, and German texts, as well as for characters like ä/ö/ü/ß. It is dense and easy to read in tables. The font stack used is: `"Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`. The setting `appearance.font=system` applies only this specific font stack. Its visual similarity to the “cloud” font family lies in its size and weight characteristics.
- Scale in px at `fontScale=100`, measured in Cloud:

| Size (px) / line-height | Weight | Use |
|---|---|---|
| 12 / 18 | 400 (600 when active) | Summary labels, app labels, small buttons |
| 13 / 19.5 | 400 | Base: text, cells, buttons, fields, tabs and menu items |
| 13 / 19.5 | 600 | Table header [A]: cloud – 700 and DESCRIPTIVE; theme – without `text-transform` (long German captions, readability); weight: 600. |
| 14 / 21 | 400, with 600 for column and menu-group headings | Module tabs and mega-menu links |
| 15 / 22.5 | 500 | Record block heading |
| 16 / 24 | 500 (600 for the modal title) | Form block heading and modal title |
| 19.5 / 23.4 | 500 | Module name in the header |
| 20 / 30 | 400 | Record title in the detail view |

- Units like `px` (in Bootstrap 3: `html { font-size: 10px }`; `rem` is prohibited) are used; `fontScale` is used to multiply the scale factor.

### 3.3. Density and dimensions

`standard` matches Cloud [M]. `compact` and `comfortable` are project-defined.

| | compact | standard | comfortable |
|---|---|---|---|
| Table row | 32 | 40 | 48 |
| Table header | 40 | 50 | 56 |
| Input field / Select2 | 30 | 36 | 40 |
| Button | 28 | 34 (Cloud 33.5) | 38 |
| Icon button | 32×32 | 36×36 | 40×40 |
| Cell padding | 8 | 12 | 16 |
| Dropdown menu item | 30 | 36 | 40 |

Fixed measurements [M]: favorites bar 42, header 56, list toolbar 52, record tabs 51, modal header/footer 61–68, application item in the mega menu 62, module link 38, horizontal page padding 24. Grid 4/8 px. Icons: 13 (rows and buttons), 14–15 (menus), 18 (header), 20 (apps and close buttons).

### 3.4. Radii, shadows, stacking layers and animation [M]

- Radii: 4 (buttons, fields, cards, drop-downs), 6 (table containers, blocks, record tiles), 8 (pillules), 12 (modal windows), 50% (avatars, dots).
- Shadows: header shadow `0 3px 6px #eeeeee`; drop-down shadow `0 2px 10px rgba(39,49,58,.2)` + border `1px rgba(0,0,0,.15)` mega-menu shadow `0 0 16px rgba(0,0,0,.14)` modal shadow `0 0 16px rgba(0,0,0,.2)` form field shadow `0 2px 4px rgba(0,0,0,.075)` active application item shadow `0 2px 10px rgba(16,30,54,.15)`.
- Layers: In the cloud, the header is layer 3; the selected bar is layer 4; the drop-down menu and the mega-menu are both layer 1002; the darkening effect is layer 1040; the modal elements are layer 1050. In ModernUI, the same order is maintained, and the layer numbers are consistent with Bootstrap 3 v7 (`architecture.md` §6: header is v7 layer 1030, its own mega-menu is layer 1035, modal elements are v7 layers 1040/1050).
- Animation: color/background/frame/shadow over 0.15 seconds with “`ease-in-out`” effect; modal “`transform`” effect over 0.3 seconds with “`ease-out`” effect, followed by a fading over 0.15 seconds; menu items transitioning over 0.3 seconds. “`prefers-reduced-motion: reduce`” setting disables all animations.

### 3.5. Icons

The modules are the standard `vicon-*` v7 components (`getModuleIcon()`), which are compatible with CRM and extensions; the cloud-specific font `Vtiger-icons` is not used. The menu items and theme elements are derived from the Lucide (ISC) framework, with SVG files included in the package, and the colors `--mu-app-*` are applied in the mega-menu, just as they are in the cloud version.

## 4. Components and states

| Component | Rules (Cloud [M] / theme) |
|---|---|
| Primary button | Fill `--mu-primary-strong`, white 13 px text, radius 4, padding 6/12. Hover `--mu-primary-hover`, focus ring, disabled opacity .65 [M]. Loading shows an indicator without changing width. Split button: 27 px caret segment with a 2 px `--mu-link` divider [M]. |
| Secondary button | `--mu-btn-secondary` with `#dfe1e6` on hover [M]. Toolbar buttons are white with a border and hover `#e5e5e5` [M]. |
| Icon button | No background. Icon `--mu-text-heading`, hover color `--mu-primary` [M]. Hit area ≥ 32×32. |
| v7 mapping | `.btn-success` (Save) → primary; `.btn-default` → secondary; `.btn-danger` → dangerous (`--mu-danger`); `.btn-link` → `--mu-link`. |
| Field | 36 px, border `--mu-border-input`, radius 4, padding 6/12. Focus uses a `#237afe` border and ring [M/A]. Errors use a `#f85c75` ring and `--mu-danger` text below the field [M]. The native v7 validator is unchanged and the theme styles its qtip. Read-only background `--mu-surface-readonly` [M]. |
| Select2 3.x | The container acts as a field; the list represents a surface, with a shadow cast within a radius of 4. The highlighted element is `--mu-primary-soft`, accompanied by the text `--mu-text` [A] (in a background color of `#5897fb` with white text). |
| Checkbox | 18×18, radius 4 [M], border `--mu-border-input` [A]. |
| List table | White container, radius 6. Header 50 px, 13/600 `--mu-text-heading` with a `--mu-divider` line below. Rows 40 px, padding 12, no cell dividers [M]. Hover background `--mu-primary-soft` [M] applies **only to rows without an extension's inline background** [A]. Others use `box-shadow: inset 3px 0 0 var(--mu-primary)`. Record names use `--mu-text` instead of blue [M]. |
| Tabs | Active tab: 3 px `--mu-primary` underline and `--mu-text` text. Inactive tabs use `--mu-text-label` [M/A]. |
| Dropdown menu | Surface and dropdown shadow, radius 4, item 36 px, padding 4/24. Hover/active `--mu-surface-readonly` [M]. |
| Modal | Radius 12, modal shadow, header 61–68 px (heading 16/600), footer 61 px, primary button last on the right, 50% backdrop [M]. |
| Tooltip | The “`title`”/“`aria-label`” attributes are set for the icons; the descriptions of the islands are displayed using the “`--mu-nav-dark`” background color, with white text sized at 12 pixels. |
| Notifications | In version 7, bootstrap-notify and pnotify are being restructured, but the underlying mechanism remains unchanged. The notification icon is located in the top-right corner, with a width of 360 pixels; the informational strip on the left side has not been measured in the cloud-based testing environment. |
| Empty state | 18/400 `--mu-text-2` text [M], icon 32, one action. |
| Avatar | `--mu-avatar` circle, white 12 px initials [M], 8 px `#5ed092` status dot. |

## 5. Original screen specification (target revised)

For stage 09–21, instead of the composition constraints specified in this section, the constraints V01–V12 from `visual-parity.md` apply. The measured cloud values provided below are useful as initial data but require verification; the descriptions for the full-screen v7 layout and the permanent sidebar represent previous implementation approaches.

### 5.1. Page shell

- **Favorites bar** (island, 42 px, `--mu-surface-subtle` background, `#dfe1e6` bottom border, padding 0/24) [M]: a star followed by favorite module tabs. Tabs use 14 px `--mu-text-2`, right padding 16 and a 1 px `#ebebee` divider. The active and hover states use `--mu-primary` without an underline [M]. Tab width is ≤ 160 px with an ellipsis. `navigation.compact` shows only icons.
- **Header** (restyled v7 `nav.app-fixed-navbar`): 56 px, white, header shadow, padding 0/24 [M]. On the left, the theme's 36×36 primary mega-menu button has a white icon of size 16 and sits by the 19.5/500 module name [M]. Logo up to 100×28 [M]. On the right, native and extension `#navbar` icons share one row at 18 px and use the accent color on hover [M]. Their order does not change.
- **Mega menu** (island in `#mu-overlay-root`): ~60% of the window width, at least 720 px and at most 1200, below the favorites bar, with `--mu-menu-bg` background and the mega-menu shadow [M]. The top is a 56 px `--mu-nav-dark` bar with a 36 px, automatically focused module search field and close button [M]. On the left, a 98 px group column has 62 px items: colored icon 20, label 12 px. Active items have a white background, a left 4 px `--mu-primary` bar, a shadow and a 600-weight label [M]. The white panel on the right has a Modules column of ~65% (groups 14/600, links 38 px, radius 4, hover `--mu-surface-readonly`) and a Settings column of ~35% for the system section [M]. Close with `×`, `Esc` or a click outside. Focus returns to the menu button.
- **Content**: `--mu-bg` background, 24 px page padding [M].

### 5.2. List

A 52 px toolbar has the filter selector on the left (white, 36 px, radius 4). On the right, with spacing of 12, are the primary split button, view switchers, white buttons and pagination (32×32) [M]. The theme restyles native v7 elements (`.listViewActionsContainer`, sidebar filters and pagination) to these dimensions without changing the DOM. The table follows §4 and keeps the sticky header if v7 provides one. The v7 filter sidebar is a white card with 40 px, radius 4 items [M, based on Cloud's filter dropdown].

### 5.3. Record detail (full v7 page)

Record header (`.detailview-header`): 34×34 record-type tile with radius 6 and module color, 20/30 `--mu-text` title, key fields as metadata below, and 36 px action buttons on the right, including extension buttons [M, based on the Cloud modal header]. Tabs follow §4 with a 3 px underline. Field blocks are white cards on `--mu-surface-block` with 15/500 headings [M]. Field labels are 12–13 px `--mu-text-label`, values 13 px `--mu-text` with a `--mu-border-value` border. **Keep the `table/td` structure intact** [A].

### 5.4. Form (full v7 page)

Blocks are white cards with a form-block shadow, radius 6 and a 16/500 heading [M]. Keep the two v7 label/value columns. Place the `*` in `--mu-required` after required-field labels. The fixed 61 px Save/Cancel footer has the primary button on the right [M].

### 5.5. Popups and Quick Create

Modal as in §4. Quick Create is 800 px wide [M] (v7 allows up to 900, so keep the v7 width for a wider form). Record picker tables follow the list rules.

## 6. Responsive layout and zoom

Cloud does not adapt to narrow screens [M]. The theme defines its own responsive requirements [A].

| Width | Behavior |
|---|---|
| ≥ 1440 | As in §5 |
| 1024 | Same thing; the mega-menu covers the entire width minus 48 pixels; the tables scroll horizontally inside the card. |
| 768 | the favorites bar enables horizontal scrolling; the v7 control remains in its `navbar-toggle` mode, and the mega-menu button is still available; the mega-menu covers the entire screen, and the grouping function works like an accordion; the side panels of v7 slide down when needed. |
| 412 | Same behavior, with 12 px page margins. Toolbar buttons go in v7’s More menu when provided, otherwise they wrap. The skin preserves Bootstrap’s collapse behavior. |
| 200% zoom at 1280 | Equivalent to 640 pixels: “412/768” layout, without horizontal scrolling of the page (except for tables). |

## 7. Languages and text length

- Labels are not silently truncated: in both the selected item and the menu, ellipses are used along with the full label in the `title` and `aria-label` attributes; buttons are not moved, and their width remains based on their content; table headers can be displayed up to 2 lines long.
- Previous version 01–08: did not include `text-transform: uppercase`. Starting from version 09, the heading format is determined by the respective cloud component; therefore, the prohibition of using uppercase letters is not a requirement of the new design.
- Test sentences: “Eat some more of those soft French bread rolls,” “Size change overview, pedestrian crossings,” “Cooperation agreements,” mixed in Russian and German.
- German subtitles are on average 30% longer than English subtitles; the prototypes are always checked first in the “de-DE” language setting.

## 8. Original screen checks 01–08

For the new implementation, this list is extended, and when there are discrepancies, it replaces the `visual-parity.md` file. Item 1 refers to the availability of functions, rather than the preservation of coordinates or the simultaneous visibility of all old panels. Item 9 does not replace the structural acceptance of V, nor has it been verified for the entire version 0.6.0.

For each screen type (`compatibility.md` §2), at resolutions of 1440/1024/768/412 and a scale of 200%, on the ru-RU/en-US/de-DE versions:

1. All elements of v7 and its extensions are visible and functional (compared to the same screen without the theme applied).
2. No horizontal page scrolling, except within tables inside the record detail view.
3. Text ratio ≥ 4.5:1; control elements and focus areas have a ratio of ≥ 3:1; the focus is clearly visible on every interactive element.
4. Tabulation in reading order, without any pitfalls; pressing `Esc` closes any pop-up elements and restores focus.
5. The captions are displayed in their entirety (either immediately or through a “`title`” or tooltip); there are no raw translation keys available.
6. Extension row and status colors match the unthemed view.
7. The hidden fields v7 remain hidden; the order and values of the form have not changed (comparison with POST data).
8. There is no old-style fading during transitions when switching skins in the `<head>` section; the appearance of the selected tab and the mega-menu button only cause the layout to shift by a maximum of 0.1 CSS units.
9. The dimensions in §3.3/§5 of the `standard` version match the actual cloud image within a margin of ±2 pixels at 1440 pixels resolution (comparisons are made by comparing images with synthetic data, outside of the git repository).

## 9. Foundation implementation (stage 04, 2026-11-03)

Skin — `frontend/src/skin/` (`_base`, `_buttons`, `_forms`, `_select2`, `_navigation`, `_panels`, `_tables`, `_feedback`, `_menus`, `_modals`, `_pickers`, `_header`). Tokens — `frontend/src/styles/_tokens.scss` (all values from §3 with names starting with `--mu-*`), plus intervals like `space-1…6`, radii, shadows, layers, duration values. Current configuration values are listed in the stylesheet `action=Tokens` (`architecture.md` §5.1).

Rules confirmed while working with v7 screens:

- **Specificity.** Component rules are applied under `:root:not(.mu-off)` (taking precedence over classes defined in version 7). Rules for “bare” elements (`body`, `a`, `strong/b/th`, headings, `hr`) are applied under `:where(:root:not(.mu-off))`: otherwise, they would override the core and extension classes—for example, `.fa`/`.vicon-*` classes applied to `<strong>`/`<b>` elements would cause the icons to display as squares instead of arrows, and links in module bars and sidebars would turn blue.
- **Focus.** V7 removes the outline on all elements. The theme draws a `box-shadow` ring on `:focus-visible` for buttons, links, fields, Select2, tabs and menu items. Other focusable v7 and extension elements get a zero-specificity fallback ring (`:where(:root:not(.mu-off) :focus-visible)`), which any element-specific rule can override. The header search field draws its ring on the `.search-link` border (`:focus-within`). E2E tabs through the list and form, checking that every focused element has a visible ring.
- **Meaning and states.** `.btn-success`/`.btn-primary` → primary button; `.btn-danger` → dangerous button; `.label`, `.badge`, counters for related lists, colored `.progress-bar-*`, as well as the colors of text rows and cells with inline backgrounds are not changed when hovered over (hovering causes an `inset 3px` border). For the disabled state, the opacity is set to 0.65 instead of 0.2 in v7 (this makes it more visible and readable). The readonly state uses the background color `--mu-surface-readonly`. An error indicator consists of the `--mu-danger` frame and the `--mu-danger-ring` around it, which are still applied to the old `.input-error` class. The qtip tooltip uses a white background with red text.
- ** Notifications: **, `app.helper.show*Notification` (using the `.vt-notification` template within `helper.js`) – these are light-colored cards with a meaning-indicating strip on the left side; v7 sends all notifications using the default type, so their appearance is determined by the icon used (e.g., `:has(.fa-check-circle)`, etc.). The position, timing, and other details are controlled by v7.
- **Modals**: light 16/600 header in place of the dark v7 bar, radius 12 and a footer bar. Width, focus (`enforceFocus`), backdrop and forms remain native v7. Select2, datepicker, timepicker, jQuery UI autocomplete and tooltips/popovers are styled in `body`, where v7 creates them, without changing stacking or positioning.
- **Geometry remains unchanged**: header and module rail heights, `#page` spacing, form column widths and sidebar widths stay as in v7 (shell `§5.1`, stage 06). Density changes field, button and table row heights. In `standard`, inputs are 36 px instead of v7's 30 px and list rows are 40 px. At 768 px, the expanded v7 module action panel covers the record header with the theme off as well. This is native v7 behavior. On narrow screens the theme's system menu button is available via the native `#navbar` toggle like the other v7 header buttons.

Comparison with the screenshot (Stage 04, `task shots`); for the clean instance – `.local/shots/`, and for the development instance – a private directory is used). Dimensions: 1440/1024/768/412 px. Both with and without the theme. 200% scale at 1280 px. System menu captions in RU/DE. Horizontal scrolling of the page does not work (the tables scroll within the card, as in v7). The menu captions on the de-DE and ru-RU versions are not cut off; the menu remains within the window. The cloud sample from 2026-11-03 (Playwriter, user login, only reading, list of Leads) shows a different appearance compared to the measurement from 2026-11-01 (OpenSans, buttons 32 px with a gray border and radius of 2, table header 700). The height of the rows is the same (≈ 40 px); otherwise, there are only minor changes in the cloud design. The specifications in §3–5 have not changed. The fullness of the cards and forms is at Stage 07. The list and navigation are at Stage 06.

## 10. Shell and lists (stage 06, 2026-11-05)

The header, the strip of section modules, and the location of the system menu for this section were all replaced in Stage 11 (§13.7); the description below provides the background history for these changes.

The implementation involves the shell islands (`frontend/src/shell/`: `MegaMenu.vue`, `FavoritesBar.vue`, `ModuleRail.vue`, the `nav/` model), the v7 adapters (`frontend/src/adapters/v7/page.ts`, `appMenu.ts`), as well as the styling files (`_shell.scss` for geometry and `_lists.scss` for lists).

**Page shell (§5.1).**

- **Favorites bar**: 42 px above the v7 header rows, inside the fixed header `nav` as its first node, in its own viewport-fixed `position: fixed` container. Space is reserved from first paint: the token stylesheet (`action=Tokens`) emits `--mu-favorites-bar` (42 px when favorites are enabled and the user has favorites or may add them, otherwise 0). The skin adds that value to the header's `padding-top` and reserves a block before `#page` content, in addition to v7 spacing. Fixed v7 layers below the header (`#overlayPage`, record overlay and help) move by the same amount. Before the island mounts, the header background draws the bar without flicker or shift. The e2e test compares header height and content top before and after shell startup. The space is released without JS (`@media (scripting: enabled)`), after shell failure (`data-mu-failed`), on unknown pages (`data-mu-level=skin`) and in standard view. The shell sets the same variable inline according to what it actually mounted. The geometry is replicated in the CSS shell: even when a skin is not available, the bar still does not cover the header. The star icon represents the menu “Add/Remove <module>” and “Configure Selected” (the preferences page); the tabs are regular links; the current module is indicated by `aria-current="page"` and the accent color; when the list is full, horizontal scrolling is enabled; `navigation.compact` only displays icons (`aria-label`, `title`); when no item is selected, a hint is displayed. Without the permission to change the selected item, the bar does not appear at all.
- The **mega-menu button** is 34 × 34 (primary, white icon) and occupies the v7 hamburger’s 42 px cell. `#appnavigator` is hidden only under `html[data-mu-replaced~="app-menu"]`. On narrow screens v7 header rows start 20 px to the left of the viewport even with the theme off. The button is shifted back into view.
- **Mega menu**: a modal panel (Reka Dialog) in `#mu-overlay-root` below the favorites bar. Its 56 px `--mu-nav-dark` bar contains the search field (focused on open) and close button. The sections column is 98 px wide with items ≥ 62 px, a colored icon and a label wrapping to two lines. The active item has a white background, 4 px accent bar and shadow. The module grid uses 38 px links with `--mu-primary-soft` for the current module. The “Service and settings” column contains the system menu section and, for administrators, ModernUI Settings, CRM Settings and Users. “More” contains v7 application-menu links absent from the theme menu, including the core extension store and extension entries. Sections open on hover after 150 ms, by click, or with `↑/↓/Home/End` (`role="tablist"`). `→` moves to modules. Search matches module labels, group labels and system names, disregarding case, ё/е, ß/ss and umlaut differences, and lists each module once. `↓` moves to results and `Enter` opens the first result. Close with `×`, `Esc` or a click outside. Focus returns to the trigger. Favorites is the first section. ≤ 1199 px: the width of the window minus 48 px; ≤ 768 px: the entire screen, with sections divided in a similar manner to an accordion.
- The **section module bar** uses v7’s dark left bar (`#modnavigator`) to show modules from the theme menu section corresponding to the page. It first uses the `app=` in the URL, then any section containing the module. Order and labels follow settings and hidden modules stay hidden. The bar matches v7’s size and position and is hidden on narrow screens as in v7 (`hidden-xs hidden-sm`). Labels use `title` and `aria-label`. A 3 px accent bar marks the current module.
- **System menu themes** – In the right-hand column of the selected row (the v7 value line retains the v7 width: an extra button on the 768–991 px range moves the icons to the second row); without the column, it’s in `#navbar`. The `#navbar` value line retains the metrics of the v7 row (12 px / 1,4; theme font for search and drop-down menus is the header font): otherwise, the text items (CTMobile menu, username) become 1,7 px larger, and the standard header becomes 8.4px higher than the `#page` margin.
- Note [A]: The height of the v7 module header (42 + 42 px for the module action bars) remains unchanged until it reaches the 56 px mark for the cloud area—where the core and extension buttons are located, along with their respective styling and inline styles (`compatibility.md` §5.1). The module name, however, continues to be displayed in the v7 action bars.

**List (§5.2).** The list page uses `--mu-bg` with a white table card. List sidebar entries have no bullets, radius 4, `--mu-surface-readonly` on hover and `--mu-primary-soft` plus an accent stripe when selected. List search uses a theme field. Toolbar buttons (including the v7 `btn-sm` bulk-action More) and pagination share the density-dependent height. Selection checkboxes are 18 × 18 with radius 4 and checked accent fill/checkmark. Only `appearance` changes. The `click` and `Post.ListRow.Checked` events remain native v7. The sort direction marker uses the accent color. Row value links (record name and references) use `--mu-text` [M]. Rows, cells and links with their own extension inline color (`color:` rather than `background-color`) retain native v7 styling. The empty list uses 16 px `--mu-text-2` text. The v7 loading indicator (`#messageBar`) is centered in the viewport on a card. The DOM, `floatThead`, perfect-scrollbar, list events and extension row colors are unchanged (`compatibility.md` §5.4).

## 11. Record detail views and forms (stage 07, 2026-11-06)

Implementation: skins (`frontend/src/skin/_records.scss` – card, product rows, comments, history; `_forms.scss` – field wrappers and inline editing; `_navigation.scss` – card tabs). No new features have been added: the card and form layout remain as full-page v7/A6 structures; the cloud blocks, which are not available in the open-source version, are not replicated; everything displayed by the core and extensions (PDFMaker buttons and integrations in the header, the “Related Blocks & Lists” pseudo-blocks, Advanced Custom Fields, Conditional Layout rules) remains their original markup.

**Record detail (§5.3).** Key fields below the record name use secondary text. Their links keep the link color, as in Details. The v7 Summary value was clipped to one line (`max-width: 80%`, ellipsis, full text in `title`). At the theme's 13 px instead of v7's 12 px, more text was lost, including the assigned user's full name and long text. Summary values now wrap within the same width, and the inline-edit pencil stays at its v7 position. Native v7 related tabs have a fixed 90 px width and 12 px `<strong>` labels (OpenSans Semibold). The theme keeps 12 px at weight 500: Inter at 600 is wider, causing “(Information)” to overlap “(View).” The active tab is underlined with the primary text color. A scenario checks that adjacent labels overlap no more than in v7 itself (1 px in v7).

**Inline-editing.**: The checkmark indicates the primary action associated with a cell (filling with `--mu-primary-strong`, represented by a white icon; for v7, it’s a green icon), while the cross symbol indicates the secondary action (turns red when hovered over). Previously, the theme’s rule `.input-group-addon` would override the background color of v7, making the white checkmark invisible. The mechanism for performing these actions is as follows: `Detail.js` (Enter key, click), `PreAjaxSaveEvent`/`PostAjaxSaveEvent`, `post.save.failed` – all related to v7.

**Form (§5.4).** Native v7 date, time, currency and percentage fields have one border on the `.input-group.inputElement` wrapper. The input has `border: none` and the icon has a 1 px line. The theme applies border, radius, hover, focus (`:focus-within`) and validation error (`:has(> .input-error)`) to the wrapper. Its borderless inner input is the field height minus 2 px. Before stage 07 the theme also drew a dark border around the input inside the wrapper’s lighter border. The v7 Save/Cancel footer stays fixed with centered buttons. [A] Button positions and order are preserved in both DOM and CSS. The primary button uses the accent fill.

**Product rows.** `#lineItemTab` is a white table theme. The option to focus on a specific row is `--mu-surface-subtle`. The delete icon becomes red when focused. Popovers for discounts, taxes, and margins in v7 (Bootstrap popovers in the DOM table, with `opacity: 0` hidden). The styling of these popovers is handled in stage 04. The mechanics and calculations are handled by `Inventory_Edit_Js`. The final rows that the instance does not display (e.g., the total discount on modified builds) are not added by the theme.

** Comments and History. **: The field for a new comment contains the theme text along with a focus indicator; the time stamp for the comment and the history records are secondary text. There are no changes to the markup structure: extensions that modify the comment block still function according to the existing classes.

Exceptions and limitations: the card header layout, the column widths of the form, and the block heights are set to v7; for quick form creation, the window geometry is also set to v7 (stage 04). At 768/412 px resolution, this theme does not add horizontal scroll bars to the card and form layouts, compared to the v7 settings (in the `records` scenario).

## 12. Special screens and extensions (stage 08, 2026-11-06)

Reviewing each screen of the sample both with and without the theme applied (`task test:screens` – including special core screens, every menu item in the “Settings” section, the list and first entry for each module, as well as dialog boxes and pop-ups) revealed differences that were subsequently fixed in the skin. The approach remains the same: only the visual appearance is changed, without altering the DOM structure, order of elements, or clickable areas. Complex widgets such as calendar grids, charts, panel layouts, and editors are rendered automatically by the system; the theme only affects their surrounding frames.

- **Dark-colored table header rows in v7** (`tr.blockHeader`: report results and summaries, shared access, profile viewing and editing, organization hierarchy, extension settings pages – search configuration, social media, related field generator): In v7, dark gradients are used for the row backgrounds and white text for the cells. However, the default theme for table headers made the text appear dark, making column labels difficult to read. The updated theme applies a lighter color scheme to the table headers: `--mu-surface-subtle` as the background and `--mu-text-heading` for the text, with a font size of 600.
- **Links in rows with inline backgrounds** (such as the rule legend in VTE Listview Colors settings) inherit the row text color, as in v7. This avoids applying the theme link color to an arbitrary colored background. A link with its own inline color keeps it. Record lists follow the stage 06 rule.
- **/Link Titles ** (`h1–h4 a`: “Module Manager > List Colors”, “PDF Templates > Create Template”) – refers to the color of the title text and the highlight effect when the mouse is over it, as demonstrated by v7 for such titles.
- **Dashboard widget headings** use 15/600 text truncated with an ellipsis inside the widget. v7 sets an inline width of 25em, which let a long title overflow with the theme font. The full name is available in the native `title`.
- **Printing**: When printing lists, cards, or reports using the browser, the selected bar, the mega-menu button, the system menu, and the theme overlays are not printed on the paper. No extra space is reserved for these elements; the content starts right where it did in version v7 (the same rule applies to shell styles as well).
- **Calendar module rail**: On the calendar pages, the v7 strip refers to the types of calendars (“My Calendar”, “Public Calendar”, “List”), rather than the modules within a section; its theme is no longer subject to replacement (see `architecture.md` §7.1, Coverage Rule 08).
- **PDF Maker Adapter** (`architecture.md` §7.6): The editor’s tabs are 12 px in size in version 7. For themes with a width of 14 px, eight tabs occupy two lines.

Retained as in v7: the bars indicating the steps taken by experts (reports, imports, conditional markings, extension installers) are represented by gray arrows from v7; the “Enable/Disable” switches for these processors use the Bootstrap Switch v7 with an accent color; the colors used for events, calendar types, report charts, and panels, as well as the grid layout using “`gridster`”, remain consistent with how the library designs them; occasionally, the “`alert-warning`” component from v7 is displayed in blue—reflecting the theme’s emphasis on warning messages.

## 13. The established cloud benchmark and the goals for the new phases (Stage 09, 2026-11-07)

The benchmark was taken using an authorized Chrome user account (Playwriter, with a dedicated tab containing only synthetic records). The settings were as follows: viewport size 1440×1000, DPR 1, scale factor 100%, interface language set to English, and default text density. The values for each measurement were obtained using the `getBoundingClientRect()` or `getComputedStyle()` methods on the relevant elements. The fonts used were determined by `CSS.getPlatformFontsForNode` (to obtain the actual rendered font styles), and the screenshots were captured using `Page.captureScreenshot`. All screenshots, measurement data, URLs, and the SHA-256 hash of the manifest file are stored in a private directory (`PRIVATE.md`); the public information includes the state IDs, numerical values, and corresponding selectors, which can be found in the `dev/visual/states.json` file.

**Cloud layout variant.** The main UI uses layout **v9** (routes `/view/list|detail|edit|calendar…`, Poppins). For URLs of the form `index.php?module=…`, Cloud serves the older **v8** layout (OpenSans, app bar and 32 px buttons with gray borders). This was the “other view” observed on 2026-11-03 (§9), and is not the target for the main UI. Cloud system settings opened from the v9 menu use v8: that is the V09 settings-family reference (OpenSans). Keep it separate from v9.

**Comparison exclusions.** The trial banner at the top (42 px, with a −40 px offset for in-flow page elements), Book Personalized Tour, Quick Start, Share Feedback, the help button, account logo and initials, SaaS Analytics/One View widgets and record-specific text are excluded. Masks do not cover the header, panels, fields, tables or buttons.

**Reference noise.** Two captures of the same state (list after reload, record dialog reopened) differed by 0 pixels. This informed the thresholds in `visual-parity.md` §5.1.

### 13.1. Reference v9 tokens (main work area)

| Role | Value | Cloud element (state) |
|---|---|---|
| Font | Poppins 400/600 (a web font that only includes Latin characters from U+0 to FF…; the “latin-ext” subset is not loaded); 500 is rendered by drawing 400, 700 is rendered by drawing 600 (Chrome does not generate these variants; 600 is considered a bold font); Cyrillic characters are rendered using **Arial**; the default Bootstrap font stack uses 4 after Poppins. | `body`, row links (V03, font probe) |
| Base | 13 / 19.5 px | `body`, cells and buttons |
| Primary | `#3978fe` (primary buttons, menu button, 3 px active-tab line, `#237afe` focus border) | Add, Save, `#main-menu` (V03, V07) |
| Text | `#1c2121` for headings/values, `#212529` for tables, `#2c3e50` for table headers and icons, `#595d5d` for secondary/selected elements, `#7b7f85` for field labels and inactive tabs, `#8e9093` for inactive sections. | V03, V05 |
| Surfaces | `#eff0f2` list page; the selected row `#f9f9fa` + the bottom section `1px #dfe1e6`; a white background with a shadow `0 3px 6px #eee`; the record window `#f8f9fa`, its frame `1px #dee2e6`, the radius 12, and the shadow `0 8px 16px rgb(0 0 0 / .15)`; Details `#f6f7f8`; darkening effect – black color 50 %. | V03, V05 |
| Hover/selection | The `#e7f1ff` list item; the active section `#e7f1ff` with a radius of 4, 0, 0, 4; the active variant `#e7f1ff` with a radius of 4. | V03, V05 |
| Buttons | Primary `#3978fe`, white 13 px, radius 4, height 33.5–36.5; secondary `#f0f1f3` with a frame of the same color, height 36; button icons 39×36; split section – carton 27 px. | V03, V05, V07 |
| Input field | 36 px, frame `1px #dfe1e6`, radius 4, margin 8/16; Select2 35 px, frame `#e5e5e5`; focus — frame `#237afe` + ring `rgb(0 123 255 / .8)` 1.28 px | V07 |
| Value in Details | 40 px block, `#f9f9fa` background, `1px #ebecf0` border, radius 4, 13/15 px | V05 Details |
| Error | The circle with the color `#f85c75` has a diameter of 1.28 px; the text in the color `#d70a2a` is 13 px in size and is placed below the field. A star with the color `#e55907` is mandatory and must be placed before the signature. | V07 error |
| Radii | 4 fields-buttons, 6 blocks and a table, 8 “next” buttons, 12 windows (record, edit, quick creation, confirmation). | All |

### 13.2. Screen layouts by family

| ID | Cloud (1440×1000, without the trial banner) |
|---|---|
| V01 | Selected elements: 42 px for the star (`#ff8e4b`), 13 px for the tabs (`#595d5d`) with a 16 px right margin; plus a 56 px header row containing a 36×36 px menu button (`#3978fe`) and a 19.5/500 px module title (`#1c2121`). On the right, there are 18 px icons (`#2c3e50`) for Search, History, Quick Create, Inbox, Notifications, and Calendar; along with a 100×29 px logo and a 36 px avatar. |
| V02 | The mega menu is 864 px wide (60%), extending from the header top to the bottom of the viewport. Background `#f1f3f6`, shadow `0 0 16px rgb(0 0 0 / .14)`. Its 56 px `#2c3e50` bar includes a 36×36 `#465f79` close button, a 459×36 search field with focus ring and “Personalize” at 14/700. App column 86 px, item 62 px (20 px app-colored icon, 12 px label. Active: white, `0 2px 10px rgb(16 30 54 / .15)` shadow, label weight 700). The white panel has MODULES at 65% (heading 14/700, group 14/700, link 38 px with radius 4) and CONFIGURATION at 35% (group 15/700). The footer is 50 px (gray Add-ons and Settings buttons at 35 px). Search with no matches displays “No exact matches found.” |
| V03 | Without side panels: a toolbar from 52 px to `#eff0f2` (filter 36 px with a white radius of 4 on the left; on the right, there’s an “Add…” button, a switch for changing the view, Sync, settings, pagination 32 px, and margins 12); the table fills the entire width. The header is 50 px 13/700. PROPAGATED items are `#2c3e50` (margins 12 12 8, bottom `1px #f0f1f3`). Lines are 40 px (margins 12). A checkbox and star are present in the first columns. There’s also a link with a name `#1c2121`. An empty list appears as an illustration, along with text and the main button. |
| V05 | The window above the list: x 14, y 20, 1402×940; header 69 px (back to `#3978fe`, module tile 34×34, radius 6, name 20/30 400, star/label/open/link); on the right, secondary buttons 36 px and “⋮”; tabs 52 px (Summary, Details, Touchpoints, Connections, “N More”, Gear); 13 px, margin 12, active — 3 px `#3978fe`); Summary — two columns 933/467 (key fields with 70 px as a card, description, Activity; on the right, widgets); Details — sections on the left 272 px (header 15/500, item 36 px), search field 40 px, blocks — white cards with radius 6, header 15/500 56 px, two columns “Comment 12 px `#7b7f85` on the right — value-pad 40 px”. |
| V06 | The full page can be accessed directly via a URL. The internal layout remains the same: the record header is 69 pixels in width and 136 pixels in height, while the tabs are 52 pixels wide. The URL for accessing the record in the cloud storage system does not change. |
| V07 | Editing opens a second 1402×943 overlay. The 61 px header has “Editing …” at 16.25/600, a 260×36 field search, open-in-new-tab and close controls. Sections are in a 240 px left column. Blocks are white cards with radius 6, shadow `0 2px 4px rgb(0 0 0 / .075)` and a 51 px header at 16/500. Field labels are right-aligned within 170 px, with 317×36 value controls. The footer is 61.5 px, with Save last on the right. The full page has secondary Cancel and Save. Closing with unsaved changes opens a 500 px confirmation with radius 12 (secondary Cancel, primary Ok). Quick Create is an 800 px modal with radius 12, a 68 px header (36 circular tile and 16/700 title), a right-aligned 188 px label, 409×36 field, and View full form + Save in the footer. |
| V08 | Item Details section: A row of parameters (tax region, currency, tax regime, price list) with a width of 91 px and colored `#f6f7f8`; the items list section is within a frame colored `#dee2e6` with a radius of 4 px, and the section title has a width of 52 px and is colored `#fafbfc`; the table header has a height of 13 px. Each item row includes fields for product selection, description, quantity, price, total amount, and net amount; buttons labeled “Add Products or Services Rows” and “Add Section” are also present; the summary section includes labels on the right with a width of 13/700 and value boxes sized 134×38 px and colored `#fafbfc`. |
| V09 | (v8, OpenSans) Header: 54 px “← Back to CRM” + navigation bar: 47 px `#f5f5f5`; Summary tiles: 265×70 (color box: 80×69, number: 22 px, caption: 14/700); Search field: 300 px in center; Catalog: 4 columns, each 360 px; Groups: 16/500; Links: 13 px `#0070d2`.   Internal (Users) layout: Dark navigation bar: 180 px `#263238` with search and accordion; Active item: `#010101`, white, 12 px; On the right, a table with a header: 13/700. |
| V10 | There is no equivalent: ModernUI’s own page structure is based on the V09 family (settings pages with contextual navigation) and the V07 family (forms, blocks). |
| V11 | Calendar: 238 px left panel (personal/team calendars with colors), 54 px toolbar (Today, date range, view, Add) and white grid. Reports: Cloud list, 64 px result row and cards. Wizards are overlays with chevron steps. Dashboard has a view-switching toolbar and cards with radius 12 (§13.13). |
| V12 | 1024×900: The same toolbar with the strip of icons, without any rearrangement; 1920: The layout expands. For Cyrillic text, the Arial font is used. |

### 13.3. Discrepancy register (after prototype 09, ModernUI 0.7.0)

The source for “ModernUI” is the `task visual:compare` pair and table (from the dev environment, with `layout.modules = [Accounts]`); unless otherwise specified, this is the case. The status “V” refers to scenarios related to the cloud; “F” refers to scenarios within the same CRM system but without a specific theme.

| ID | Screen | Cloud | Current ModernUI | Stage | V / F |
|---|---|---|---|---|---|
| D01 | V01 header | 42 + 56 = 98 px, one row | 0.9.0: 42 + 56 = 96 pixels; the line covers 2 pixels of the selected area (just like in the “cloud” effect); one line only; the module’s functionality is related to the toolbar section (§13.7). | 11 | Passed (11) / passed |
| D02 | V03 module rail | None | 0.9.0: None of the work screens are occupied from the moment the first rendering is done; the corresponding space is now available. The calendar views are provided through contextual navigation (§13.7). | 11 | Passed (11) / passed |
| D03 | V03 filter tree | None (view selected from a button) | 0.10.0: Button in the toolbar; original filters/tagging options in the pop-up panel are 288 pixels in size; the table containing x0 values is described in §13.8. | 12 | Passed (12) / passed |
| D04 | All | Poppins, Arial for Cyrillic | Cloud Poppins 400/600, Arial/Arimo for Cyrillic (§13.4) | 10 | Passed (10, `foundation`) / passed |
| D05 | V03 Add | Primary `#3978fe` split button | 0.10.0: The main h34 element; splitting w27 exposes the default “Import” option using the same DOM relationships. | 10, 12 | Passed (12) / passed |
| D06 | V03 table header | 50 px, 13/700, UPPERCASE | 0.10.0: 50 px, 13/700 UPPERCASE. Column search expands separately. | 12 | Passed (12) / passed |
| D07 | V03 row | 40 px | 0.10.0: 40 pixels; the trimming values are cut off together with the full text in the title; the meaningful colors are retained. | 12 | Passed (12) / passed |
| D08 | V07 primary button | `#3978fe` | `#3978fe`, hover `#315dff` (§13.4) | 10 | Passed (10) |
| D09 | V05 record overlay | 14/20/1402×940, radius 12 | Same (prototype): passed. Backdrop and frame match Cloud. | 09 | Passed (geometry) / passed |
| D10 | V05 record header | 69 px, tile 34, title 20/30, secondary buttons 36 | 0.11.0: same dimensions, original module name/image (§13.9) | 13 | Passed / passed |
| D11 | V05 actions | All record actions in the overlay header | Initial actions are performed via the toolbar and the drop-down menu; PDF Maker retains its own buttons, templates, and language settings. | 13 | Passed / passed |
| D12 | V05 tabs | Summary/Details/related records | Complete staff profile card, separate Summary/Details sections, contact information/history; available with extra space for additional details if needed. | 13 | Passed / passed |
| D13 | V05 Details | Sections on the left, field search, 40 px value boxes | 272 px for navigation, 40 px for search; white cards and two columns; only the fields permitted by the CRM system are allowed. | 13 | Passed / passed |
| D14 | V06 direct URL | Same internal layout | The same record帽子, tabs, sections/search, and Summary; additional Open Source actions are described in §13.9. | 13 | Passed (pairs, manual review) / passed |
| D15 | V07 edit overlay | Header 61, sections 240, field 36, footer 61.5 | Overlay 14/20/1402×943, header 61, sections 240, field 36, footer 62, primary action on the right | 14 | Passed V/F, §13.10 |
| D16 | V07 cancel/confirm | Secondary Cancel, 500 px confirmation modal | Secondary cancellation; default bootbox size is 500 pixels, the area above the form is darkened; the primary element is located on the right. | 14 | Passed V/F |
| D17 | V07 Quick Create | 800 px, label 188, field 409, “View full form” | A separate window with dimensions of 800 pixels, a field sized 409×36, an icon for the module, and a link to the full form. | 14 | Passed V/F. Height depends on the original fields. |
| D18 | V07 error | `#f85c75` ring, text below field | The message from the built-in validator appears below the field; the original QTip has been preserved; the system now proceeds to display the error message. | 14 | Passed V/F |
| D19 | V08 line items | §13.2 V08 | A light-colored parameter panel, a white table, visually designed results, and a native popup; functions/columns from the Open Source framework. | 14 | Passed V/F, differences in §13.10 |
| D20 | V02 mega menu | §13.2 V02 | 0.9.0: Geometry, groups, columns, search, “no matches found”, footer – allowed (§13.7) | 11 | Passed (11) / passed |
| D21 | V03 states | Row selection, filter, sort, empty and loading | Cloud-related behaviors have been resolved; the various options for selection, filtering, sorting, and using an empty list, as well as HTTP 500 responses, continue to follow their standard lifecycle (§13.8). | 12 | Passed (12) / passed |
| D22 | V04 inventory lists | Synthetic order, empty list | 0.10.0: The same framework, with separate counters, built-in mass actions, and PDFMaker; a dedicated screen is allocated for section 17. | 12, 17 | Lists passed (12) / passed |
| D23 | V09 directory | §13.2 V09 (v8, OpenSans) | 0.13.0: The “Back to CRM” button is 53 px in size, and the path indicator bar is 47 px wide; tile summaries, search functionality, and a four-column group catalog can all be accessed via the standard settings menu (§13.11). | 15 | Passed V/F |
| D24 | V09 inner page | Dark navigation, 180 px | 0.13.0: Fixed navigation with a width of 180 px using the color `#263238`; the active item is designated by the color `#010101`. Tables, buttons, tabs, fields, and dialog boxes all follow the v8 design guidelines (§13.11). | 15 | Passed V/F |
| D25 | V10 | No direct counterpart. Components from V07/V09 and “Personalize”. | 0.14.0: A single page within the settings framework, sections arranged in logical order, a task area bar, card and field rows, a fixed sidebar; a menu editor within the “Personalize” section; personal preferences set in the same language (§13.12). | 16 | Passed V/F (components. Cloud has no equivalent page). |
| D26 | V11 home | `/view/dashboard?module=Home` – a cloud-related error; its equivalent functionality is provided by the Dashboard (Sales Insights): a bar with options ranging from 52 pixels to 12 radius, along with a title labeled 16.25/600. | 0.15.0: Tabs and “More”/“Add Widget” – toolbar, Gridster widgets – cloud cards (§13.13) | 17 | Passed V (components) / passed |
| D27 | V11 reports/documents/import/mail/popups/notifications | Captured on 2026-11-11: Reports (list, result, conditions, wizard), Import (wizard), Inbox, Recycle Bin, Email Templates, Events and Add Event | 0.15.0: §13.13; Documents, pop-ups, quick creation, and notifications – Stage 10–14 | 17 | Passed V/F. Inbox layout follows the empty state (§13.13). |
| D28 | V12 RU/DE in Cloud | Stage 18: The cloud interface has been reviewed in Russian and German; the original language has been restored. | Cyrillic letters and umlauts use Arial/Poppins; captions and menus have been checked; `visual-acceptance.md` file is in place. | 10, 18 | Passed (18) |
| D29 | V12 768/412/200 % | Cloud does not adapt to narrow screens (§6) | 0.15.0: Special screens are designed to avoid horizontal scrolling and overlapping elements: the calendar panel above the grid (<992 pixels), the page strip displayed in two lines during contextual navigation (768–1100 pixels), and the tabs located below the header (<768 pixels). | 17–20 | Stage 18 visual acceptance passed, including D33. Full F/lifecycle acceptance belongs to stage 20. |
| D30 | Specific to ModernUI | — | The system menu for the theme is represented by an icon in the header bar; “Services and Settings” can be found in the “SETTINGS” column group; to search for a module, use the search field. | 11 | Passed (11) |
| D31 | V02, menu search with no results | Message centered in the entire work area, without empty columns | My own SearchX: text size 18/27, x=23, y≈595, w=811, at a resolution of 1440 × 1000; the system’s internal matching functions are working properly. | 18 | Passed V/F |
| D32 | V09, settings search with no results | Message centered at x=720 at a viewport width of 1440 | It’s a regular grid column; setting it to `100vw` aligns it with the browser’s default settings, including the standard Chrome scrollbar. | 18 | Passed V/F |
| D33 | V12, list below 768 px | Accessible responsive layout with no overlaps | The filter and the module name each occupy separate halves of the line; the module name is no longer displayed below the filter buttons. | 18 | Passed V/F |
| D34 | V05, record title row | Poppins 20/30, stable baseline | The height of the line is now 30 pixels, without the previous bottom margin; the text no longer extends beyond the height of the line or is centered at half a pixel. | 18 | Passed V/F |
| D35 | V11 duplicate search panel | The “Create List” and “Close” functions operate without any overlap; there is no direct cloud-based interface. | The right-side margin in the panel header and a min-height of 0: buttons do not overlap, and the bottom of the panel is within the viewport. This behavior is consistent across both Chrome and Firefox on both desktop and mobile platforms. | 18 | Passed V/F |

Previous design decisions are not carried over to the target version: the fixed dimensions of 42 + 42 pixels, the continuous background strip, the white “Add” button, as well as the darkened background color and dark borders around the fields ([A] §3) remain only in those cases where Stage 10 demonstrates the need for these elements for contrast purposes. Stage 10 resulted in two local exceptions (§13.5: E1 – the focus ring around the keyboard button, E2 – the success message text); in these cases, the darkened background, borders, and Inter design elements were removed.

| ID | Screen | Cloud | ModernUI 0.8.0 | Stage | V / F |
|---|---|---|---|---|---|
| D31 | Elements: buttons, fields, Select2, checkboxes, text rows, menus, tabs, dialog boxes – and their various states. | §13.4 | Match Cloud measurements (`foundation` scenario) | 10 | Passed / passed |
| D32 | v7 notifications, loading indicator, tooltips | Cloud did not show toasts. Tooltips use `title`. | Cloud surface family (§13.4) | 10, 17 | No reference. Styling follows the component family. |

### 13.4. Visual foundation (stage 10, ModernUI 0.8.0)

**State reference.** In addition to §13.1, the following Cloud states were captured (2026-11-07, same Chrome, 1440×1000, EN, Organizations list, organization detail overlay, edit and Quick Create, with a synthetic organization created and deleted). Primary button: hover `#315dff`, pressed returns to `#3978fe`, keyboard focus **has no visible indication**. Secondary `#f0f1f3` and white toolbar buttons do not change on hover or press. Destructive “Yes, delete”: `#f85c75`. Disabled: `opacity .65`. Icon button: 13 px `#212529` icon, `#0065ff` on hover. Row checkbox: 18 px (`#ccc` border, `#595d5d` hover, checked `#2e81ff` with no border). Form checkbox: 20 px, `#d5d7d9` border. Row hover/selection: `#e7f1ff`. Menu: panel without padding, item padding 8/16 (35.5 px high), hover/focus `#eff0f2` with `#1c2121`. Select2: open field `#aaa`, dropdown shadow `0 1px 10px rgb(0 0 0 / .25)`, item padding 6 px, highlight `#5897fb` with white text. Tabs: inactive `#7b7f85`, hover `#1c2121`. Icon badge: radius 4; Window background is set to black (50% opacity); tips are displayed only as the browser’s `title` bar. The application does not show any pop-up notifications when clouds are saved, created, subscribed to, or deleted (notifications in version 7 are designed using a custom UI framework). The numbers used refer to the private `cloud-states.json` file for that specific step, as well as the public `frontend/e2e/foundation-reference.ts` file.

** Implementation. ** values include `frontend/src/styles/_tokens.scss` (fixed) and `ModernUI_Tokens_Model`/`boot/tokens.ts` (configurable: `primary`, `primary-strong`, `primary-hover`, `primary-soft`, `primary-check`, `bg`, `surface`, `font-scale`, `font-family`; density-related parameters); PHP and preview settings use the same `tests/fixtures/tokens.json` value, while the live page display is based on the `foundation` configuration. The component consists of a single set of `frontend/src/styles/_components.scss` elements (primary/secondary buttons, panels, destroy buttons, icons, fields, error indicators, checkboxes, radio buttons, tabs, menus, badges, dialog boxes), which are used by skins for v7 elements as well as by extensions outside the Vue core (`skin/*.scss`) and island components (`settings/editor.scss`). No Bootstrap components, global reset functions, or third-party commercial resources are utilized; any commercial CSS frameworks were not integrated, and all values were directly retrieved from the rendered page.

**Font.** `font-family: Poppins, 'ModernUI Cyrillic', <Bootstrap 4 system stack>` follows Cloud and pins the Cyrillic fallback before the system fonts. Poppins uses the exact Cloud weights, 400 and 600 (latin and latin-ext, `font-display: block`, equivalent here to Cloud’s `auto`). `ModernUI Cyrillic` uses system Arial (`local()`) or, if unavailable, the bundled Arial-compatible Arimo at weights 400 and 700. German ä/ö/ü/ß are in Poppins Latin. `CSS.getPlatformFontsForNode` confirmed Poppins for EN and DE (Poppins SemiBold for bold) and Arial for RU with Poppins for Latin punctuation, matching the reference. Chromium without Arial (fontconfig with DejaVu only) used the Arimo webfont for RU. The `foundation` scenario checked that fonts come only from the CRM serving the module build, with no CDN. Installations that explicitly set `appearance.font = inter | system` keep their choice (`settings.md` §4, stage 10).

**Roles by action (v7 → Cloud).**

| v7 or extension element | Role |
|---|---|
| `.btn-success`, `.btn-primary`, “Add Record” (`[id$=_basicAction_LBL_ADD_RECORD]`, for calendars it’s `…_LBL_ADD_EVENT/_TASK`; in v7, this is `.btn-default`). | Primary `#3978fe` |
| `.btn-default` | Secondary `#f0f1f3` |
| `.btn-default` on the gray list page (action panel, “More”, pagination) | White toolbar button. Icon-only buttons are grouped on a white surface. |
| `.cancelLink`, `.popoverCancel` (red v7 Cancel link) | Secondary button (retains the v7 link, `href` and handlers) |
| `.btn-danger` | Destructive `#f85c75` |
| Record header buttons. Save/Cancel in form, edit overlay and Quick Create footers | 36 / 36.5 px, as in Cloud |
| List checkboxes; checkboxes and radio buttons for form controls (`appearance: none` for the same `input` element). | 18 px / 20 px in Cloud |

Semantic colors (`.label`, `.badge`, counters, `progress-bar-*`, inline colors of rows and extension fields) are not repainted; only their shape is changed (radius of 4, weight of 400).

**Cloud / ModernUI comparison table.** For ModernUI the `foundation` scenario (`task test:foundation`) measures the computed style of the v7 element or island serving each role on an actual screen at 1440×1000, DPR 1. Results are in `.local/e2e-reports/<instance>/foundation.json`. `visual-parity.md` §5.1 requires exact style matches and allows ±2 px in dimensions. Values below are from the development instance in DEV 0.8.0. The clean instance produced the same results (§13.6).

| Role | Cloud | ModernUI | |
|---|---|---|---|
| List page background | `#eff0f2` | `#eff0f2` | = |
| Text | Poppins 13 / 19.5 | Poppins 13 / 19.5 | = |
| Primary button | `#3978fe`, white, 400, radius 4, 33.5 | `#3978fe`, white, 400, radius 4, 34 | = |
| Primary: hover / pressed | `#315dff` / `#3978fe` | `#315dff` / `#3978fe` | = |
| Primary: keyboard focus | None | 2 px `rgba(0,123,255,.8)` ring | Exception E1 |
| Secondary, hover | `#f0f1f3`, `#212529`, unchanged | Same | = |
| Footer Save / Cancel | 36.5, padding 16 | 36.5, padding 16 | = |
| Toolbar button | White, `#1c2121`, radius 4 | Same | = |
| disabled | `opacity .65` | `.65` | = |
| Field | 36, `1px #dfe1e6`, radius 4, padding 16, `#1c2121` | Same | = |
| Field: focus | `#237afe` + `0 0 0 1.28px rgba(0,123,255,.8)` | Same | = |
| Field: error | No border, `0 0 0 1.28px #f85c75` | Same | = |
| Select2: field / open / list / highlighted item | `#e5e5e5` `#444` 35 / `#aaa` / shadow `.25` / `#5897fb` | Same, field 36 | = |
| Form / Details label | `#1c2121` 13 / `#7b7f85` 12 | Same | = |
| Row checkbox: default / hover / checked | 18, `#ccc` / `#595d5d` / `#2e81ff` | Same | = |
| Form checkbox | 20, `#d5d7d9` | 20, `#d5d7d9` (overrides the v7 inline 15 px) | = |
| Table header | 13 / 700, UPPERCASE, `#2c3e50`, `#f0f1f3` line | Same (height and second v7 row: D06) | = |
| Row: hover / selected, record title link | `#e7f1ff` / `#e7f1ff`, `#1c2121` | Same | = |
| Menu: panel / item / hover | White, `1px rgba(0,0,0,.15)`, radius of 4, shadow effect without padding / 8·16 `#212529` / `#eff0f2` `#1c2121` | Same | = |
| Tabs: active / inactive / hover | `#1c2121` 400 / `#7b7f85` / `#1c2121` | Same | = |
| Dialog: frame / footer / backdrop | Radius 12, shadow `0 0 16px .2` / white, `#f0f1f3` line / black 50% | Same | = |
| Form block | White, radius 6, `0 2px 4px .075`, no border | Same | = |
| v7 notification | (Absent in Cloud) | White card, radius 6, shadow `.25`, status stripe | Surface family |
| Loading indicator / empty list | (No measurement) | White card, radius 6 / `#595d5d` Poppins | Family |
| ModernUI editor: Save / secondary action / field / tab | Roles defined above | `#3978fe` 400 / `#f0f1f3` / `#dfe1e6` / `#1c2121` + 3 px `#3978fe` | = |

**Density.** `standard` uses Cloud dimensions (field 36, row 40, button 34, menu 36). `compact` and `comfortable` are project-defined: field 30 / 40, row 40 / 48. The `compact` row stays at least 40 px high because of the v7 row actions block (23 px with padding 8), as checked on the list. Reducing it belongs to stage 12. At **200%** (720 CSS px), list, form and editor have no horizontal page scrolling.

**Geometry against the standard** (`task visual:pairs`/`visual:compare`, development instance, `layout.modules = [Accounts]`): There are 47 values within the tolerance range, and 21 outside it. In version 0.7.0, there were 33 such cases out of 36. Values that are outside the tolerance include: the structure of the header (126 px – D01), the beginning and header of the table, the row with margins (D03, D06, D07); the “Add” button (D05); the record and edit windows (D10–D15). Additionally, there are artifacts related to element comparison, such as “`favorites`” – the background of the inner panel, the radius of the record window’s cloud area affects `.modal-body`, the first `h4` in the window is the record title, and the first field in the edit window is the focus.

### 13.5. Exceptions and contrast (stage 10)

Rule: The cloud value should be set by default; an exception is only made for local clouds, which require both measurement data and a reason for the change. In such cases, the entire interface does not need to be dimmed.

| ID | Element | Cloud | Contrast | Decision |
|---|---|---|---|---|
| E1 | Keyboard focus on buttons, links, tabs, menu items and checkboxes | No visible indicator | — | **Exception.** A 2 px `rgba(0,123,255,.8)` ring, using the Cloud field focus color, appears only for `:focus-visible`. Mouse interaction and the reference screenshots are unaffected. |
| E2 | Success text (notifications, `mu-text-success`) | No text reference. Dot/stripe `#43b576` (2.59:1). | `#1d7a43` 5.36:1 | **Exception** for text only. The stripe uses Cloud `#43b576`. |
| E3 | Button fill with a custom primary color | — | Use the color itself at ≥ 3.9:1. Otherwise darken to ≥ 4.5:1. | This rule applies only to the color of the administrator; for `#3978fe`, it refers to the value of the “cloud” color. |
| — | White primary-button text | `#3978fe` | 3.97:1 | As in Cloud (D08 closed: the darkening to `#315dff` used in 01–09 was removed) |
| — | Details field labels, inactive tabs | `#7b7f85` | 4.03:1 (3.83 on `#f9f9fa`) | As in Cloud |
| — | Muted text, placeholders | `#8e9093` | 3.20:1 | As in Cloud |
| — | Field / row checkbox / form checkbox border | `#dfe1e6` / `#ccc` / `#d5d7d9` | 1.31 / 1.61 / 1.44 | As in Cloud. Field focus: `#237afe` at 3.97:1 plus a ring. |
| — | Required-field asterisk | `#e55907` | 3.64:1 | As in Cloud (label alongside) |
| — | Select2 item highlight | `#5897fb`, white | 2.90:1 | As in Cloud (hover/keyboard state) |
| — | “Yes, delete” (`.btn-danger`) | `#f85c75`, white | 3.10:1 | As in Cloud |
| — | Error text below field | `#d70a2a` | 5.29:1 | As in Cloud |

Values from v7 or extensions that had to be disabled using `!important` (without altering the DOM): `.fieldValue .value a { #1155cc !important }` in the v7 skin for list links; `select2-bootstrap.css` from the assembly with the modified core (`#337ab7 !important` for highlighting); the inline `width/height: 15px` specification in `uitypes/Boolean.tpl`; and the error status displayed by the validator, which overlapped the field’s validation rules.

### 13.6. Foundation checks on the test instances

The `foundation` scenario used ZIP 0.8.0 on the development instance in DEV and PACKAGE (customized core, RU) and on clean `c81` (PHP 8.1 at the site root) and `c85` (PHP 8.5 under `/vtigercrm/`) with the core UI in EN. Computed styles for all 50 roles matched across development, `c81` and `c85` and matched Cloud except for §13.5. Fonts were Poppins / Arial on both. Field heights across densities were 30/36/40 px and row heights 40/40/48 px. At 200% zoom there was no horizontal overflow. The ModernUI editor used Poppins without overflow in RU/EN/DE. The same code overrides the development build’s `!important` declarations and gives the same result on stock 8.4.0.

### 13.7. Cloud-style header and navigation (stage 11, ModernUI 0.9.0)

It closes D01, D02 (the module rail), D20, and D30 in the navigation area; the references are V01 (the “Organizations” list header) and V02 (the menu when opened, with no search results) from the 09 phase. Additionally, 2026-11-07 has been added to include measurements related to the global search function, as well as the user menu and the long menu (also available in private mode). The composition of the cloud interface has been replicated in structure; however, SaaS-related elements such as “Tour”, “Quick Start”, “History”, “Cloud Notifications”, the “Add-ons” section from the cloud store, and “Powered by” have not been included.

**Header (V01).** The 42 px favorites bar and **one** 56 px main row (40–96, overlapping the favorites bar by 2 px as in Cloud) replace the second v7 row (42 px). Left: 36 × 36 `#3978fe` menu button at x 24 and the 19.5/500 `#1c2121` module title at x 68, vertically centered. Right: global search (34 px button expanding to a 500 × 36 field with Cloud's `0 0 0 1.92px rgba(0,123,255,.8)` focus ring), then core and extension icons in v7 order (36 × 36, 18 px `#2c3e50` line icons. The core uses Lucide in place of Font Awesome glyphs, while extensions retain their own icons), the system theme menu, 1 × 24 divider, CRM logo (labels beneath it are part of the logo and stay visible), another divider, and a round 36 px initials avatar at x 1369. V7 breadcrumbs after the module title (filter, record, “Editing”) are not repeated because the screen already shows them. Settings pages keep breadcrumbs for section navigation until stage 15. The v7 user menu becomes a Cloud-style 260 px panel with radius 6, `0 1px 10px .25` shadow, centered user identity and 36 px items.

**Page toolbar.** The right side of the native v7 module heading (`#appnav`) contains the primary “Add…” button, white 36 px Import and Edit buttons and any actions extensions insert there. These actions sit on the right of a 52 px toolbar below the header, on the page background (`#eff0f2`, like Cloud’s `.vds-bodyfixedheader`). The left side contains contextual page navigation (below) and, from stage 12, list controls. Modules without actions have no toolbar and reserve no space (edit form, home, mail and Settings without buttons).

**No permanent module bar.** The v7 module bar (`#modnavigator`, which displays a list of application modules) is hidden on all work screens—including lists, records, forms, calendars, reports, and documents—taking up the following space: the sidebar in list views (starting at x = 0), the content areas of records and forms (15 px), the `#overlayPageContent` window, and the footer area of report pages (without any padding, i.e., 42 px). Modules are still available in the mega-menu and in the currently selected view. The functionality that the module bar used to provide outside the main menu is now incorporated into the **contextual navigation** system (for example, the toggle button for changing the cloud visualization style: a white circle with a radius of 6 pixels; the current color is `#e7f1ff`). For the calendar, options like “My Calendar”, “Public Calendar”, and “List” are still available, along with the same links and using the v7 design; links to additional extensions that are not listed in the main menu are also present in the contextual navigation. The module bar with the extension button remains visible on the page. The “Settings” and “My Settings” navigation options are not affected by this change and remain intact.

**Mega menu (V02).** An 864 px panel (60%, minimum 720) extends from the top of the main header row to the viewport bottom. Its background is `#f1f3f6` with a `0 0 16px .14` shadow. The page is not dimmed and favorites remain accessible. The 56 px `#2c3e50` top bar contains a 36 × 36 `#465f79` Close button on the left, a 459 × 36 search box and “Personalize »” on the right (personal theme preferences). The 86 px applications column has 62 px items, 20 px application-colored icons and 12 px labels. The active item is white with a 4 px accent stripe on the left and `0 2px 10px rgba(16,30,54,.15)` shadow. The white panel allocates 65% to MODULES (14/700 heading, 38 px high with a rule), with 14/700 section labels and 216 px columns (38 px item, 14 icon, 13 px text, `#e7f1ff` current item). Overflow continues in the next column and then scrolls. CONFIGURATION (35%) holds Service and Settings at 15/700 (theme system section) and More (v7 links outside the theme menu). The 50 px footer offers Extension Store if present in v7 and CRM Settings (Preferences for non-admins). Search matches label, section and system name and shows one column with each module’s section and matching settings items. The centered no-matches text is 18 px `#595d5d`. At ≤ 768 px the menu fills the screen and sections become accordions, as in stage 06.

**Selected items.** The border is `#f9f9fa`, with a padding of 24. The star symbol is 15 px wide, `#ff8e4b`. There are options like “Add/Remove” and “Set Selected”. The text links have a width of 14 px, `#595d5d`; they can be up to 160 px in length. A separator of `1px #ebebee` is used after each link. The page module is `#3978fe`, and the indentation is `#0065ff`. Items that don’t fit will first be compressed to just a few characters with a space between them (the full description appears in the pop-up prompt). Then, the border is scrolled along with the page. In the compact mode, only icons are displayed. Empty spaces are filled with prompts.

**Narrow screens.** At 768–1023 the same row contains icons, a search button and the logo. Below 768 the v7 header is a single row with the menu, logo and labels, plus the native action and search toggles, which expand below it. The module name moves to the toolbar. Module actions sit behind v7’s ⋮ button or appear as icons in Calendar. Calendar views have a separate 44 px row. The same layout applies at 200% zoom (720 CSS px), without horizontal scrolling.

** “Cloud / ModernUI” table: ** (`task visual:pairs` + `visual:compare`; development version: DEV 0.9.0; combinations: 1440 × 1000; permissions: `visual-parity.md` § 5.1; the “cloud” option comes with a trial period).

| Element | Cloud | ModernUI | |
|---|---|---|---|
| Header (favorites bar + main row) | y 0, 96 | 0, 96 | = |
| Favorites | 42, `#f9f9fa`. Star x 34 `#ff8e4b`. Item x 60.8, 21 px, `#595d5d`. | 42, `#f9f9fa`; 33.5; 61, 21, `#595d5d` | = |
| Main row | y 40, 56, 1440, white, `0 3px 6px #eee` | Same | = |
| Menu button | 24/50, 36 × 36, `#3978fe`, radius 4 | Same | = |
| Title | x 68, y 56.3, 19.5/500 `#1c2121` | Same | = |
| Search (button) | y 51.5, 34 | 50, 34 | = |
| Avatar | 1369/50, 36 × 36, 50 % | Same | = |
| Toolbar | y 96, 52, `#eff0f2`. Add y 105.3 `#3978fe`. | 96, 52, `#eff0f2`; 104 `#3978fe` | = |
| Mega menu | 0/40, 864, `#f1f3f6`, shadow `.14` | Same | = |
| Menu bar / close / search | 56 `#2c3e50` / 24·50 36 × 36 `#465f79` r 4 / 84·50 459 × 36 white r 4 13 px | Same | = |
| Apps / item / active state | 86.4 / 62 / white, `4px #3978fe`, shadow | 86 / 62 / same | = |
| “MODULES” / subheading / module | 94.4·97 499 × 38, 14 px; color: `#f0f1f3`; padding: 8 0 8 20 / y 151 21 px 14 px; dimensions: 102·176 216 × 38; radius: 4 13 px | Same | = |
| “CONFIGURATION” / group | 594.6·97 269 × 38, padding 8 0 8 27 / y 151 15 px | Same | = |
| Footer / button | 864 × 50 white / x 20, 35 px `#f0f1f3` | Same | = |

Remaining differences: the theme uses Lucide for action icons because Cloud's icon font is proprietary. Which icons appear depends on core and extension actions in this CRM. Logo and initials belong to the installation and are excluded from comparison. Cloud's menu does not contain “Service and settings.” The theme keeps that system section (standard view and preferences) and settings cannot hide it. Cyrillic labels use Arial (§13.4). Stage 13 moved record actions into the overlay header. §13.9 describes extra module actions on direct Open Source pages. The full form belongs to stage 14.

<a id="standard-header-menu"></a>

#### System menu in the standard v7 header (1.2.0)

Place one monitor icon immediately before the signed-in user’s profile in the stock v7 global actions bar. When Tasks is available the order is Tasks, ModernUI, Profile. Match the native action icons’ padding, color and border. Keep the trigger’s localized accessible name, tooltip and expanded state. Enter or Space opens it. Escape closes it and returns focus to the trigger.

Use the profile list item in `#navbar > ul.navbar-nav` as the insertion point. The company logo has its own responsive column. At 767 CSS px and below, the actions grid reveals the same icon. The popup opens below it, fits inside the viewport and can scroll on a short screen. Its action labels use the stock text color on white and show an outline on keyboard focus. Opening it must keep the profile in place. Verify both sides of the mobile breakpoint and Settings at 1920 × 1080. [Script delivery and recovery](architecture.md#standard-header-entry).

The visual reference for this control is the stock v7 header on the same installation. The modern header supplies the destinations and their order. Record that difference from the Cloud reference in the visual results. [Return states and destinations](settings.md#standard-view-return) · [Acceptance matrix](verification.md#list-locale-header-acceptance).

### 13.8. Cloud-style lists (stage 12)

The cloud pattern V03–V04 was captured using Chrome/Playwriter at a resolution of 1440 × 1000: the toolbar has dimensions of y96/h52, the filter settings are x24/y104/h36, the table layout is x0/y148/w1440, the header height is 50 px, the row height is 40 px, the “Add” button has a height of h34, and the second half of the element occupies space from h34 to w27. The display panel has dimensions of x24/y148/w288, and the search field occupies space from x48/y206/w240/h36. The title of the panel is 16.25/500 in size, the group labels are 14/500 in size, and the filter rows are 40 px in height. In this capture, the trial banner is not present; previous versions that included a banner will be adjusted separately. The pairs of measurements and the named dimensions for this step are defined in the file `dev/visual/lists.json`; the current implementation is not intended to serve as a standard.

The list occupies the entire working width. There is no permanent filter tree; the main panel is opened from the left side of the toolbar. Searching by column is enabled via a separate button, so the regular header only takes up one row. The table maintains column widths of 32/40/48, headings are displayed in 13/700 font sizes, and status indicators for rows, along with a standard horizontal scroll bar, are included within the container. Long values are visually truncated; the full text remains in the DOM and the title field. Selecting multiple entries allows for bulk operations, and pagination is still located on the right side. On narrow screens, the controls occupy several columns without extending beyond the window’s width.

In patch 0.10.1, the entire list panel, including its background, is positioned below the global profile menu. On screens with resolutions of 768–1100 pixels, the module buttons are placed in the top row of the panel, while the pagination controls are located in the second row; it is not allowed to center the buttons vertically in either row. The page transition window retains the standard layout parameters: a width of 240 pixels, margins of 16 pixels, a field and button with a height of 36 pixels, and a spacing of 8 pixels. This design is achieved using common component styling elements. The table container utilizes native scroll bars, and the additional perfectScrollbar scroll bars are only visible within this container. The plugin itself, as well as the scroll events and floatThead functionality, continue to work as before.

Instance-specific counters use neutral cards with a 12 px label, 20/600 number and a left stripe in the original color. Values and navigation are retained. The adaptation uses the observed structure without relying on particular filters. Colored rows retain the extension’s semantic colors. PDFMaker uses shared buttons and a dialog while retaining control of its actions and permissions.

Intentional differences: The width of text columns and buttons depends on fields, language, and data; the functions of the Open Source version (quick view, selected items, menu) are retained in the original general cell. Column search, column customization, and bulk actions are features of the Open Source version; missing SaaS functionalities are not simulated. Additional scroll bars are used to move the table down; their values are verified against those of version v7. The filter panel is limited by the height of the window, although the cloud panel, when collapsed, extends below it. An empty list uses a generic gray background, a centered default message, and a neutral icon from the available icon set. The commercial cloud illustration is not included. The original links for creation/import and the column customization menu are still available even when no data is displayed.

Loading: The cloud displays the skeleton of the rows, along with an indicator at the top (separate image V03-loading). The Open Source implementation uses the general `app.helper.showProgress` function to control this loading process; the theme retains this workflow and the designed indicator, which have been tested in the `foundation` framework. This functionality is not replaced by the alternative table-loading model. In the event of an HTTP 500 error, the default PJAX mechanism repeats the request using a full navigation path; the theme preserves this recovery mechanism and the subsequent sorting process. The rows and parameters displayed during loading are identical to those in the theme-less mode. This represents a difference in the loading behavior, rather than an unfinished or incomplete sidebar component.

<a id="shared-list-create"></a>

#### Alignment of the shared Create/Import button (1.2.0)

In 1.1.1, the [v7 list adapter](../frontend/src/adapters/v7/lists.ts) adds the arrow when it finds both native Create and Import actions in a supported list. The [list skin](../frontend/src/skin/_cloud-lists.scss) fixes the arrow at 34 CSS px. The Create button grows with density and text size. On Quotes at Comfortable/100% the heights measured 38 and 34 CSS px. At Standard/125% they measured 38.38 and 34 CSS px.

In 1.2.0 the arrow stretches to the natural height of its flex row. Both halves share their top and bottom edges to within 1 CSS px across the supported densities and theme text sizes. Apply the rule wherever the adapter renders the pair. The arrow keeps its own hit target and opens native Import. The main action creates a record in the current module. A list offering Create alone keeps its single action. A view without Create keeps its native toolbar. The [test matrix](verification.md#list-locale-header-acceptance) uses Quotes and Accounts for detailed geometry and checks other views according to the controls their profiles receive.

### 13.9. Record detail V05–V06 (stage 13)

The interface on top of the list uses the dimensions of the cloud reference `V05-account-summary`: a window of 1440×1000 → x=14, y=20, 1402×940, with a radius of 12; the header has dimensions of 69 px, the tabs are 52 px, the name is 20 px wide, and the icon is 34 px in size. The location of actions is determined by CRM: the links `DETAILVIEWBASIC` are buttons in the header, while `DETAILVIEW` is listed under “More”. Starting from version 1.0.1, all buttons in `DETAILVIEWBASIC` (including those for cores and extensions) become secondary buttons in the header, each at 36 px in size, all on one line with PDF and “ⓘ ⋮ ↗” (16 px tall). Buttons that don’t fit next to the name (which can span up to 240 px or 40% of the screen width) are folded from the end into a “⋮” icon. There are also buttons for “Subscribe”, “More”, and previous/next entries. When the “⋮” button is clicked, the header buttons remain in their original positions, and the name doesn’t shift. Key fields and tags are displayed using a separate “ⓘ” context button, both on the window and on the main page. The header grows downward, but the buttons don’t shift position. Tags are located outside of the `.detailview-header` area but are still considered part of the panel (1.1.1): the default options “✕”, “Add Tag”, and “N more”, their respective windows, and the pop-up tag editor do not cause the panel to close. Pressing the Escape key while within a tag only closes that tag; clicking anywhere else on the screen closes the entire panel. The tab layout is derived from the CRM system; additional tabs that exceed the default width are available in the menu, including the default “More” tab.

Summary: The actual key fields are displayed at the top, the event/comments area is on the left, and default widgets are located on the right (in a 2:1 ratio); on a narrow screen, there is only one column. For the “Details” section (`V05-account-details`): the section navigation has a width of 272 px, the search field is 40 px high, the white cards have a radius of 6 px, the section title is 56 px in height and 15 px in width, there are two fields per row, the labels are 12 px in size, and the value display areas are 40 px wide. The search function does not reveal fields that are hidden by the CRM system. The fields and actions associated with extensions are preserved, and long values are displayed accordingly.

The related tabs and history feature use real data, native formats, and lists. The differences compared to the cloud version are as follows: the selection of fieldstabs and widgets is determined by open-source components; Analytics/AI features, the cloud-based composer, and the absence of certain metrics are not replaced by decorative elements. An empty relationship table contains the original CRM text and available actions. The names of modules, the list of fields, and the lengths of localized labels are not fixed standard sizes.

The first empty contact page, without any filters: a message in the center, a neutral icon from the FontAwesome library, and the original buttons for creating/editing contacts. The commercial illustration is not included. The default search results retain the original filters. The timeline displays small markers and gray cards representing actual events; the list of event types remains open-source. An active tab that has overflowed is indicated by a highlighted button on the overflow bar.

The image contract is specified in the file `dev/visual/records-states.json`: it includes summaries, details, documentation, updates, as well as direct access to the detailed information for each state. For the first four states, 58 comparisons of size, coordinates, and style are performed for each of the three PACKAGE instances—ensuring that no missing references exist. All five pairs of comparisons were reviewed manually. The navigation policies and restrictions regarding the embedded card are described in `architecture.md` §7.10.

The direct view uses the same internal components, fields, and tabs. The open-source version additionally displays the “Add,” “Import,” and “Configure” actions for the record (tags starting from 1.0.1 are shown under “ⓘ”, just like in the window). These are functional CRM elements that are not included in the selected direct cloud view; they have been preserved. Therefore, the absolute vertical position of the content in the direct page is not considered equal to that of the cloud view and is not included in the 58 automatic comparisons. The set of available actions is checked separately compared to version v7.

Forms continue to follow contract 09. §13.10 describes their composition.

### 13.10. Create, edit and inventory V07–V08 (stage 14)

The sample was re-measured in Chrome: the main window has dimensions of x=14, y=20, with a resolution of 1402×943 pixels (against a native resolution of 1440×1000 pixels). The header bar is 61 pixels high, the section headings are 16.25/600 pixels in size, and the navigation bars are 240 pixels wide. The background color is `#f6f7f8`; white buttons have a radius of 6 pixels and a shadow effect with parameters `0 2 4 / 7.5 %`. The section headings are 51 pixels high and 16/500 pixels in size. The original label/value pairs are arranged in two columns, with each field being 36 pixels wide. The footer is 62 pixels high; the primary action button is on the right, while the cancel button is secondary. The content can be scrolled, but both the header and footer remain in place, whether the interface is in the normal layout or in the “inventory” mode with an additional outer frame. The normal layout starts below the module’s main action bar (52 pixels after the header), so it does not cover the installation instructions or other secondary buttons.

Quick Create is compared to a separate cloud window: it has a width of 800 px, a height of 28 px, a radius of 12 px, and a header of 68 px with a module icon. The field size is 409×36, the bottom area is 62 px, and there’s a link to the full form on the left. The height depends on the set of input fields. On smaller widths, the window shrinks; fields and lower actions are still accessible. Messages from the native validator are displayed below the fields (13 px, error color). The search filter is cleared before checking. The confirmation window for cancellations is 500 px wide, with a height of 28 px and a radius of 12 px. The actions are secondary/primary.

Inventory uses an open-source table and calculation system. Tax/currency settings are displayed on a light-colored panel, while the data rows are shown on a white background; the final values are presented in separate fields. The long table can be scrolled within the form, while pop-up windows and Select2 components remain above it. Additional columns for product details, shipping options, tax settings, and actions are not added merely for decorative purposes—the specific features and layout are determined by the CRM system in use. The native reference pop-up retains the open-source search, selection, and additional action functionality; its size is determined by the structure of its data table, not by the width of the inline dropdown menu.

The `dev/visual/forms.json` contract pair includes functions for creating, editing, handling mandatory field errors, quick creation, confirmation of cancellations, and managing the inventory system. Similar elements in the interface, fields, and actions are compared; the number/order of fields, labels, card heights, and the layout of the inventory columns depend on the data provided and are not considered fixed geometric elements. The functional validation process separately compares the user input, the server-generated response, and the result obtained when using the same CRM system in normal mode, including its server-side calculation of totals. Additionally, the original prompts for inventory parameters, the confirmation button, and the qtip validation tool are preserved alongside the cloud-based components. These elements do not replace the fixed error messages displayed below the relevant fields.

The outer container of the form uses `overflow: clip` to ensure that the empty placeholder for the native modal does not cause a secondary scroll bar to appear or shift other fixed elements within the window. Only the `.editViewContents` section allows users to select and navigate to specific error messages; the general `scrollIntoView` method might move even the outer `overflow:hidden` layer and cut off the fixed header. When the user reaches the end of the content area, the last section is still selected, even if its short content cannot be scrolled to the top. The summary section without a title is not considered an active section and therefore is not included in the navigation menu.

### 13.11. System settings V09 (stage 15)

The reference setup consists of the cloud system settings (layout v8), which were reviewed again by 2026-11-08 in Chrome on 1440×1000: Home, Users, Roles, Profiles, Layouts & Fields (with the selected module), Picklist Field Values, Workflows, Module Manager, search options with and without exact matches, and the dialog box for adding list values. This version differs from the regular user interface in terms of its font: Open Sans 13/18.2 (only the regular style is used; the bold variant is generated synthetically), white background colors, accent colors `#448aff` (for main buttons, dialog headers, and current switches), and link styles `#0070d2`.

| Part | Cloud (1440×1000) | ModernUI 0.13.0 |
|---|---|---|
| Header | 53 px row with “← Back to CRM” in 20 px Poppins `#0070d2` at x 28 and an avatar on the right, without favorites or the menu button | Same row. The link returns to the tab’s last visited CRM page or home. The right side retains CRM and extension icons, the theme system menu, the installation’s logo and the user. |
| Breadcrumb bar | 47 px of `#f5f5f5` below the text “HOME”: 16/500 characters in bold; `›` symbol: 10 px; group and page elements: 12 px each; right-side page actions: white buttons, 32 px in size, within a `#ccc` frame with a radius of 2. | The default title bar for the v7 settings module (`.module-action-bar`) is of these dimensions; the path and actions associated with `#appnav` remain the same nodes as before. |
| Home | Tiles: 265×70. The colored square is 80 px in size, with a border of 24 px. The text label is 14/700. Options include x 15/375/735/1095. Search options: 300×32 with x 480, y 197. The catalog is organized in four columns wide. Group number: 16/500. Link size: 13 px. Gap between elements: 26 px. “No matches found” appears when the search is empty. | The default settings menu (with all allowed options, including extensions) is arranged in a catalog. The panels represent the default summary of users, processors, and modules, without any cloud-based storage limits. Searching for settings in version 7 is also available. The v7 pinned icons are presented as compact cards after the catalog. |
| Inner-page navigation | 180 px `#263238`, fixed in place; search pattern is 164×30 with a margin of 8; a group of 13 px white elements with a margin of 10; a 13 px stripe; dots with a size of 12 px and margins of 8, 30, 8, 38; currently using `#010101`. | The same applies to the standard accordion v7; below 992 pixels, the navigation menu is hidden, just like in v7 (it directs the user back to the main page). |
| Content | Tables: headers 13/700 `#212121`, rows 13 px, columns `#eee`, frames `#ddd`; tabs: text `#666`, current options 700 `#333`, and lines 2 px `#212121` under the relevant entries; “Add …” buttons within the pages – blue outlines. | The same rules apply to tables, tabs, fields, and buttons; the role hierarchy is represented by a green outline (`#3cb878`), while the roles themselves are indicated by a blue contour line. The field editor panel consists of a card with a header in the color `#f3f3f3`, displaying “⠿ Field * (Type)”. |
| Dialogs | Width follows content. Dialogs open near the top, with a 55 px `#448aff` header, white 20/500 title and centered actions in a `#f9f9f9` footer. | Applies to native settings dialogs (Bootstrap and Bootbox). ModernUI record, form and Quick Create dialogs are unaffected. |

The capabilities of Open Source are not tailored to work specifically with the cloud: cloud-based SaaS features such as limits, storage, Webhooks, and approvals are not included; the search bar for user lists, the action buttons from version v7, the Bootstrap Switches, the color-coded value displays for lists, and the label pins all remain. The ModernUI custom page receives a framework for customization, but not the fonts or content styling from the relevant component library; its editor is revised during stage 16 and tested by the team responsible for stage 10.

The significance of these accents lies in the `settings-primary` and `settings-link` tokens from the token table: by default, they represent the cloud-based font version; when a custom primary font is selected, these tokens denote its darker, more saturated variant. The font used is `--mu-font-cloud`, which on configuration pages matches the Open Sans font stack unless a cloud-based font is explicitly chosen. The Inter font and the system font defined by the theme settings are also retained in this process.

The contract pair is `dev/visual/settings.json`: it consists of 11 states – the main state, search with/without matches, seven internal pages, and a dialog box. The framework and its components are compared; the number of items, the language, the data, and the length of labels differ and are not considered as geometric properties. In the dev environment and two clean examples, there are 266 valid values within the allowed range, 0 outside the range, and 0 when no standard is provided. The images have been reviewed; based on them, the field cards, columns, tabs, and the value list tables have been corrected.

### 13.12. ModernUI page and personal preferences V10 (stage 16)

Cloud has no directly equivalent administration page for this module. The ModernUI page has its own composition. Its frame follows Cloud settings family V09 (stage 15: 53 px “Back to CRM” row, 47 px breadcrumb bar, 180 px dark navigation and Open Sans for the frame). Its content uses stage 10 work-area components (Poppins, Arial/Arimo for Cyrillic, theme primary color). The menu draws on Cloud's native editor, the v9 mega-menu “Personalize” dialog (favorite tiles, app column, module tiles with handles and “+ Customize”). The Cloud references were inspected on 2026-11-09 in the user's Chrome at 1440 × 1000: Configuration Editor and Customer Portal (v8 settings forms with left labels and fixed footer), My Preferences, record edit overlay, record tabs, list toolbar with view switcher, unsaved-change confirmation, “Personalize” and its “Add modules to …” panel. Nothing was saved in Cloud.

| Part | Cloud component serving the same role | ModernUI 0.14.0 |
|---|---|---|
| Heading | v8 settings page title: 16/500 at x 196, y 112 | One server-side page header at the same coordinates; on the right, the saved state of the theme (“Pilot: …· is enabled for you”), “My Preferences,” and the selected language (these are saved immediately, while the draft remains unchanged). |
| Sections | Record tabs are 13 px. Inactive `#7b7f85`, active `#1c2121` with a 3 px primary line, in a 52 px bar. | Activation, Appearance, Menu, Users and Roles, Compatibility and Settings Transfer. Maintenance sits separately on the right. A dot marks unsaved changes in a section. |
| Scope | A list panel with dimensions of 52 pixels in `#eff0f2` color, containing a white selection button measuring 36 pixels in diameter and having a radius of 4 pixels. | “Settings for: [All Users ▾]” along with an explanation for any changes made; the selection panel includes “All Users”, roles with search functionality, and options to mark a role as “My Profile” or “Only for Me” – the latter linking to personal preferences; on a role profile, there’s also a checkbox for sub-roles. The fact that only general settings are available in a role profile indicates that these settings apply to all users associated with that role. |
| Fields | Edit window cards: white, radius 6; shadow: `0 2px 4px rgb(0 0 0/.075)`; title: 16/500, 51 px; subtitle: 13 px, `#1c2121`, on the right; text field: 317 × 36 px. | The same cards and fields for “signature” and “field”; beneath the field, there is a line indicating the source: in general settings, it reads “Changed. Restore to default (…)”; in role profile settings, it may say “Inherited from general settings: …” or “Use this specific role value · Restore the general setting (…)”. Changing the inherited value makes it become the unique value for that role, without the need for a separate checkbox. |
| Footer | Edit overlay footer 61.5 px. Save 36.5 px on the right. | The footer area located below the window shows the following status: “{area}: N unsaved changes”, “{area}: Reset ‘{section}’”, “Cancel”, “Save”. |
| Preview | — | Draft tokens update the entire page immediately. A compact 320 px preview card on the right stays visible as the form scrolls and contains a header, tabs, buttons, a field and choice rows. Below 1100 px it moves above the form. |
| Menu | Personalize has a `#f1f3f6` applications column with 40 px items. The active item is white with a 4 px stripe and shadow. Tiles are 36 px, `#f9f9fa`, radius 4. “+ Customize” is 32 px with 12 px text. The module picker has a `#dee2e6` border, radius 4 and checkbox tiles. | The group column supports drag and Alt+↑/↓ and includes Unplaced and Hidden. Group tiles on the right have a drag handle, icon, label and hidden/missing from this CRM/view markers. Hover offers hide, edit and Move up/down/to group. A tile can be dragged onto a group on the left. Search covers all groups. “+ Add modules” opens a searchable catalog with checkboxes. Empty groups explain that they do not appear in the menu. Menu preview opens separately in RU/EN/DE. |
| Dialogs | 500 px confirmation, radius 12, secondary Cancel, primary OK | Confirmation dialogs instead of `window.confirm`; the option area for the draft has been changed to “Stay / Don’t save / Save and continue”; there is a conflict in options: “Overwrite with my changes” is placed separately on the left, while “Load current version” is the main option; finally, “Apply my changes to the current version” has been added. |
| Maintenance | — (module page, outside everyday field editing) | Module status, immediate server switches, recovery mode, and browser checks – all rely on the same server-side components that function without JavaScript; these features are not available in the regular sections. |
| Personal preferences | My Preferences (v8) and Personalize favorites: 160 × 36 `#f9f9fa` tiles, `#ff8e4b` star, 14 px Favourites label. | A full page titled “My interface preferences”. Its opening row shows status and explains that changes affect only this user’s interface, leaving CRM data, permissions, language and formats intact. Cards cover Language, Appearance (each value indicates the administrator setting or the user’s override), Menu and favorites (160 × 36 tiles, drag, Alt+arrows, Delete) and View (standard view). Uses the same footer. |

Component pairs (`dev/visual/modernui.json`, 8 states) use a Cloud sample with the same role for each ModernUI state. Only frame and heading coordinates are compared. Other checks use dimensions and computed styles. The stage 10 active tab line uses a 3 px inset shadow. Cloud uses a 3 px bottom border of the same thickness and color, checked by `foundation`. The overall layout is assessed at 1440/1024/768/412 and 200% zoom in RU/EN/DE. No equivalent full Cloud page exists to use as a pixel-for-pixel reference.

### 13.13. Other screens and extensions for V11–V12 (Stage 17, ModernUI 0.15.0)

Cloud samples were taken by 2026-11-11 using a Chrome user’s account (Playwriter, its own tab, 1440 × 1000, English interface of the cloud, images of the background tab – CDP with focus emulation): Calendar (week, month, day, Add Event window), Reports (list, result, “Show Conditions”, Add Report window), Import (New Import window), Dashboard (Sales Insights), Recycle Bin, Email Templates, Inbox, Actions, Events, Find Duplicates. Nothing was saved. The set of pairs – `dev/visual/special.json` (12 states), measurements and images – are private. The principle remains the same: nodes v7 are arranged in CSS (`skin/_cloud-special.scss`); their handlers, data, and colors remain unchanged. The client-side part `adapters/v7/special.ts` simply copies the color of the calendar into a variable and opens the list tree.

| Family | Cloud (1440 × 1000) | ModernUI 0.15.0 |
|---|---|---|
| Calendar: week/day/month/agenda | Panel 237.5 px, white with a right-hand border. `#dee2e6`: “My Calendar” 15/400. The rows consist of a checkbox 18 px in size, colored like the calendar background, and a label 13 px in size. `#3d3d3d`. A strip 54 px in size, `#eff0f2`: “‹‹” (scroll down), Today, group “‹ 📅 range ›”, settings, view, Add. The grid is white. The header is 53 px in size, with 13 px of space between each character. The current day is `#3978fe` 600. | Panel: 238 px – same rows as on the original checkboxes; color is derived from the inline color of the “v7” row; color can be edited or removed by hovering over the icons. “Select All” – a neutral checkbox. FullCalendar bar: “v7” panel button – “<<”, “Today”; group “<< 📅 Title >”; type selector – switch for different cloud types (white background, current color `#e7f1ff`). Header: 53 px; axis and lines in `#ebebee` color; day number in the month: 15 px. “Add Event/Task”, “Edit”, and page types (“My”, “Public”, “List”) – located in the page bar at stage 11, above the calendar. Events, their colors, and drag-and-drop functionality – all available in FullCalendar. |
| Shared calendar | “Team Calendar” in the same panel | Same panel for users and groups, with their colors |
| Event editor, Add Event | 800 px overlay, footer with “View full form” + “Save” | Quick Create and the stage 14 form (D17, D15) |
| Home (Dashboard) | Cloud has no Home route (D26). Dashboard has a 52 px bar with a “Sales Insights ▾” selector and white cards with radius 12. Each card has a 52 px header with a `#dee2e6` line and a 16.25/600 title. | The sortable v7 dashboard tabs act as a Cloud-style view selector in a 52 px bar, with More (white toolbar button) and Add Widget (primary) on the right. Widgets are white borderless cards with radius 12, a ruled header, 16.25/600 title and v7 footer icons. Gridster retains sizing, positions and dragging. jqPlot charts are not redrawn. |
| Reports: list | Cloud list: “All Reports ▾”, “+ Add Report”, pagination, full-width table, search bar at the top | List of Stage 12: The folder tree – the “All Reports ▾” button panel that expands, bulk actions, and pagination options; the toolbar; “Add Report” – 36.5 px in size. |
| Reports: results | A white line with a width of 64 pixels: “← Title” at a ratio of 18/400; “Show Conditions” (`#f0f1f3`); icons for export/edit/cancel (“⋮”); the page background color is `#f9f9fa`. Cards on the page include: “Report Filters” (within a frame with the color `#dee2e6` and a radius of 4 pixels) and “Total records count”; there is also a table. | The same line: the title “18/400” and the record counter displayed as a “bar”; actions related to the core functions (Modify, Duplicate, Fix, Print, CSV, Excel) – these are buttons on the link color panel; “Change Conditions” is a secondary option; the conditions themselves are displayed on a separate card; “Add Condition” button is 30 px wide and 12 px tall; the results and data are presented in white tables with headers sized 13/700 in bold font; “No Data” is displayed in the center of the card. |
| Reports: report and chart wizards | “Add Report” window: header with chevron icons (active color `#3978fe`, others `#f0f1f3`, 35 px in size); form fields; “Next” button on the right. | The full v7 page: the window on the light-colored background (radius 12, with the shadow of the window); the BreadCrumbs v7 steps: the ribbons of the cloud pattern, with the inner gray frame of the step removed; the “steps” area at the bottom: part of the window that is fixed at the bottom of the screen when scrolling; the “Cancel” button is secondary; the main action is on the right, at the very end. |
| Import | New Import window: dimensions 1140 × (based on content), radius of shadow effect 12, shadow settings `0 0 16 / .2`, title bar 51 px with shadow, stepped borders; the “Drag & Drop” area is marked with dots; “Next” button on the right. | The v7 overlay uses the same window (x centered, y 28, width ≤ 1140), fixed header and footer, and chevron steps. If the distribution offers file-type selection, it uses drop-zone cards with a dashed `#d5d7d9` border on `#f8f9fa`. Fields and wizard steps remain native v7. |
| Export, mass edit, merge | Dialogs | The same `fc-overlay-modal` windows (except for the record window, forms for stage 13–14, and the settings pages). |
| Recycle Bin | “Appointment Pages ▾” on the left, “Empty Recycle Bin” (red) on the right – the container is empty. | List of Stage 12: Basket modules – the panel displaying the currently selected module; “Clear Basket” button is red; options to restore or delete items appear when a row is selected. |
| Email Templates | Cloud list: filter, “+ Add Email Template”, view as list/plank, pagination | List for Stage 12: (Your own v7 `.btn-toolbar` section): Switch type and remove options; in the “Add Template” section, use the default 36.5 px size. |
| Duplicate search | Module selection page (card) | Result v7: There is no permanent list tree; “Lists and Tags” is a tab that expands horizontally, with a title size of 16.25/500; option to “Delete”; pagination and a table that span the entire width. |
| Mail (Mail Manager) | Inbox: welcome card | The welcome section v7 consists of a white card with a radius of 12 units, placed on a light-colored background; the email client with the mailboxes on the shelves has not been configured yet (external mailboxes are not connected) – this has not been visually verified. |
| Task management | — | v7 header panel (`#overlayPage`). Priority colors carry meaning. |

**Differences that remain (justified).** The column on page 11, which displays calendar types and module actions, is located above the calendar itself; therefore, the vertical position of the calendar is 52 pixels below that of the “cloud” elements (x-coordinates, sizes, and styles are compared). The “cloud” element used for selecting calendar types is a list; in version v7, there are four buttons related to the FullCalendar component—these buttons are retained in the type-selection mechanism. The actions associated with report results are represented by labels related to the report’s core functionality, rather than “cloud” icons. The Open Source report generator is a page-based interface, not a dialog box; what matches are the window layout and the steps users follow to use it, not its position on the screen. The “cloud”-based Dashboard is a different feature, part of the SaaS analytics platform; what is compared here are the columns, selection options, and the layout of the widget cards, not their actual content. The colors used for events, calendar types, users, priorities, and report rows, as well as the appearance of charts, grids, and the CKEditor text editor, are all determined by the libraries that implement these components.

**Narrow screens.** Below 992 px the calendar panel moves above the grid, with calendars in several columns and a wrapping toolbar. At 768–1100 px on pages with context navigation and multiple actions (Calendar), views move to the toolbar’s second row so actions do not overlap. Below 768 px dashboard tabs sit below the module heading, report result actions wrap below the title, and wizard steps wrap and grow in height. Pages have no horizontal scrolling at 1024/768/412 or 720 CSS px (200% zoom).

### 13.14. Full visual acceptance (stage 18, ModernUI 0.16.0)

The detailed matrix of sources, results, and limitations can be found in [visual-acceptance.md](visual-acceptance.md)]. The original manifest 09 and the individual cloud sets 12–17 have been preserved. New current measurements 18 complement their open profile, search functionality, and empty menu options; previous targets are not overwritten.

D31–D35 were fixed. The empty menu now fills its panel instead of only the top grid row. An empty settings search no longer creates an implicit second column. At phone widths both the filter and module name remain visible. Actions, native v7 nodes and server logic were preserved. Every hidden control has a working equivalent. Scenarios cover system search and lists. The record title row now accommodates a 30 px line height. The previous inherited height and padding totaled 29 px and produced a fractional coordinate. This change also stabilized text rasterization on repeat captures without loosening the image threshold. The duplicates panel now fits the viewport and its native Create List and Close buttons no longer overlap. Both remain accessible. This page has no direct Cloud equivalent. Assessment covers the panel’s visual conventions and native functional parity (F).

The regression images are based on pure synthetic data and maintain the composition that has already been considered. No areas are scaled, and neither the sidebar nor the text are obscured. This new set of images does not introduce any exceptions beyond those specified in §§13.8–13.13: missing SaaS functions and standard Open Source widgets are evaluated based on their role and functionality.

### 13.15. Accessibility and quality (stage 19, ModernUI 0.17.0)

axe-core (WCAG 2.1 A/AA) compares each screen with the same CRM without any theme applied (`test:quality`). The changes were made locally; the font, color scheme, and geometry of the cloud icon remained unchanged (visual inspections from stage 18 were repeated; see `visual-acceptance.md`).

| ID | Element | Before | Decision | Effect on V |
|---|---|---|---|---|
| E4 | Links within the text of the footer version v7 (“Powered by …”) and the “classic page” link on the ModernUI pages themselves. | The theme turns the text of the footer section gray; the color code `#0065ff` differed only in its hue (the ratio of red to blue was 1.36:1). | **exception**: Highlighting of these links; in the repository, it is indicated with `!important`, while versions v7 remove this highlighting globally. | Cloud has no footer. The accepted regions exclude the footer. |
| — | Summary key-field labels | `#8e9093` × v7 opacity 0.8 = 2.43:1 | Cloud label gray `#7b7f85` (4.0:1), opacity 1 | Closer to Cloud Summary (labels `#7b7f85`) |
| — | List row “⋮” | Unnamed icon (always visible in the Cloud-style layout) | `aria-label` “Actions related to the record” / “Record actions” / “Actions for this dataset”; this attribute is removed when leaving the theme. | No visual change |
| — | List selector button | `aria-label` did not contain the visible list name (WCAG 2.5.3) | The name “Select List or Tag: <list>” is extracted from both the hidden `sr-only` text and the visible label. | No visual change |
| — | Settings directory | All the V7 accordion groups have been expanded, and the `role="tablist"/"tab"` elements remain in place. | In the main settings, set the accordion to `role="none"` and the group headings to level 2 `heading` elements; also enable return key navigation when leaving a theme. | No visual change |
| — | reduced motion | Smooth scrolling to the form/card section and animation for rearranging elements in menu editors. | With `prefers-reduced-motion: reduce`, there is no animation at all; theme transitions only occur when `no-preference` is set. | Unchanged with ordinary settings |

The colors remain as in the “cloud” design (§13.5): the white text uses `#3978fe` at a ratio of 3.96:1; captions and inactive tabs use `#7b7f85` at a ratio of 4.0:1; the link uses `#0065ff` on a background of `#eff0f2` at a ratio of 4.27:1; the shade `#8e9093` represents dangerous actions, as well as Select2 highlights and other elements. The test allows for contrast levels below AA only for these specifically measured colors used in the “cloud” design. The issues present in version v7 without the theme—such as unnamed icons, form fields without `label`s, “`aria-hidden`” attributes when elements are focused, and the lack of a “`lang`” attribute in the document—do not worsen when the theme is applied.


## 14. Personal light and dark display (1.3.0)

Place a single keyboard-operable switch at the upper right of the native avatar card. Keep the sun on the left and the moon on the right. The thumb position and accessible checked state identify the current mode. The active page updates in place so an unfinished edit survives the change. The administrator edits each palette in the existing Colours card and compares the result in the adjacent preview.

Dark surfaces use light primary and secondary text. The action fill uses dark ink. When needed, the theme lightens the link accent until it reaches 4.5:1 on the configured page, panel, tinted read-only field and selected row. Native entity names, assignees and inventory links use that colour in dark mode. The discussion panel, related lists and Module Manager cards use the panel palette. A private note keeps the warning tint wherever v7 marks its background. Selection, focus and feedback states use their own colour tokens. Native inputs and browser affordances follow the active colour scheme. Keep status meanings and extension-owned inline colours when styling additional screens. [Palette defaults and limits](settings.md#16-light-and-dark-palettes-130) · [Browser captures](verification/1.3.0/design-qa.md)

### List controls across palettes and text sizes

Filter toggles use the hover surface and indicate expansion with the selected surface and accent border. The search glyph inherits the button foreground. The native filter search and its action menu use the active surface and text colors. List value line boxes scale with the text, leaving room below the baseline. Module Manager gives the configuration control its intrinsic width and leaves the module name free to wrap.

### List reload and record header

Keep the stock hamburger transparent over the themed button during startup. Request the current user's Bootstrap data alongside the module manifest and consume it once for this page. Favorites, list disclosures and the system menu are interactive only after initialization. When the native Add and Import actions coexist, use the same disclosure on lists and full detail pages. Show the native action again on failure. Full detail links back to the module title's native list URL; the quick view closes in place. The record badge has a 34-pixel frame and a 20-pixel glyph on desktop. Expanded header fields align with the record title.

### Filter and record navigation during reload

Paint the filter affordance in its final space before the active list name is available. Use the authenticated name when it arrives. Preserve room for the search toggle and the native action group. Offer the diagonal full-record link only inside an overlay. The back arrow closes the overlay or follows the native list URL on a full record.

### Initial header controls

The menu keeps a 36 × 36 px target and the same three strokes before and after its interactive island mounts. The authenticated token stylesheet supplies the localized empty-favorites message for an empty, editable favorites bar. Its CSS string escapes quotes, backslashes and control bytes. The cache key includes the native CRM language.

The initial list selector contains the funnel and chevron in a compact 68 px button. The active list name expands this same button when the authenticated response arrives. The Create caret occupies its joined segment from the initial paint. Recognized desktop list layouts reserve space within the native actions group and keep a 12 px gap after Customize. The reservation scales with text size and allows the native actions to grow.

### Cold resources and record-arrow scale

Native list controls reserve icon advances before the icon font arrives. Sorting markers use a scaled 8 px box; other control glyphs use one em. Existing `fa-fw` boxes retain their own width. The stock company mark fills its existing 150 × 40 px slot with `object-fit: contain`. The theme's configured title and uploaded logo retain their branding layout.

The back-arrow stem is 18 px with a 10 px head. The full-record arrow has a 20 px stem and an 11 px head. Both retain the 3 px stroke and 36 × 36 px target. Full-record navigation is offered in the quick record window.

### Maximum-text startup alignment

Both favorites phases paint the same SVG background, avoiding a rasterization change between a background image and an inline vector. The interactive star keeps its original trigger and hit target. The initial empty-favorites line has the mounted bar's 42 px border box, including its one-pixel bottom border. Its single text line is vertically centered without losing ellipsis; the star is centered in the same 41 px content area.

The joined Create segment reserves 27 px before and after mounting. Its chevron uses the same scaled six-pixel CSS drawing with a 1.5 px stroke in both phases; the native icon-font child remains hidden. This removes a 13-to-15 px font handover at 125 percent and the icon font's fallback advance.

For recognized borderless cloud lists, the skin overrides the floating container's hard-coded one-pixel left margin. The native floatThead instance still owns column sizes, sorting, search and scrolling. No native JavaScript is replaced.
