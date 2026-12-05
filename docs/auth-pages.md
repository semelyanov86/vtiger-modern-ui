# Authentication pages

This addition to stage 16 was requested on 2026-11-10. The administrator action “Apply sign-in pages” under Settings → ModernUI → Service applies the theme to sign-in, password recovery and password changes made through an emailed link. It applies to all visitors, regardless of pilot membership or personal preferences. This is an explicitly agreed exception to the rule against core changes. Ordinary ZIP imports and updates leave the choice of sign-in pages to the administrator.

## Settings and behavior

- Logo precedence is the separate ModernUI upload, the organization logo, then the stock Vtiger logo if neither file exists. Appearance already accepts PNG/JPEG/GIF uploads up to 512 KB. The server verifies, re-encodes and resizes the image to fit 600×200, sufficient for a display height of 40 CSS px. Document branding is independent.
- “Show the notice beside the logo” and the RU/EN/DE text in Appearance control the shared caption above the form and below the header logo. It defaults to off. The text is public and must be plain text. A known legacy caption inside the logo link is hidden only while the ModernUI shell is running.
- Language precedence is the visitor’s choice (retained in the session, including after form errors), the global theme language, the CRM language, then English. The ZIP contains the fonts and the module’s own illustrated SVG background. The form works without JavaScript or external assets.
- Sign-in and recovery use Vtiger’s native actions. Sign in with a username and password. To recover access, enter the username and email address and follow the native link from the message. Both the browser and the native server validate password confirmation. The pages expose only connected sign-in and registration methods.
- Sizes are 40 px for the logo, 300 px for the sign-in form, 510 px for recovery and 38 px for fields and buttons. Text uses Poppins at 16 px, with Arial/Arimo for Cyrillic. Open Source’s native recovery process requires the extra email field.

## Applying and reverting the change

`AuthInstaller` modifies only `layouts/v7/modules/Users/Login.tpl` and `layouts/v7/modules/Users/ForgotPassword.tpl`. Its wrapper loads the module’s own templates and keeps the original contents as the fallback. The original page is displayed in safe mode, when the module is disabled or missing, or when its settings or build are unavailable.

Before changing either file, the installer records the originals, permissions and SHA-256 hashes in `test/modernui-auth/state.php` (directory mode 0700, file mode 0600, with PHP `exit` before the contents). A lock serializes concurrent button presses. Each replacement uses an atomic rename. CRM source files from the target installation are excluded from the ZIP. Reapplying is idempotent. A partial installation can be completed or rolled back.

“Restore original pages” restores the files byte for byte and removes the backup. Uninstalling the module also restores its templates first. Disabling it uses the fallback. If another extension or administrator changed the files, or the backup is damaged, the operation stops without overwriting them. Preserve the changed templates and the backup, then reconcile the differences with the administrator. Do not delete the backup to clear a block. Restore the original pages before upgrading the core and reapply the theme afterward.

PHP needs write access to the directories containing those two templates and to `test/`. This feature modifies no other core directories. The actions require an administrator and use CSRF-protected POST requests. They do not accept paths from the request. The standard DEV/PACKAGE order applies: unlink, import the ZIP, verify, then link again.

## Verification

`task test:auth-pages` (`MU_E2E_TARGET=dev|c81|c85`) saves and restores global settings and template state. It tests actual sign-in, an incorrect password, recovery without JavaScript, uploading and changing the logo, the conditional caption, RU/EN/DE, five viewport widths, safe mode, applying and reverting, CSRF and permissions. `MU_AUTH_SHOTS_DIR` enables screenshots (use a private directory on the development instance). On a clean instance only, `MU_AUTH_MAIL_URL` enables the complete mail-catcher flow: send the message, follow its link, confirm the password and sign in again. Preserve the synthetic user’s original password and remove the scenario’s email from the catcher.
