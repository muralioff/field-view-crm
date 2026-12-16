/* ============================================================
   Planner Settings — where the left navigation's Planner Settings lands
   Beat_Planner_UXD build: crm-beat-planner-settings (two tabs),
   crm-beat-planner-config's summary card (in-planner-settings), and
   crm-beat-planner-user-permission.

   Planner Configuration: the saved planner as a card; its Edit button
   opens the wizard, which keeps the same tabs above its steps. Before
   a planner is saved, a prompt to configure one.
   User Permission: profiles per permission level, from the shared
   component in src/user-permissions.js (also used by onboarding).
   ============================================================ */
(function () {
  const S = Planner.state;
  const { escape } = Planner;
  const $ = id => document.getElementById(id);

  /* ── Tabs ──────────────────────────────────────────── */
  const tabs = [...document.querySelectorAll('.pst-tab')];

  function showTab(name, focus) {
    tabs.forEach(tab => {
      const on = tab.dataset.tab === name;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      $(tab.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) tab.focus();
    });
    history.replaceState(null, '', name === 'permissions' ? '#permissions' : location.pathname);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showTab(tab.dataset.tab));
    tab.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      showTab(tabs[(i + step + tabs.length) % tabs.length].dataset.tab, true);
    });
  });

  /* ── Planner Configuration ─────────────────────────── */
  if (S.saved) {
    $('pst-card').hidden = false;
    $('pst-name').textContent = S.name || 'Untitled planner';
    $('pst-name').title = S.name || '';
    $('pst-modules').innerHTML = S.modules.length
      ? S.modules.map(m => `<span class="pst-chip">${escape(m.module)}</span>`).join('')
      : '<span class="pst-none">-</span>';

    const stats = [
      ['Visit types', String(S.visitTypes.length)],
      ['Model', S.model === 'top-down' ? 'Top Down' : 'Bottom Up'],
      ...(S.model === 'bottom-up' && S.approval ? [['Approval', 'Required']] : []),
      ['Last Updated by', 'Murali'],
    ];
    $('pst-stats').innerHTML = stats
      .map(([k, v]) => `<div class="pst-stat"><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('');

    /* The wizard opens on its first step with every step reachable */
    $('pst-edit').addEventListener('click', () => {
      S.furthest = Planner.STEPS.length - 1;
      Planner.save();
    });
  } else {
    $('pst-landing').hidden = false;
  }

  /* ── User Permission ───────────────────────────────── */
  /* The shared component (src/user-permissions.js) */
  BPPermissions.mount($('pst-perm-rows'), { idPrefix: 'pst' });

  showTab(location.hash === '#permissions' ? 'permissions' : 'config');
  Planner.showFlash();
})();
