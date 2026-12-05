import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { cleanUserCredentials, crmUrl, isClean } from './env'
import { bootstrap, globalScope, patchGlobal, post, saveGlobal, savePersonal } from './settings-api'
import { openCloudRecord, recordTab } from './cloud-records-support'
import { deleteSynthetic } from './records-support'
import { HOME, PREFERENCES, SETTINGS, isolateNetwork, signIn, waitForShell } from './support'

const LIST = 'index.php?module=Contacts&view=List&app=MARKETING'
const keys = ['locale', 'appearance.colorMode', 'user.standardView']
const images = process.env['MU_DISPLAY_MODE_IMAGES']

async function personal(page: Page) {
  const config = await bootstrap(page)
  const values = (config['personal'] as { values: Record<string, unknown> }).values
  return Object.fromEntries(keys.map((key) => [key, values[key] ?? null]))
}

async function scheme(page: Page) {
  return page.locator('html').evaluate((el) => getComputedStyle(el).colorScheme)
}

/** Resolve computed CSS colours, including color(srgb ...) returned for tinted native fields. */
async function paint(locator: Locator) {
  return locator.evaluate((element) => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('Canvas colour conversion unavailable')
    const luminance = (css: string): number => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = css
      ctx.fillRect(0, 0, 1, 1)
      const bytes = ctx.getImageData(0, 0, 1, 1).data
      const linear = (i: number): number => {
        const v = (bytes[i] ?? 0) / 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * linear(0) + 0.7152 * linear(1) + 0.0722 * linear(2)
    }
    let surface: Element | null = element
    while (surface && ['transparent', 'rgba(0, 0, 0, 0)'].includes(getComputedStyle(surface).backgroundColor)) surface = surface.parentElement
    const fg = luminance(getComputedStyle(element).color)
    const bg = luminance(surface ? getComputedStyle(surface).backgroundColor : 'white')
    return { bg, contrast: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05) }
  })
}

async function textContrast(locator: Locator) {
  return (await paint(locator)).contrast
}

async function readableOnDark(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible()
  await expect.poll(async () => (await paint(locator)).bg).toBeLessThan(0.2)
  await expect.poll(() => textContrast(locator)).toBeGreaterThanOrEqual(4.5)
}

async function capture(page: Page, name: string, bounds: Locator) {
  if (!images) return
  const config = await bootstrap(page)
  expect((config['user'] as { crmLanguage: string }).crmLanguage.toLowerCase()).toBe('en_us')
  expect((config['locale'] as { effective: string }).effective).toBe('en-US')
  await expect(bounds).not.toContainText(/\p{Script=Cyrillic}/u)
  mkdirSync(images, { recursive: true })
  await bounds.screenshot({ path: resolve(images, name + '-en-1.3.0.png'), animations: 'disabled' })
}

test('two independent palettes, a live preview and a persistent personal avatar switch', async ({ browser, page, context }) => {
  test.skip(!isClean, 'Uses the two synthetic accounts of the clean stand')
  await isolateNetwork(context)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(HOME)
  const original = await globalScope(page)
  const ordinary = await browser.newContext({ baseURL: crmUrl(), storageState: { cookies: [], origins: [] }, viewport: { width: 1440, height: 900 } })
  await isolateNetwork(ordinary)
  const other = await ordinary.newPage()
  page.setDefaultTimeout(12_000)
  other.setDefaultTimeout(12_000)
  await signIn(other, cleanUserCredentials('limited'))
  const adminBefore = await personal(page)
  const otherBefore = await personal(other)
  try {
    await patchGlobal(page, { 'theme.mode': 'all', 'theme.allowOptOut': true,
      'appearance.darkBackground': null, 'appearance.darkSurface': null, 'theme.excludedScreens': [] })
    for (const actor of [page, other]) {
      expect((await savePersonal(actor, { locale: 'en-US', 'user.standardView': null, 'appearance.colorMode': null })).ok).toBe(true)
    }
    await page.goto(SETTINGS)
    await page.locator('[data-mu-tab="appearance"]').click()
    await page.locator('label:has([data-mu-palette="dark"])').click()
    const preview = page.locator('[data-mu-preview-palette="dark"]')
    await expect(preview).toBeVisible()
    await expect.poll(() => scheme(page)).toBe('light')
    const previewInk = page.locator('.mu-preview__row').last().locator('span').last()
    await expect.poll(() => textContrast(previewInk)).toBeGreaterThanOrEqual(4.5)
    const panel = page.locator('#mu-dark-surface')
    for (const invalid of ['#000000', '#ffffff']) {
      await panel.fill(invalid)
      await expect(panel).toHaveAttribute('aria-invalid', 'true')
      await expect.poll(() => preview.evaluate((el) => getComputedStyle(el).getPropertyValue('--mu-surface'))).toBe('#29333e')
    }
    await panel.fill('#34414d')
    await expect.poll(() => preview.evaluate((el) => getComputedStyle(el).getPropertyValue('--mu-surface'))).toBe('#34414d')
    const footer = page.locator('[data-mu-footer]')
    await footer.locator('[data-mu-action="cancel"]').click()
    await expect(panel).toHaveValue('#29333e')
    await panel.fill('#34414d')
    await page.locator('#mu-dark-background').fill('#202b36')
    await page.locator('label:has([data-mu-palette="light"])').click()
    await expect.poll(() => textContrast(previewInk)).toBeGreaterThanOrEqual(4.5)
    await expect(page.locator('#mu-surface')).toHaveValue((original.values['appearance.surface'] as string | undefined) ?? '#ffffff')
    await page.locator('label:has([data-mu-palette="dark"])').click()
    await expect(panel).toHaveValue('#34414d')
    await footer.locator('[data-mu-action="save"]').click()
    await expect.poll(async () => (await globalScope(page)).values['appearance.darkSurface']).toBe('#34414d')
    await capture(page, 'dark-mode-preview', page.locator('[data-mu-preview="appearance"]'))
    await capture(page, 'dark-mode-colors', page.locator('[data-mu-section="appearance"] .mu-card').first())

    await other.goto(LIST)
    await waitForShell(other)
    await expect.poll(() => scheme(other)).toBe('light')
    await other.locator('#navbar a.userName').click()
    const toggle = other.getByRole('switch', { name: 'Dark mode' })
    const menu = other.locator('#navbar .logout-content')
    await expect(menu.locator('h4')).not.toBeEmpty()
    await capture(other, 'light-mode-avatar', menu)
    await toggle.focus()
    await toggle.press('Space')
    await expect(toggle).toHaveAttribute('aria-checked', 'true')
    await expect.poll(() => scheme(other)).toBe('dark')
    await expect.poll(() => scheme(page)).toBe('light')
    await capture(other, 'dark-mode-avatar', menu)
    const firstPaint = await ordinary.newPage()
    await firstPaint.route('**/ModernUI/resources/loader.js*', route => route.abort())
    await firstPaint.goto(LIST)
    await expect(firstPaint.locator('link[href*="&palette=dark&"]')).toHaveCount(1)
    await expect.poll(() => scheme(firstPaint)).toBe('dark')
    await expect(firstPaint.locator('html')).not.toHaveAttribute('data-mu-color-mode')
    await firstPaint.close()
    for (const width of [320, 390, 1024]) {
      const responsive = await ordinary.newPage()
      await responsive.setViewportSize({ width, height: 840 })
      await responsive.goto(LIST)
      await waitForShell(responsive)
      const avatar = responsive.locator('#navbar a.userName')
      if (await avatar.isHidden()) await responsive.locator('button[data-target="#navbar"]').click()
      await avatar.click()
      const card = responsive.locator('#navbar .logout-content')
      const switchButton = card.getByRole('switch', { name: 'Dark mode' })
      await expect(switchButton).toBeVisible()
      const bounds = await card.boundingBox()
      const control = await switchButton.boundingBox()
      if (!bounds || !control) throw new Error('Missing visible avatar controls')
      expect(bounds.x).toBeGreaterThanOrEqual(0)
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width)
      expect(control.x - bounds.x).toBeGreaterThan(bounds.width / 2)
      expect(Math.abs(bounds.x + bounds.width - control.x - control.width - 10)).toBeLessThanOrEqual(2)
      expect(control.y - bounds.y).toBeLessThanOrEqual(14)
      await responsive.close()
    }
    await other.reload()
    await waitForShell(other)
    await expect.poll(() => scheme(other)).toBe('dark')
    await expect.poll(() => other.locator('html').evaluate(el => getComputedStyle(el).getPropertyValue('--mu-surface'))).toBe('#34414d')
    await expect.poll(() => textContrast(other.locator("td[data-name='assigned_user_id'] .fieldValue .value").first())).toBeGreaterThanOrEqual(4.5)
    await expect.poll(() => textContrast(other.locator('footer.app-footer > p').first())).toBeGreaterThanOrEqual(4.5)
    const fresh = await browser.newContext({ baseURL: crmUrl(), storageState: { cookies: [], origins: [] } })
    try {
      await isolateNetwork(fresh)
      const nextLogin = await fresh.newPage()
      await signIn(nextLogin, cleanUserCredentials('limited'))
      await waitForShell(nextLogin)
      await expect.poll(() => scheme(nextLogin)).toBe('dark')
    } finally {
      await fresh.close()
    }
    await page.goto('index.php?module=Contacts&view=Edit&app=MARKETING')
    await waitForShell(page)
    const lastName = page.locator('input[name="lastname"]').first()
    await lastName.fill('Unsaved example')
    await page.locator('#navbar a.userName').click()
    const formSwitch = page.getByRole('switch', { name: 'Dark mode' })
    await formSwitch.click()
    await expect.poll(() => scheme(page)).toBe('dark')
    await expect(lastName).toHaveValue('Unsaved example')
    await expect.poll(() => textContrast(lastName)).toBeGreaterThanOrEqual(4.5)
    await formSwitch.click()
    await expect.poll(() => scheme(page)).toBe('light')
    // Let the preferences editor start first. A late shell must preserve the live draft.
    let releaseShell: () => void = () => undefined
    const gate = new Promise<void>(resolve => { releaseShell = resolve })
    await other.route('**/assets/shell-*.js', async route => { await gate; await route.continue() })
    try {
      await other.goto(PREFERENCES, { waitUntil: 'commit' })
      await expect(other.locator('#mu-pref-mode')).toHaveValue('dark')
      await other.locator('#mu-pref-mode').selectOption('light')
      await expect.poll(() => scheme(other)).toBe('light')
    } finally {
      releaseShell()
    }
    await waitForShell(other)
    await expect.poll(() => scheme(other)).toBe('light')
    await other.locator('[data-mu-footer] [data-mu-action="save"]').click()
    await expect.poll(async () => (await personal(other))['appearance.colorMode']).toBe('light')
    await other.goto(LIST + '&modernui=off')
    await expect(other.locator('[data-mu-action="color-mode"]')).toHaveCount(0)
    await expect(other.locator('link[href*="module=ModernUI&action=Tokens"]')).toHaveCount(0)
  } finally {
    await savePersonal(other, otherBefore)
    await savePersonal(page, adminBefore)
    await saveGlobal(page, original.values)
    await ordinary.close()
  }
})

test('native values, record links, discussions, related lists and module cards follow the dark palette', async ({ page, context }) => {
  test.skip(!isClean, 'Uses the clean Vtiger inventory and creates one temporary discussion')
  await isolateNetwork(context)
  await page.goto(HOME)
  const global = await globalScope(page)
  const previous = await personal(page)
  const label = 'MU palette ' + Date.now().toString(36)
  let account = ''
  let contact = ''
  let comment = ''
  try {
    await patchGlobal(page, { 'theme.mode': 'all', 'theme.excludedScreens': [], 'layout.modules': [],
      'appearance.darkPrimaryColor': '#909090', 'appearance.darkSurface': '#505050', 'appearance.darkBackground': '#414141' })
    expect((await savePersonal(page, { locale: 'en-US', 'appearance.colorMode': 'dark', 'user.standardView': null })).ok).toBe(true)

    await page.goto('index.php?module=Products&view=List')
    await waitForShell(page)
    await readableOnDark(page.locator("tr.listViewEntries td[data-name='unit_price'] .value").first())

    const created = await post(page, { module: 'Accounts', action: 'SaveAjax', accountname: label, assigned_user_id: '1' })
    expect(created.ok).toBe(true)
    account = String(created.result['_recordId'])
    expect(account).toMatch(/^\d+$/)
    const linked = await post(page, { module: 'Contacts', action: 'SaveAjax', lastname: label, account_id: account, assigned_user_id: '1' })
    expect(linked.ok).toBe(true)
    contact = String(linked.result['_recordId'])
    expect(contact).toMatch(/^\d+$/)
    const note = await post(page, { module: 'ModComments', action: 'SaveAjax', related_to: account, commentcontent: label, assigned_user_id: '1' })
    expect(note.ok).toBe(true)
    comment = String(note.result['_recordId'] ?? note.result['id'])
    expect(comment).toMatch(/^\d+$/)

    const filter = encodeURIComponent(JSON.stringify([[['accountname', 'e', label]]]))
    await openCloudRecord(page, 'Accounts', account, '&search_params=' + filter)
    await recordTab(page, '[data-link-key="LBL_RECORD_DETAILS"]')
    await readableOnDark(page.locator('#Accounts_detailView_fieldValue_assigned_user_id .value a').first())
    await recordTab(page, '[data-link-key="LBL_RECORD_SUMMARY"]')
    await readableOnDark(page.locator('.recentComments .commentInfoContent').filter({ hasText: label }).first())
    await recordTab(page, '[data-module="ModComments"]')
    await readableOnDark(page.locator('.showcomments .commentInfoContent').filter({ hasText: label }).first())
    const reply = page.locator('.showcomments .replyComment:visible').first()
    await readableOnDark(reply)
    const rollupSwitch = page.locator('.bootstrap-switch-id-rollupcomments')
    await expect(rollupSwitch.locator('.bootstrap-switch-label')).toHaveCSS('background-image', 'none')
    await readableOnDark(rollupSwitch.locator('.bootstrap-switch-handle-off'))
    await reply.click()
    await readableOnDark(page.locator('.addCommentBlock textarea.commentcontent:visible').last())
    await recordTab(page, '[data-module="Contacts"]')
    await readableOnDark(page.locator('.relatedHeader .pageNumbersText').filter({ visible: true }).first())

    await page.goto('index.php?module=ModuleManager&parent=Settings&view=List')
    await waitForShell(page)
    await readableOnDark(page.locator('td.ModulemanagerSettings .moduleName h5').first())
    await expect(page.locator('td.ModulemanagerSettings input[type=checkbox]:checked').first()).toHaveCSS('background-image', /101820/)
    for (const width of [320, 390, 767]) {
      await page.setViewportSize({ width, height: 844 })
      const title = page.locator('#listview-actions h4.pull-left')
      const bar = page.locator('nav.app-fixed-navbar .module-action-bar')
      await expect.poll(async () => {
        const heading = await title.boundingBox()
        const toolbar = await bar.boundingBox()
        return heading && toolbar ? heading.y - toolbar.y - toolbar.height : -1
      }).toBeGreaterThanOrEqual(0)
    }
  } finally {
    try {
      if (/^\d+$/.test(comment)) expect((await post(page, { module: 'ModComments', action: 'DeleteAjax', record: comment })).ok).toBe(true)
      if (/^\d+$/.test(contact)) await deleteSynthetic(page, 'Contacts', contact, label)
      if (/^\d+$/.test(account)) await deleteSynthetic(page, 'Accounts', account, label)
    } finally {
      await savePersonal(page, previous)
      await saveGlobal(page, global.values)
    }
  }
})

test('module actions and list glyphs fit at all supported densities and scales', async ({ page }) => {
  test.skip(!isClean, 'Requires the seeded Module Manager, Products and Quotes')
  test.setTimeout(180_000)
  await page.goto(HOME)
  const values = (await bootstrap(page))['personal'] as { values: Record<string, unknown> }
  try {
    for (const density of ['compact', 'standard', 'comfortable']) {
      for (const scale of [90, 100, 110, 125]) {
        expect((await savePersonal(page, { 'appearance.density': density, 'appearance.fontScale': scale })).ok).toBe(true)
        await page.goto('index.php?module=ModuleManager&parent=Settings&view=List')
        await waitForShell(page)
        const block = page.locator('.moduleManagerBlock:has(.actions:not(.hide) button)').first()
        await block.hover()
        const action = block.locator('.actions button')
        await expect(action).toBeVisible()
        const fits = await action.evaluate(button => {
          const bounds = button.getBoundingClientRect()
          const cell = button.closest('td')?.getBoundingClientRect()
          const name = button.closest('.moduleManagerBlock')?.querySelector('.moduleName')?.getBoundingClientRect()
          if (!cell || !name) throw new Error('Missing module cell or name')
          return bounds.left >= name.right - 1 && bounds.right <= cell.right + 1
            && bounds.top >= cell.top - 1 && bounds.bottom <= cell.bottom + 1
        })
        expect(fits, density + ' ' + String(scale)).toBe(true)
        await action.click()
        await expect(block.locator('.dropdown-menu')).toBeVisible()
        for (const module of ['Products', 'Quotes']) {
          await page.goto('index.php?module=' + module + '&view=List')
          await waitForShell(page)
          await page.evaluate(() => document.fonts.ready)
          const glyphsFit = await page.locator('td.listViewEntryValue .fieldValue > .value').first().evaluate(value => {
            const ctx = document.createElement('canvas').getContext('2d')
            if (!ctx) throw new Error('Missing canvas text metrics')
            const style = getComputedStyle(value)
            ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily
            const ink = ctx.measureText('Ggjpqy')
            const mark = document.createElement('span')
            mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'
            value.append(mark)
            const baseline = mark.getBoundingClientRect().bottom
            mark.remove()
            const bounds = value.getBoundingClientRect()
            return baseline - ink.actualBoundingBoxAscent >= bounds.top - 0.5
              && baseline + ink.actualBoundingBoxDescent <= bounds.bottom + 0.5
          })
          expect(glyphsFit, module + ' ' + density + ' ' + String(scale)).toBe(true)
        }
      }
    }
  } finally {
    await savePersonal(page, { 'appearance.density': values.values['appearance.density'] ?? null,
      'appearance.fontScale': values.values['appearance.fontScale'] ?? null })
  }
})

test('list disclosures and native filter actions remain readable in each palette', async ({ page }) => {
  test.skip(!isClean, 'Uses the clean stand with seeded list filters')
  await page.goto(HOME)
  const values = (await bootstrap(page))['personal'] as { values: Record<string, unknown> }
  try {
    for (const mode of ['light', 'dark']) {
      expect((await savePersonal(page, { 'appearance.colorMode': mode })).ok).toBe(true)
      await page.goto('index.php?module=Products&view=List')
      await waitForShell(page)
      const filter = page.locator('.mu-list-filter:visible')
      const search = page.locator('.mu-list-search:visible')
      for (const control of [filter, search]) {
        await control.focus()
        await control.hover()
        expect(await textContrast(control)).toBeGreaterThanOrEqual(4.5)
      }
      if (await search.getAttribute('aria-expanded') !== 'true') await search.click()
      const button = page.locator('button[data-trigger="listSearch"]:visible').first()
      const icon = button.locator('i')
      await icon.hover()
      await expect(icon).toHaveCSS('color', await button.evaluate(e => getComputedStyle(e).color))
      expect(await textContrast(icon)).toBeGreaterThanOrEqual(3)
      await filter.click()
      expect(await textContrast(filter)).toBeGreaterThanOrEqual(4.5)
      const field = page.locator('#sidebar-essentials .search-list:visible')
      await field.fill('All')
      if (mode === 'dark') await readableOnDark(field)
      const item = page.locator('li.listViewFilter:visible').first()
      await item.hover()
      await item.locator('[rel=popover]').click()
      const popover = page.locator('.popover:visible').last()
      for (const selector of ['.duplicateFilter a', '.toggleDefault a']) {
        const action = popover.locator(selector)
        await action.focus()
        await action.hover()
        if (mode === 'dark') await readableOnDark(action)
        else expect(await textContrast(action)).toBeGreaterThanOrEqual(4.5)
      }
    }
  } finally {
    await savePersonal(page, { 'appearance.colorMode': values.values['appearance.colorMode'] ?? null })
  }
})
