/* ============================================================
   Quick Setup — full screen, Zia-assisted
   quick-setup.html. Start → Zia reads the CRM → four questions →
   Review → Build → Beats list. Set it up myself asks the same four
   questions with nothing filled in.

   Zia's answers (ZIA below) stand in for what it would read from the
   CRM: roles, modules with addresses, recent meetings, profiles. Every
   step opens filled in, so the admin only checks and confirms; nothing
   reaches the planner until Set up Beat Planner on Review.

   Saves to the wizard state (Planner, src/planner-wizard.js) in the
   same shape as the full Planner Configuration, and the permissions
   to the same store as Planner Settings (bp-permissions).

   Each screen has a hash so a review can open straight on it:
   #start #scan #model #modules #visits #team #review #build
   #manual opens Set it up myself on its first question
   ============================================================ */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = Planner.state;
  const { LIMITS } = Planner;

  /* ── What Zia read from the CRM (demo data) ────────── */
  const FIELDS = {
    Billing:  { street: 'Billing Street', city: 'Billing City', state: 'Billing State', pincode: 'Billing Code', country: 'Billing Country' },
    Shipping: { street: 'Shipping Street', city: 'Shipping City', state: 'Shipping State', pincode: 'Shipping Code', country: 'Shipping Country' },
    Mailing:  { street: 'Mailing Street', city: 'Mailing City', state: 'Mailing State', pincode: 'Mailing Zip', country: 'Mailing Country' },
    Address:  { street: 'Street', city: 'City', state: 'State', pincode: 'Zip Code', country: 'Country' },
  };
  const ZIA = {
    model: 'top-down',
    modules: [
      { module: 'Accounts', icon: 'ti-building', records: 1240, options: ['Billing', 'Shipping'], address: 'Billing',  filled: 96, on: true },
      { module: 'Contacts', icon: 'ti-user',     records: 3410, options: ['Mailing', 'Shipping'], address: 'Shipping', filled: 88, on: true },
      { module: 'Deals',    icon: 'ti-coin',     records: 1830, options: ['Billing', 'Shipping'], address: 'Billing',  filled: 64, on: true },
      { module: 'Leads',    icon: 'ti-user-plus', records: 2960, options: ['Address'],            address: 'Address',  filled: 12, on: false },
    ],
    visitTypes: [
      { name: 'Sales Call', duration: '15', seen: 612 },
      { name: 'Follow-up',  duration: '15', seen: 384 },
      { name: 'Product Demo', duration: '30', seen: 130 },
    ],
    radius: '50',
    adhoc: true,
    perms: { beat_admin: ['Administrator'], manage_beats: ['Sales Manager'], execute_beats: ['Field Executive', 'Standard'] },
  };
  const PROFILES = ['Administrator', 'Standard', 'Area Manager', 'Sales Manager', 'Field Executive'];
  const LEVELS = [
    { key: 'beat_admin', title: 'Beat Admin', desc: 'Sets up Beat Planner and uses all of it.' },
    { key: 'manage_beats', title: 'Manage Beats', desc: { 'top-down': 'Plans, schedules and manages Beats for their team.', 'bottom-up': 'Approves and manages Beats for their team.' } },
    { key: 'execute_beats', title: 'Execute Beats', desc: { 'top-down': 'Runs the Beats assigned to them.', 'bottom-up': 'Plans their own Beats, sends them for approval and runs them.' } },
  ];
  const CUSTOM = { title: 'Custom', profiles: ['Area Manager'] };
  const RADII = ['25', '50', '100', '200'];

  /* ── The draft ─────────────────────────────────────── */
  /* With Zia, every answer starts as Zia's. Set it up myself asks the
     same questions with nothing chosen: no Zia notes, no suggestions */
  let mode = 'zia';
  const D = {};
  function startDraft(next) {
    mode = next;
    const zia = mode === 'zia';
    document.body.classList.toggle('qs-manual', !zia);
    Object.assign(D, {
      model: zia ? ZIA.model : null,
      approval: true,
      modules: ZIA.modules.map(m => ({ ...m, on: zia ? m.on : false, address: zia ? m.address : m.options[0] })),
      visitTypes: zia ? ZIA.visitTypes.map(v => ({ name: v.name, duration: v.duration })) : [{ name: '', duration: '15' }],
      radius: zia ? ZIA.radius : '50',
      auto: false,
      adhoc: zia ? ZIA.adhoc : false,
      adhocApproval: false,
      perms: zia ? JSON.parse(JSON.stringify(ZIA.perms)) : { beat_admin: [], manage_beats: [], execute_beats: [] },
    });
    $('qs-rail-note').hidden = !zia;
    furthest = 0;
  }

  /* ── Screens ───────────────────────────────────────── */
  const STEPS = [
    { key: 'model',   title: 'Operating model', desc: 'Who plans the Beats.' },
    { key: 'modules', title: 'Modules',         desc: 'Records reps visit.' },
    { key: 'visits',  title: 'Visits',          desc: 'Visit types and check-in.' },
    { key: 'team',    title: 'Team access',     desc: 'Profiles for each level.' },
    { key: 'review',  title: 'Review',          desc: 'Check and set up.' },
  ];
  const SCREENS = ['start', 'scan', ...STEPS.map(s => s.key), 'build'];
  let screen = 'start';
  let furthest = 0;            // the furthest step reached, for the rail

  function show(next, { focus = true } = {}) {
    screen = next;
    const stepIndex = STEPS.findIndex(s => s.key === next);
    $('qs-start').hidden = next !== 'start';
    $('qs-scan').hidden = next !== 'scan';
    $('qs-build').hidden = next !== 'build';
    $('qs-shell').hidden = stepIndex < 0;
    STEPS.forEach(s => { $('qs-' + s.key).hidden = s.key !== next; });
    if (stepIndex >= 0) {
      furthest = Math.max(furthest, stepIndex);
      draw[next]();
      drawRail(stepIndex);
      $('qs-back').textContent = 'Back';
      $('qs-next').textContent = next === 'review' ? 'Set up Beat Planner' : 'Continue';
      $('qs-scroll').scrollTop = 0;
    }
    try { history.replaceState(null, '', '#' + next); } catch { /* file:// */ }
    if (focus) {
      const h = document.querySelector(`[data-screen="${next}"] .qs-h1`);
      if (h) requestAnimationFrame(() => h.focus({ preventScroll: true }));
    }
  }

  /* ── Progress rail ─────────────────────────────────── */
  function answer(key) {
    switch (key) {
      case 'model': return !D.model ? 'Not chosen' : D.model === 'top-down' ? 'Top-Down' : `Bottom-Up${D.approval ? ', with approval' : ''}`;
      case 'modules': return D.modules.filter(m => m.on).map(m => m.module).join(', ') || 'None yet';
      case 'visits': return `${D.visitTypes.length} visit type${D.visitTypes.length === 1 ? '' : 's'}, ${D.radius} m check-in`;
      case 'team': {
        const n = new Set(LEVELS.flatMap(l => D.perms[l.key])).size;
        return `${n} profile${n === 1 ? '' : 's'}`;
      }
      default: return '';
    }
  }

  function drawRail(at) {
    const pct = Math.round((at / STEPS.length) * 100);
    $('qs-pct').textContent = pct + '%';
    $('qs-bar').setAttribute('aria-valuenow', pct);
    $('qs-bar-fill').style.width = pct + '%';
    $('qs-steps').innerHTML = STEPS.map((s, i) => {
      const state = i < at ? 'done' : i === at ? 'active' : 'idle';
      const reachable = i <= furthest && i !== at;
      const body = `<span class="qs-mark" aria-hidden="true">${state === 'done' ? '<i class="ti ti-check"></i>' : ''}</span>
        <span class="qs-step-text"><span class="qs-step-title">${esc(s.title)}</span>
        <span class="qs-step-desc">${esc(state === 'done' ? answer(s.key) : s.desc)}</span></span>`;
      return `<li class="qs-step ${state}"${state === 'active' ? ' aria-current="step"' : ''}>
        ${reachable ? `<button type="button" class="qs-step-btn" data-go="${s.key}">${body}<span class="qs-sr"> (${state === 'done' ? 'done, change' : 'go back'})</span></button>` : `<div class="qs-step-btn">${body}</div>`}
      </li>`;
    }).join('');
  }
  $('qs-steps').addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b) show(b.dataset.go);
  });

  /* ── Start ─────────────────────────────────────────── */
  $('qs-start-go').addEventListener('click', () => {
    const pick = document.querySelector('input[name="qs-start"]:checked').value;
    startDraft(pick);
    if (pick === 'manual') show('model');
    else scan();
  });

  /* ── Zia reads the CRM ─────────────────────────────── */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function scan() {
    show('scan');
    const items = [...document.querySelectorAll('#qs-scan-list li')];
    items.forEach(li => li.className = '');
    items[0].className = 'busy';
    let i = 0;
    const tick = () => {
      items[i].className = 'done';
      i += 1;
      if (i < items.length) { items[i].className = 'busy'; setTimeout(tick, reduced ? 150 : 650); }
      else setTimeout(() => show('model'), reduced ? 150 : 500);
    };
    setTimeout(tick, reduced ? 150 : 650);
  }

  /* ── Shared bits ───────────────────────────────────── */
  function setSwitch(btn, on) { btn.setAttribute('aria-checked', String(on)); }
  function bindSwitch(btn, get, set) {
    btn.addEventListener('click', () => { set(!get()); setSwitch(btn, get()); afterChange(); });
  }
  function afterChange() { drawRail(STEPS.findIndex(s => s.key === screen)); }

  const draw = {};

  /* ── Step 1: Operating model ───────────────────────── */
  draw.model = () => {
    document.querySelectorAll('input[name="qs-model"]').forEach(r => { r.checked = r.value === D.model; });
    $('qs-approval-row').hidden = D.model !== 'bottom-up';
    setSwitch($('qs-approval'), D.approval);
  };
  document.querySelectorAll('input[name="qs-model"]').forEach(r => r.addEventListener('change', () => {
    D.model = r.value;
    $('qs-model-err').textContent = '';
    draw.model();
    afterChange();
  }));
  bindSwitch($('qs-approval'), () => D.approval, v => { D.approval = v; });

  /* ── Step 2: Modules ───────────────────────────────── */
  /* Address credits: one per record with an address; 1,000 come with
     Beat Planner. Shown here, where picking modules changes the count */
  const ADDRESS_INCLUDED = 1000;
  const addressCount = () => D.modules.filter(m => m.on).reduce((n, m) => n + Math.round(m.records * m.filled / 100), 0);
  const fmt = n => n.toLocaleString('en-IN');

  function drawCredits() {
    const need = addressCount();
    const line = $('qs-mod-credits');
    const over = need > ADDRESS_INCLUDED;
    line.classList.toggle('over', over);
    line.innerHTML = '<i class="ti ti-map-pin" aria-hidden="true"></i><span>'
      + (over
        ? `<b>${fmt(need)} records</b> to put on the map. ${fmt(ADDRESS_INCLUDED)} address credits are included; buy the rest in Planner Settings, or start with fewer modules.`
        : `<b>${fmt(need)} records</b> to put on the map, covered by the ${fmt(ADDRESS_INCLUDED)} address credits included.`)
      + '</span>';
  }

  draw.modules = () => {
    drawCredits();
    $('qs-mods').innerHTML = D.modules.map((m, i) => {
      const low = m.filled < 50;
      return `<div class="qs-mod${m.on ? ' on' : ''}">
        <label class="qs-mod-pick">
          <input type="checkbox" data-mod="${i}"${m.on ? ' checked' : ''} />
          <span class="qs-box" aria-hidden="true"><i class="ti ti-check"></i></span>
          <span class="qs-mod-ic" aria-hidden="true"><i class="ti ${m.icon}"></i></span>
          <span class="qs-mod-text">
            <span class="qs-mod-name">${esc(m.module)}${mode === 'zia' && ZIA.modules[i].on ? ' <span class="qs-tag zia">Suggested</span>' : ''}</span>
            <span class="qs-mod-meta">${m.records.toLocaleString('en-IN')} records · <span class="${low ? 'low' : ''}">${m.filled}% have an address</span></span>
          </span>
        </label>
        <div class="qs-mod-addr">
          <label for="qs-addr-${i}">Address</label>
          ${m.options.length > 1
            ? `<select id="qs-addr-${i}" data-addr="${i}"${m.on ? '' : ' disabled'}>${m.options.map(o => `<option${o === m.address ? ' selected' : ''}>${o}</option>`).join('')}</select>`
            : `<span class="qs-mod-fixed" id="qs-addr-${i}">${esc(m.options[0])}</span>`}
        </div>
      </div>`;
    }).join('');
  };
  $('qs-mods').addEventListener('change', e => {
    const box = e.target.closest('[data-mod]');
    const sel = e.target.closest('[data-addr]');
    if (box) {
      D.modules[box.dataset.mod].on = box.checked;
      $('qs-mods-err').textContent = '';
      draw.modules();
      $('qs-mods').querySelector(`[data-mod="${box.dataset.mod}"]`).focus();
    }
    if (sel) D.modules[sel.dataset.addr].address = sel.value;
    afterChange();
  });

  /* ── Step 3: Visits ────────────────────────────────── */
  draw.visits = () => {
    drawVisitTypes();
    $('qs-radius').innerHTML = RADII.map(r => `<button type="button" role="radio" aria-checked="${r === D.radius}" tabindex="${r === D.radius ? 0 : -1}" data-r="${r}">${r} m${mode === 'zia' && r === ZIA.radius ? ' <i class="ti ti-sparkles" aria-label="Suggested by Zia"></i>' : ''}</button>`).join('');
    setSwitch($('qs-auto'), D.auto);
    setSwitch($('qs-adhoc'), D.adhoc);
    const apShown = D.adhoc && D.model === 'bottom-up' && D.approval;
    $('qs-adhoc-ap-row').hidden = !apShown;
    setSwitch($('qs-adhoc-ap'), D.adhocApproval);
  };

  function drawVisitTypes() {
    $('qs-vt').innerHTML = D.visitTypes.map((v, i) => {
      const z = mode === 'zia' && ZIA.visitTypes.find(x => x.name === v.name);
      return `<div class="qs-vt-row" data-row="${i}">
        <label class="qs-sr" for="qs-vt-n${i}">Visit type ${i + 1} name</label>
        <input class="qs-input" id="qs-vt-n${i}" data-f="name" value="${esc(v.name)}" maxlength="50" placeholder="Visit type name" autocomplete="off" />
        <label class="qs-sr" for="qs-vt-d${i}">Visit type ${i + 1} longest duration, in minutes</label>
        <span class="qs-affix"><input class="qs-input" id="qs-vt-d${i}" data-f="duration" value="${esc(v.duration)}" inputmode="numeric" maxlength="3" /><span aria-hidden="true">min</span></span>
        <span class="qs-vt-seen">${z ? `${z.seen} in 90 days` : ''}</span>
        <button class="qs-icon-btn" type="button" data-del="${i}" aria-label="Remove ${esc(v.name || 'visit type ' + (i + 1))}"${D.visitTypes.length === 1 ? ' disabled' : ''}><i class="ti ti-trash" aria-hidden="true"></i></button>
      </div>`;
    }).join('');
    $('qs-vt-add').hidden = D.visitTypes.length >= LIMITS.visitTypes;
  }
  $('qs-vt').addEventListener('input', e => {
    const row = e.target.closest('[data-row]');
    if (!row) return;
    const f = e.target.dataset.f;
    if (f === 'duration') e.target.value = e.target.value.replace(/\D/g, '');
    D.visitTypes[row.dataset.row][f] = e.target.value;
    e.target.removeAttribute('aria-invalid');
    $('qs-vt-err').textContent = '';
    afterChange();
  });
  $('qs-vt').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('.qs-input')) { e.preventDefault(); addVisitType(); }
  });
  $('qs-vt').addEventListener('click', e => {
    const del = e.target.closest('[data-del]');
    if (!del) return;
    const i = +del.dataset.del;
    D.visitTypes.splice(i, 1);
    drawVisitTypes();
    const next = $('qs-vt').querySelector(`[data-del="${Math.min(i, D.visitTypes.length - 1)}"]`);
    (next && !next.disabled ? next : $('qs-vt-add')).focus();
    afterChange();
  });
  function addVisitType() {
    if (D.visitTypes.length >= LIMITS.visitTypes) return;
    D.visitTypes.push({ name: '', duration: '15' });
    drawVisitTypes();
    $('qs-vt-n' + (D.visitTypes.length - 1)).focus();
    afterChange();
  }
  $('qs-vt-add').addEventListener('click', addVisitType);

  $('qs-radius').addEventListener('click', e => {
    const b = e.target.closest('[data-r]');
    if (!b) return;
    D.radius = b.dataset.r;
    draw.visits();
    $('qs-radius').querySelector(`[data-r="${D.radius}"]`).focus();
    afterChange();
  });
  $('qs-radius').addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    D.radius = RADII[(RADII.indexOf(D.radius) + step + RADII.length) % RADII.length];
    draw.visits();
    $('qs-radius').querySelector(`[data-r="${D.radius}"]`).focus();
    afterChange();
  });
  bindSwitch($('qs-auto'), () => D.auto, v => { D.auto = v; });
  bindSwitch($('qs-adhoc'), () => D.adhoc, v => { D.adhoc = v; draw.visits(); });
  bindSwitch($('qs-adhoc-ap'), () => D.adhocApproval, v => { D.adhocApproval = v; });

  function validateVisits() {
    const err = (input, msg) => { input.setAttribute('aria-invalid', 'true'); $('qs-vt-err').textContent = msg; input.focus(); return false; };
    const seen = new Set();
    for (let i = 0; i < D.visitTypes.length; i += 1) {
      const v = D.visitTypes[i];
      const name = v.name.trim();
      if (!name) return err($('qs-vt-n' + i), `Enter a name for visit type ${i + 1}.`);
      if (seen.has(name.toLowerCase())) return err($('qs-vt-n' + i), `"${name}" is already a visit type. Use a different name.`);
      seen.add(name.toLowerCase());
      const d = Number(v.duration);
      if (!d || d > LIMITS.durationMax) return err($('qs-vt-d' + i), `Enter a duration from 1 to ${LIMITS.durationMax} minutes for ${name}.`);
    }
    return true;
  }

  /* ── Step 4: Team access ───────────────────────────── */
  draw.team = () => {
    $('qs-custom-note').innerHTML = `<i class="ti ti-lock" aria-hidden="true"></i><span>${CUSTOM.profiles.map(esc).join(', ')} ${CUSTOM.profiles.length > 1 ? 'keep' : 'keeps'} its own Beat Planner permissions. Change them in Setup › Profiles.</span>`;
    $('qs-levels').innerHTML = LEVELS.map(l => {
      const desc = typeof l.desc === 'string' ? l.desc : l.desc[D.model];
      return `<div class="qs-level" role="group" aria-labelledby="qs-lv-${l.key}">
        <div class="qs-level-text"><span class="qs-row-title" id="qs-lv-${l.key}">${esc(l.title)}</span><span class="qs-row-desc">${esc(desc)}</span></div>
        <div class="qs-pills">${PROFILES.filter(p => !CUSTOM.profiles.includes(p)).map(p => {
          const on = D.perms[l.key].includes(p);
          return `<button type="button" class="qs-pill" aria-pressed="${on}" data-l="${l.key}" data-p="${esc(p)}">${on ? '<i class="ti ti-check" aria-hidden="true"></i>' : ''}${esc(p)}</button>`;
        }).join('')}</div>
      </div>`;
    }).join('');
  };
  $('qs-levels').addEventListener('click', e => {
    const b = e.target.closest('[data-l]');
    if (!b) return;
    const list = D.perms[b.dataset.l];
    const at = list.indexOf(b.dataset.p);
    if (at >= 0) list.splice(at, 1); else list.push(b.dataset.p);
    draw.team();
    $('qs-levels').querySelector(`[data-l="${b.dataset.l}"][data-p="${b.dataset.p}"]`).focus();
    afterChange();
  });

  function validateTeam() {
    if (!D.perms.beat_admin.length) {
      toast('Choose at least one profile for Beat Admin, so someone can manage the setup.');
      $('qs-levels').querySelector('[data-l="beat_admin"]').focus();
      return false;
    }
    /* Someone has to plan the Beats (Top-Down) or approve them */
    if (!D.perms.manage_beats.length && (D.model === 'top-down' || D.approval)) {
      toast(D.model === 'top-down'
        ? 'Choose at least one profile for Manage Beats, so someone can plan the Beats.'
        : 'Choose at least one profile for Manage Beats, so someone can approve the Beats.');
      $('qs-levels').querySelector('[data-l="manage_beats"]').focus();
      return false;
    }
    if (!D.perms.execute_beats.length) {
      toast('Choose at least one profile for Execute Beats, so someone can run the Beats.');
      $('qs-levels').querySelector('[data-l="execute_beats"]').focus();
      return false;
    }
    return true;
  }

  /* ── Review ────────────────────────────────────────── */
  draw.review = () => {
    const mods = D.modules.filter(m => m.on);
    const rows = [
      ['model', 'Operating model', [D.model === 'top-down' ? 'Top-Down: managers plan Beats for reps.' : 'Bottom-Up: reps plan their own Beats.',
        ...(D.model === 'bottom-up' ? [D.approval ? 'Managers approve Beats within 24 hours.' : 'No approval needed.'] : [])]],
      ['modules', 'Modules', mods.map(m => `${m.module}, using the ${m.address} address`)],
      ['visits', 'Visits', [
        D.visitTypes.map(v => `${v.name.trim()} (${v.duration} min)`).join(', '),
        `Check in within ${D.radius} m, ${D.auto ? 'automatically' : 'by the rep'}.`,
        D.adhoc ? `Ad hoc Visits allowed${D.adhocApproval && D.model === 'bottom-up' && D.approval ? ', with approval' : ''}.` : 'No ad hoc Visits.',
      ]],
      ['team', 'Team access', LEVELS.map(l => `${l.title}: ${D.perms[l.key].join(', ') || 'no one'}`)],
    ];
    $('qs-review-list').innerHTML = rows.map(([key, title, lines]) => `
      <section class="qs-rv" aria-labelledby="qs-rv-${key}">
        <div class="qs-rv-head"><h2 class="qs-h2" id="qs-rv-${key}">${esc(title)}</h2>
          <button class="qs-link" type="button" data-go="${key}" aria-label="Change ${esc(title)}">Change</button></div>
        <ul>${lines.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      </section>`).join('');
  };
  $('qs-review-list').addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b) show(b.dataset.go);
  });

  /* ── Footer ────────────────────────────────────────── */
  const valid = {
    model: () => {
      if (D.model) return true;
      $('qs-model-err').textContent = 'Choose who plans the Beats.';
      document.querySelector('input[name="qs-model"]').focus();
      return false;
    },
    modules: () => {
      if (D.modules.some(m => m.on)) return true;
      $('qs-mods-err').textContent = 'Choose at least one module.';
      $('qs-mods').querySelector('[data-mod]').focus();
      return false;
    },
    visits: validateVisits,
    team: validateTeam,
    review: () => true,
  };
  $('qs-next').addEventListener('click', () => {
    if (!valid[screen]()) return;
    const i = STEPS.findIndex(s => s.key === screen);
    if (screen === 'review') build();
    else show(STEPS[i + 1].key);
  });
  $('qs-back').addEventListener('click', () => {
    const i = STEPS.findIndex(s => s.key === screen);
    show(i === 0 ? 'start' : STEPS[i - 1].key);
  });

  /* ── Save: the draft becomes the planner ───────────── */
  function save() {
    const bu = D.model === 'bottom-up';
    Object.assign(S, {
      name: S.saved && S.name ? S.name : 'Beat Planner',
      model: D.model,
      approval: bu && D.approval,
      /* Not in the wizard state yet: kept for the backend contract */
      approvalSettings: { sla: '24', slaUnit: 'hr', reminders: '4', interval: '30', intervalUnit: 'min', expiry: 'approve' },
      adhocApprovalSettings: D.adhoc && bu && D.approval && D.adhocApproval ? { sla: '24', slaUnit: 'hr', expiry: 'approve' } : null,
      modules: D.modules.filter(m => m.on).map(m => ({
        module: m.module, addressType: 'structured', fields: { ...FIELDS[m.address] }, scope: 'all', criteria: [], pattern: '',
      })),
      visitTypes: D.visitTypes.map(v => ({ name: v.name.trim(), duration: v.duration, image: 'visible', file: 'visible', notes: 'visible' })),
      engine: Planner.engineDefaults(),
      saved: true,
      furthest: Planner.STEPS.length - 1,
    });
    Object.assign(S.fieldRules, { adhoc: D.adhoc, radius: D.radius, mode: D.auto ? 'Automatic' : 'Manual' });
    Planner.save();
    try {
      sessionStorage.setItem('bp-permissions', JSON.stringify({ ...D.perms, custom: CUSTOM.profiles.slice() }));
      sessionStorage.setItem('bp-quick-setup', '1');
    } catch { /* private mode */ }
  }

  /* ── Build: setup progress ─────────────────────────── */
  function build() {
    save();
    const mods = D.modules.filter(m => m.on);
    const total = addressCount();
    $('qs-inc-addr').textContent = total > ADDRESS_INCLUDED
      ? `(your modules need about ${fmt(total)})`
      : `(covers your ${fmt(total)} records)`;
    const tasks = [
      { title: 'Saving your setup', desc: 'Operating model, visit types and check-in rules.', subs: ['Saving the operating model…', 'Adding visit types…'] },
      { title: 'Putting records on the map', desc: `Finding map locations for ${total.toLocaleString('en-IN')} records.`, subs: mods.map(m => `Mapping ${m.module}…`) },
      { title: 'Giving your team access', desc: 'Profiles for Beat Admin, Manage Beats and Execute Beats.', subs: ['Applying permissions…'] },
      { title: 'Finishing up', desc: 'Final checks before you start.', subs: ['Checking everything…'] },
    ];
    show('build');
    const list = $('qs-build-steps');
    const launch = $('qs-launch');
    const units = tasks.reduce((n, t) => n + t.subs.length, 0);
    let done = 0;

    const render = (ti, si) => {
      list.innerHTML = tasks.map((t, i) => {
        const state = i < ti ? 'done' : i === ti ? 'active' : 'idle';
        return `<li class="qs-step ${state}"><div class="qs-step-btn">
          <span class="qs-mark" aria-hidden="true">${state === 'done' ? '<i class="ti ti-check"></i>' : ''}</span>
          <span class="qs-step-text"><span class="qs-step-title">${esc(t.title)}</span><span class="qs-step-desc">${esc(t.desc)}</span>
          ${state === 'active' ? `<span class="qs-step-now">${esc(t.subs[si])}</span>` : ''}</span></div></li>`;
      }).join('');
      const pct = Math.round(done / units * 100);
      $('qs-build-pct').textContent = pct + '%';
      $('qs-build-bar').setAttribute('aria-valuenow', pct);
      $('qs-build-fill').style.width = pct + '%';
    };

    let ti = 0, si = 0;
    render(0, 0);
    const step = () => {
      done += 1;
      si += 1;
      if (si >= tasks[ti].subs.length) { ti += 1; si = 0; }
      if (ti >= tasks.length) {
        render(tasks.length, 0);
        launch.removeAttribute('aria-disabled');
        $('qs-build-note').textContent = 'Beat Planner is ready.';
        launch.focus();
        return;
      }
      render(ti, si);
      setTimeout(step, reduced ? 200 : 900);
    };
    setTimeout(step, reduced ? 200 : 900);
  }
  $('qs-launch').addEventListener('click', e => {
    if ($('qs-launch').getAttribute('aria-disabled') === 'true') e.preventDefault();
  });
  document.querySelectorAll('[data-soon]').forEach(b => b.addEventListener('click', () =>
    toast(`${b.dataset.soon} is not in this prototype.`)));

  /* ── Toast ─────────────────────────────────────────── */
  let toastTimer = null;
  function toast(msg) {
    const t = $('qs-toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ── Open ──────────────────────────────────────────── */
  const start = location.hash.slice(1);
  startDraft(start === 'manual' ? 'manual' : 'zia');
  if (start === 'manual') show('model', { focus: false });
  else if (start === 'scan') scan();
  else if (start === 'build') build();
  else if (SCREENS.includes(start)) { furthest = Math.max(0, STEPS.findIndex(s => s.key === start)); show(start, { focus: false }); }
  else show('start', { focus: false });
})();
