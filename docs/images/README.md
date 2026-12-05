# README screenshots

These are actual ModernUI browser captures from an isolated installation of official Vtiger
CRM Open Source 8.4.0. People, organizations, addresses, phone numbers and business records
come from the fictional fixtures in [`dev/clean/tools/seed.php`](../../dev/clean/tools/seed.php);
the administrator is the clean installer's test account. The appearance preview uses the module's
own sample rows. No production/customer data or cloud account screenshots are included.

| Image | Origin and scope |
|---|---|
| `organization-list.png` | Accepted clean-instance list capture, `V03-list`; header, favourites and list toolbar. |
| `module-menu.png` | Accepted clean-instance menu capture, `V02-menu`; the open menu panel. |
| `appearance.png` | Accepted clean-instance settings capture, `V10-frame`; appearance controls and preview. |
| `menu-editor.png` | Accepted clean-instance settings capture, `V10-menu`; groups and module tiles. |
| `record-details.png` | Clean-instance browser capture during 1.0.0 release acceptance; organization details in a window over the list. |
| `record-edit.png` | Clean-instance browser capture during 1.0.0 release acceptance; the same fictional organization in its edit window. |

The first four files are byte-for-byte copies of the corresponding images under
[`tests/visual/accepted`](../../tests/visual/accepted/README.md). Their appearance was checked again
during [1.0.0 release acceptance](../release.md). The two full-page record captures are also
unmodified. PNGs contain no browser chrome, address bar, cookies or credentials; the record
captures include only a standard colour profile as metadata.

Keep this gallery separate from the visual regression baseline. For future updates, capture the
real theme on a clean installation with synthetic data, check every visible value and PNG metadata,
and preserve the original UI. Do not substitute generated mockups or customer screenshots.
Restore preferences after a capture if they were changed. The source archive includes these
images through `packaging/source-allowlist.txt`; they are not shipped in the installable CRM module.


## Light and dark display

Use English for the Vtiger profile, ModernUI and visible fixture data in new release images. Check the actual crop after a fresh sign-in as the native profile may still have cached values. These four 1.3.0 images show the same synthetic installation.

| Capture | View |
|---|---|
| [Avatar in light mode](light-mode-avatar-en-1.3.0.png) | Ordinary account, toggle off |
| [Avatar in dark mode](dark-mode-avatar-en-1.3.0.png) | Same account, toggle on |
| [Dark palette controls](dark-mode-colors-en-1.3.0.png) | Administrator editing the dark palette from a light session |
| [Dark preview](dark-mode-preview-en-1.3.0.png) | The saved accent, background and panel as seen in the settings sample |


### Populated native screens

All four crops use English account and module settings and synthetic CRM records on the corrected 1.3.0 candidate. The [visual verification record](../verification/1.3.0/design-qa.md#native-lists-records-and-settings) gives the corresponding routes, contrast measurements and scope.

| Image | Visible content |
| --- | --- |
| [Quotes list](dark-native-quote-list-en-1.3.0.png) | Status, total and assignee on a populated row |
| [Quote references](dark-native-references-en-1.3.0.png) | Contact, organization and assigned user on tinted fields |
| [Organization comments](dark-native-comments-en-1.3.0.png) | Comments, authors and reply links |
| [Module Manager](dark-native-modules-en-1.3.0.png) | Names, checkboxes and cards |

## Startup review for 1.3.0

Synthetic English header crops, captured with the authenticated response delayed. The light pair uses standard density at 100 percent. The dark pair uses comfortable density at 125 percent.

- [Light while loading](list-startup-light-pending-en-1.3.0.png) and [light after mounting](list-startup-light-ready-en-1.3.0.png).
- [Dark while loading](list-startup-dark-pending-en-1.3.0.png) and [dark after mounting](list-startup-dark-ready-en-1.3.0.png).

## Cold assets and record navigation for 1.3.0

Synthetic English captures with system text, comfortable density and 100 percent scale. The pending frame was captured before font and image completion. The screenshot API's usual font wait is bypassed for this initial-frame evidence.

- [List before resource completion](list-cold-assets-pending-en-1.3.0.png).
- [List after resource completion](list-cold-assets-ready-en-1.3.0.png).
- [Smaller record navigation arrows](record-navigation-smaller-en-1.3.0.png).

## Maximum text size startup follow-up (1.3.0)

Synthetic English Quotes list at 125 percent, comfortable density, 1920 px viewport. Each pair compares the authenticated initial markup while Bootstrap is held with the interactive shell after loading. The same empty-favorites star and text remain in place. Narrow-screen and pixel comparisons are recorded in the [review](../verification/1.3.0/design-qa.md#maximum-text-startup-alignment).

- [Light, before shell mounting](maximum-text-light-pending-en-1.3.0.png).
- [Light, after shell mounting](maximum-text-light-ready-en-1.3.0.png).
- [Dark, before shell mounting](maximum-text-dark-pending-en-1.3.0.png).
- [Dark, after shell mounting](maximum-text-dark-ready-en-1.3.0.png).
