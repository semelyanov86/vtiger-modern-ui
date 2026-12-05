# ModernUI 12 — Lists, filters and actions in the cloud layout

Read `PRIVATE.md`, `AGENTS.md`, `docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`,
`docs/I18N.md`, `docs/visual-parity.md`, `docs/design.md`, `docs/compatibility.md` and the stage
09–11 results. Stage 11 must be complete. This stage covers V03–V04. Record detail and edit forms
belong to later stages.

## Tasks

1. Rebuild the list layout to match the reference. Put the view/filter selector on the left of the
   toolbar, the primary “Add” action, additional actions and pagination in their specified
   positions, and the table below, spanning the content width with the specified margins.
   The default view has no permanent “Lists” tree on the left.
2. Preserve all features of the old panel, including personal/shared filters, finding, creating
   and editing filters, tags and extension actions. Expose them in a collapsible panel or menu
   matching the reference. Keep the current filter and URL on reload and Back.
3. Check the table header, row density, alignment, checkboxes, sorting, hover and selection,
   row actions, empty/loading/error states, accessible full text for truncated values, and
   horizontal scrolling within the table. Match the reference's header capitalization and weight.
   The former ban on uppercase does not apply. Omit controls for views unavailable in Open Source.
4. Use native behavior for selected rows and bulk actions, column and global search, pagination
   and page size, export, column editing and reference popups. Do not create a second client-side
   copy of the records table or replace server-side filters with a generic API.
5. Cover Accounts, Contacts, Leads and all inventory lists. On the development instance, include
   custom templates, counters, colored rows and extra buttons. Give counters a separate area
   while preserving their values. Handle missing filters, tags, permissions and favorites as
   distinct states, without leaving gaps in the layout.
6. Compare the same requests, selected IDs, pagination and available actions with v7. Repeated
   AJAX replacements must preserve the layout and keep event handlers from being registered twice.
   Test a restricted user on the clean instance.
7. Capture paired screenshots and geometry for V03–V04 using comparable fields and data. Include
   RU/EN/DE, narrow screens and keyboard use. Run the relevant tests, verify PACKAGE on both
   environment types, return to DEV, update the log and run the privacy check.

## Completion criteria

- The lists have the recognizable cloud layout with the toolbar filter, the intended actions,
  the full working width and no remaining permanent v7 panel. Close all structural P1 issues
  in this area.
- All available filters, tags, bulk actions and extension controls are reachable. Data and
  permissions match v7.
- Evidence confirms V/F. The current appearance has not been accepted automatically as the baseline.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 12: COMPLETE” or
“ModernUI 12: INCOMPLETE — run this prompt again”.
