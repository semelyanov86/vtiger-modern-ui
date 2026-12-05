# ModernUI 07 — Record views, forms and line items

Working directory: the root of this repository. Read `PRIVATE.md` (if present), `AGENTS.md`,
`docs/COMMON.md`, `docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, design.md, compatibility.md and the acceptance scenarios.
Prerequisite: stage 06 is complete. If this stage has already started, resume from the journal.

## Task

Finish the new interface for record views and forms while preserving their original behavior.
Pay particular attention to SalesOrder and extensions that change fields and related blocks.

## Steps

1. Record view: cover the header and actions, field blocks, tabs, relationships, comments, history and documents.
   Show what the instance actually supports. Do not add empty placeholders for cloud blocks missing from Open Source.
2. Cover create, edit, quick create and inline edit: labels, required fields, errors, dates and times,
   numbers and currencies, checkboxes, picklists and multipicklists, reference popups, autocomplete,
   file uploads, the text editor, Save and Cancel.
3. Preserve the actual input names and IDs, hidden/disabled/readonly attributes, event order, submission
   and error handling. Use a single form and Save action. Pressing Enter or clicking again must not save twice.
4. SalesOrder/Quotes/Invoice/PurchaseOrder: cover adding, deleting and reordering line items,
   products and services, discounts, taxes, currencies, totals and related popups. Visual changes must
   preserve calculations and the payload.
5. On the development instance, check the form extensions from the required matrix (`PRIVATE.md`,
   e.g. ControlLayoutFields, AdvancedCustomFields, FieldAutofill, SPDynamicBlocks and RelatedBlocksLists),
   signatures and document links. Compare fields, visibility, required status, relationships and saved values
   against the view with the theme disabled.
6. Order scenario on the development instance (see the required matrix in `PRIVATE.md`): create a synthetic
   record → fill it in → change dynamic field values → add line items → save → reopen → check related
   records → check PDF/signature if the matrix includes them. Verify that the instance's integrations
   are disabled before writing.
7. Check record and field permissions that differ, a read-only user, validation errors, server rejection,
   an expired session and cancellation. Errors must be visible, and a ModernUI redraw must preserve entered values.
8. Compare saved values and calculation results as well as appearance. Use the development instance's
   acceptance scenarios (`PRIVATE.md`, leave its tooling unchanged) and the project's own `tests/` for the
   clean instance. Iterate in DEV on the development instance, rebuild the ZIP and verify in PACKAGE
   on both instances. Check responsive layout and focus.
9. Supply RU/EN/DE for every label, error and confirmation owned by the theme. Switching the theme's
   language must preserve the payload, numeric values and the CRM's locale-specific field rules.

## Acceptance criteria

- List → record → edit → save works on both instances.
- Forms and relationships respect permissions. Dynamic fields and extensions remain functional.
- Line items, totals and values after saving match the behavior with the theme disabled.
- Scenarios confirm that there are no critical missing functions or overlapping interface elements.
- All three languages work without losing entered values or replacing other modules' translations.

Finish as described in `docs/COMMON.md`. Final line: ModernUI 07: COMPLETE or INCOMPLETE.
