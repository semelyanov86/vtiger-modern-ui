# ModernUI 18 — Full visual acceptance and correction of discrepancies

Work from the repository root. Read `PRIVATE.md` if present, `AGENTS.md`, `docs/COMMON.md`,
`docs/PLAN.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/visual-parity.md`, `docs/ui-audit.md`,
design.md, compatibility.md and verification.md. Stage 17 must be complete.
Resume an existing stage from its log.

## Objective

Carry out integrated visual acceptance for V01–V12 against the pinned cloud reference and fix the
discrepancies. This stage requires a working result as well as a report.

## Tasks

1. Pin the version/build and manifest for the stage 09 reference. Prepare comparable synthetic data
   and columns, viewport, zoom, language and default settings. Save the original personal settings
   and restore them after the comparison. Keep the cloud reference, ModernUI before and ModernUI
   after as separate sets.
2. For each V01–V12 row, run the complete set of states in `visual-parity.md`. Include the open menu,
   table rows, selection/hover/focus, record Summary/Details/related, Edit, form errors, Quick Create,
   inventory, Settings Home and interior settings pages, ModernUI, the calendar and special screens.
   The initial list is just one of the required states.
3. For comparable regions, produce side-by-side pairs and overlays/diffs. Measure geometry, fonts,
   colors and borders. Matching filenames or screenshot counts do not establish visual parity.
   Mask only dynamic values specified in the manifest. Leave sidebars, widths, text metrics, buttons
   and mismatched surfaces visible. Assess data-model differences structurally.
4. Fix P0/P1 issues and deviations beyond the agreed tolerances. Repeat affected pairs and F checks.
   Hide a legacy element only after providing a working replacement for all its functions. Check the
   visual defaults after saving/resetting settings, for a new user and following an update.
5. The cloud product may have changed. Compare its current appearance with the frozen reference
   and record any drift. Keep changes to the target explicit. Base the independent visual assessment
   on cloud measurements and screenshots, even when the output meets the project's own CSS table.
6. Accept ModernUI baselines for subsequent regression tests only after comparison with the cloud
   reference. Public test images may contain only synthetic data from the clean instance. Keep
   cloud and development screenshots private. GitHub Actions should check changes against the
   accepted result on a clean instance without a cloud session or private data. Calibrate the
   noise threshold. Unexplained differences must fail the test. Disable automatic baseline replacement.
7. Check widths of 1440, 1920 and 1024, usability at 768 and 412, and 200% zoom in RU/EN/DE.
   Where the cloud has no equivalent, assess visual language and functionality separately and omit
   a misleading pixel score.
8. Use the same ZIP in PACKAGE mode on the development instance and both clean instances. Rebuilding
   after a fix produces a new hash and requires the affected comparisons to be repeated. Stage 20
   covers full F/lifecycle checks. Verify every feature changed here as part of this stage. Return
   to DEV, update the report and run the privacy check.

## Completion criteria

- For every V01–V12 entry, record its reference ID, after state, ZIP version, measurements, result
  and remaining limitations. Complete every required comparison and close all P0/P1 issues.
- Allowed deviations are specific and comply with `visual-parity.md`. Prior departures involving
  Inter, the v7 header, full-page records and a permanent sidebar do not count as agreed exceptions.
- Provide reproducible regression checks of the accepted appearance and actual comparisons against
  the cloud. Build results, functional tests and the `full` state are independent evidence and
  cannot establish visual parity.

Follow `docs/COMMON.md` to close this stage. Do not start the next stage.
End with “ModernUI 18: COMPLETE” or
“ModernUI 18: INCOMPLETE — run this prompt again”.
