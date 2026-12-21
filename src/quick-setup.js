/* ============================================================
   Quick Setup — full screen, Zia-assisted
   quick-setup.html. One question per screen, moved through with Back and
   Continue, each filled in by Zia → Build (setup progress) → Beat Planner Home.

   Zia's answers (ZIA below) stand in for what it would read from the
   CRM: roles, modules with addresses, recent meetings, profiles. Every
   step opens filled in, so the admin only checks and confirms; nothing
   reaches the planner until Set up Beat Planner on the last step.

   Saves to the wizard state (Planner, src/planner-wizard.js) in the
   same shape as the full Planner Configuration, and the permissions
   to the same store as Planner Settings (bp-permissions).

   Each question has a hash so a review can open straight on it:
   #model #approval #modules #visits #team #build
   #manual asks the same questions with nothing filled in
   ============================================================ */
(function () {
  const $ = id => document.getElementById(id);
  /* Zia's suggestion: an AI mark in place of a Suggested tag */
  const AI = '<i class="ti ti-sparkles qs-ai" role="img" aria-label="Suggested by Zia" title="Suggested by Zia"></i>';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = Planner.state;
  const { LIMITS } = Planner;

  /* Inside Type 2's popup (src/onboarding-popup.js sets QS_EMBED): the
     address bar belongs to Beat Planner Home, and Exit setup closes the
     popup instead of leaving the page */
  const EMBED = window.QS_EMBED || null;
  const root = document.querySelector('.qs-root');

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
    /* Seen in the last 90 days of meetings: these are suggested */
    visitTypes: [
      { name: 'Sales Call', seen: 612 },
      { name: 'Follow-up', seen: 384 },
      { name: 'Product Demo', seen: 130 },
    ],
    radius: '50',
    adhoc: true,
    perms: { beat_admin: ['Administrator'], manage_beats: ['Standard'], execute_beats: ['Standard', 'Field Executive'] },
  };
  /* Common visit types offered alongside Zia's */
  const VISIT_TYPES = ['Collection', 'Delivery', 'Service Visit', 'Site Survey', 'Order Booking', 'Merchandising'];
  const VT_MINUTES = '15';
  const PROFILES = ['Administrator', 'Standard', 'Area Manager', 'Sales Manager', 'Field Executive'];
  const LEVELS = [
    { key: 'beat_admin', title: 'Beat Admin', desc: 'Sets up Beat Planner and uses all of it.' },
    { key: 'manage_beats', title: 'Manage Beats', desc: { 'top-down': 'Plans, schedules and manages Beats for their team.', 'bottom-up': 'Approves and manages Beats for their team.' } },
    { key: 'execute_beats', title: 'Execute Beats', desc: { 'top-down': 'Runs the Beats assigned to them.', 'bottom-up': 'Plans their own Beats, sends them for approval and runs them.' } },
  ];
  const CUSTOM = { title: 'Custom', profiles: ['Area Manager'] };

  /* ── The draft ─────────────────────────────────────── */
  /* With Zia, every answer starts as Zia's. Set it up myself asks the
     same questions with nothing chosen: no Zia notes, no suggestions */
  let mode = 'zia';
  const D = {};
  function startDraft(next) {
    mode = next;
    const zia = mode === 'zia';
    root.classList.toggle('qs-manual', !zia);
    Object.assign(D, {
      /* Operating model and approval start unpicked: Zia's pick is only
         marked Suggested. The Visits choices start on their defaults */
      model: null,
      approval: null,
      modules: ZIA.modules.map(m => ({ ...m, on: zia ? m.on : false, address: zia ? m.address : m.options[0] })),
      /* Visit types are chips: Zia's are suggested and start picked */
      vtOptions: [...ZIA.visitTypes.map(v => ({ name: v.name, seen: v.seen, zia: zia, on: zia })), ...VISIT_TYPES.map(name => ({ name, on: false }))],
      radius: zia ? '50' : null,
      auto: zia ? false : null,
      adhoc: zia ? true : null,
      adhocApproval: zia ? true : null,
      perms: zia ? JSON.parse(JSON.stringify(ZIA.perms)) : { beat_admin: [], manage_beats: [], execute_beats: [] },
    });
    $('qs-rail-note').hidden = !zia;
    reached.clear();
    decided.clear();
  }

  /* ── Questions ─────────────────────────────────────── */
  /* One question per screen, after the reference onboarding: a single
     choice moves on as soon as it is picked; a question with several
     values (modules, visit types, team) has Continue. Some questions
     only apply after an earlier answer (when). The rail groups them */
  const GROUPS = [
    { key: 'model',   title: 'Operating model' },
    { key: 'modules', title: 'Modules' },
    { key: 'visits',  title: 'Visits' },
    { key: 'team',    title: 'Team access' },
  ];
  const STEPS = [
    /* Inside Type 2's popup the column opens on a welcome, shown until
       Get started */
    { key: 'welcome',  group: null, when: () => Boolean(EMBED) && !welcomeDone },
    { key: 'model',    group: 'model' },
    { key: 'approval', group: 'model',  when: () => D.model === 'bottom-up' },
    { key: 'modules',  group: 'modules' },
    { key: 'visits',   group: 'visits' },
    { key: 'team',     group: 'team' },
  ];
  /* Single choices: how each reads and writes the draft */
  const yesNo = (get, set) => ({ get: () => (get() == null ? null : get() ? 'yes' : 'no'), set: v => set(v === 'yes') });
  const SINGLE = {
    model:    { get: () => D.model, set: v => { D.model = v; } },
    approval: yesNo(() => D.approval, v => { D.approval = v; }),
  };
  const SCREENS = [...STEPS.map(s => s.key), 'build'];
  const flow = () => STEPS.filter(s => !s.when || s.when());
  let screen = 'model';
  let welcomeDone = false;
  const reached = new Set();   // questions opened so far
  const decided = new Set();   // single choices folded to their pick

  const scroller = $('qs-scroll');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panel = key => $('qs-' + key);
  const isOpen = key => reached.has(key) && flow().some(s => s.key === key);

  /* One question on screen at a time: show() swaps to it. The column
     does not scroll from one question to the next; it only scrolls
     inside a question taller than the view */
  function show(next, { focus = true } = {}) {
    const isStep = STEPS.some(s => s.key === next);
    $('qs-build').hidden = next !== 'build';
    $('qs-shell').hidden = !isStep;
    if (!isStep) {
      screen = next;
      if (!EMBED) { try { history.replaceState(null, '', '#' + next); } catch { /* file:// */ } }
      return;
    }
    reached.add(next);
    setActive(next);
    syncPanels();
    syncNav();
    enterStep(panel(next));
    scroller.scrollTop = 0;
    if (focus) {
      const h = panel(next).querySelector('.qs-h1');
      if (h) h.focus({ preventScroll: true });
    }
  }

  /* Only the current question's panel is shown */
  function syncPanels() {
    STEPS.forEach(s => {
      const on = s.key === screen;
      if (on && panel(s.key).hidden) draw[s.key]();
      panel(s.key).hidden = !on;
    });
  }

  function setActive(key) {
    STEPS.forEach(s => panel(s.key).classList.toggle('is-active', s.key === key));
    if (screen === key && $('qs-route').children.length) return;
    screen = key;
    /* The welcome already says what a Visit and a Beat are */
    root.querySelector('.qs-terms').hidden = key === 'welcome';
    drawRail();
    if (!EMBED) { try { history.replaceState(null, '', '#' + key); } catch { /* file:// */ } }
  }

  /* ── Progress rail ─────────────────────────────────── */
  function answer(group) {
    switch (group) {
      case 'model': return !D.model ? 'Not chosen' : D.model === 'top-down' ? 'Top-Down' : `Bottom-Up${D.approval == null ? '' : D.approval ? ', with approval' : ', no approval'}`;
      case 'modules': return D.modules.filter(m => m.on).map(m => m.module).join(', ') || 'None yet';
      case 'visits': {
        const n = pickedTypes().length;
        const parts = [`${n} visit type${n === 1 ? '' : 's'}`];
        if (D.radius) parts.push(`${D.radius} m check-in`);
        if (D.adhoc != null) parts.push(D.adhoc ? 'ad hoc on' : 'no ad hoc');
        return parts.join(', ');
      }
      case 'team': {
        const n = new Set(LEVELS.flatMap(l => D.perms[l.key])).size;
        return `${n} profile${n === 1 ? '' : 's'}`;
      }
      default: return '';
    }
  }

  /* Progress down the rail: a dot per part of the setup, with its answer
     once it is passed, and a finish flag. The current part's dot is
     filled and ringed; the line fills down to it. Parts reached can be
     revisited */
  /* The current dot pops in only when the current part changes, not
     when an answer redraws the rail */
  let railAt = null;
  let railHtml = '';
  function drawRail() {
    /* On the welcome no part is current yet */
    const at = GROUPS.findIndex(g => g.key === STEPS.find(s => s.key === screen).group);
    const groupReached = g => STEPS.some(s => s.group === g.key && reached.has(s.key));
    const html = GROUPS.map((g, i) => {
      const r = groupReached(g);
      const state = i === at ? 'active' : i < at ? 'done' : r ? 'open' : 'idle';
      const ans = r && i !== at ? `<span class="qs-vstop-ans">${esc(answer(g.key))}</span>` : '';
      const label = `<span class="qs-vstop-pin" aria-hidden="true"></span><span class="qs-vstop-text"><span class="qs-vstop-name">${esc(g.title)}</span>${ans}</span>`;
      return `<li class="qs-vstop ${state}"${state === 'active' ? ' aria-current="step"' : ''}>
        ${r && i !== at
          ? `<button type="button" class="qs-vstop-btn" data-go="${g.key}">${label}</button>`
          : `<span class="qs-vstop-btn">${label}<span class="qs-sr">${state === 'active' ? ', current step' : ''}</span></span>`}
      </li>`;
    }).join('') + `<li class="qs-vstop finish"><span class="qs-vstop-btn"><span class="qs-vstop-flag" aria-hidden="true"><i class="ti ti-flag"></i></span><span class="qs-vstop-text"><span class="qs-vstop-name">Set up</span></span></span></li>`;
    if (html === railHtml && at === railAt) return;
    railHtml = html;
    $('qs-route').innerHTML = html;
    if (at !== railAt && at >= 0) $('qs-route').children[at].classList.add('is-new');
    railAt = at;
    /* The line runs between the first and last dots and fills to the current one */
    const pins = [...$('qs-route').querySelectorAll('.qs-vstop-pin, .qs-vstop-flag')];
    const centre = el => el.offsetTop + el.offsetHeight / 2 + el.closest('.qs-vstop').offsetTop;
    const first = centre(pins[0]);
    const track = $('qs-route-done').parentElement;
    track.style.top = first + 'px';
    track.style.height = (centre(pins[pins.length - 1]) - first) + 'px';
    $('qs-route-done').style.height = (at < 0 ? 0 : centre(pins[at]) - first) + 'px';
  }
  $('qs-route').addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    /* The group's first open question */
    const s = flow().find(x => x.group === b.dataset.go && isOpen(x.key));
    if (!s) return;
    /* Jumping ahead from the rail checks the questions in between */
    const steps = flow();
    const from = steps.findIndex(x => x.key === screen);
    for (const x of steps.slice(Math.max(from, 0), steps.indexOf(s))) {
      if (valid[x.key] && !valid[x.key]()) { show(x.key, { focus: false }); return; }
    }
    show(s.key);
  });

  /* ── Shared bits ───────────────────────────────────── */
  function afterChange() { if (STEPS.some(s => s.key === screen)) { drawRail(); syncNav(); } }

  const draw = {};

  /* ── Motion, after the reference onboarding ────────── */
  /* A pick rings out from the card and the card gives a small press */
  function pop(el) {
    if (!el || reduced) return;
    el.classList.remove('qs-pop');
    void el.offsetWidth;
    el.classList.add('qs-pop');
    el.addEventListener('animationend', () => el.classList.remove('qs-pop'), { once: true });
  }

  /* A question's parts arrive in a scattered stagger when it opens */
  const ENTER_ITEMS = '.qs-welcome-art, .qs-wterms, .qs-why, .qs-card, .qs-mod, .qs-block, .qs-level, .qs-hint, .qs-credit-line, .qs-pick-hint';
  function enterItems(items) {
    if (reduced) return;
    items.forEach((el, i) => {
      el.style.setProperty('--qs-d', `${Math.round(60 + Math.random() * 260 + i * 25)}ms`);
      el.classList.remove('qs-in');
      void el.offsetWidth;
      el.classList.add('qs-in');
      el.addEventListener('animationend', () => el.classList.remove('qs-in'), { once: true });
    });
  }
  function enterStep(p) {
    if (reduced) return;
    p.classList.remove('qs-enter');
    void p.offsetWidth;
    p.classList.add('qs-enter');
    setTimeout(() => p.classList.remove('qs-enter'), 900);
    enterItems([...p.querySelectorAll(ENTER_ITEMS)]);
  }

  /* ── Back and Continue ─────────────────────────────── */
  /* Back goes to the question before (none on the first); Continue
     checks this question and moves on. It reads Get started on the
     welcome and Set up Beat Planner on the last question. A single
     choice has no Continue: picking a card moves on */
  function syncNav() {
    const steps = flow();
    const i = steps.findIndex(s => s.key === screen);
    if (i < 0) return;
    const next = $('qs-next');
    const single = screen in SINGLE;
    $('qs-back').hidden = i === 0;
    next.hidden = single;
    root.querySelector('.qs-nav').hidden = i === 0 && single;
    next.textContent = screen === 'welcome' ? 'Get started' : i === steps.length - 1 ? 'Set up Beat Planner' : 'Continue';
  }
  $('qs-back').addEventListener('click', () => {
    const steps = flow();
    const i = steps.findIndex(s => s.key === screen);
    if (i > 0) show(steps[i - 1].key);
  });
  $('qs-next').addEventListener('click', () => advance(screen));

  /* ── Single choices: pick and move on ──────────────── */
  /* Clicking a card picks it: it rings and the setup scrolls on to the
     next question. All options stay in view, so a pick can be changed
     by scrolling back and clicking another. Space or Enter on a card
     does the same; arrow keys only select */
  const cardsOf = key => [...panel(key).querySelectorAll('.qs-card')];
  Object.keys(SINGLE).forEach(key => {
    const q = SINGLE[key];
    draw[key] = () => {
      const value = q.get();
      cardsOf(key).forEach(c => {
        const input = c.querySelector('input');
        input.checked = input.value === value;
        c.classList.toggle('is-picked', input.checked);
      });
      /* Every option stays in view; the hint goes once one is picked */
      panel(key).querySelector('[data-hint]').hidden = value != null;
    };
    let lastKey = '';
    panel(key).addEventListener('keydown', e => {
      lastKey = e.key;
      if (e.key === 'Enter' && e.target.matches('input[type="radio"]')) { e.preventDefault(); e.target.click(); lastKey = 'Enter'; }
    });
    panel(key).querySelectorAll('input[type="radio"]').forEach(input => input.addEventListener('click', e => {
      if (q.get() !== input.value) {
        q.set(input.value);
        draw[key]();
        afterChange();
        if (key === 'model' && reached.has('team')) draw.team();
        if (reached.has('visits')) drawChoices();
      }
      const chosen = e.detail > 0 || lastKey === ' ' || lastKey === 'Enter';
      lastKey = '';
      if (chosen) pick(key);
    }));
  });

  /* The pick rings and the setup moves on; the other options stay */
  function pick(key) {
    const picked = cardsOf(key).find(c => c.querySelector('input').checked);
    pop(picked);
    decided.add(key);
    setTimeout(() => advance(key), reduced ? 0 : 560);
  }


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
            <span class="qs-mod-name">${esc(m.module)}${mode === 'zia' && ZIA.modules[i].on ? ' ' + AI : ''}</span>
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
      const again = $('qs-mods').querySelector(`[data-mod="${box.dataset.mod}"]`);
      again.focus();
      if (box.checked) pop(again.closest('.qs-mod'));
    }
    if (sel) D.modules[sel.dataset.addr].address = sel.value;
    afterChange();
  });

  /* Nothing to answer */
  draw.welcome = () => {};

  /* ── Visits: visit types, check-in, ad hoc ─────────── */
  /* The choices on this screen start unpicked too; Zia's pick is
     marked Suggested. Continue checks that each one is answered */
  const adhocApShown = () => D.adhoc === true && D.model === 'bottom-up' && D.approval === true;
  const CHOICES = {
    radius:  { get: () => D.radius, set: v => { D.radius = v; }, zia: '50', err: 'qs-ci-err',
               opts: [['25', '25 m'], ['50', '50 m'], ['100', '100 m'], ['200', '200 m']] },
    auto:    { get: () => (D.auto == null ? null : D.auto ? 'auto' : 'manual'), set: v => { D.auto = v === 'auto'; }, err: 'qs-ci-err',
               opts: [['manual', 'Reps tap Check in'], ['auto', 'Automatically on arrival']] },
    adhoc:   { ...yesNo(() => D.adhoc, v => { D.adhoc = v; }), zia: 'yes', err: 'qs-ah-err',
               opts: [['yes', 'Yes, allow ad hoc Visits'], ['no', 'No, planned Visits only']] },
    adhocap: { ...yesNo(() => D.adhocApproval, v => { D.adhocApproval = v; }), err: 'qs-ah-err',
               opts: [['yes', 'Yes, managers approve'], ['no', 'No, they start right away']] },
  };
  const choiceEl = key => panel('visits').querySelector(`[data-choice="${key}"]`);

  function drawChoices() {
    Object.entries(CHOICES).forEach(([key, c]) => {
      const value = c.get();
      choiceEl(key).innerHTML = c.opts.map(([v, label], i) => {
        const on = v === value;
        const tab = on || (value == null && i === 0) ? 0 : -1;
        return `<button type="button" class="qs-choice" role="radio" aria-checked="${on}" tabindex="${tab}" data-v="${v}">${on ? '<i class="ti ti-check" aria-hidden="true"></i>' : ''}${esc(label)}${c.zia === v && mode === 'zia' ? AI : ''}</button>`;
      }).join('');
    });
    $('qs-adhocap-wrap').hidden = !adhocApShown();
  }
  draw.visits = () => { drawVisitTypes(); drawChoices(); };

  function choose(key, v) {
    CHOICES[key].set(v);
    $(CHOICES[key].err).textContent = '';
    drawChoices();
    const btn = choiceEl(key).querySelector(`[data-v="${v}"]`);
    btn.focus();
    pop(btn);
    if (key === 'adhoc' && adhocApShown() && D.adhocApproval == null) enterItems([$('qs-adhocap-wrap')]);
    afterChange();
  }
  Object.keys(CHOICES).forEach(key => {
    const el = choiceEl(key);
    el.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) choose(key, b.dataset.v); });
    el.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const vals = CHOICES[key].opts.map(o => o[0]);
      const n = vals.length;
      const at = vals.indexOf(CHOICES[key].get());
      choose(key, vals[at < 0 ? (step > 0 ? 0 : n - 1) : (at + step + n) % n]);
    });
  });

  /* Visit types: chips to pick from. Zia's suggested ones start picked;
     the admin can add their own. Every type starts at 15 min */
  const pickedTypes = () => D.vtOptions.filter(v => v.on);
  function drawVisitTypes() {
    const full = pickedTypes().length >= LIMITS.visitTypes;
    $('qs-vt').innerHTML = D.vtOptions.map((v, i) => {
      const tip = v.seen ? ` title="${v.seen} in the last 90 days"` : '';
      return `<button type="button" class="qs-pill qs-vt-chip" aria-pressed="${v.on}" data-vt="${i}"${tip}${!v.on && full ? ' disabled' : ''}>${v.on ? '<i class="ti ti-check" aria-hidden="true"></i>' : ''}${esc(v.name)}${v.zia && mode === 'zia' ? AI : ''}</button>`;
    }).join('') + `<button type="button" class="qs-pill qs-vt-add" id="qs-vt-add"${full || !$('qs-vt-new').hidden ? ' hidden' : ''}><i class="ti ti-plus" aria-hidden="true"></i>Add your own</button>`;
  }
  $('qs-vt').addEventListener('click', e => {
    if (e.target.closest('#qs-vt-add')) { openNewType(); return; }
    const b = e.target.closest('[data-vt]');
    if (!b) return;
    const v = D.vtOptions[b.dataset.vt];
    v.on = !v.on;
    $('qs-vt-err').textContent = '';
    drawVisitTypes();
    const again = $('qs-vt').querySelector(`[data-vt="${b.dataset.vt}"]`);
    again.focus();
    if (v.on) pop(again);
    afterChange();
  });
  function openNewType() {
    $('qs-vt-new').hidden = false;
    $('qs-vt-add').hidden = true;
    $('qs-vt-name').value = '';
    $('qs-vt-name').focus();
  }
  function closeNewType() {
    $('qs-vt-new').hidden = true;
    drawVisitTypes();
    $('qs-vt-add').focus();
  }
  $('qs-vt-cancel').addEventListener('click', closeNewType);
  $('qs-vt-name').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeNewType(); } });
  $('qs-vt-name').addEventListener('input', () => { $('qs-vt-name').removeAttribute('aria-invalid'); $('qs-vt-err').textContent = ''; });
  $('qs-vt-new').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('qs-vt-name');
    const name = input.value.trim();
    const fail = msg => { input.setAttribute('aria-invalid', 'true'); $('qs-vt-err').textContent = msg; input.focus(); };
    if (!name) return fail('Enter a name for the visit type.');
    const same = D.vtOptions.find(v => v.name.toLowerCase() === name.toLowerCase());
    if (same && same.on) return fail(`"${same.name}" is already picked.`);
    if (same) same.on = true; else D.vtOptions.push({ name, on: true });
    closeNewType();
    pop($('qs-vt').querySelector(`[data-vt="${D.vtOptions.indexOf(same || D.vtOptions[D.vtOptions.length - 1])}"]`));
    afterChange();
  });

  function validateVisits() {
    if (!pickedTypes().length) {
      $('qs-vt-err').textContent = 'Choose at least one visit type.';
      $('qs-vt').querySelector('[data-vt]').focus();
      return false;
    }
    const ask = [
      ['radius', 'Choose how close reps must be to check in.'],
      ['auto', 'Choose how reps check in.'],
      ['adhoc', 'Choose whether reps can add ad hoc Visits.'],
      ...(adhocApShown() ? [['adhocap', 'Choose whether managers approve ad hoc Visits.']] : []),
    ];
    for (const [key, msg] of ask) {
      if (CHOICES[key].get() != null) continue;
      $(CHOICES[key].err).textContent = msg;
      choiceEl(key).querySelector('[data-v]').focus();
      return false;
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
    const again = $('qs-levels').querySelector(`[data-l="${b.dataset.l}"][data-p="${b.dataset.p}"]`);
    again.focus();
    if (at < 0) pop(again);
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

  /* ── Moving on ─────────────────────────────────────── */
  const valid = {
    model: () => Boolean(D.model),
    approval: () => D.approval != null,
    modules: () => {
      if (D.modules.some(m => m.on)) return true;
      $('qs-mods-err').textContent = 'Choose at least one module.';
      $('qs-mods').querySelector('[data-mod]').focus();
      return false;
    },
    visits: validateVisits,
    team: validateTeam,
  };
  /* On to the next question that applies; the last one checks every
     question before setting up */
  function advance(key) {
    /* Get started: the welcome fades and leaves the column for good, and
       the first question takes its place at the top */
    if (key === 'welcome') {
      const w = panel('welcome');
      w.classList.add('is-leaving');
      setTimeout(() => {
        welcomeDone = true;
        w.classList.remove('is-leaving');
        show(flow()[0].key);
      }, reduced ? 0 : 280);
      return;
    }
    setActive(key);
    if (valid[key] && !valid[key]()) return;
    if (key in SINGLE) decided.add(key);
    const steps = flow();
    const i = steps.findIndex(s => s.key === key);
    /* An answer changed further up may have left a question incomplete */
    for (const s of steps.slice(0, i)) {
      if (valid[s.key] && !valid[s.key]()) { show(s.key, { focus: false }); return; }
    }
    if (i < steps.length - 1) { show(steps[i + 1].key); return; }
    build();
  }

  /* ── Save: the draft becomes the planner ───────────── */
  function save() {
    const bu = D.model === 'bottom-up';
    Object.assign(S, {
      name: S.saved && S.name ? S.name : 'Beat Planner',
      model: D.model,
      approval: bu && D.approval,
      /* Not in the wizard state yet: kept for the backend contract */
      approvalSettings: { sla: '24', slaUnit: 'hr', reminders: '4', interval: '30', intervalUnit: 'min', expiry: 'approve' },
      adhocApprovalSettings: adhocApShown() && D.adhocApproval ? { sla: '24', slaUnit: 'hr', expiry: 'approve' } : null,
      modules: D.modules.filter(m => m.on).map(m => ({
        module: m.module, addressType: 'structured', fields: { ...FIELDS[m.address] }, scope: 'all', criteria: [], pattern: '',
      })),
      visitTypes: pickedTypes().map(v => ({ name: v.name, duration: VT_MINUTES, image: 'visible', file: 'visible', notes: 'visible' })),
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

  /* ── Build: a loading screen ───────────────────────── */
  /* The logo, the title, a bar and one line of status say how the setup is going. When it is done the
     title changes and Go to Beat Planner appears */
  function build() {
    save();
    const mods = D.modules.filter(m => m.on);
    const lines = [
      'Saving your operating model…',
      'Adding your visit types and check-in rules…',
      ...mods.map(m => `Putting ${m.module} on the map…`),
      'Giving your team access…',
      'Running final checks…',
    ];
    show('build');
    const status = $('qs-load-status');
    const launch = $('qs-launch');
    launch.hidden = true;
    $('qs-build').classList.remove('is-ready');
    $('qs-load-h').textContent = 'Setting up Beat Planner';

    const set = i => {
      const pct = Math.round(i / lines.length * 100);
      $('qs-build-bar').setAttribute('aria-valuenow', pct);
      $('qs-build-fill').style.width = pct + '%';
      if (i < lines.length) {
        status.classList.remove('is-in');
        void status.offsetWidth;
        status.textContent = lines[i];
        status.classList.add('is-in');
      }
    };
    let i = 0;
    set(0);
    const step = () => {
      i += 1;
      set(i);
      if (i >= lines.length) {
        setTimeout(() => {
          $('qs-build').classList.add('is-ready');
          $('qs-load-h').textContent = 'Beat Planner is ready';
          status.textContent = 'Your setup is saved. You can change any of it later in Planner Settings.';
          launch.hidden = false;
          launch.focus();
        }, reduced ? 0 : 500);
        return;
      }
      setTimeout(step, reduced ? 200 : 1100);
    };
    setTimeout(step, reduced ? 200 : 1100);
  }

  /* ── Loader mark depth ─────────────────────────────── */
  /* The fake-3D logo on the build screen: copies of the front layer, each
     a step further back and darker, give the tube its thickness when the
     stack turns (style-quick-setup.css, .bp3) */
  (function stackLoaderMark() {
    const front = root.querySelector('.bp3-front');
    if (!front) return;
    const DEPTH = 9, STEP = 1.4;
    const mix = (a, b, t) => '#' + [0, 2, 4].map(i => {
      const x = parseInt(a.slice(i + 1, i + 3), 16), y = parseInt(b.slice(i + 1, i + 3), 16);
      return Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
    }).join('');
    for (let i = DEPTH; i >= 1; i--) {
      const t = i / DEPTH;
      const layer = front.cloneNode(true);
      layer.classList.replace('bp3-front', 'bp3-back');
      layer.querySelector('g[filter]').removeAttribute('filter');
      layer.querySelector('.bp3-line').setAttribute('stroke', mix('#1d5f9f', '#0e355f', t));
      layer.querySelector('.bp3-ring').setAttribute('fill', mix('#b8141b', '#6e0a0f', t));
      layer.style.transform = `translateZ(${-i * STEP}px)`;
      front.before(layer);
    }
  })();

  /* ── Toast ─────────────────────────────────────────── */
  let toastTimer = null;
  function toast(msg) {
    const t = $('qs-toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  if (EMBED) {
    root.querySelector('.qs-exit').addEventListener('click', e => { e.preventDefault(); EMBED.onExit(); });
  }

  /* ── Open ──────────────────────────────────────────── */
  const start = EMBED ? '' : location.hash.slice(1);
  startDraft(start === 'manual' ? 'manual' : 'zia');
  if (start === 'build') build();
  else if (STEPS.some(s => s.key === start) && flow().some(s => s.key === start)) {
    /* A review link opens every question up to that one */
    const steps = flow();
    steps.slice(0, steps.findIndex(s => s.key === start)).forEach(s => { reached.add(s.key); if (s.key in SINGLE) decided.add(s.key); });
    show(start, { focus: false });
  } else show(EMBED ? 'welcome' : 'model', { focus: false });
})();
