# ModernUI 11 — Cloud-style header and navigation without a permanent module rail

Read `PRIVATE.md`, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`,
`docs/I18N.md`, `docs/visual-parity.md`, `docs/design.md`, `docs/architecture.md`, `docs/settings.md`
and the DOM dependency register. Stage 10 must be complete. Work only on stage 11 (V01–V02).

## Deliverable

A favorites bar and one primary header in the cloud layout, with a button that opens the menu.
Ordinary work screens have no permanent vertical module rail. Remove the space it reserved,
including after navigation and refreshes. Contextual navigation within records and settings remains
separate.

## Tasks

1. Follow the reference. Put the menu button and current module name on the left, global actions,
   search, the logo and user controls on the right, and favorites in a separate row. Remove the
   double v7 header and duplicate elements. Use the measured 56 px for the main row and the reference
   height for favorites. Put the extra list tools in the toolbar.
2. Apply the mechanism from stage 09. Preserve core event handlers, search, quick create,
   notifications and extension buttons. Give installation-specific buttons their allocated position
   or an accessible overflow menu. Keep warnings and mandatory branding visible.
3. Rework ModuleRail and the `#modnavigator` adapter. Modules the user can access belong in the mega
   menu and favorites. The old calendar rail also contains view controls. Move them into the
   calendar's contextual navigation, including “Shared Calendar” and “List”. Replace the actions
   before applying any shared `display:none` rule.
4. Match the cloud mega menu's dimensions and position, dark search row, groups with colored icons,
   columns for modules and settings, active group, search and no-results state, closing, Escape and
   focus behavior. Build its contents from server-side permissions and instance settings. Exclude
   items available only in SaaS.
5. Check favorites ordering, overflow, active module, adding/removing, long labels and the empty
   state. Preserve ordinary hrefs, opening in a new tab and browser history. Keep settings and the
   standard view reachable at all times.
6. Check repeated navigation and AJAX refreshes, late elements inserted by extensions, unused
   reserved space, flashes of v7, teardown and JavaScript failure. Keep all actions accessible
   on narrow screens.
7. Compare V01–V02 with the cloud reference at widths of 1440, 1920 and 1024. Cover RU/EN/DE,
   768 and 412 widths, and 200% zoom. Verify menu permissions, search, quick create, extension
   buttons and calendar views. Test PACKAGE on both environment types, then return to DEV.
   Update architecture and design with the implementation actually used.

## Completion criteria

- Neither the old nor a new vertical module rail stays visible. The layout reserves no empty rail
  space and does not combine favorites with both legacy header rows.
- The header and expanded menu meet the reference structure and tolerances as well as its palette.
- Available core and extension actions still work. Verify V/F and recovery.
- Complete the log, measurements, paired screenshots and `task privacy`. The list may still have its
  old filter panel. Stage 12 replaces this panel separately from the global module rail.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 11: COMPLETE” or
“ModernUI 11: INCOMPLETE — run this prompt again”.
