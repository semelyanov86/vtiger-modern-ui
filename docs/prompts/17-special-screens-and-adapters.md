# ModernUI 17 — Remaining screens and extensions in the new interface

Work from the repository root. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/visual-parity.md`, architecture.md,
design.md, compatibility.md and the stage 08 reports. Stage 16 must be complete.
Resume an existing stage from its log.

## Objective

Complete V11–V12. Apply the new shell to the remaining screen families so users retain a consistent
interface after leaving a list or record. Verify the stage 08 adapters again.

## Tasks

1. Update the actual route/screen catalog and matrix for Home/dashboard, Calendar (day, week, month,
   list, event editor), Reports (list, result, wizard), Documents, Import/Export, Mail and the other
   available screen families. Compare their cloud equivalents. Where an exact equivalent is missing,
   say so and use the agreed shell and components.
2. Move calendar view switching and accessible calendars into the new navigation. Preserve these
   functions when removing the old rail. Event/owner colors carry meaning and must keep it.
   Make changes to events, including rescheduling, only on synthetic records.
3. For dashboards and reports, compare headings, toolbars, filters, tabs, tables, wizards and
   surfaces against the references. Preserve report generation, export, charts and widget drag and
   drop. Display real results. Leave the internals of third-party charts intact and document the
   precise scope of the visual comparison in the matrix.
4. For Documents/Import/Export/Mail, cover forms, file/record selection, wizard steps, errors,
   confirmation, and empty/loaded states. Never send messages to people outside the test.
   Standalone print/PDF/export/login/API/installer pages stay outside the theme as defined in the
   route map.
5. Verify the public stage 08 adapters, the custom module and the required private matrix. Semantic
   row colors, field generators, PDF tools/editors and third-party actions must work in the new shell,
   overlays and forms. Isolate an incompatible widget, show its root cause and record the V/F
   boundary while keeping the rest of its module in the new view.
6. For unknown extensions, inherit tokens safely without assuming a particular structure. Verify
   runtime behavior and provide an accessible fallback or exclusion setting. Claim visual coverage
   only for extensions actually inspected.
7. Compare all families on wide and narrow screens, in RU/EN/DE, with zoom and keyboard navigation.
   Check repeated navigation/PJAX and nested windows. Repeat the relevant functional screen checks.
   Verify visual readiness independently of the `full`/`islands` runtime state.
8. Verify V11–V12 and F, check PACKAGE on both environment types and return to DEV. Update the
   per-screen matrix of support, exceptions and evidence, along with architecture, design,
   compatibility, verification and the log. Run the privacy check.

## Completion criteria

- All transitions to the old shell on supported screens have an explanation. Inspect every screen
  family in the matrix, compare the available cloud equivalents and state each limitation precisely.
- Verify extensions, wizards, export and calendar functionality and check that an unfamiliar module
  still works.
- Close V11–V12/F with no open P0/P1 issues. Provide comparisons independent of the `full` label
  and screenshot count.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 17: COMPLETE” or
“ModernUI 17: INCOMPLETE — run this prompt again”.
