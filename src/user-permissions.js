/* ============================================================
   User Permission — profiles per permission level
   Beat_Planner_UXD build: crm-beat-planner-user-permission.

   Shared by Planner Settings (its User Permission tab) and the
   onboarding's second step. Each level is a multi-select: the list
   ticks and unticks, Backspace drops the last chip. A level can be
   locked (Custom, in the build's demo data): its value shows but
   cannot change, with a lock where the caret was.

   Usage: BPPermissions.mount(containerEl, { idPrefix: 'pst' })
   Needs Planner (src/planner-wizard.js) for escape().
   ============================================================ */
window.BPPermissions = (function () {
  /* Demo data from the build (routes/crm/tab/plannerconfig.js @design-stub) */
  const PROFILES = ['Administrator', 'Standard', 'Area Manager', 'Sales Manager', 'Field Executive'];
  const LEVELS = [
    { key: 'beat_admin', title: 'Beat Admin',
      desc: ['Beat Admin will have access to Planner Configuration along with other modules of Beat Planner app'],
      selected: ['Administrator'] },
    { key: 'manage_beats', title: 'Manage Beats (Team)',
      desc: [['Top-Down:', 'Plan, schedule and manage Beats for your team.'],
             ['Bottom-Up:', 'Approve and manage Beats for your team.']],
      selected: [] },
    { key: 'execute_beats', title: 'Execute Beats',
      desc: [['Top-Down:', 'Execute the beats owned by yourself.'],
             ['Bottom-Up:', 'Submit beats for approval and execute approved Beats.']],
      selected: [] },
    { key: 'custom', title: 'Custom',
      desc: ['Profiles configured with custom permissions of Beat Planner will be listed here.'],
      selected: ['Area Manager'], locked: true },
  ];

  /* Kept apart from the planner: permissions belong to the app */
  const PERM_KEY = 'bp-permissions';

  function load() {
    let perms = {};
    try { perms = JSON.parse(sessionStorage.getItem(PERM_KEY)) || {}; } catch { perms = {}; }
    LEVELS.forEach(l => { if (!Array.isArray(perms[l.key]) || l.locked) perms[l.key] = l.selected.slice(); });
    return perms;
  }

  function mount(container, { idPrefix = 'pst' } = {}) {
    const { escape } = Planner;
    const perms = load();
    const save = () => { try { sessionStorage.setItem(PERM_KEY, JSON.stringify(perms)); } catch { /* private mode */ } };

    const descHtml = d => (Array.isArray(d)
      ? `<p class="pst-perm-desc"><b>${escape(d[0])}</b> ${escape(d[1])}</p>`
      : `<p class="pst-perm-desc">${escape(d)}</p>`);

    container.innerHTML = LEVELS.map(l => `
      <div class="pst-perm-row">
        <div class="pst-perm-info">
          <h3 class="pst-perm-title" id="${idPrefix}-l-${l.key}">${escape(l.title)}</h3>
          ${l.desc.map(descHtml).join('')}
        </div>
        <div class="pst-perm-field">
          <div class="pst-ms${l.locked ? ' locked' : ''}" data-key="${l.key}" role="combobox"
               tabindex="${l.locked ? -1 : 0}" aria-haspopup="listbox" aria-expanded="false"
               aria-labelledby="${idPrefix}-l-${l.key}" aria-controls="${idPrefix}-ms-list-${l.key}"
               ${l.locked ? 'aria-disabled="true"' : ''}>
            <span class="pst-ms-chips"></span>
            ${l.locked
              ? '<i class="ti ti-lock pst-ms-lock" aria-hidden="true"></i>'
              : '<span class="pst-ms-caret" aria-hidden="true"></span>'}
          </div>
          <ul class="pst-ms-list" id="${idPrefix}-ms-list-${l.key}" role="listbox" aria-multiselectable="true"
              aria-labelledby="${idPrefix}-l-${l.key}" hidden></ul>
        </div>
      </div>`).join('');

    function renderChips(box) {
      const chosen = perms[box.dataset.key];
      box.querySelector('.pst-ms-chips').innerHTML = chosen.length
        ? chosen.map(p => `<span class="pst-ms-chip">${escape(p)}</span>`).join('')
        : '<span class="pst-ms-ph">Select profiles</span>';
    }

    let open = null;      // the box whose list is showing
    let active = 0;

    function renderList(box) {
      const list = box.nextElementSibling;
      const chosen = perms[box.dataset.key];
      list.innerHTML = PROFILES.map((p, i) => `
        <li class="pst-ms-opt${i === active ? ' active' : ''}" role="option" id="${list.id}-o${i}"
            data-p="${escape(p)}" aria-selected="${chosen.includes(p)}">
          <span class="pst-ms-check" aria-hidden="true"></span>${escape(p)}
        </li>`).join('');
      box.setAttribute('aria-activedescendant', `${list.id}-o${active}`);
    }

    function openList(box) {
      if (open && open !== box) closeList();
      if (open === box) return;
      open = box;
      active = 0;
      box.classList.add('open');
      box.setAttribute('aria-expanded', 'true');
      box.nextElementSibling.hidden = false;
      renderList(box);
    }

    function closeList() {
      if (!open) return;
      open.classList.remove('open');
      open.setAttribute('aria-expanded', 'false');
      open.removeAttribute('aria-activedescendant');
      open.nextElementSibling.hidden = true;
      open = null;
    }

    function toggle(box, profile) {
      const key = box.dataset.key;
      perms[key] = perms[key].includes(profile)
        ? perms[key].filter(p => p !== profile)
        : PROFILES.filter(p => p === profile || perms[key].includes(p));
      save();
      renderChips(box);
      if (open === box) renderList(box);
    }

    container.querySelectorAll('.pst-ms').forEach(box => {
      renderChips(box);
      if (box.classList.contains('locked')) return;

      box.addEventListener('mousedown', e => {
        e.preventDefault();
        box.focus();
        if (open === box) closeList(); else openList(box);
      });

      box.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (open !== box) { openList(box); return; }
          active = Math.min(PROFILES.length - 1, Math.max(0, active + (e.key === 'ArrowDown' ? 1 : -1)));
          renderList(box);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (open !== box) openList(box); else toggle(box, PROFILES[active]);
        } else if (e.key === 'Escape' && open === box) {
          e.preventDefault();
          closeList();
        } else if (e.key === 'Backspace' && perms[box.dataset.key].length) {
          toggle(box, perms[box.dataset.key].at(-1));
        } else if (e.key === 'Tab') {
          closeList();
        }
      });

      box.addEventListener('blur', () => setTimeout(() => { if (open === box && document.activeElement !== box) closeList(); }, 0));

      const list = box.nextElementSibling;
      list.addEventListener('mousedown', e => e.preventDefault());
      list.addEventListener('click', e => {
        const opt = e.target.closest('.pst-ms-opt');
        if (!opt) return;
        active = PROFILES.indexOf(opt.dataset.p);
        toggle(box, opt.dataset.p);
      });
    });

    document.addEventListener('mousedown', e => {
      if (open && !open.parentElement.contains(e.target)) closeList();
    });

    return { get: () => JSON.parse(JSON.stringify(perms)) };
  }

  return { mount, PROFILES, LEVELS };
})();
