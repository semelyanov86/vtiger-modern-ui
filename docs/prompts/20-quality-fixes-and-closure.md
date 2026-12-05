# ModernUI 20 — Quality fixes and stage closure

Work from the ModernUI repository root. First read `PRIVATE.md`, then `AGENTS.md`,
`docs/COMMON.md`, `docs/PLAN.md` and the latest entries in the private log. Read
`docs/regression-lifecycle.md`, `docs/DEVELOPMENT.md`, `docs/I18N.md`, `docs/ui-audit.md`,
`docs/visual-parity.md`, `docs/verification.md`, `docs/compatibility.md`, `docs/environments.md`
and the original assignments `docs/prompts/19-quality-and-dependencies.md` and
`docs/prompts/20-regression-and-lifecycle.md`.

In shared-memory, use Project ID **`vtiger-modern-ui`** and root entity `Project:vtiger-modern-ui`.
Look up existing findings on performance/CLS and record-window memory leaks and check them against
the code. Resume from the log and artifacts to avoid repeating completed work.

**Checkpoint, 2026-11-14.** Stages 19 and 20 are complete. The fixes were published in
`7f8a12ac71e9f53db304a13ead07f35886517a15`. The [final report](../regression-lifecycle.md)
records the accepted ZIP, source inventory, results and subsequent fixes. This file was added on
2026-11-13 to continue stage 20. Both assignments belong to the same stage. The assignment is
complete and does not need to be rerun. The candidate and defects below describe its starting
point, not currently open issues.

## Objective and scope

Fix the remaining quality defects and meet the stage 20 criteria. This assignment also covers the
outstanding stage 19 conditions listed below. Its incomplete status is not a reason to stop at the
prerequisite check. Make the changes and carry out real verification as well as diagnosis and
reporting. **Do not start stage 21.**

Initial candidate: ModernUI 0.18.0, ZIP SHA-256
`aa9cdc35554bd7bdb88d7784b7aa81da203e6344eeabb1b0d3c9c3b3de6a25bd`.
`docs/regression-lifecycle.md` lists the verified features, lifecycle, backup/restore,
configuration transfer, signatures, conditional layout and visual results. Raw artifacts are in
`.local/stage20/`. `PRIVATE.md` identifies the actual instances, roles and extension parameters.
Check the current state at the outset. The development instance was left in DEV mode with
read-only source mounts and the user's settings restored.

## Budgets agreed with the user

The decision of 2026-11-13 supersedes older values in past log entries.

- Opening a record from a list may take at most **250 ms** longer than the same CRM with the theme OFF.
- List CLS must be **≤0.20**. Other pages and individual components retain their own limits.
- Cold theme requests must be **≤13**. A further reduction from 13 requests to 12 is optional.

Keep the other budgets from `docs/DEVELOPMENT.md` and `frontend/e2e/measure.spec.ts`: FCP +80 ms,
shell ready within 250 ms of load, warm transfer ≤5 KB, close record +100 ms, switch list +250 ms
and settings +300 ms. The complete list → record → list journey must be at least as fast as OFF.
Do not relax these limits, reduce cycle counts or narrow the required test matrix to obtain a pass.

## Defects to fix

1. **List speed and CLS on the development instance.** The last PACKAGE run measured CLS at
   0.890/0.869 for Accounts/Contacts. OFF → ON navigation times were 938 → 1309 ms to open a record,
   255 → 854 ms to return, 460 → 1310 ms to switch lists and 1193 → 2163 ms for the complete
   round trip. See `.local/stage20/performance-summary-v2.json`,
   `.local/e2e-reports/<target>/measure-stage20-v2.json` and `transitions-stage20-v2.json`.
   Verify the causes in the current code and correct ModernUI rendering/initialization. Preserve
   the cloud geometry, native extension loading, fields, permissions and CRM handlers.
2. **Closed record windows retained by BootstrapSwitch.** During 40 development-instance cycles,
   listeners grew from 768 to 937 and DOM nodes from 17468 to 32015 between cycles 10 and 40. The
   heap showed an `_init` timer waiting every 50 ms for a switch to become visible after the window
   had been removed. Native `destroy` does not cancel that local timer. The leak was also confirmed
   without the new Conditional Layouts adapter. See `.local/stage20/stability-diagnosis.json`,
   `heap-retainers.log` and the private heap snapshot in the log. Inspect
   `frontend/src/adapters/v7/record.ts`, `frontend/src/record/overlay.ts` and their interaction with
   the installed widget. Correct initialization timing and cleanup in ModernUI. Do not conceal
   growth by excluding nodes, disabling the module or reducing the number of cycles.

Do not patch CRM core or third-party libraries, or replace global jQuery/Bootstrap/Select2. Keep
Conditional Layouts and PDF adapters enabled when measuring budgets. Preserve CSP and permission checks.

## Implementation and evidence

1. Save current settings at all scopes, including personal values and favorites. Record Git state
   and the hashes of tracked CRM files. Check that integrations are disabled before writing data.
   Use only your own synthetic records and native lifecycle/APIs. Keep the development database,
   core, configuration and others' work intact.
2. Fix both defects in ModernUI sources. Select checks that reproduce their causes and repeat
   affected scenarios after changes. Preserve native behavior for opening, editing, cancelling,
   related tabs, Back/Forward and switch values.
3. Build a new ZIP and record the version, archive SHA-256 and source revision/inventory. Install
   it using the standard PACKAGE procedure on the development instance and clean PHP 8.1/8.5
   instances (root and subdirectory) and compare files. Never import an archive over DEV mounts.
   Measure performance on the installed ZIP.
4. Run `task measure` and `task test:stability` for dev/c81/c85 on the same final hash, with the
   normal cycle/repetition counts and without competing load tests. Show raw OFF/ON numbers and
   absence of growth after warm-up. Retain the unprocessed results in the artifacts.
5. Repeat affected security/accessibility, navigation, record, form, extension, width and RU/EN/DE
   checks. Test three browsers on the clean instance. Include the real inline conditional layout,
   signature fields and the auditor's negative controls if the changes touch their lifecycle.
   Run the frontend/PHP/package checks and confirm the lifecycle and profiles of the final ZIP
   against the original stage 20 assignment. Results from another hash are historical evidence.
6. Verify the appearance against the authorized cloud reference in Chrome using Playwriter.
   Verify functionality against the same CRM with the theme OFF. Repeat V01–V12, cloud pairs and
   a fresh synthetic regression on the final ZIP. Record V and F separately and cover administrator,
   restricted, upgraded and new-user profiles. Keep comparisons with the cloud independent of the
   project's baseline and do not update PNGs automatically.
7. Restore settings/favorites and the DEV link. Remove only your own records and temporary instances.
   Check read-only mounts, CRM files and Git state, and run `task privacy`.
8. Update the consolidated report, `docs/PLAN.md`, the private log and `USAGE.md`. Add lasting
   findings to the existing shared-memory entities and verify them by reading them back.
   Close the outstanding stage 19 conditions. Mark 19/20 complete only after all criteria
   pass under the current budgets.

The user's decision keeps hosted GitHub Actions disabled. Do not enable or run them. State the
scope of local verification. A previous hosted run cannot certify the new ZIP. Commit and push
new fixes only on a separate user request. Follow `docs/COMMON.md` for the outcome:
“ModernUI 20: COMPLETE” or the specific remaining blockers and
“ModernUI 20: INCOMPLETE — run this prompt again”.
