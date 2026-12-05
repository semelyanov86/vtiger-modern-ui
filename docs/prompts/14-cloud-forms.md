# ModernUI 14 — Create, edit and inventory line items

Work from the repository root. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/visual-parity.md`, design.md,
architecture.md, compatibility.md and the stage 09 prototype. Stage 13 must be complete.
Resume an existing stage from its log.

## Objective

Implement V07–V08, the cloud layout for real create, edit and quick-create forms, including
inventory. The existing CRM performs saves and calculations.

## Tasks

1. Compare Edit/Create/Quick Create, reference pickers, errors and bottom actions with the cloud
   reference. Reproduce the large form shell, heading, contextual section list, fields/cards on a
   light surface, two columns and the pinned primary action on the right. Use the Quick Create
   reference for short forms and keep their intended dimensions.
2. Use the real CRM form and preserve ID/name, CSRF, uitype, required and disabled states,
   dependencies and handlers. Use wrappers/adapters only within the contract proven in stage 09.
   Do not serialize the form again through a generic API or reimplement calculations or validation.
3. Cover text/textarea, date/time, number/currency, checkbox, select/multiselect, owner, relation
   picker, file upload, rich text and extension fields in the matrix. Popups, Select2 controls and
   the calendar must appear above the correct window, remain unclipped and close correctly.
4. A required or conditional field error must explain the problem and take the user to the affected
   section. Keep hidden fields out of search results. Check a pending save, double click, server
   error, cancellation, navigation with unsaved changes and resubmission. Preserve entered values
   and prevent duplicates. Return focus to the record or list.
5. For inventory, check products/services, adding/removing/reordering rows, quantity, price,
   discounts, taxes, shipping, currency and totals. Compare initial values, the request and the
   saved result with v7. Verify calculations on at least two rows with different taxes/discounts.
   Long tables may scroll within their area. The footer must leave totals and errors visible.
6. Cover creating from a list, Edit from a record, Duplicate, Quick Create and a direct Edit URL.
   Saving must open the expected result and cancelling must return to the correct context.
   Preserve each module's specific flow instead of applying a universal redirect.
7. Run synthetic CRUD scenarios for a standard module, inventory and a custom module with dynamic
   fields/extensions, using administrator and restricted roles. Before writing data, verify
   integration isolation as described in PRIVATE. Use only synthetic records if cloud data is needed.
8. Cover RU/EN/DE, the keyboard, zoom and all widths, then collect V07–V08 screenshot pairs.
   Test real behavior and data rather than legacy v7 coordinates or wrapper order. Verify PACKAGE
   on both environment types, return to DEV, update the documentation and log, and check privacy.

## Completion criteria

- Create/Edit/Quick Create match the measured cloud geometry. Applying a new frame around the
  original form layout is insufficient.
- Fields, errors, cancelling, saving, dynamic dependencies and inventory continue to work.
  Confirm calculations using the saved values and the comparison with v7.
- Complete V07–V08/F with no open P0/P1 issues. All actions are reachable on narrow screens.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 14: COMPLETE” or
“ModernUI 14: INCOMPLETE — run this prompt again”.
