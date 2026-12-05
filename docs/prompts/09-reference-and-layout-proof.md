# ModernUI 09 — Frozen reference and proof of the new layout

The working directory is the root of this repository. Read `PRIVATE.md`, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/ui-audit.md`, `docs/visual-parity.md`,
`docs/design.md`, `docs/architecture.md`, `docs/compatibility.md` and `docs/verification.md`.
Prerequisite: stages 01–08 have been implemented. Resume from the journal and work only on stage 09.

## Deliverable

A frozen sample of the current cloud interface and a small working prototype that proves a portable module
can achieve the required layout while retaining Vtiger's behavior. The `ui-audit.md` audit is already complete.
Fill gaps in the measurements and test the mechanisms that carry risk. Do not spend this stage repeating
the general research or rewriting the entire frontend.

## Steps

1. Check `task crm:status`, the active theme/build in the browser and Git in both projects. Restore links
   missing after a restart with `task crm:link`. A view without the theme loaded is not evidence of a ModernUI
   styling defect. Save the original settings.
2. Read the Playwriter skill and inspect the live cloud instance in Chrome. Following `visual-parity.md` §3–5,
   freeze the V01–V12 set: states, screenshots, measurements, language, viewport, masks and a private manifest
   with hashes. Include a list, an open menu, Summary, Details, edit/create, quick create, inventory, the
   settings directory and at least one nested settings page. Explicitly mark unavailable features.
3. Update the target sections in `design.md` with measured tokens, composition and states. Give each discrepancy
   an ID and a stage responsible for fixing it. Identify the cloud element and method for each measurement.
   Adopt Inter, v7 geometry or the old palette as the new reference only if the evidence supports it.
4. Trace integration points in clean 8.4 and the development instance: header/menu, list filter, native
   quick view/overlay, Detail/Edit, AJAX, modals, delegated events and teardown. Compare CSS reflow,
   adapting the original nodes, and native loading mechanisms. Record the choice as a new decision in
   `architecture.md`. Revisit constraints A2/A6 against `visual-parity.md` §1.
5. Implement a narrow prototype on one standard module (Accounts or Contacts): a header without a permanent
   global bar, list → real record above the list → close with filter/page/scroll position restored, and a
   direct link to that same record. Then exercise a real form: native validation, Cancel and one save of a
   synthetic record. Use working handlers. A background image, iframe, static HTML or second CRUD implementation
   does not demonstrate this.
6. Enable the prototype only within its test scope/on supported screens, with a working way back to the
   standard view. Test opening twice, a second AJAX load, Back/Forward, a nested popup, Escape/focus and
   safe fallback on failure. Verify that extension actions survive on the development instance. Before writing,
   follow the integration checks described in `PRIVATE.md`.
7. Build the prototype ZIP and repeat the short scenario in PACKAGE on clean 8.4 (both PHP versions/paths)
   and on the development instance. Compare requests and values against v7, check core hashes and look for
   duplicate handlers. Restore DEV after PACKAGE. Use the prototype as the foundation for the next stages.
8. Provide a way for later sessions to collect screenshot pairs and a geometry table. A small local tool
   or manifest is sufficient at this stage. Keep cloud access out of CI. Measure variation across repeated
   reference screenshots and set thresholds for comparable regions. Verify that an extra sidebar exceeds them.

## Acceptance criteria

- The next agent can access the reference: the files exist, hashes match and cloud versions have not been mixed.
- Every V01–V12 item has a target, evidence or a clearly identified gap, a responsible stage and a verification
  method. Cover the essential list, record, form and settings screens before calling the reference sufficient.
- The prototype proves the integration works on both types of instance without replacing runtime or core.
- If the required cloud layout is out of reach, record the exact blocker and the alternatives tested. Keep the
  stage open. A decision to keep the old record view requires explicit agreement.
- Architecture, design, V/F results, private evidence and the journal agree, and `task privacy` passes.

Do not start the next stage. Finish as described in `docs/COMMON.md`.
Final line: “ModernUI 09: COMPLETE” or
“ModernUI 09: INCOMPLETE — run this prompt again”.
