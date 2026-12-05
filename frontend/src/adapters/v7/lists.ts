/**
 * Cloud list composition around the ORIGINAL v7 list (design.md §13.8). CSS lays out the existing action bar,
 * module buttons, table and sidebar. This scope owns only disclosure buttons and presentation attributes. It never
 * copies rows, changes list parameters, moves jQuery nodes or handles a business action. List.js remains responsible
 * for filters, selection, search, pagination, columns, tags and extension actions, including after AJAX replacement.
 */
import type { IslandScope } from '../../boot/runtime'

export interface ListTexts {
  filters: string
  search: string
  more: string
  close: string
  rowActions: string
}

export interface ListOptions {
  /** layout.listSearch: the search row stays open, the magnifier toggle is not shown. */
  alwaysSearch: boolean
}

function button(name: string, icon: string, label: string): HTMLButtonElement {
  const element = document.createElement('button')
  element.type = 'button'
  element.className = `mu-list-${name}`
  element.title = label
  element.setAttribute('aria-label', label)
  element.setAttribute('aria-expanded', 'false')
  const glyph = document.createElement('span')
  glyph.className = `fa fa-${icon}`
  glyph.setAttribute('aria-hidden', 'true')
  element.appendChild(glyph)
  return element
}

/** One disclosure for the native Import action, shared by list and full-record toolbars. */
export function startImportMenu(scope: IslandScope, nav: Element, label: string): void {
  const add = nav.querySelector<HTMLButtonElement>('#appnav button[id$="_listView_basicAction_LBL_ADD_RECORD"]')
  const item = nav.querySelector<HTMLButtonElement>('#appnav button[id$="_basicAction_LBL_IMPORT"]')
  const group = item?.closest('li')
  if (!add || !item || !group) return
  const originalId = group.id
  if (!originalId) group.id = 'mu-list-import'
  const trigger = button('more', 'angle-down', label)
  trigger.setAttribute('aria-controls', group.id)
  add.after(trigger)
  add.setAttribute('data-mu-list-add', '')
  group.setAttribute('data-mu-list-import', '')
  const setOpen = (open: boolean): void => {
    document.documentElement.toggleAttribute('data-mu-list-more', open)
    trigger.setAttribute('aria-expanded', String(open))
  }
  scope.listen(trigger, 'click', () => {
    const open = trigger.getAttribute('aria-expanded') !== 'true'
    setOpen(open)
    if (open) item.focus()
  })
  scope.listen(group, 'click', () => { setOpen(false) })
  scope.listen(document, 'click', event => {
    if (event.target instanceof Node && !trigger.contains(event.target) && !group.contains(event.target)) setOpen(false)
  })
  scope.listen(document, 'keydown', event => {
    if (event instanceof KeyboardEvent && event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
      setOpen(false)
      trigger.focus()
      event.preventDefault()
    }
  })
  scope.onDispose(() => {
    setOpen(false)
    trigger.remove()
    add.removeAttribute('data-mu-list-add')
    group.removeAttribute('data-mu-list-import')
    if (!originalId) group.removeAttribute('id')
  })
}

export function startLists(scope: IslandScope, texts: ListTexts, options: ListOptions = { alwaysSearch: false }): void {
  const html = document.documentElement
  const content = document.querySelector<HTMLElement>('#listViewContent.listViewPageDiv')
  const nav = document.querySelector('#page > nav.app-fixed-navbar')
  // The same contract as skin/_cloud-lists.scss. Stage 17: action containers of core lists with their own templates
  // (email templates, recycle bin) and the core lists whose table is inside #listview-actions (reports, recycle bin).
  const embeddedModule = document.querySelector('.main-container-Reports, .main-container-RecycleBin') !== null
  const embedded = content?.querySelector('#listview-actions > .row ~ * #table-content') != null
  if (content === null || nav === null
    || (document.querySelector('#view[value="List"]') === null && document.querySelector('.main-container-RecycleBin') === null)
    || content.querySelector('#listview-actions :is(.listViewActionsContainer, .recordDependentListActions, .btn-toolbar)') === null
    || (content.querySelector('#listview-actions #table-content') !== null && !(embedded && embeddedModule))) {
    return
  }
  const sidebar = document.getElementById('sidebar-essentials')
  const controls = nav.querySelector<HTMLElement>('.mu-list-controls[data-mu-preview]') ?? document.createElement('div')
  controls.removeAttribute('data-mu-preview')
  controls.removeAttribute('aria-hidden')
  controls.className = 'mu-list-controls'
  controls.setAttribute('data-mu-root', 'list-controls')
  if (!controls.isConnected) nav.appendChild(controls)

  const adopt = (name: string, icon: string, title: string): HTMLButtonElement => {
    const control = controls.querySelector<HTMLButtonElement>('.mu-list-' + name) ?? button(name, icon, title)
    control.disabled = false
    control.title = title
    control.setAttribute('aria-label', title)
    control.setAttribute('aria-expanded', 'false')
    return control
  }
  const filter = adopt('filter', 'filter', texts.filters)
  // The accessible name contains the visible name of the current list (WCAG 2.5.3): "Select list or tag: All".
  filter.removeAttribute('aria-label')
  const purpose = document.createElement('span')
  purpose.className = 'sr-only'
  purpose.textContent = `${texts.filters}: `
  filter.appendChild(purpose)
  const label = document.createElement('span')
  label.className = 'mu-list-filter-label'
  filter.appendChild(label)
  const caret = filter.querySelector<HTMLSpanElement>('.fa-angle-down') ?? document.createElement('span')
  caret.className = 'fa fa-angle-down'
  caret.setAttribute('aria-hidden', 'true')
  filter.appendChild(caret)
  if (sidebar !== null) {
    filter.setAttribute('aria-controls', sidebar.id)
    if (!filter.isConnected) controls.prepend(filter)
  }
  const search = adopt('search', 'search', texts.search)
  if (!search.isConnected) controls.appendChild(search)

  const changed = new Map<Element, Map<string, string | null>>()
  const attribute = (element: Element, name: string, value: string): void => {
    let previous = changed.get(element)
    if (previous === undefined) {
      previous = new Map()
      changed.set(element, previous)
    }
    if (!previous.has(name)) previous.set(name, element.getAttribute(name))
    if (element.getAttribute(name) !== value) element.setAttribute(name, value)
  }

  let frame: number | null = null
  const schedule = (): void => { frame ??= window.requestAnimationFrame(refresh) }
  const disclosure = (name: string, trigger: HTMLButtonElement, open: boolean): void => {
    html.toggleAttribute(`data-mu-list-${name}`, open)
    trigger.setAttribute('aria-expanded', String(open))
    schedule()
  }
  const closeFilters = (focus = false): void => {
    disclosure('filters', filter, false)
    if (focus) filter.focus()
  }
  // floatThead reparents the original thead on resize, including the resize caused by opening search.
  // Preserve focus on that same input across the move; otherwise a following Enter can target body.
  let searchFocus: HTMLElement | null = null
  scope.listen(document, 'focusin', (event) => {
    const target = event.target
    searchFocus = target instanceof HTMLElement && content.contains(target)
      && target.closest('.searchRow') !== null ? target : null
  })
  scope.listen(document, 'pointerdown', (event) => {
    if (!(event.target instanceof Node) || !searchFocus?.contains(event.target)) searchFocus = null
  }, { capture: true })
  if (sidebar !== null) {
    attribute(sidebar, 'role', 'region')
    attribute(sidebar, 'aria-label', texts.filters)
    const close = button('close', 'times', texts.close)
    close.removeAttribute('aria-expanded')
    sidebar.prepend(close)
    scope.listen(close, 'click', () => { closeFilters(true) })
    scope.onDispose(() => { close.remove() })
    scope.listen(filter, 'click', () => {
      const open = !html.hasAttribute('data-mu-list-filters')
      disclosure('filters', filter, open)
      if (open) (sidebar.querySelector<HTMLElement>('.search-list, .search-folders') ?? sidebar.querySelector<HTMLElement>('a[href]'))?.focus()
    })
    // Let the native click handler read the original link and change the URL before closing the panel.
    scope.listen(sidebar, 'click', (event) => {
      if (event.target instanceof Element && event.target.closest('a.filterName, .module-extensions a, .tagLabel') !== null) {
        closeFilters()
      }
    })
  }
  scope.listen(search, 'click', () => {
    if (options.alwaysSearch) return
    const open = !html.hasAttribute('data-mu-list-search')
    disclosure('search', search, open)
    if (open) content.querySelector<HTMLElement>('.searchRow input:not([type="hidden"]), .searchRow select')?.focus()
    // floatThead owns the original thead; its resize handler recalculates the spacer after the row opens/closes.
    window.dispatchEvent(new Event('resize'))
  })

  startImportMenu(scope, nav, texts.more)
  scope.listen(document, 'click', (event) => {
    if (!(event.target instanceof Node)) return
    // Native popovers for filter settings and tags may be attached to body.
    const inPopover = event.target instanceof Element && event.target.closest('.popover, .modal, .select2-drop') !== null
    if (!inPopover && !sidebar?.contains(event.target) && !filter.contains(event.target)) closeFilters()
  })
  scope.listen(document, 'keydown', (event) => {
    if (!(event instanceof KeyboardEvent) || event.key !== 'Escape' || event.defaultPrevented) return
    if (html.hasAttribute('data-mu-list-filters')) {
      closeFilters(true)
      event.preventDefault()
    }
  })

  const refresh = (): void => {
    frame = null
    const active = sidebar?.querySelector('.tag.active .tagLabel') ?? sidebar?.querySelector('.listViewFilter.active .filterName, .lists-menu .active a')
    const name = active?.getAttribute('title') ?? active?.textContent.trim() ?? texts.filters
    if (label.textContent !== name) label.textContent = name
    filter.title = `${texts.filters}: ${name}`
    search.hidden = options.alwaysSearch || content.querySelector('.searchRow') === null

    const tail = content.querySelector<HTMLElement>('#listview-actions')
    const bar = embedded ? tail?.querySelector<HTMLElement>(':scope > .row') ?? null : tail
    if (bar !== null) {
      html.style.setProperty('--mu-list-tail', `${String(Math.ceil(bar.getBoundingClientRect().width))}px`)
    }
    // Full accessible text stays in the DOM and in the native title. Only static values are clipped; edit widgets are
    // not touched. A cell without a native title gains one, undone on teardown.
    for (const cell of content.querySelectorAll<HTMLElement>('td.listViewEntryValue:not([title])')) {
      attribute(cell, 'title', cell.textContent.trim())
    }
    // Icon-only buttons of the action bar (mass Edit, Delete, Tags …) are icon buttons in one white box. Marked here instead
    // of :has(> .fa:only-child) in the stylesheet: that :has() made every insertion of an element with a class restyle the
    // page (stage 19). Undone on teardown.
    for (const button of content.querySelectorAll<HTMLElement>('.listViewActionsContainer .btn-default')) {
      const only = button.children.length === 1 ? button.children[0] : undefined
      if (only !== undefined && button.textContent.trim() === '' && (only.classList.contains('fa') || only.className.startsWith('vicon-'))) {
        attribute(button, 'data-mu-icon-only', '')
        if (only.classList.contains('fa') && button.parentElement?.classList.contains('btn-group') === true) {
          attribute(button.parentElement, 'data-mu-icon-group', '')
        }
      }
    }
    // Keyboard equivalents for the non-semantic controls of v7 (native handlers still receive their click).
    for (const control of document.querySelectorAll<HTMLElement>('#sidebar-essentials [data-toggle="popover"], #listViewContent .listColumnFilter:not(.disabled), #listViewContent .table-actions span[data-toggle="dropdown"]')) {
      attribute(control, 'tabindex', '0')
      attribute(control, 'role', 'button')
      const title = control.getAttribute('title')
      if (title !== null) attribute(control, 'aria-label', title)
      // The "more" menu of a row is an icon only in v7; the cloud layout shows it on every row, so it needs a name.
      else if (control.matches('.table-actions span[data-toggle="dropdown"]')) attribute(control, 'aria-label', texts.rowActions)
    }
    // Extension output before the native action bar is a separate summary region. No module names or business fields.
    const parent = tail?.parentElement
    if (parent !== null && parent !== undefined) {
      for (const child of parent.children) {
        if (child === tail) break
        if (child instanceof HTMLElement && !['INPUT', 'SCRIPT', 'STYLE', 'LINK'].includes(child.tagName)
          && !child.classList.contains('essentials-toggle') && child.getBoundingClientRect().height > 0) {
          attribute(child, 'data-mu-list-summary', '')
          // Optional summary cards: preserve links, numbers and the original status colour as an accent.
          for (const card of child.querySelectorAll<HTMLElement>('div:has(> a[href]):has(> dd)')) {
            if (!card.hasAttribute('data-mu-list-counter')) {
              const color = getComputedStyle(card).backgroundColor
              attribute(card, 'style', `${card.getAttribute('style') ?? ''};--mu-summary-accent:${color}`)
              attribute(card, 'data-mu-list-counter', '')
              if (card.parentElement !== null) attribute(card.parentElement, 'data-mu-list-counters', '')
            }
          }
        }
      }
    }
  }
  scope.listen(document, 'keydown', (event) => {
    if (event instanceof KeyboardEvent && ['Enter', ' '].includes(event.key)
      && event.target instanceof HTMLElement && changed.has(event.target) && event.target.getAttribute('role') === 'button') {
      event.preventDefault()
      event.target.click()
    }
  })
  scope.observe(content, { childList: true, subtree: true }, (records) => {
    const focused = searchFocus
    if (focused !== null) {
      if (!focused.isConnected || !html.hasAttribute('data-mu-list-search')) searchFocus = null
      else if (document.activeElement === document.body
        && records.some((record) => Array.from(record.removedNodes).some((node) => node.contains(focused)))) {
        focused.focus({ preventScroll: true })
      }
    }
    schedule()
  })
  if (sidebar !== null) scope.observe(sidebar, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }, schedule)
  scope.onAppEvent('post.listViewFilter.click', schedule)
  scope.onAppEvent('Post.ListRow.Checked', schedule)
  scope.onAppEvent('Post.ListRow.UnChecked', schedule)
  scope.listen(content, 'change', schedule)
  scope.listen(window, 'resize', schedule, { passive: true })
  html.setAttribute('data-mu-lists', '')
  // Existing searches must remain visible after reload/Back, including filters restored from the server session.
  // With layout.listSearch the row is open from the first paint (tokens stylesheet) and stays open.
  const searchParams = content.querySelector<HTMLInputElement>('#currentSearchParams')?.value ?? ''
  if (options.alwaysSearch || (searchParams !== '' && searchParams !== '[]' && searchParams !== '[[]]')) disclosure('search', search, true)
  refresh()
  window.dispatchEvent(new Event('resize'))
  scope.onDispose(() => {
    searchFocus = null
    if (frame !== null) window.cancelAnimationFrame(frame)
    controls.remove()
    for (const [element, attributes] of changed) {
      for (const [name, value] of attributes) {
        if (value === null) element.removeAttribute(name)
        else element.setAttribute(name, value)
      }
    }
    for (const name of ['lists', 'list-filters', 'list-search']) html.removeAttribute(`data-mu-${name}`)
    html.style.removeProperty('--mu-list-tail')
    window.dispatchEvent(new Event('resize'))
  })
}
