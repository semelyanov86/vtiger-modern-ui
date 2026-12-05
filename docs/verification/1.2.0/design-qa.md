# Design QA for ModernUI 1.2.0

Checked on 2026-12-03 in Chromium on Vtiger Open Source 8.4.0, layout v7. An administrator and an ordinary sales account used synthetic records. The same contributor ZIP was tested after a native upgrade on PHP 8.1.34 and a clean install on PHP 8.5.12.

## Shared list toolbar

In 1.1.1 the split button in Quotes at Comfortable density and 100% theme text measured 38 CSS px for Create and 34 for the arrow. In 1.2.0 they both measured 38. At Comfortable/125% they both measured 38.375. In Quotes and Accounts, the maximum top or bottom edge difference across Compact/90% and Standard or Comfortable at 100%, 110% and 125% was zero. The screenshot captures the live v7 action label in the English CRM. That label follows the CRM language.

![Quotes Create and Import at Comfortable density and 125% theme text](../../images/list-split-1.2.0.png)

The role inventory covered native lists exposing both actions, only Create and neither action. With the ordinary profile, Contacts and Accounts had a single Create action. PBX Manager gained no Create action. Clicking the main action and selecting Import exercised the CRM forms. [Shared list specification](../../design.md#shared-list-create).

## Standard v7 header

The original contributor package placed a bordered button in the logo column. In Settings at 1920 × 1080 the logo ended at x = 206.8 while the button began at x = 200. The earlier 1366 px check left a 1.5 px gap and missed the overlap. In the revised package, the monitor icon starts at x = 1840, between Tasks and Profile. Its computed padding is 13 px, its border is 0 and its color matches Tasks.

![Full-width stock Settings header at 1920 × 1080](../../images/classic-header-settings-1920-1.2.0.png)

The open menu below belongs to an ordinary Spanish-speaking account. Its first item opens personal preferences and its second returns to ModernUI. The administrator saw the three additional destinations for ModernUI settings, CRM settings and users. The test exercised all five locales, both roles, keyboard navigation and focus restoration.

![Ordinary user opening the Spanish menu in the standard v7 header](../../images/classic-menu-es-1.2.0.png)

On both package targets, the menu stayed inside the viewport from 320 to 2560 CSS px. At 767 px and below the icon is inside v7’s collapsible actions grid. The popup appears below the icon and the profile keeps its position while it is open. The mobile links inherit the stock text color (#333 on white), and keyboard focus has a visible outline. A width of 683 CSS px represents a 1366 px viewport at 200% zoom. The menu preserved the active list filter and allowed a user to cancel leaving an unsaved edit. The saved and session-only choices were exercised separately and together. [Header design](../../design.md#standard-header-menu) · [Permission and return behavior](../../settings.md#standard-view-return).

![Ordinary account opening the actions grid and ModernUI menu at 390 CSS px](../../images/classic-menu-mobile-es-1.2.0.png)

## Opening personal preferences

An ordinary user selected **Preferencias de ModernUI** directly from the standard header. The form opened in Mexican Spanish with the current view preference checked. The same account returned to its Contacts list and used **Volver a ModernUI** to reopen the modern header. Both screenshots show the installed candidate.

[Personal Preferences in Mexican Spanish](../../images/preferences-es-MX-1.2.0.png) · [Modern header for the ordinary account](../../images/modern-menu-es-MX-1.2.0.png).

## Scope

The screenshots cover the shared list action, both headers and the ordinary user’s personal preferences. The full [acceptance record](../../verification.md#candidate-120-results) includes the two Spanish catalogs, application settings, native package lifecycle and integrity checks. Other browser engines, customer profiles and production deployments fall outside these measurements.
