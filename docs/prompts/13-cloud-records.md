# ModernUI 13 — Cloud-style record detail

Work from the repository root. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/visual-parity.md`, `docs/ui-audit.md`,
design.md, architecture.md, compatibility.md and the evidence from stage 09. Stage 12 must be
complete. Resume an existing stage from its log.

## Objective

Implement V05–V06. Open a record from a list in a large, cloud-style detail window over the same
list. Implement its header, tabs, summary, details and related data. Build on the working stage 09
prototype. The former full-page v7 layout with a new palette is no longer the target.

## Tasks

1. In the cloud reference, go from a list to a record, then to Summary, Details and related data,
   and close the record. Check the stage 09 reference IDs for window dimensions, corners,
   background, header, actions, tabs, scrolling, sections and columns. Carry across the layout
   for features available in Open Source. Omit placeholders for Cloud Analytics, AI and other
   unavailable features.
2. Integrate native record detail using the mechanism verified in stage 09. The CRM owns the real
   fields, buttons, handlers and permissions. Vue owns the shell. Do not use an iframe, a copy of a
   core template, a screenshot, a hidden duplicate record or a second API for reading/saving records.
3. Include the module icon, record name, existing key fields/actions, Edit, contextual menu and an
   accessible close/return control in the header. Follow the cloud's visual hierarchy and preserve
   PDF, signature and third-party actions from the matrix. Use an accessible overflow menu when
   space is limited.
4. Give Summary and Details distinct surfaces and use real CRM data for the activity area. In
   Details, use cloud-style section cards, a two-column rhythm, contextual section navigation and
   field search if it can operate on fields the user can already access. Respect section/field
   permissions. Verify inline editing, long values, links, images and empty fields.
5. In related tabs, check lists, adding or selecting an existing relation, row actions, pagination,
   comments, history and documents. Preserve the layout on AJAX reloads and register subscriptions
   only once. Allow each module its own tab names and fields.
6. Closing the record must restore the same list filter, sort, page and scroll position. Check
   Back/Forward, reopening, reload, opening a link in a new tab and a direct Detail URL. Direct
   record pages use the same visual language and actions and must work without an underlying list.
   Implement and document the URL/history policy from stage 09. Keep the rest of the CRM's
   navigation intact.
7. Cover a typical entity, inventory, documents and a custom module. Exercise administrator and
   restricted users, inaccessible or deleted records, 403/500 responses, slow responses and JS
   failure. For an incompatible extension, document the specific limitation and provide an
   accessible fallback for it.
8. Test focus trapping and return, Escape, nested dropdowns/modals, scrolling confined to the
   intended area, RU/EN/DE, widths and zoom. Perform real inline saves only on synthetic data.
9. Capture V05–V06 screenshot pairs and F evidence from the DOM, network and saved values. Run the
   relevant tests and verify PACKAGE on both environment types. Return to DEV, update the adapter
   map and log, and perform the privacy check. Stage 14 supplies the full form. The transition to
   it must already preserve context and actions.

## Completion criteria

- Supported records opened from a list use the cloud-style composition and opening behavior
  instead of the old full-page v7 view.
- Verify direct links, related data, inline editing, extensions and permissions. Omit empty
  decorative sections. List differences in available features separately from visual defects.
- Confirm V05–V06 and F on both environment types. Close P0/P1 issues within the stage scope.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 13: COMPLETE” or
“ModernUI 13: INCOMPLETE — run this prompt again”.
