/** Contribution acceptance on stock v7 and the ModernUI shell. */
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { isClean, cleanUserCredentials, crmUrl } from './env'
import { bootstrap, globalScope, patchGlobal, saveGlobal, savePersonal } from './settings-api'
import { HOME, ISLAND, LOADER, SKIN, TOKENS, isolateNetwork, signIn, waitForShell } from './support'

const LIST = 'index.php?module=Contacts&view=List&app=MARKETING&page=1'
const MENU = '#mu-standard-menu'
const TRIGGER = '#mu-standard-menu-trigger'
const langs = {
  'en-US': 'Return to ModernUI', 'ru-RU': 'Вернуться в ModernUI', 'de-DE': 'Zurück zu ModernUI',
  'es-MX': 'Volver a ModernUI', 'es-ES': 'Volver a ModernUI',
}

async function choose(page: Page, id: string) {
  await page.locator(`${ISLAND} .mu-system-menu__trigger`).click()
  await page.locator(`#mu-overlay-root [data-mu-item="${id}"]`).click()
  await expect(page.locator(MENU)).toBeVisible()
}

async function checkStockToolbar(page: Page, route: string, screenshot: boolean) {
  await page.goto(route)
  const menu = page.locator(MENU)
  const toggle = page.locator(TRIGGER)
  const panel = page.locator('#navbar')
  const profile = panel.locator('a.userName')
  const tasks = panel.locator('a.taskManagement')

  for (const width of [2560, 1920, 1600, 1440, 1366, 1024, 768, 767, 683, 390, 320]) {
    await page.setViewportSize({ width, height: width === 1920 ? 1080 : 840 })
    if (await panel.isHidden()) {
      await page.locator('button[data-target="#navbar"]').click()
      await expect(panel).toHaveClass(/\bin\b/)
    }
    await expect(toggle).toBeVisible()
    await expect(panel.locator('ul.navbar-nav > li#mu-standard-menu + li a.userName')).toHaveCount(1)
    if (await tasks.count()) {
      await expect(panel.locator('li:has(a.taskManagement) + li#mu-standard-menu')).toHaveCount(1)
    }
    const placement = await toggle.evaluate(el => {
      const r = el.getBoundingClientRect()
      const logo = document.querySelector('nav .company-logo img')?.getBoundingClientRect()
      if (!logo) throw new Error('Missing stock company logo')
      const underPointer = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return {
        hitsIcon: el.contains(underPointer),
        clearsLogo: r.left >= logo.right || r.right <= logo.left || r.top >= logo.bottom || r.bottom <= logo.top,
      }
    })
    expect(placement, `${String(width)} px on ${route}`).toEqual({ hitsIcon: true, clearsLogo: true })
    if (width >= 768) {
      const icon = await toggle.boundingBox()
      const user = await profile.boundingBox()
      if (!icon || !user) throw new Error('Missing stock toolbar action')
      expect(icon.x + icon.width).toBeLessThanOrEqual(user.x + 1)
      expect(Math.abs((icon.y + icon.height / 2) - (user.y + user.height / 2))).toBeLessThanOrEqual(2)
    }
    const profileBeforeOpen = await profile.boundingBox()
    await toggle.press('Space')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const list = menu.locator('ul.dropdown-menu')
    await expect(list).toBeVisible()
    expect(await profile.boundingBox()).toEqual(profileBeforeOpen)
    const edges = await list.evaluate(n => {
      const r = n.getBoundingClientRect()
      return r.left >= 0 && r.right <= document.documentElement.clientWidth + 1
    })
    expect(edges, `Open menu fits at ${String(width)} px`).toBe(true)
    await menu.locator('a[data-mu-item]').last().click({ trial: true })
    if (width < 768) {
      const first = menu.locator('a[data-mu-item]').first()
      await expect(first).toHaveCSS('color', await list.evaluate(el => getComputedStyle(el).color))
      await toggle.press('ArrowDown')
      await expect(first).toBeFocused()
      await expect(first).toHaveCSS('outline-style', 'solid')
    }
    const out = process.env['MU_CONTRIBUTION_SHOTS']
    if (screenshot && width === 1920 && out) {
      mkdirSync(out, { recursive: true })
      const rect = await list.boundingBox()
      if (!rect) throw new Error('Missing open menu')
      const x = Math.max(0, Math.floor(rect.x) - 100)
      await page.screenshot({ path: resolve(out, 'menu-clasico-usuario.png'), clip: { x, y: 0, width: width - x, height: Math.ceil(rect.y + rect.height) + 8 } })
    }
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
  }
}

test('standard header round trips for both roles, five locales and a voluntary session', async ({ browser, page }) => {
  test.skip(!isClean, 'Uses the restricted fixture account')
  test.setTimeout(240_000)
  page.setDefaultTimeout(15_000)
  await isolateNetwork(page.context())
  await page.goto(HOME)
  const original = await globalScope(page)
  await patchGlobal(page, { 'theme.mode': 'all', 'theme.allowOptOut': true })
  const ordinary = await browser.newContext({ baseURL: crmUrl(), storageState: { cookies: [], origins: [] } })
  await isolateNetwork(ordinary)
  const user = await ordinary.newPage()
  user.setDefaultTimeout(15_000)
  try {
    await signIn(user, cleanUserCredentials('limited'))
    console.info('[standard header] signed in as both roles')
    for (const [current, admin] of [[page, true], [user, false]] as const) {
      await current.goto(LIST)
      const before = (await bootstrap(current))['personal'] as {values: Record<string, unknown>}
      try {
        for (const locale of Object.keys(langs) as (keyof typeof langs)[]) {
          console.info(`[standard header] ${admin ? 'administrator' : 'ordinary user'} ${locale}`)
          expect((await savePersonal(current, { locale, 'user.standardView': true })).ok).toBe(true)
          await current.goto(LIST)
          const toggle = current.locator(TRIGGER)
          await expect(toggle).toBeVisible()
          await toggle.focus()
          await toggle.press('Enter')
          const menu = current.locator(MENU)
          await expect(menu.locator('a[data-mu-item]')).toHaveCount(admin ? 5 : 2)
          await expect(menu.locator('[data-mu-item="standardView"]')).toHaveText(langs[locale])
          await expect(menu.locator('[data-mu-item="preferences"]')).toHaveAttribute('href', /module=ModernUI&view=Preferences/)
          for (const id of ['moduleSettings', 'crmSettings', 'users']) await expect(menu.locator(`[data-mu-item="${id}"]`)).toHaveCount(admin ? 1 : 0)
          await toggle.press('ArrowDown')
          await expect(menu.locator('[data-mu-item="preferences"]')).toBeFocused()
          await current.keyboard.press('Escape')
          await expect(toggle).toBeFocused()
        }
        if (admin) await checkStockToolbar(current, 'index.php?module=ModernUI&parent=Settings&view=Index', false)
        await checkStockToolbar(current, LIST, !admin)
        await current.setViewportSize({ width: 1366, height: 840 })
        await current.locator(TRIGGER).click()
        await current.locator(`${MENU} [data-mu-item="standardView"]`).click()
        await waitForShell(current)
        await expect(current).toHaveURL(/module=Contacts&view=List&app=MARKETING&page=1/)
        await expect(current.locator(MENU)).toHaveCount(0)
        console.info('[standard header] saved choice returned, checking voluntary session and recovery')
        await choose(current, 'safeMode')
        await current.reload()
        await expect(current.locator(TRIGGER)).toBeVisible()
        for (const asset of [SKIN, TOKENS, LOADER]) await expect(current.locator(asset)).toHaveCount(0)
        await current.goto(LIST + '&modernui=off')
        await expect(current.locator(`${MENU},script[src*="standard-menu.js"]`)).toHaveCount(0)
        await current.goto(LIST + '&modernui=on')
        await expect(current.locator(MENU)).toBeVisible()
        expect((await savePersonal(current, { 'user.standardView': true })).ok).toBe(true)
        await current.reload()
        await current.locator(TRIGGER).click()
        await expect(current.locator(`${MENU} [aria-describedby]`)).toBeVisible()
        await current.locator(`${MENU} [data-mu-item="sessionView"]`).click()
        await expect(current.locator(`${MENU} [data-mu-item="standardView"]`)).toHaveCount(1)
        await current.locator(TRIGGER).click()
        await current.locator(`${MENU} [data-mu-item="standardView"]`).click()
        await waitForShell(current)
        await choose(current, 'standardView')
        await current.locator(TRIGGER).click()
        await current.locator(`${MENU} [data-mu-item="preferences"]`).click()
        await expect(current).toHaveURL(/module=ModernUI&view=Preferences/)
      } finally {
        await savePersonal(current, { locale: before.values['locale'] ?? null, 'user.standardView': before.values['user.standardView'] ?? null })
      }
    }
  } finally {
    await ordinary.close()
    await saveGlobal(page, original.values)
  }
})

test('return keeps an applied v7 list search and lets the user keep an unsaved edit', async ({ page }) => {
  page.setDefaultTimeout(15_000)
  await isolateNetwork(page.context())
  await page.goto(HOME)
  const previous = await globalScope(page)
  const personal = (await bootstrap(page))['personal'] as { values: Record<string, unknown> }
  try {
    await patchGlobal(page, { 'theme.mode': 'all', 'theme.allowOptOut': true })
    expect((await savePersonal(page, { 'user.standardView': true })).ok).toBe(true)
    await page.goto(LIST)
    const search = page.locator('#listViewContent .searchRow input[name="lastname"]').first()
    await search.fill('MU-query-120')
    await search.press('Enter')
    await page.waitForLoadState('networkidle')
    await page.locator(TRIGGER).click()
    await page.locator(`${MENU} [data-mu-item="standardView"]`).click()
    await waitForShell(page)
    await expect(search).toHaveValue('MU-query-120')
    await choose(page, 'standardView')
    await page.goto('index.php?module=Contacts&view=Edit&app=MARKETING')
    const lastName = page.locator('#EditView input[name="lastname"]')
    await lastName.fill('Keep my unsaved text')
    const url = page.url()
    await page.locator(TRIGGER).click()
    const confirmation = page.waitForEvent('dialog').then(async dialog => {
      expect(dialog.type()).toBe('confirm')
      await dialog.dismiss()
    })
    await Promise.all([confirmation, page.locator(`${MENU} [data-mu-item="standardView"]`).click()])
    await expect(page).toHaveURL(url)
    await expect(lastName).toHaveValue('Keep my unsaved text')
    await expect(page.locator(MENU)).toBeVisible()
    expect(((await bootstrap(page))['personal'] as {values: Record<string, unknown>}).values['user.standardView']).toBe(true)
  } finally {
    await savePersonal(page, { 'user.standardView': personal.values['user.standardView'] ?? null })
    await saveGlobal(page, previous.values)
  }
})

test('a saved choice follows the account across sign-in and a voluntary session stays local', async ({ browser, page }) => {
  test.skip(!isClean, 'Uses fresh sign-ins of the restricted fixture account')
  test.setTimeout(120_000)
  await isolateNetwork(page.context())
  await page.goto(HOME)
  const original = await globalScope(page)
  const first = await browser.newContext({ baseURL: crmUrl(), storageState: { cookies: [], origins: [] } })
  const next = await browser.newContext({ baseURL: crmUrl(), storageState: { cookies: [], origins: [] } })
  const user = await first.newPage()
  const other = await next.newPage()
  await isolateNetwork(first)
  await isolateNetwork(next)
  let saved: unknown = null
  try {
    await patchGlobal(page, { 'theme.mode': 'all', 'theme.allowOptOut': true })
    await signIn(user, cleanUserCredentials('limited'))
    await user.goto(LIST)
    saved = ((await bootstrap(user))['personal'] as {values: Record<string, unknown>}).values['user.standardView'] ?? null
    expect((await savePersonal(user, { 'user.standardView': true })).ok).toBe(true)
    await signIn(other, cleanUserCredentials('limited'))
    await other.goto(LIST)
    await expect(other.locator(MENU)).toBeVisible()
    await other.locator(TRIGGER).click()
    await other.locator(`${MENU} [data-mu-item="standardView"]`).click()
    await waitForShell(other)
    await choose(other, 'safeMode')
    await user.reload()
    await waitForShell(user)
    await expect(user.locator(MENU)).toHaveCount(0)
    await other.reload()
    await expect(other.locator(MENU)).toBeVisible()
    await patchGlobal(page, { 'theme.excludedScreens': [{ module: 'Contacts', view: 'List', parent: '*' }] })
    await other.reload()
    await expect(other.locator(`${MENU},script[src*="standard-menu.js"]`)).toHaveCount(0)
    await patchGlobal(page, { 'theme.excludedScreens': [], 'theme.mode': 'off' })
    await other.reload()
    await expect(other.locator(`${MENU},script[src*="standard-menu.js"]`)).toHaveCount(0)
  } finally {
    await savePersonal(user, { 'user.standardView': saved })
    await first.close()
    await next.close()
    await saveGlobal(page, original.values)
  }
})

test('the first standard view fits the populated table without a refresh for a restricted user', async ({ browser, page }) => {
  test.skip(!isClean, 'Uses the restricted fixture account and seeded quotes')
  await page.goto(HOME)
  const original = await globalScope(page)
  const context = await browser.newContext({ baseURL: crmUrl(), storageState: { cookies: [], origins: [] } })
  const user = await context.newPage()
  let saved: unknown = null
  const table = user.locator('#listview-table')
  const height = () => table.evaluate(el => {
    const content = el.closest('#table-content')
    if (!content) throw new Error('Missing stock list viewport')
    return { viewport: content.clientHeight, table: el.getBoundingClientRect().height }
  })
  try {
    await isolateNetwork(context)
    await patchGlobal(page, { 'theme.mode': 'all', 'theme.allowOptOut': true })
    await signIn(user, cleanUserCredentials('limited'))
    await user.goto('index.php?module=Quotes&view=List')
    saved = ((await bootstrap(user))['personal'] as {values: Record<string, unknown>}).values['user.standardView'] ?? null
    expect((await savePersonal(user, { 'user.standardView': false })).ok).toBe(true)
    await user.reload()
    for (const action of ['safeMode', 'standardView'] as const) {
      await waitForShell(user)
      const row = table.locator('tr.listViewEntries').first()
      await expect(row).toBeVisible()
      const record = await row.getAttribute('data-id')
      if (!record) throw new Error('Missing seeded record identifier')
      await choose(user, action)
      await expect.poll(async () => {
        const size = await height()
        return size.viewport >= size.table - 1
      }).toBe(true)
      const first = await height()
      await user.reload()
      await expect(row).toBeVisible()
      await expect(row).toHaveAttribute('data-id', record)
      await expect.poll(async () => Math.abs((await height()).viewport - first.viewport)).toBeLessThanOrEqual(2)
      await user.locator(TRIGGER).click()
      await user.locator(`${MENU} [data-mu-item="${action === 'safeMode' ? 'sessionView' : 'standardView'}"]`).click()
    }
  } finally {
    await savePersonal(user, { 'user.standardView': saved })
    await context.close()
    await saveGlobal(page, original.values)
  }
})
