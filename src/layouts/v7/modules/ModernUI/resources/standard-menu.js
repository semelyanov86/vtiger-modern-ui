/* Small standalone control for the stock v7 header. All items and messages come from the current user's server decision. */
(function () {
  'use strict';

  function screen() {
    var url = new URL(window.location.href);
    return {
      screenModule: url.searchParams.get('module') || '',
      screenView: url.searchParams.get('view') || '',
      screenParent: url.searchParams.get('parent') || ''
    };
  }

  async function request(fields, write) {
    var url = new URL('index.php', document.baseURI);
    var params = new URLSearchParams(Object.assign({ module: 'ModernUI' }, fields));
    var options = { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' } };
    if (write) {
      if (!window.csrfMagicToken) throw new Error('Missing session');
      params.set(window.csrfMagicName || '__vtrftk', window.csrfMagicToken);
      options.method = 'POST';
      options.body = params;
    } else {
      url.search = params.toString();
    }
    var response = await fetch(url, options);
    var data = await response.json();
    if (!response.ok || !data.success) throw new Error('Request failed');
    return data.result;
  }

  // v7 can change list state by AJAX without updating every parameter in the address bar.
  function currentListUrl() {
    var url = new URL(window.location.href);
    if (url.searchParams.get('view') !== 'List' || !document.getElementById('listViewContent')) return url;
    try {
      var controller = window.Vtiger_List_Js.getInstance();
      var state = controller.getDefaultParams();
      ['page', 'viewname', 'orderby', 'sortorder', 'search_params', 'tag_params', 'starFilterMode', 'tag'].forEach(function (key) {
        var value = state[key];
        if ((typeof value === 'string' || typeof value === 'number') && value !== '' && value !== '[]' && value !== '[[]]') {
          url.searchParams.set(key, String(value));
        } else if (Object.prototype.hasOwnProperty.call(state, key)) {
          url.searchParams.delete(key);
        }
      });
    } catch (error) {
      // Third-party lists without the standard v7 controller retain their current URL.
    }
    return url;
  }

  async function mount() {
    var profile = document.querySelector('nav.app-fixed-navbar #navbar > ul.navbar-nav > li > div > a.userName');
    var profileItem = profile && profile.closest('li');
    if (!profileItem || document.getElementById('mu-standard-menu')) return;
    var menu = await request(Object.assign({ action: 'Bootstrap', mode: 'standardMenu' }, screen()), false);
    if (!menu || !profileItem.isConnected || document.getElementById('mu-standard-menu')) return;

    var box = document.createElement('li');
    box.id = 'mu-standard-menu';
    box.className = 'dropdown';
    // Stock v7 styles its action icons through li > div > a.
    var control = document.createElement('div');
    var toggle = document.createElement('a');
    toggle.href = '#';
    toggle.setAttribute('role', 'button');
    toggle.className = 'fa fa-desktop dropdown-toggle';
    toggle.id = 'mu-standard-menu-trigger';
    toggle.dataset.toggle = 'dropdown';
    toggle.dataset.target = '#mu-standard-menu';
    toggle.setAttribute('aria-controls', 'mu-standard-menu-items');
    toggle.setAttribute('aria-haspopup', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', menu.label);
    toggle.title = menu.label;
    control.appendChild(toggle);
    var list = document.createElement('ul');
    list.id = 'mu-standard-menu-items';
    list.className = 'dropdown-menu dropdown-menu-right';
    list.setAttribute('aria-labelledby', toggle.id);
    Object.assign(list.style, { width: 'max-content', maxWidth: 'calc(100vw - 16px)' });
    var title = document.createElement('li');
    title.className = 'dropdown-header';
    title.textContent = menu.title;
    list.appendChild(title);

    var busy = false;
    var edited = false;
    function noteEdit(event) {
      if (event.isTrusted && event.target instanceof Element && event.target.closest('form#EditView, form.recordEditView, .modal.in form, #overlayPageContent.in form, [contenteditable="true"]')) edited = true;
    }
    document.addEventListener('input', noteEdit);
    document.addEventListener('change', noteEdit);
    function mayLeave() {
      var editor = document.querySelector('form#EditView, #overlayPageContent.in form, .modal.in form, [contenteditable="true"]:focus');
      return (!edited && !editor) || window.confirm(menu.leave);
    }
    menu.items.forEach(function (item) {
      if (item.id === 'moduleSettings') {
        var divider = document.createElement('li');
        divider.className = 'divider';
        divider.setAttribute('role', 'separator');
        list.appendChild(divider);
      }
      var li = document.createElement('li');
      var anchor = document.createElement('a');
      anchor.dataset.muItem = item.id;
      anchor.textContent = item.label;
      anchor.href = item.url || '#';
      anchor.style.whiteSpace = 'normal';
      li.appendChild(anchor);
      if (item.hint) {
        var hint = document.createElement('small');
        hint.id = 'mu-standard-choice-hint';
        hint.className = 'help-block';
        Object.assign(hint.style, { margin: '0 20px 4px', maxWidth: '24em' });
        hint.textContent = item.hint;
        li.appendChild(hint);
        anchor.setAttribute('aria-describedby', hint.id);
      }
      anchor.addEventListener('click', async function (event) {
        if (item.url) {
          if (!event.ctrlKey && !event.metaKey && !mayLeave()) event.preventDefault();
          return;
        }
        event.preventDefault();
        if (busy || !mayLeave()) return;
        busy = true;
        try {
          var fields = item.id === 'sessionView'
            ? Object.assign({ action: 'Preferences', mode: 'sessionView', choice: 'modern' }, screen())
            : { action: 'Preferences', mode: 'save', values: JSON.stringify({ 'user.standardView': false }) };
          var destination = currentListUrl();
          await request(fields, true);
          if (destination.href === window.location.href) window.location.reload();
          else window.location.replace(destination.href);
        } catch (error) {
          busy = false;
          var helper = window.app && window.app.helper;
          if (helper && typeof helper.showErrorNotification === 'function') helper.showErrorNotification({ message: menu.error });
          else window.alert(menu.error);
        }
      });
      list.appendChild(li);
    });
    box.append(control, list);
    profileItem.before(box);

    // Keep the compact popup out of the stock navbar's floated action row.
    var style = document.createElement('style');
    style.textContent = [
      '#mu-standard-menu :focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }',
      '@media (max-width: 767px) {',
      '  #mu-standard-menu-items { position: fixed; top: var(--mu-popup-top); left: var(--mu-popup-left); right: auto;',
      '    max-height: calc(100vh - var(--mu-popup-top) - 8px); overflow-y: auto; background-color: #fff; border: 1px solid #ccc; }',
      '  #mu-standard-menu-items > li > a { color: inherit; }',
      '  #mu-standard-menu-items > li > a:hover, #mu-standard-menu-items > li > a:focus { background-color: #f5f5f5; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
    var compact = window.matchMedia('(max-width: 767px)');
    function placeMenu() {
      if (!compact.matches || !box.classList.contains('open')) return;
      var anchor = toggle.getBoundingClientRect();
      list.style.setProperty('--mu-popup-top', anchor.bottom + 'px');
      var width = list.getBoundingClientRect().width;
      var left = Math.max(8, Math.min(anchor.right - width, document.documentElement.clientWidth - width - 8));
      list.style.setProperty('--mu-popup-left', left + 'px');
    }
    new MutationObserver(placeMenu).observe(box, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', placeMenu);
  }

  function start() {
    // A missing or inactive extension must leave the native header usable.
    mount().catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}());
