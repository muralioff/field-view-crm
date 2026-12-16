/* ============================================================
   Left Navigation component
   Usage:
     <aside id="app-sidebar" class="app-sidebar" data-active="beats"></aside>
     <script src="src/sidebar.js"></script>
   The data-active value matches an item `key` below. data-hide takes a
   space-separated list of item keys to leave out on that page, e.g.
   data-hide="config".

   App switcher: the logo opens the Zoho apps menu. Inside Beat Planner,
   Beat Planner is ticked. With ?app=crm in the URL (or data-app="crm")
   the page is the CRM itself: the logo reads Zoho CRM, the Beat Planner
   items leave the navigation, and Beat Planner is listed under Ready to
   install until it is installed (sessionStorage bp-installed). Picking
   it raises 'bp-app' on window ({ action: 'install' | 'open' }) and, in
   a frame, posts the same to the parent; with no listener it opens the
   onboarding or the app.
   ============================================================ */
(function () {
  /* Content keys (src/strings.js) where the page loads them; the text
     here is the fallback for pages that do not */
  const T = (key, fallback) => (window.Strings ? Strings.t(key, null, fallback) : fallback);

  /* Items and icons from Figma 7454:81940 (src/nav-icons). Planner
     Settings (the saved planner, its wizard and User Permission) takes
     the place Agents and MCP had. */
  const TOP_ITEMS = [
    { key: 'home',      tkey: 'home',      label: 'Home',      icon: 'home',      href: 'home.html' },
    { key: 'reports',   tkey: 'reports',   label: 'Reports',   icon: 'reports',   href: '#' },
    { key: 'dashboard', tkey: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: '#' },
    { key: 'config',    tkey: 'configuration', label: 'Planner Settings', icon: 'configuration', href: 'planner-settings.html' },
  ];

  const MODULE_ITEMS = [
    { key: 'beats',        tkey: 'beats',        label: 'Beats',         icon: 'beats',         href: 'beat-list.html' },
    { key: 'tracking',     tkey: 'liveTracking', label: 'Live Tracking', icon: 'live-tracking', href: '#' },
    { key: 'field-view',   tkey: 'fieldView',    label: 'Field View',    icon: 'field-view',    href: 'non-map.html' },
    { key: 'visits',       tkey: 'visits',       label: 'Beat Visits',   icon: 'beat-visits',   href: '#' },
    { key: 'expenses',     tkey: 'expenses',     label: 'Beat Expenses', icon: 'beat-expenses', href: 'beat-expenses.html' },
    { key: 'address-book', tkey: 'addressBook',  label: 'Address Book',  icon: 'address-book',  href: '#' },
  ];

  /* The CRM's own modules, grouped in a folder the way the CRM sidebar
     groups them: open by default, the choice remembered per viewer */
  const CRM_FOLDER = { key: 'crm-modules', label: 'CRM Modules' };
  const CRM_ITEMS = [
    { key: 'contacts',    tkey: 'contacts',     label: 'Contacts',      icon: 'contacts',      href: '#' },
    { key: 'deals',       tkey: 'deals',        label: 'Deals',         icon: 'deals',         href: '#' },
    { key: 'accounts',    tkey: 'accounts',     label: 'Accounts',      icon: 'accounts',      href: '#' },
    { key: 'orders',      tkey: 'salesOrders',  label: 'Sales Orders',  icon: 'sales-orders',  href: '#' },
  ];
  const FOLDER_KEY = 'sb-folder-crm-modules';

  /* Items that belong to Beat Planner, left out on the CRM's own pages */
  const BP_ONLY = ['config', 'beats', 'tracking', 'field-view', 'visits', 'expenses', 'address-book'];
  const INSTALLED_KEY = 'bp-installed';

  const isCrm = root => root.getAttribute('data-app') === 'crm'
    || new URLSearchParams(location.search).get('app') === 'crm';
  const isInstalled = () => { try { return sessionStorage.getItem(INSTALLED_KEY) === '1'; } catch { return false; } };

  /* The Zoho CRM mark: two linked rings on the CRM blue */
  const CRM_MARK = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.1">
      <rect x="2.6" y="7.2" width="11.2" height="9.6" rx="4.8" transform="rotate(-28 8.2 12)"/>
      <rect x="10.2" y="7.2" width="11.2" height="9.6" rx="4.8" transform="rotate(-28 15.8 12)"/></svg>`;
  const appIcon = app => (app === 'crm'
    ? `<span class="sb-app-icon crm">${CRM_MARK}</span>`
    : '<span class="sb-app-icon bp"><img src="src/nav-icons/logo.svg" alt="" aria-hidden="true" /></span>');

  function itemHtml(it, active) {
    const cls = 'sb-item' + (it.key === active ? ' active' : '');
    return `<a class="${cls}" data-key="${it.key}" href="${it.href}">
      <span class="sb-icon"><img src="src/nav-icons/${it.icon}.svg" alt="" aria-hidden="true" /></span><span>${T(`sidebar.item.${it.tkey}`, it.label)}</span>
    </a>`;
  }

  function render(root) {
    const active = root.getAttribute('data-active') || '';
    const showLogo = root.getAttribute('data-logo') !== 'false';
    const hidden = (root.getAttribute('data-hide') || '').split(/\s+/).filter(Boolean);
    const shown = items => items.filter(it => !hidden.includes(it.key));
    root.classList.add('app-sidebar');
    const crm = isCrm(root);
    if (crm) hidden.push(...BP_ONLY);
    const logoHtml = showLogo ? `
      <div class="sb-logo">
        <button class="sb-switch" type="button" aria-haspopup="menu" aria-expanded="false">
          ${crm
            ? `<span class="sb-logo-icon crm">${CRM_MARK}</span>`
            : '<span class="sb-logo-icon"><img src="src/nav-icons/logo.svg" alt="" aria-hidden="true" /></span>'}
          <span class="sb-logo-name">${crm ? 'Zoho CRM' : T('sidebar.logo.name', 'Beat Planner')}</span>
          <img class="sb-logo-caret" src="src/nav-icons/logo-caret.svg" alt="" aria-hidden="true" />
        </button>
        <button class="sb-collapse" aria-label="${T('sidebar.collapse.ariaLabel', 'Collapse sidebar')}">
          <img src="src/nav-icons/collapse.svg" alt="" aria-hidden="true" />
        </button>
      </div>` : '';
    root.innerHTML = `
      ${logoHtml}
      <ul class="sb-nav">
        ${shown(TOP_ITEMS).map(it => `<li>${itemHtml(it, active)}</li>`).join('')}
      </ul>

      <div class="sb-divider"></div>

      <div class="sb-section">
        <img class="sb-section-icon" src="src/nav-icons/modules.svg" alt="" aria-hidden="true" />
        <span class="sb-section-title">${T('sidebar.section.modules', 'Modules')}</span>
        <i class="ti ti-dots sb-section-more" aria-hidden="true"></i>
      </div>

      <ul class="sb-nav">
        ${shown(MODULE_ITEMS).map(it => `<li>${itemHtml(it, active)}</li>`).join('')}
        ${folderHtml(shown(CRM_ITEMS), active)}
      </ul>
    `;

    /* The CRM's Home stays on the CRM */
    if (crm) root.querySelectorAll('.sb-item[data-key="home"]').forEach(a => { a.href = 'home.html?app=crm'; });

    const sw = root.querySelector('.sb-switch');
    if (sw) sw.addEventListener('click', e => { e.stopPropagation(); toggleMenu(root, sw, crm); });

    const folder = root.querySelector('.sb-folder');
    if (folder) {
      folder.addEventListener('click', () => {
        const open = folder.getAttribute('aria-expanded') !== 'true';
        setFolder(root, open);
        try { localStorage.setItem(FOLDER_KEY, open ? '1' : '0'); } catch { /* private mode */ }
      });
    }
  }

  /* ── App switcher ──────────────────────────────────── */
  let menuEl = null;

  function closeMenu(returnFocus) {
    if (!menuEl) return;
    const sw = menuEl._opener;
    menuEl.remove();
    menuEl = null;
    sw.setAttribute('aria-expanded', 'false');
    if (returnFocus) sw.focus();
  }

  function appItem(app, label, { current = false, action = '' } = {}) {
    return `<button class="sb-app-item${current ? ' current' : ''}" type="button" role="menuitem"
        data-app="${app}" data-action="${action}"${current ? ' aria-current="true"' : ''}>
        ${appIcon(app)}<span class="sb-app-name">${label}</span>
        ${current ? '<span class="sb-app-tick" aria-hidden="true"><i class="ti ti-check"></i></span>' : ''}
      </button>`;
  }

  function toggleMenu(root, sw, crm) {
    if (menuEl) { closeMenu(true); return; }
    const installed = isInstalled();
    const bpLabel = T('sidebar.logo.name', 'Beat Planner');
    let html = crm
      ? appItem('crm', 'Zoho CRM', { current: true })
        + (installed
          ? appItem('bp', bpLabel, { action: 'open' })
          : `<div class="sb-app-label" role="presentation">Ready to install</div>${appItem('bp', bpLabel, { action: 'install' })}`)
      : appItem('crm', 'Zoho CRM', { action: 'crm' }) + appItem('bp', bpLabel, { current: true });
    html += `<div class="sb-app-sep" role="separator"></div>
      <button class="sb-app-item manage" type="button" role="menuitem" data-action="manage">
        <span class="sb-app-icon plain"><i class="ti ti-settings" aria-hidden="true"></i></span><span class="sb-app-name">Manage Apps</span>
      </button>`;

    menuEl = document.createElement('div');
    menuEl.className = 'sb-app-menu';
    menuEl.setAttribute('role', 'menu');
    menuEl.setAttribute('aria-label', 'Zoho apps');
    menuEl.innerHTML = html;
    menuEl._opener = sw;
    document.body.appendChild(menuEl);
    const r = sw.getBoundingClientRect();
    menuEl.style.left = `${Math.max(8, r.left - 4)}px`;
    menuEl.style.top = `${r.bottom + 6}px`;
    sw.setAttribute('aria-expanded', 'true');
    const items = [...menuEl.querySelectorAll('.sb-app-item')];
    (menuEl.querySelector('.sb-app-item:not(.current)') || items[0]).focus();

    menuEl.addEventListener('click', e => {
      const item = e.target.closest('.sb-app-item');
      if (!item) return;
      const action = item.dataset.action;
      closeMenu(!action || action === 'manage');
      if (action === 'install' || action === 'open') announce(action);
      else if (action === 'crm') location.href = 'home.html?app=crm';
    });
    menuEl.addEventListener('keydown', e => {
      const at = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
      } else if (e.key === 'Tab') closeMenu(false);
    });
  }

  /* Tell the page (or the onboarding around this frame) which app was
     picked; with nobody listening, go there */
  function announce(action) {
    const evt = new CustomEvent('bp-app', { detail: { action }, cancelable: true });
    const handled = !window.dispatchEvent(evt);
    if (window.parent !== window) {
      window.parent.postMessage({ source: 'bp-sidebar', action }, location.origin);
      return;
    }
    if (!handled) location.href = action === 'install' ? 'onboarding.html#install' : 'onboarding.html#setup';
  }

  document.addEventListener('mousedown', e => {
    if (menuEl && !menuEl.contains(e.target) && !e.target.closest('.sb-switch')) closeMenu(false);
  });
  window.addEventListener('resize', () => closeMenu(false));

  function folderOpen(items, active) {
    /* The page being shown is never hidden inside a closed folder */
    if (items.some(it => it.key === active)) return true;
    try { return localStorage.getItem(FOLDER_KEY) !== '0'; } catch { return true; }
  }

  function folderHtml(items, active) {
    if (!items.length) return '';
    const open = folderOpen(items, active);
    const id = `sb-${CRM_FOLDER.key}`;
    return `<li class="sb-folder-wrap">
      <button class="sb-item sb-folder" type="button" aria-expanded="${open}" aria-controls="${id}">
        <span class="sb-icon"><img src="src/nav-icons/folder.svg" alt="" aria-hidden="true" /></span><span>${T('sidebar.folder.crmModules', CRM_FOLDER.label)}</span>
        <i class="ti ti-chevron-down sb-folder-caret" aria-hidden="true"></i>
      </button>
      <ul class="sb-sub" id="${id}"${open ? '' : ' hidden'}>
        ${items.map(it => `<li>${itemHtml(it, active)}</li>`).join('')}
      </ul>
    </li>`;
  }

  function setFolder(root, open) {
    const folder = root.querySelector('.sb-folder');
    folder.setAttribute('aria-expanded', String(open));
    root.querySelector('.sb-sub').hidden = !open;
  }

  function init() {
    document.querySelectorAll('#app-sidebar, .app-sidebar[data-active]').forEach(render);
  }

  /* On a page with content keys, wait for them so the labels never flash */
  const start = () => (window.Strings ? Strings.ready.then(init) : init());
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
