/* ============================================================
   Create Beat — the rep, the dates, the days and their visits

   Figma section 3104:167448. The left panel holds three views, one at a
   time:

   Beats Information — Assign Rep and Beat Duration, then one card per
     date once both dates are in (30 days at most, from today on). One
     day is always the selected day (blue border): picks off the map and
     Add Visits land there. Any day opens and folds on its chevron;
     clicking a day's header selects and opens it.
   Records selected — a pin click or a lasso lists records here, each
     with a visit type. Unticking a record frees its pin but keeps its
     row until Add Visits; only ticked rows become visits. A record
     already on the selected day is skipped.
   Unassigned visits — the rep's visits not on a beat yet, each assigned
     to a day from here, with Undo on the message that follows.

   A day's visits can be dragged into a new order; the day then says its
   route won't be optimized, and Optimize Route puts the order back.
   Preview (the route on the map) comes later.
   ============================================================ */
const CbVisits = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* `keys` is [one, other], written out in full so tools/sync_strings.py
     finds both */
  const plural = (keys, count, vars = {}) => t(keys[count === 1 ? 0 : 1], { count, ...vars });

  /* ── Prototype data ─────────────────────────────────── */
  const REPS = ['Kevin Griffin', 'Savannah Nguyen', 'Kathryn Murphy', 'Cameron Williamson', 'Cody Fisher'];

  /* Planner Configuration's visit types — one list for every module
     chosen there — each with the duration a visit of it starts with */
  const VISIT_TYPES = [
    { name: 'Order Delivery', mins: 10 },
    { name: 'Gate Approval',  mins: 10 },
    { name: 'Shop Delivery',  mins: 10 },
    { name: 'Order Approval', mins: 15 },
    { name: 'Quality Check',  mins: 30 },
    { name: 'Client Meeting', mins: 30 },
    { name: 'Product Sales',  mins: 30 },
    { name: 'Product Demo',   mins: 45 },
    { name: 'Stock Check',    mins: 20 },
  ];
  const typeMins = name => (VISIT_TYPES.find(v => v.name === name) || { mins: 10 }).mins;
  /* A visit's time is typed in whole minutes, as on Beat Detail */
  const MAX_VISIT_MINUTES = 480;

  /* The rep's addresses, from the Address Book module */
  const ADDRESSES = [
    { key: 'home',      name: 'Home',           line: '789 Pine Road, Hillcrest, CA 92040' },
    { key: 'office',    name: 'Office',         line: '123 Maple Street, Springfield, IL 62704' },
    { key: 'event',     name: 'Event Location', line: '321 Elm Drive, Lakeview, FL 33460' },
    { key: 'warehouse', name: 'Warehouse',      line: '456 Oak Avenue, Rivertown, TX 75001' },
  ];
  /* The organisation's one company address, from Setup → Company Details
     (CRM keeps a single one; branch offices go in the Address Book). Shown
     by the company's name over the address. */
  const COMPANY_ADDRESSES = [
    { key: 'co:company', name: 'Zylker Corp', line: '500 Market Street, San Francisco, CA 94105' },
  ];
  /* A day starts and ends at one of three kinds of place:
       Visits — the start can be the day's first visit, the end its last,
                shown by that visit's address (it follows the day's order,
                so it moves as visits move)
       Company address — the organisation's one address
       Address book — one of the rep's own addresses
     A pick is kept as a key: 'visit:first' / 'visit:last', 'co:…' or an
     Address Book key. */
  const VISIT_PLACES = { from: 'visit:first', to: 'visit:last' };
  function place(key, day) {
    if (key === 'visit:first' || key === 'visit:last') {
      const v = key === 'visit:first' ? day.visits[0] : day.visits[day.visits.length - 1];
      return { key, name: t(key === 'visit:first' ? 'createBeat.address.visit.first' : 'createBeat.address.visit.last'),
               line: v ? (v.rec && v.rec.address) || v.name : '' };
    }
    return COMPANY_ADDRESSES.find(a => a.key === key) || ADDRESSES.find(a => a.key === key) || ADDRESSES[0];
  }

  /* The rep's visits not on any beat yet */
  const UNASSIGNED = [
    { name: 'Reliance - T Nagar’s Visit',          module: 'Accounts', due: '24 May 2026', type: 'Product Sales', repeat: 'Weekly',
      address: '24 Usman Road, T Nagar, Chennai 600017' },
    { name: 'Metro Wholesale - Ambattur’s Visit',  module: 'Accounts', due: '12 May 2026', type: 'Product Demo',  repeat: 'Monthly',
      address: '7 MTH Road, Ambattur, Chennai 600053' },
    { name: 'Apollo Pharmacy - Velachery’s Visit', module: 'Accounts', due: '12 May 2026', type: 'Product Demo',  repeat: 'Monthly',
      address: '112 Velachery Main Road, Chennai 600042' },
  ];

  const MAX_DAYS = 30;

  /* ── Edit Beat ──────────────────────────────────────
     create-beat.html?edit=<beat> opens the same page on a saved beat.
     A bottom-up beat has been through approval: each visit carries the
     manager's Approved / Rejected, and a visit that is added, changed or
     moved to another day shows Pending Approval until the manager reviews
     it again. Save becomes Save and Submit. A top-down beat has no
     approval: no tags, plain Save — and so does a bottom-up beat whose
     approval isn't complete yet (?approval=done marks it complete). Its dates start a few days from today,
     so the beat is still upcoming whenever the prototype is opened. */
  const EDIT_BEATS = {
    bp003: {
      code: 'BP - 003', back: 'bp003.html', model: 'bottomup', rep: 'Priya Nair', startIn: 3,
      days: [
        [['Chris Wong', 'Order Delivery', 'approved'], ['Sam Iyer', 'Gate Approval', 'approved'],
         ['Jordan Mills', 'Shop Delivery', 'approved']],
        [['Meena Iyer', 'Order Approval', 'approved'], ['Rahul Shah', 'Product Demo', 'rejected']],
      ],
    },
    /* Beat Detail's BP-003 (beat-detail.html, opened from the beat list).
       Its model follows Beat Detail's Top-down / Bottom-up switch, passed
       as ?model=top|bottom; once approval is done, &rejected= and
       &awaiting= name the visits (by visit name, | between) that aren't
       Approved. */
    bd003: {
      code: 'BP - 003', back: 'beat-detail.html', model: 'topdown', rep: 'Cameron Williamson', startIn: 3,
      days: [
        [['Alex Newman', 'Order Delivery', 'approved', 'Contacts'], ['Jordan Smith', 'Gate Approval', 'approved', 'Contacts'],
         ['Taylor Smith', 'Shop Delivery', 'approved', 'Leads'], ['Morgan Kite', 'Order Approval', 'approved', 'Deals']],
        [['Priya Raman', 'Order Delivery', 'approved', 'Contacts'], ['Vikram Shah', 'Stock Check', 'approved', 'Accounts'],
         ['Ananya Rao', 'Order Approval', 'approved', 'Contacts'], ['Nisha Kumar', 'Shop Delivery', 'approved', 'Leads'],
         ['Rohan Mehta', 'Order Delivery', 'approved', 'Leads'], ['Sara Thomas', 'Gate Approval', 'approved', 'Deals'],
         ['Daniel Brooks', 'Stock Check', 'approved', 'Accounts']],
        [['Arun Menon', 'Order Approval', 'approved', 'Deals'], ['Divya Nair', 'Gate Approval', 'approved', 'Contacts']],
      ],
    },
  };
  const params = new URLSearchParams(location.search);
  const editKey = params.get('edit');
  const EDIT = editKey ? EDIT_BEATS[editKey.toLowerCase()] || null : null;
  const editModel = params.get('model');
  /* The standalone BP-003 page is an approved bottom-up beat; Beat Detail
     says itself whether its approval is done */
  const APPROVAL = Boolean(EDIT && (editModel ? editModel === 'bottom' && params.get('approval') === 'done'
    : EDIT.model === 'bottomup'));
  const namesParam = key => (params.get(key) || '').split('|').filter(Boolean);
  const REJECTED = namesParam('rejected'), AWAITING = namesParam('awaiting');

  /* ── State ──────────────────────────────────────────── */
  const state = {
    rep: '',
    start: null, end: null,
    days: [],             // [{ date, visits: [visit], manual: bool, from, at, to }]
    selected: 0,
    open: new Set(),
    picked: [],           // [{ rec, type, checked }]
    view: 'info',         // info | picked | unassigned
    unassigned: UNASSIGNED.slice(),
  };
  let seq = 0;            // the order visits were added in — Optimize Route's order

  /* visit: { rec, name, module, type, mins, desc, seq } */
  const visitName = rec => t('createBeat.visit.name', { name: rec.label });
  function makeVisit(rec, type) {
    return { rec, name: rec.isUnassigned ? rec.label : visitName(rec), module: rec.module,
             type, mins: typeMins(type), desc: '', seq: ++seq };
  }
  const timeLabel = v => t('createBeat.visit.duration.mins', { count: v.mins });

  const ready = () => Boolean(state.rep && state.start && state.end && !dateProblem());
  const curDay = () => state.days[state.selected];
  const onDay = (day, rec) => day.visits.some(v => v.rec === rec);

  let fieldMap;

  /* ── Dates ─────────────────────────────────────────── */
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  /* The date picker's value, yyyy-mm-dd, as a local date */
  const parseDate = v => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const shortDate = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const dayLabel = i => t('createBeat.day.title', { n: i + 1 });

  /* The pickers block what is out of range; a date typed into them can
     still be, so it is checked as well */
  function dateProblem() {
    const s = parseDate($('cb-start-date').value), e = parseDate($('cb-end-date').value);
    if (s && s < today()) return { field: 'start', msg: t('createBeat.info.error.pastStart') };
    if (s && e && e < s) return { field: 'end', msg: t('createBeat.info.error.endBeforeStart') };
    if (s && e && (e - s) / 864e5 + 1 > MAX_DAYS) return { field: 'end', msg: t('createBeat.info.error.tooLong', { max: MAX_DAYS }) };
    return null;
  }

  /* Start: today on. End: the start to 30 days in, counting the start.
     Once days exist an out-of-range end is kept and reported instead of
     cleared, so a slip never wipes the cards. */
  function limitDates() {
    const start = $('cb-start-date'), end = $('cb-end-date');
    const from = parseDate(start.value);
    start.min = isoDate(today());
    end.min = isoDate(from && from > today() ? from : today());
    end.max = from ? isoDate(addDays(from, MAX_DAYS - 1)) : '';
    /* An end the new start puts out of reach is cleared */
    const to = parseDate(end.value);
    if (!state.days.length && from && to && (to < from || to > addDays(from, MAX_DAYS - 1))) end.value = '';
  }

  /* The dates the day cards were last built for */
  const applied = { start: null, end: null };

  /* Changing the dates once days exist. Each day is its calendar date,
     and its visits stay on that date:
       an earlier start or a later end adds empty days at that end
       a later start or an earlier end drops days off that end — allowed
         only while those days are empty. A dropped day with visits stops
         the change: the old dates come back and the message under them
         names the days, so the visits can be moved first.
     While a date is half-picked the cards stay on screen, greyed. */
  function onDatesChanged(changed) {
    const startIn = $('cb-start-date'), endIn = $('cb-end-date');
    if (changed === startIn && parseDate(startIn.value) && !endIn.value) {
      /* A first start date makes a one-day beat: the end takes the same
         date, and a later end can be picked from there */
      endIn.value = startIn.value;
    }
    limitDates();
    const problem = dateProblem();
    showDateMsg(problem && problem.msg, problem && problem.field);

    state.start = parseDate(startIn.value);
    state.end = parseDate(endIn.value);
    if (!ready()) { render(); return; }
    if (!state.days.length) buildDays();
    else {
      const blocked = blockedDays();
      if (blocked.length) {
        /* Days with visits can't be dropped: put the old dates back */
        startIn.value = isoDate(applied.start);
        endIn.value = isoDate(applied.end);
        limitDates();
        state.start = applied.start;
        state.end = applied.end;
        showDateMsg('');
        render();
        toast(t('createBeat.toast.visitsOnDays'), null, 'warning');
        return;
      }
      fitDays();
    }
    applied.start = state.start;
    applied.end = state.end;
    render();
  }

  function showDateMsg(text, field) {
    ['start', 'end'].forEach(f =>
      $(`cb-${f}-date`).closest('.cb-input').classList.toggle('is-invalid', Boolean(text) && field === f));
    const msg = $('cb-date-msg');
    msg.hidden = !text;
    msg.textContent = text || '';
  }

  const outside = d => d.date < state.start || d.date > state.end;
  /* Days the new dates would drop that still hold visits */
  const blockedDays = () => state.days.filter(d => outside(d) && d.visits.length);

  /* Rebuild the days for the new dates, each existing day kept on its
     date with everything on it. The selected day, if dropped, passes to
     the nearest day left. */
  function fitDays() {
    const prevSel = state.days[state.selected];
    const openDays = [...state.open].map(i => state.days[i]);
    const byDate = new Map(state.days.map(d => [isoDate(d.date), d]));
    const days = [];
    for (let d = new Date(state.start); d <= state.end; d = addDays(d, 1)) {
      days.push(byDate.get(isoDate(d)) || { ...newDay(), date: new Date(d) });
    }
    state.days.filter(d => !days.includes(d)).forEach(d => startPickers.delete(d));
    state.days = days;
    let sel = days.indexOf(prevSel);
    if (sel < 0) {
      sel = days.reduce((best, d, i) => (Math.abs(d.date - prevSel.date) < Math.abs(days[best].date - prevSel.date) ? i : best), 0);
    }
    state.selected = sel;
    state.open = new Set(openDays.map(d => days.indexOf(d)).filter(i => i > -1));
    state.open.add(sel);
  }

  /* ── Confirmation dialog ───────────────────────────── */
  /* actions: [{ label, run, primary }] — the first is the way out, also
     taken on Escape or a click outside */
  let confirmOpen = null;
  function confirmDialog({ title, body, actions }) {
    $('cbc-title').textContent = title;
    $('cbc-body').innerHTML = body;
    const foot = $('cbc-foot');
    foot.innerHTML = actions.map((a, i) =>
      `<button class="cb-btn ${a.danger ? 'cbf-btn-danger' : a.primary ? 'cbf-btn-primary' : 'cbf-btn-default'}" type="button" data-i="${i}">${esc(a.label)}</button>`).join('');
    const close = i => { $('cbc-overlay').hidden = true; confirmOpen = null; actions[i].run(); };
    foot.onclick = e => { const b = e.target.closest('button'); if (b) close(Number(b.dataset.i)); };
    confirmOpen = () => close(0);
    $('cbc-overlay').hidden = false;
    /* Focus starts on the safe choice when the other one is destructive */
    foot.querySelector(actions.some(a => a.danger) ? 'button' : '.cbf-btn-primary, button:last-child').focus();
  }

  const newDay = () => ({ date: null, visits: [], manual: false, from: 'home', at: '9:00 AM', to: 'office' });

  function buildDays() {
    state.days = [];
    for (let d = new Date(state.start); d <= state.end; d.setDate(d.getDate() + 1)) {
      state.days.push({ ...newDay(), date: new Date(d) });
    }
    applied.start = state.start;
    applied.end = state.end;
    state.selected = 0;
    state.open = new Set([0]);
    startPickers.clear();
  }

  /* A click anywhere in the box opens the browser's calendar, and the
     date can still be typed while it is open */
  function wireDate(input) {
    input.addEventListener('change', () => onDatesChanged(input));
    input.addEventListener('click', () => {
      try { input.showPicker(); } catch (err) { /* not offered here: typing still works */ }
    });
  }

  /* ── Rendering ─────────────────────────────────────── */
  function render() {
    /* Order only means something with two visits or more */
    state.days.forEach(d => { if (d.visits.length < 2) d.manual = false; });
    const panel = $('cb-panel');
    ['info', 'picked', 'unassigned'].forEach(v => {
      const el = $(`cbv-${v}`), was = el.hidden;
      el.hidden = state.view !== v;
      /* The view coming in glides in like a page turn: forward (Beats
         Information → a list) it comes from the right; back to Beats
         Information, from the left */
      if (was && !el.hidden) {
        el.classList.remove('cbv-slide-in', 'is-back');
        void el.offsetWidth;
        el.classList.add('cbv-slide-in');
        el.classList.toggle('is-back', v === 'info');
      }
    });
    panel.classList.toggle('is-sheet', state.view !== 'info');

    const show = ready();
    /* The map's empty state: a dimmed map and one line saying why. Its
       controls wait too. */
    $('cbv-map-empty').hidden = show;
    ['cb-lasso', 'cb-locate', 'zoom-in', 'zoom-out', 'cb-layers'].forEach(id => { $(id).disabled = !show; });
    if (!show && lassoOn) setLassoOff();
    syncCoach(show);
    /* Days already built stay on screen, greyed, while a date is being
       changed; they come back to life once the dates are whole again */
    $('cbv-visits').hidden = !state.days.length;
    $('cbv-visits').classList.toggle('is-stale', !show);
    const ua = state.unassigned.length;
    $('cbv-banner').hidden = !(show && ua);
    if (show && ua) $('cbv-banner-text').textContent = plural(['createBeat.unassigned.banner.one', 'createBeat.unassigned.banner.other'], ua);

    if (state.view === 'info' && state.days.length) renderDays();
    if (state.view === 'picked') renderPicked();
    if (state.view === 'unassigned') renderUnassigned();
    refreshSave();
    /* What a pin is may have just changed under the pointer */
    $('cbv-pin-tip').hidden = true;
    fieldMap.draw();
  }

  function refreshSave() {
    const ok = ready() && state.days.some(d => d.visits.length) && (!EDIT || isDirty());
    const btn = $('cb-save');
    btn.disabled = !ok;
    btn.classList.toggle('enabled', ok);
  }

  /* Small dropdown: the 3px strip slot, the value, the caret. `bare`
     drops the outline, as the time beside "at" and a visit's duration
     have none. */
  function smallDd({ cls = '', value, label, bare = false, width = '' }) {
    return `
      <button class="cbv-sdd${bare ? ' is-bare' : ''} ${cls}" type="button" aria-haspopup="listbox" aria-expanded="false"
              ${label ? `aria-label="${esc(label)}"` : ''} ${width ? `style="width:${width}"` : ''}>
        <span class="cbv-sdd-strip" aria-hidden="true"></span>
        <span class="cbv-sdd-text">${esc(value)}</span>
        <img class="cbv-sdd-caret" src="src/cb-filter/caret.svg" alt="" aria-hidden="true" />
      </button>`;
  }

  /* The start / end menu: a search on top, then the places in three
     groups — Visits, Company address, Address book — each a name over its
     line. First / Last visit shows its name alone: the visit's address
     is fetched once it's picked, and shows under the dropdown. `which` is 'from' or 'to'. */
  function addressMenu(which, day) {
    const selected = day[which];
    const tick = '<span class="cb-menu-tick" aria-hidden="true"><img src="src/cb-filter/dropdown-tick.svg" alt="" /></span>';
    const opt = a => `
            <li class="cb-menu-opt cbv-addr-opt${a.key === selected ? ' is-selected' : ''}" role="option"
                aria-selected="${a.key === selected}" data-value="${esc(a.key)}">
              ${tick}
              <span class="cbv-addr-text"><span class="cbv-addr-name">${esc(a.name)}</span>
                ${a.line ? `<span class="cbv-addr-line">${esc(a.line)}</span>` : ''}</span>
            </li>`;
    const group = (key, places) => `
          <li class="cbv-addr-group" role="presentation">
            <p class="cbv-addr-head"><span id="cbv-ah-${which}-${key}">${esc(t(`createBeat.address.group.${key}`))}</span></p>
            <ul class="cb-menu-list" role="group" aria-labelledby="cbv-ah-${which}-${key}">${places.map(opt).join('')}</ul>
          </li>`;
    return `
      <div class="cb-menu cbv-addr-menu">
        <div class="cbv-addr-bar">
          <label class="cbv-addr-search">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><g opacity="0.7"><path d="M10.6953 6.13937C10.6953 8.65546 8.65557 10.6952 6.13948 10.6952C3.62339 10.6952 1.58369 8.65546 1.58369 6.13937C1.58369 3.62328 3.62339 1.58359 6.13948 1.58359C8.65557 1.58359 10.6953 3.62328 10.6953 6.13937Z" stroke-width="1.5" stroke="#313949"/><path d="M12.6188 12.4163L9.68289 9.48038" stroke-width="1.5" stroke-linecap="round" stroke="#313949"/></g></svg>
            <input class="cbv-addr-q" type="text" autocomplete="off" spellcheck="false"
                   placeholder="${esc(t('createBeat.address.search.placeholder'))}"
                   aria-label="${esc(t('createBeat.address.search.ariaLabel'))}" />
          </label>
        </div>
        <ul class="cbv-addr-groups" role="listbox">
          ${group('visits', [{ ...place(VISIT_PLACES[which], day), line: '' }])}
          ${group('company', COMPANY_ADDRESSES)}
          ${group('book', ADDRESSES)}
        </ul>
        <p class="cbv-addr-none" hidden>${esc(t('createBeat.address.search.none'))}</p>
      </div>`;
  }
  /* Typing in the search narrows every group by name or line; a group
     left empty hides, and nothing left says so */
  function filterAddressMenu(menu, q) {
    q = q.trim().toLowerCase();
    let any = false;
    menu.querySelectorAll('.cbv-addr-group').forEach(g => {
      let shown = 0;
      g.querySelectorAll('.cbv-addr-opt').forEach(o => {
        const hit = !q || o.textContent.toLowerCase().includes(q);
        o.hidden = !hit;
        if (hit) shown += 1;
      });
      g.hidden = !shown;
      if (shown) any = true;
    });
    menu.querySelector('.cbv-addr-none').hidden = any;
  }

  function dayHtml(day, i) {
    const sel = i === state.selected;
    const open = state.open.has(i);
    const n = day.visits.length;
    const label = dayLabel(i);
    const head = `
      <div class="cbv-day-head">
        <button class="day-chev" type="button" data-act="chev" aria-expanded="${open}"
                aria-label="${esc(t(open ? 'createBeat.day.collapseAriaLabel' : 'createBeat.day.expandAriaLabel', { day: label }))}">
          <img src="src/day-chevron.svg" alt="" aria-hidden="true" /></button>
        <p class="cbv-day-title">${esc(label)}<span class="dot">&nbsp;&nbsp;•&nbsp;&nbsp;</span><span class="date">${esc(shortDate(day.date))}</span></p>
        ${n ? `<span class="cbv-day-count">${esc(plural(['createBeat.day.count.one', 'createBeat.day.count.other'], n))}</span>` : ''}
      </div>`;
    let body = '';
    if (open && !n) {
      body = `
        <div class="cbv-day-empty">
          <span>${esc(t('createBeat.day.empty'))}</span>
          <button class="cbv-link" type="button" data-act="pick">${esc(t('createBeat.day.addVisit'))}</button>
        </div>`;
    } else if (open) {
      const from = place(day.from, day), to = place(day.to, day);
      body = `
        <div class="cbv-route">
          <div class="cbv-stop cbv-stop-start">
            <span class="cbv-stop-icon"><img src="src/create-beat/loc-start.svg" alt="" aria-hidden="true" /></span>
            <div class="cbv-stop-main">
              <div class="cbv-stop-row">
                <div class="cb-module-wrap cbv-dd-wrap" data-dd="from">
                  ${smallDd({ value: from.name, width: '110px', label: t('createBeat.day.start.ariaLabel', { value: from.name }) })}
                  ${addressMenu('from', day)}
                </div>
                <span class="cbv-at">${esc(t('createBeat.day.at'))}</span>
                <!-- Beat Detail's time component, without its box -->
                <span class="cbv-tp-slot" data-day="${i}"></span>
              </div>
              <p class="cbv-stop-line">${esc(from.line)}</p>
            </div>
          </div>
          <ol class="cbv-visits">
            ${day.visits.map((v, vi) => visitHtml(v, vi, day)).join('')}
          </ol>
          <button class="cbv-add-row" type="button" data-act="pick">
            <span class="cbv-add-icon" aria-hidden="true"><img src="src/add-visit.svg" alt="" /></span>
            <span class="cbv-link-text">${esc(t('createBeat.day.addVisit'))}</span>
          </button>
          <div class="cbv-stop cbv-stop-end">
            <span class="cbv-stop-icon"><img src="src/create-beat/loc-end.svg" alt="" aria-hidden="true" /></span>
            <div class="cbv-stop-main">
              <div class="cb-module-wrap cbv-dd-wrap" data-dd="to">
                ${smallDd({ value: to.name, width: '110px', label: t('createBeat.day.end.ariaLabel', { value: to.name }) })}
                ${addressMenu('to', day)}
              </div>
              <p class="cbv-stop-line is-clipped">${esc(to.line)}</p>
            </div>
            <!-- Preview draws the day's route on the map: not built yet -->
            <button class="cbv-ghost is-shown is-soon" type="button" aria-disabled="true"
                    data-tip="${esc(t('createBeat.day.previewSoon'))}"
                    aria-label="${esc(t('createBeat.day.preview'))}, ${esc(t('createBeat.day.previewSoon'))}">${esc(t('createBeat.day.preview'))}</button>
          </div>
        </div>
        ${n >= 2 ? `
          <label class="cbv-order">
            <input type="checkbox" class="cbv-order-input" ${day.manual ? 'checked' : ''} />
            <span class="cbv-order-box" aria-hidden="true"></span>
            <span class="cbv-order-text">${esc(t('createBeat.day.maintainOrder'))}</span>
            <span class="cbv-order-info" tabindex="0" role="img"
                  aria-label="${esc(t('createBeat.day.maintainOrderTip'))}" data-tip="${esc(t('createBeat.day.maintainOrderTip'))}">
              <i class="ti ti-info-circle" aria-hidden="true"></i></span>
          </label>` : ''}`;
    }
    return `
      <div class="cbv-day${sel ? ' is-selected' : ''}${open ? ' is-open' : ''}${open && n ? ' has-visits' : ''}${open && n >= 2 ? ' has-order' : ''}" data-day="${i}">
        ${head}${body}
      </div>`;
  }

  /* Bottom-up edit: the manager's decision, or Pending Approval for a
     visit that is new, changed (type, minutes, description) or on another
     day than the one approved. Putting it back as it was brings the
     decision back. */
  function visitStatus(v, day) {
    if (!APPROVAL) return null;
    const o = v.orig;
    if (!o) return 'pending';
    if (v.type !== o.type || v.mins !== o.mins || v.desc !== o.desc || isoDate(day.date) !== o.date) return 'pending';
    return o.status;
  }
  const STATUS_KEY = {
    approved: 'createBeat.visit.status.approved',
    rejected: 'createBeat.visit.status.rejected',
    pending: 'createBeat.visit.status.pending',
  };

  function visitHtml(v, vi, day) {
    const status = visitStatus(v, day);
    return `
      <li class="cbv-visit" data-visit="${vi}">
        <button class="cbv-drag" type="button" data-act="move"
                aria-label="${esc(t('createBeat.visit.move.ariaLabel', { name: v.name }))}"><img src="src/create-beat/drag.svg" alt="" aria-hidden="true" /></button>
        <span class="cbv-num">${vi + 1}</span>
        <div class="cbv-visit-main">
          <p class="cbv-visit-title"><span class="name">${esc(v.name)}</span><span class="dot">&nbsp;&nbsp;•&nbsp;&nbsp;</span><span class="module">${esc(v.module)}</span></p>
          <div class="cbv-visit-meta">
            <span class="cbv-visit-type">${esc(v.type)}</span>
            <span class="cbv-visit-sep" aria-hidden="true">•</span>
            <!-- Visit time (the Crux number field): the visit type's minutes to
                 start with; a value that won't do stays, red, until fixed -->
            <span class="cbv-mins-box">
              <input class="cbv-mins${v.badMins != null ? ' invalid' : ''}" type="text" inputmode="numeric" maxlength="3" autocomplete="off"
                     value="${esc(v.badMins != null ? v.badMins : String(v.mins))}"
                     placeholder="${esc(t('createBeat.modal.time.placeholder'))}"
                     ${state.readOnly ? 'disabled' : ''}
                     aria-invalid="${v.badMins != null}"
                     aria-label="${esc(t('createBeat.visit.duration.ariaLabel', { name: v.name, value: timeLabel(v) }))}" />
              <span class="cbv-mins-unit" aria-hidden="true">${esc(t('createBeat.modal.time.unit'))}</span>
            </span>
          </div>
          ${status ? `<p class="cbv-visit-status"><span class="cbv-vtag is-${status}">${esc(t(STATUS_KEY[status]))}</span></p>` : ''}
          ${v.badMins != null ? `<p class="cbv-mins-msg" role="alert">${esc(minsProblem(v.badMins))}</p>` : ''}
        </div>
        <div class="cbv-visit-acts">
          <button class="cbv-icon-btn" type="button" data-act="edit" aria-label="${esc(t('createBeat.visit.edit.ariaLabel', { name: v.name }))}">
            <img src="src/create-beat/edit.svg" alt="" aria-hidden="true" /></button>
          <button class="cbv-icon-btn" type="button" data-act="remove" aria-label="${esc(t('createBeat.visit.remove.ariaLabel', { name: v.name }))}">
            <img src="src/create-beat/remove.svg" alt="" aria-hidden="true" /></button>
        </div>
      </li>`;
  }

  /* One start-time picker per day, made once and moved into each fresh
     render, so a render never leaves an old one listening */
  const startPickers = new Map();   // day → its picker's host
  function startPicker(i) {
    const day = state.days[i];
    if (!startPickers.has(day)) {
      const host = document.createElement('span');
      host.className = 'cbv-tp';
      TimePicker.create(host, {
        value: day.at,
        ariaLabel: t('createBeat.day.startTime.ariaLabel', { value: day.at }),
        onChange(display) { day.at = display; refreshSave(); },
      });
      startPickers.set(day, host);
    }
    return startPickers.get(day);
  }

  /* Where a moved visit landed: its row blinks yellow and fades
     (Figma BP-Internal 109:80537) */
  function flashVisit(dayIndex, visit) {
    const vi = state.days[dayIndex].visits.indexOf(visit);
    const row = $('cbv-days').querySelector(`.cbv-day[data-day="${dayIndex}"] .cbv-visit[data-visit="${vi}"]`);
    if (!row) return;
    row.classList.remove('is-landed');
    void row.offsetWidth;            // restart the animation if it is already running
    row.classList.add('is-landed');
    row.addEventListener('animationend', () => row.classList.remove('is-landed'), { once: true });
  }

  function renderDays() {
    const host = $('cbv-days');
    host.innerHTML = state.days.map(dayHtml).join('');
    host.querySelectorAll('.cbv-tp-slot').forEach(slot => slot.replaceWith(startPicker(Number(slot.dataset.day))));
  }

  /* ── Day events ────────────────────────────────────── */
  function closeMenus(except) {
    document.querySelectorAll('.cbv-dd-wrap.open, .cbv-row-dd.open').forEach(w => {
      if (w === except) return;
      w.classList.remove('open');
      const b = w.querySelector('[aria-expanded]');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  function wireDays() {
    const host = $('cbv-days');

    host.addEventListener('click', e => {
      if (justDropped) return;   // the click a drop ends on is not a fold
      const dayEl = e.target.closest('.cbv-day');
      if (!dayEl) return;
      const i = Number(dayEl.dataset.day);
      const day = state.days[i];
      const visitEl = e.target.closest('.cbv-visit');
      const v = visitEl ? day.visits[Number(visitEl.dataset.visit)] : null;

      /* A menu inside the day: open it, or take what was picked */
      const opt = e.target.closest('.cbv-dd-wrap .cb-menu-opt');
      if (opt) { pickFromMenu(opt.closest('.cbv-dd-wrap').dataset.dd, opt.dataset.value, day, v); return; }
      const dd = e.target.closest('.cbv-sdd');
      if (dd) {
        const wrap = dd.closest('.cbv-dd-wrap');
        const open = !wrap.classList.contains('open');
        closeMenus(wrap);
        wrap.classList.toggle('open', open);
        dd.setAttribute('aria-expanded', String(open));
        /* The start / end menu opens with its search empty and focused */
        const q = wrap.querySelector('.cbv-addr-q');
        if (q && open) { q.value = ''; filterAddressMenu(wrap.querySelector('.cbv-addr-menu'), ''); q.focus(); }
        return;
      }
      /* A click on the unit lands in the minutes box */
      const minsBox = e.target.closest('.cbv-mins-box');
      if (minsBox) { if (!e.target.matches('.cbv-mins')) minsBox.querySelector('.cbv-mins').focus(); return; }
      if (e.target.closest('.cbv-tp')) return;

      /* Opening and folding:
           a folded day — a click anywhere on it opens and selects it
           an open day — a click on it selects it; only the chevron folds
             it, and folding leaves the selection where it is
         so a stray click in a day being worked on never collapses it */
      const act = e.target.closest('[data-act]');
      if (!act) {
        if (e.target.closest('button, input, .cb-module-wrap, .cbv-visit-acts, .cbv-order')) return;
        if (state.open.has(i) && state.selected === i) return;
        state.open.add(i);
        state.selected = i;
        render();
        return;
      }
      switch (act.dataset.act) {
        case 'chev':
          if (state.open.has(i)) state.open.delete(i);
          else { state.open.add(i); state.selected = i; }
          break;
        /* Add Visits — on an empty day or under a day's visits — opens the
           records list, nothing ticked yet: the map page's records to
           tick, as after a pin click */
        case 'pick':
          if (pickingBlocked()) return;
          state.selected = i;
          state.open.add(i);
          state.picked = [];
          state.view = 'picked';
          render();
          return;
        case 'edit': openModal('edit', i, v); return;
        case 'remove': {
          const at = day.visits.indexOf(v);
          day.visits.splice(at, 1);
          render();
          toast(t('createBeat.toast.visitRemoved', { name: v.name }), () => {
            if (!onDay(day, v.rec) || v.rec.isUnassigned) day.visits.splice(Math.min(at, day.visits.length), 0, v);
            render();
          });
          return;
        }
        case 'move': return;
        case 'preview': return;
        default: return;
      }
      render();
    });

    function pickFromMenu(which, value, day, v) {
      closeMenus();
      if (which === 'from') day.from = value;
      else if (which === 'to') day.to = value;
      render();
    }

    /* A visit's minutes: whole numbers only as typed (no decimals, no
       minus), at most 3 digits. Nothing is committed while typing: it's
       checked when the field is left (or on Enter). */
    host.addEventListener('input', e => {
      if (e.target.matches('.cbv-addr-q')) { filterAddressMenu(e.target.closest('.cbv-addr-menu'), e.target.value); return; }
      if (e.target.matches('.cbv-mins')) e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
    });
    host.addEventListener('keydown', e => {
      /* Enter in the search takes the first place still shown */
      if (e.target.matches('.cbv-addr-q') && e.key === 'Enter') {
        e.preventDefault();
        const first = [...e.target.closest('.cbv-addr-menu').querySelectorAll('.cbv-addr-opt')].find(o => !o.hidden && !o.closest('[hidden]'));
        if (first) first.click();
        return;
      }
      if (e.target.matches('.cbv-mins') && e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
    });
    /* The i icon explains; it doesn't toggle the box it sits beside */
    host.addEventListener('click', e => { if (e.target.closest('.cbv-order-info')) e.preventDefault(); }, true);

    /* Maintain Visit order: the day's order flag, kept as the box says */
    host.addEventListener('change', e => {
      if (!e.target.matches('.cbv-order-input')) return;
      state.days[Number(e.target.closest('.cbv-day').dataset.day)].manual = e.target.checked;
      render();
    });

    /* A value that won't do stays in the box, red, with the dialogs'
       message under the row, and is kept (v.badMins) through re-renders
       until it's fixed; the visit keeps its last good minutes meanwhile */
    host.addEventListener('change', e => {
      if (!e.target.matches('.cbv-mins')) return;
      const input = e.target;
      const day = state.days[Number(input.closest('.cbv-day').dataset.day)];
      const v = day.visits[Number(input.closest('.cbv-visit').dataset.visit)];
      if (minsProblem(input.value)) v.badMins = input.value.trim();
      else { v.badMins = null; v.mins = Number(input.value); }
      render();
    });

    /* Keyboard reordering: on the handle, ↑ / ↓ move the visit within its
       day, the same as a drag (so the day keeps the user's order) */
    host.addEventListener('keydown', e => {
      if (!e.target.matches('.cbv-drag') || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      e.preventDefault();
      const di = Number(e.target.closest('.cbv-day').dataset.day);
      const day = state.days[di];
      const from = Number(e.target.closest('.cbv-visit').dataset.visit);
      const to = from + (e.key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= day.visits.length) return;
      const [moved] = day.visits.splice(from, 1);
      day.visits.splice(to, 0, moved);
      /* Maintain order stays the user's to tick: moving a visit doesn't tick it */
      render();
      $('cbv-live').textContent = t('createBeat.visit.moved', { name: moved.name, n: to + 1, total: day.visits.length });
      flashVisit(di, moved);
      const handle = $('cbv-days').querySelector(`.cbv-day[data-day="${di}"] .cbv-visit[data-visit="${to}"] .cbv-drag`);
      if (handle) handle.focus();
    });

    /* ── Drag to reorder, within a day or onto another ──
       Press a visit row and move: its name and module lift off as a
       floating chip, and the row stays behind as an empty slot (its
       number only) that moves to where the visit would land. Over a
       folded day, or one with no visits, the visit joins its end. A day
       that already has the record does not take it. Escape puts it back. */
    let drag = null;
    let justDropped = false;
    const DRAG_START = 4;   // px of travel before a press becomes a drag

    host.addEventListener('pointerdown', e => {
      const li = e.target.closest('.cbv-visit');
      if (!li || e.button !== 0 || e.target.closest('input, button:not(.cbv-drag), .cbv-tp')) return;
      const dayEl = li.closest('.cbv-day');
      const from = Number(dayEl.dataset.day);
      drag = {
        li, from, index: Number(li.dataset.visit),
        visit: state.days[from].visits[Number(li.dataset.visit)],
        x0: e.clientX, y0: e.clientY, on: false,
        ghost: null, target: null,
      };
    });

    function startDrag(e) {
      closeMenus();
      drag.on = true;
      const title = drag.li.querySelector('.cbv-visit-title');
      const r = title.getBoundingClientRect();
      drag.dx = e.clientX - r.left + 20;   // the chip's handle sits before the name
      drag.dy = e.clientY - r.top + 8;
      const ghost = document.createElement('div');
      ghost.className = 'cbv-drag-chip';
      ghost.innerHTML = `<img src="src/create-beat/drag.svg" alt="" aria-hidden="true" />${title.outerHTML}`;
      document.body.appendChild(ghost);
      drag.ghost = ghost;
      drag.li.classList.add('is-dragging');
      document.body.classList.add('cbv-dragging');
    }

    /* Where the visit would land under the pointer: { day, before } with
       `before` the row it goes ahead of (null: the end) */
    function dropAt(x, y) {
      const el = document.elementFromPoint(x, y);
      const dayEl = el && el.closest('.cbv-day');
      if (!dayEl || !host.contains(dayEl)) return null;
      const day = Number(dayEl.dataset.day);
      const list = dayEl.querySelector('.cbv-visits');
      if (!list) return { day, dayEl, list: null, before: null, folded: !state.open.has(day) };
      const rows = [...list.children].filter(n => n !== drag.li);
      const before = rows.find(n => { const r = n.getBoundingClientRect(); return y < r.top + r.height / 2; }) || null;
      return { day, dayEl, list, before };
    }

    /* Over a folded day, a quick drop adds the visit at the end of that
       day. Held there, the day opens after a pause, so the visit can be
       placed among its visits. Passing across days on the way opens
       nothing. */
    const OPEN_DELAY = 600;
    function holdOpen(at) {
      const day = at && at.folded ? at.day : null;
      if (day === drag.holdDay) return;
      clearTimeout(drag.holdTimer);
      drag.holdDay = day;
      if (day == null) return;
      drag.holdTimer = setTimeout(() => {
        if (!drag || drag.holdDay !== day) return;
        state.open.add(day);
        renderDays();
        /* The render made a fresh row for the visit being dragged: carry on
           with that one, still an empty slot */
        const from = state.days[drag.from].visits.indexOf(drag.visit);
        drag.li = host.querySelector(`.cbv-day[data-day="${drag.from}"] .cbv-visit[data-visit="${from}"]`);
        drag.li.classList.add('is-dragging');
        drag.holdDay = null;
        if (drag.lastEvent) moveDrag(drag.lastEvent);
      }, OPEN_DELAY);
    }

    function moveDrag(e) {
      drag.lastEvent = e;
      drag.ghost.style.left = `${e.clientX - drag.dx}px`;
      drag.ghost.style.top = `${e.clientY - drag.dy}px`;

      /* Near the panel's edges the list scrolls */
      const panel = $('cb-panel'), pr = panel.getBoundingClientRect();
      if (e.clientY < pr.top + 40) panel.scrollTop -= 12;
      else if (e.clientY > pr.bottom - 40) panel.scrollTop += 12;

      const at = dropAt(e.clientX, e.clientY);
      host.querySelectorAll('.is-drop-day').forEach(n => n.classList.remove('is-drop-day'));
      const blocked = at && at.day !== drag.from && onDay(state.days[at.day], drag.visit.rec);
      drag.ghost.classList.toggle('is-blocked', Boolean(blocked));
      holdOpen(blocked ? null : at);
      if (!at || blocked) { drag.target = null; return; }
      drag.target = at;
      if (at.list) {
        /* The empty slot moves to where the visit would go */
        if (at.before !== drag.li.nextElementSibling || drag.li.parentElement !== at.list) at.list.insertBefore(drag.li, at.before);
        /* The numbers are places in the order, not the visits': they stay
           1, 2, 3 down each list while the slot moves */
        host.querySelectorAll('.cbv-visits').forEach(list =>
          [...list.children].forEach((li, n) => { li.querySelector('.cbv-num').textContent = n + 1; }));
      } else {
        at.dayEl.classList.add('is-drop-day');
      }
    }

    function endDrag(commit) {
      const d = drag;
      drag = null;
      if (d) clearTimeout(d.holdTimer);
      document.body.classList.remove('cbv-dragging');
      if (!d || !d.on) return;
      justDropped = true;
      setTimeout(() => { justDropped = false; }, 0);
      d.ghost.remove();
      const at = d.target;
      if (commit && at) {
        const src = state.days[d.from];
        src.visits.splice(src.visits.indexOf(d.visit), 1);
        const dest = state.days[at.day];
        let to = dest.visits.length;
        if (at.list) {
          /* The slot's place among the rows left in that day */
          const rows = [...at.list.children].filter(n => n !== d.li);
          to = rows.indexOf(d.li.nextElementSibling);
          if (to < 0) to = rows.length;
        }
        dest.visits.splice(to, 0, d.visit);
        /* Maintain order stays the user's to tick: dropping a visit doesn't tick it */
        /* A folded day the visit lands on opens to show it */
        state.open.add(at.day);
        render();
        flashVisit(at.day, d.visit);
        return;
      }
      render();
    }

    window.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!drag.on) {
        if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < DRAG_START) return;
        startDrag(e);
      }
      e.preventDefault();
      moveDrag(e);
    });
    window.addEventListener('pointerup', () => { if (drag) endDrag(true); });
    window.addEventListener('pointercancel', () => { if (drag) endDrag(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && drag && drag.on) endDrag(false); });
  }

  /* ── Records selected ──────────────────────────────── */
  const typeOptions = VISIT_TYPES.map(v => [v.name, v.name]);

  /* Limits (new beats only) */
  const MAX_BEAT_VISITS = 750;
  const MAX_DAY_VISITS = 48;

  /* Picking is off on a read-only beat and on a day that has ended */
  const pickingBlocked = () => Boolean(state.readOnly || (curDay() && curDay().ended));

  /* The records the panel's unticked rows come from: the map's current
     page (what the module, the Filter and the pager show) */
  const pageRecords = () => fieldMap._visiblePins().filter(r => CB_RECORDS.includes(r));
  const recId = rec => CB_RECORDS.indexOf(rec);

  /* "Alex Newman Visit is already planned on Day 1." — one toast per pick */
  function toastPlanned(recs) {
    if (!recs.length) return;
    const names = recs.map(visitName);
    toast(names.length === 1
      ? t('createBeat.toast.alreadyPlanned.one', { name: names[0], day: dayLabel(state.selected) })
      : t('createBeat.toast.alreadyPlanned.other', { names: names.join(', '), day: dayLabel(state.selected) }), null, 'warning');
  }

  /* Tick records (a pin, a lasso). A tick never unticks; each newly
     ticked row joins the bottom of the ticked group, and a row unticked
     earlier is ticked again where it stands; a record already on the
     target day is skipped and named in a toast. */
  function addToPicked(recs) {
    const day = curDay();
    const skipped = [];
    recs.forEach(rec => {
      if (onDay(day, rec)) { skipped.push(rec); return; }
      const had = state.picked.find(p => p.rec === rec);
      if (had) { had.checked = true; return; }
      state.picked.push({ rec, type: VISIT_TYPES[0].name, checked: true });
    });
    toastPlanned(skipped);
    if (state.picked.length) state.view = 'picked';
  }

  /* One click on a pin or a row: ticked → unticked, otherwise ticked.
     An unticked row keeps its place in the list (it isn't moved down),
     so the list doesn't jump under the pointer. */
  function togglePick(rec) {
    const p = state.picked.find(x => x.rec === rec);
    if (p && p.checked) p.checked = false;
    else addToPicked([rec]);
  }
  const tickedPicks = () => state.picked.filter(p => p.checked);

  let flipFrom = null;   // { id: top } before a reorder, and the row clicked

  function renderPicked() {
    const n = tickedPicks().length;
    /* "4 records to [Day 1 • 15 Nov ▾]": the count runs into the day it goes to */
    $('cbv-picked-count').textContent = plural(['createBeat.picked.countTo.one', 'createBeat.picked.countTo.other'], n);
    $('cbv-picked-add').disabled = n === 0;
    const opts = dayOptions();
    $('cbv-pick-day').innerHTML = smallDd({ value: opts[state.selected][1], cls: 'cbv-pick-day-dd',
      label: t('createBeat.picked.day.ariaLabel', { day: opts[state.selected][1] }) })
      + CbMenu.html({ options: opts, selected: String(state.selected) });

    /* Ticked first, in the order they were ticked (a row unticked since
       stays in its place); then every other record on the map's page that
       isn't already a visit on the target day */
    const day = curDay();
    const listed = state.picked.map(p => p.rec);
    const rows = state.picked.map(p => ({ rec: p.rec, type: p.type, on: p.checked }))
      .concat(pageRecords().filter(r => !listed.includes(r) && !onDay(day, r)).map(rec => ({ rec, on: false })));

    const list = $('cbv-picked-list');
    list.innerHTML = rows.map(r => {
      const name = visitName(r.rec);
      return `
        <li class="cbv-pick${r.on ? ' is-on' : ''}" data-id="${recId(r.rec)}">
          <span class="cbv-check" role="checkbox" aria-checked="${r.on}" tabindex="0"
                aria-label="${esc(t('createBeat.picked.check.ariaLabel', { name }))}">
            ${r.on ? '<img src="src/create-beat/checkbox-on.svg" alt="" aria-hidden="true" />'
                   : '<span class="cbv-check-box" aria-hidden="true"></span>'}</span>
          <div class="cbv-pick-text">
            <p class="cbv-pick-name" title="${esc(name)}">${esc(name)}</p>
            <p class="cbv-pick-module">${esc(r.rec.module)}</p>
          </div>
          ${r.on ? `<div class="cb-module-wrap cbv-row-dd">
            ${smallDd({ value: r.type, width: '160px', label: t('createBeat.picked.type.ariaLabel', { name, type: r.type }) })}
            ${CbMenu.html({ options: typeOptions, selected: r.type })}
          </div>` : ''}
        </li>`;
    }).join('');

    /* Each row slides from where it was to where it is now, in 300ms; the
       row that was clicked slides above the others */
    if (flipFrom) {
      const { tops, clicked } = flipFrom;
      flipFrom = null;
      list.querySelectorAll('.cbv-pick').forEach(li => {
        const was = tops[li.dataset.id];
        if (was == null) return;
        const dy = was - li.getBoundingClientRect().top;
        if (!dy) return;
        li.style.transition = 'none';
        li.style.transform = `translateY(${dy}px)`;
        if (li.dataset.id === clicked) li.classList.add('is-moving');
        li.getBoundingClientRect();          // lay out at the old place first
        li.style.transition = 'transform 300ms ease';
        li.style.transform = '';
        setTimeout(() => { li.classList.remove('is-moving'); li.style.transition = ''; }, 320);
      });
    }
  }

  /* Where every row is now, before a tick reorders them */
  function captureRows(clicked) {
    const tops = {};
    $('cbv-picked-list').querySelectorAll('.cbv-pick').forEach(li => { tops[li.dataset.id] = li.getBoundingClientRect().top; });
    flipFrom = { tops, clicked: clicked == null ? null : String(clicked) };
  }

  function wirePicked() {
    const list = $('cbv-picked-list');
    list.addEventListener('click', e => {
      const row = e.target.closest('.cbv-pick');
      if (!row) return;
      const rec = CB_RECORDS[Number(row.dataset.id)];
      const p = state.picked.find(x => x.rec === rec);
      const opt = e.target.closest('.cb-menu-opt');
      if (opt) { p.type = opt.dataset.value; closeMenus(); render(); return; }
      const dd = e.target.closest('.cbv-sdd');
      if (dd) {
        const wrap = dd.closest('.cbv-row-dd');
        const open = !wrap.classList.contains('open');
        closeMenus(wrap);
        wrap.classList.toggle('open', open);
        dd.setAttribute('aria-expanded', String(open));
        return;
      }
      if (e.target.closest('.cbv-row-dd')) return;
      /* Anywhere else on the row ticks or unticks it */
      captureRows(row.dataset.id);
      togglePick(rec);
      render();
    });
    list.addEventListener('keydown', e => {
      if ((e.key === ' ' || e.key === 'Enter') && e.target.matches('.cbv-check')) { e.preventDefault(); e.target.click(); }
    });

    /* The day the visits go to. Changing it changes the selected day, so
       the map's pins and the skip rule follow it. */
    $('cbv-pick-day').addEventListener('click', e => {
      const wrap = $('cbv-pick-day');
      const opt = e.target.closest('.cb-menu-opt');
      if (opt) {
        state.selected = Number(opt.dataset.value);
        state.open.add(state.selected);
        /* Records already planned on the new day leave the list */
        state.picked = state.picked.filter(p => !onDay(curDay(), p.rec));
        closeMenus();
        render();
        return;
      }
      if (e.target.closest('.cbv-sdd')) {
        const open = !wrap.classList.contains('open');
        closeMenus(wrap);
        wrap.classList.toggle('open', open);
        wrap.querySelector('.cbv-sdd').setAttribute('aria-expanded', String(open));
      }
    });

    /* A new page, module or filter: the ticked rows stay, the unticked
       part is rebuilt from the records now on the map */
    const setPage = fieldMap.setPageWindow.bind(fieldMap);
    fieldMap.setPageWindow = (...args) => {
      setPage(...args);
      state.picked = tickedPicks();   // rows unticked in place give up their place
      if (state.view === 'picked') renderPicked();
    };

    /* Apply to all: every row, ticked or not */
    const applyWrap = $('cbv-apply-wrap');
    applyWrap.insertAdjacentHTML('beforeend', CbMenu.html({ options: typeOptions }));
    CbMenu.attach(applyWrap, {
      trigger: $('cbv-apply'),
      onPick(type) { state.picked.forEach(p => { p.type = type; }); render(); },
    });

    $('cbv-picked-cancel').addEventListener('click', () => {
      state.picked = [];
      state.view = 'info';
      render();
    });
    $('cbv-picked-add').addEventListener('click', () => {
      const day = curDay();
      const ticked = tickedPicks();
      const dupes = ticked.filter(p => onDay(day, p.rec)).map(p => p.rec);
      let adding = ticked.filter(p => !onDay(day, p.rec));
      /* A new beat holds at most 750 visits; the rest are left out */
      let left = 0;
      if (!EDIT) {
        const room = MAX_BEAT_VISITS - state.days.reduce((n, d) => n + d.visits.length, 0);
        if (adding.length > room) { left = adding.length - Math.max(room, 0); adding = adding.slice(0, Math.max(room, 0)); }
      }
      adding.forEach(p => day.visits.push(makeVisit(p.rec, p.type)));
      toastPlanned(dupes);
      if (left) toast(`${t(left === 1 ? 'createBeat.toast.notAdded.one' : 'createBeat.toast.notAdded.other', { count: left })} ${t('createBeat.toast.visitLimit', { max: MAX_BEAT_VISITS })}`, null, 'warning');
      state.open.add(state.selected);
      state.picked = [];
      state.view = 'info';
      render();
    });
  }

  /* ── Unassigned visits ─────────────────────────────── */
  function dayOptions() {
    return state.days.map((d, i) => [String(i), `${dayLabel(i)}  •  ${shortDate(d.date)}`]);
  }

  function renderUnassigned() {
    const host = $('cbv-ua-list');
    if (!state.unassigned.length) {
      host.innerHTML = `<p class="cbv-ua-empty">${esc(t('createBeat.unassigned.empty'))}</p>`;
      return;
    }
    const opts = dayOptions();
    host.innerHTML = state.unassigned.map((u, i) => {
      const pick = u._day != null ? u._day : state.selected;
      return `
        <div class="cbv-ua" data-i="${i}">
          <div class="cbv-ua-text">
            <div class="cbv-ua-top">
              <p class="cbv-ua-name">${esc(u.name)}</p>
              <p class="cbv-ua-date">${esc(u.due)}</p>
            </div>
            <p class="cbv-ua-sub">${esc(u.repeat ? t('createBeat.unassigned.repeat', { type: u.type, frequency: u.repeat }) : u.type)}</p>
          </div>
          <div class="cbv-ua-assign">
            <span class="cbv-ua-label">${esc(t('createBeat.unassigned.assign.label'))}</span>
            <div class="cb-module-wrap cbv-row-dd cbv-ua-dd">
              <button class="cb-input cbv-ua-day" type="button" aria-haspopup="listbox" aria-expanded="false"
                      aria-label="${esc(t('createBeat.unassigned.day.ariaLabel', { name: u.name, day: opts[pick][1] }))}">
                <span class="cb-fill">${esc(opts[pick][1])}</span>
                <img class="cbv-caret" src="src/cb-filter/caret.svg" alt="" aria-hidden="true" />
              </button>
              ${CbMenu.html({ options: opts, selected: String(pick) })}
            </div>
            <button class="cbv-outline-btn" type="button" data-act="assign">${esc(t('createBeat.unassigned.assign.button'))}</button>
          </div>
        </div>`;
    }).join('');
  }

  function wireUnassigned() {
    $('cbv-banner-link').addEventListener('click', () => { state.view = 'unassigned'; render(); });
    $('cbv-unassigned-back').addEventListener('click', () => { state.view = 'info'; render(); });

    $('cbv-ua-list').addEventListener('click', e => {
      const card = e.target.closest('.cbv-ua');
      if (!card) return;
      const i = Number(card.dataset.i);
      const u = state.unassigned[i];
      const opt = e.target.closest('.cb-menu-opt');
      if (opt) { u._day = Number(opt.dataset.value); closeMenus(); render(); return; }
      const dd = e.target.closest('.cbv-ua-day');
      if (dd) {
        const wrap = dd.closest('.cbv-row-dd');
        const open = !wrap.classList.contains('open');
        closeMenus(wrap);
        wrap.classList.toggle('open', open);
        dd.setAttribute('aria-expanded', String(open));
        return;
      }
      if (!e.target.closest('[data-act="assign"]')) return;

      /* The visit joins the day with its own type, and that type's duration */
      const dayIndex = u._day != null ? u._day : state.selected;
      const day = state.days[dayIndex];
      /* A visit sent back here by shorter dates comes back as it was */
      const visit = u.visit || makeVisit({ label: u.name, module: u.module, address: u.address, isUnassigned: true }, u.type);
      day.visits.push(visit);
      state.unassigned.splice(i, 1);
      delete u._day;
      render();
      toast(t('createBeat.toast.assigned', { name: u.name, day: dayLabel(dayIndex), date: shortDate(day.date) }), () => {
        const at = day.visits.indexOf(visit);
        if (at > -1) day.visits.splice(at, 1);
        state.unassigned.splice(Math.min(i, state.unassigned.length), 0, u);
        render();
      });
    });
  }

  /* ── Toast ─────────────────────────────────────────── */
  let toastTimer;
  /* kind: 'success' (default), 'warning' (an action that was refused) or
     'error' (something to fix before going on) */
  const TOAST_ICON = { success: 'src/toast-tick.svg', warning: 'src/pa-warn-line.svg', error: 'src/alert-warn.svg' };
  function toast(message, undo, kind = 'success') {
    const el = $('cbv-toast');
    el.classList.toggle('is-warning', kind === 'warning');
    el.classList.toggle('is-error', kind === 'error');
    el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    el.innerHTML = `
      <img class="cbv-toast-icon" src="${TOAST_ICON[kind]}" alt="" aria-hidden="true" />
      <span class="cbv-toast-text">${esc(message)}</span>
      ${undo ? `<button class="cbv-toast-undo" type="button">${esc(t('createBeat.toast.undo'))}</button>` : ''}
      <button class="cbv-toast-close" type="button" aria-label="${esc(t('createBeat.toast.dismiss.ariaLabel'))}">
        <img src="src/toast-close.svg" alt="" aria-hidden="true" /></button>`;
    const hide = () => el.classList.remove('show');
    el.querySelector('.cbv-toast-close').onclick = hide;
    if (undo) el.querySelector('.cbv-toast-undo').onclick = () => { hide(); undo(); };
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hide, 8000);
  }

  /* ── Add Visit / Edit Visit ────────────────────────── */
  let modal = null;   // { mode, day, visit }
  let picker;
  const pickerModules = {};   // module → names, rebuilt as the dialog opens

  function setMsg(field, text) {
    const msg = field.closest('.cbm-control').querySelector('.cbm-msg');
    field.classList.toggle('invalid', Boolean(text));
    msg.textContent = text || '';
    msg.hidden = !text;
  }

  /* Records not on the day the dialog adds to, by module, names once */
  function refreshPickerModules(day) {
    Object.keys(pickerModules).forEach(k => { pickerModules[k].length = 0; });
    CB_RECORDS.forEach(rec => {
      if (onDay(day, rec)) return;
      const list = pickerModules[rec.module];
      if (!list.includes(rec.label)) list.push(rec.label);
    });
  }

  /* Visit Time: minutes, locked until a visit type gives it its start */
  function setTimeField(type, mins) {
    const input = $('cbm-time');
    input.placeholder = t('createBeat.modal.time.placeholder');
    input.disabled = !type || Boolean(state.readOnly);
    input.value = type ? String(mins != null ? mins : typeMins(type)) : '';
  }

  const timeProblem = input => minsProblem(input.value);
  /* The visit time's rules, for the visit row and the Edit Visit popup:
     a whole number of minutes from 1 to 480 */
  function minsProblem(value) {
    const raw = String(value).trim();
    if (!raw) return t('createBeat.modal.error.time');
    const n = Number(raw);
    if (n < 1) return t('createBeat.modal.error.timeMin');
    if (n > MAX_VISIT_MINUTES) return t('createBeat.modal.error.timeMax', { max: MAX_VISIT_MINUTES });
    return '';
  }

  function openModal(mode, dayIndex, v) {
    const day = state.days[dayIndex];
    modal = { mode, day, visit: v };
    const title = mode === 'add'
      ? t('createBeat.modal.add.title', { day: dayLabel(dayIndex), date: shortDate(day.date) })
      : t('createBeat.modal.edit.title', { name: v.name });
    $('cbm-title').innerHTML = esc(title).replace('•', '<span class="dot">•</span>');
    $('cbm-record-row').hidden = mode !== 'add';
    $('cbm-submit').textContent = t(mode === 'add' ? 'createBeat.modal.add.submit' : 'createBeat.modal.edit.submit');

    const typeSel = $('cbm-type');
    typeSel.classList.toggle('mandatory', mode === 'add');
    typeSel.innerHTML = `<option value="" disabled>${esc(t('createBeat.modal.type.placeholder'))}</option>`
      + VISIT_TYPES.map(vt => `<option>${esc(vt.name)}</option>`).join('');
    typeSel.value = v ? v.type : '';
    typeSel.classList.toggle('is-placeholder', !typeSel.value);
    setTimeField(typeSel.value, v ? v.mins : null);
    $('cbm-desc').value = v ? v.desc : '';
    $('cbm-status').value = '';
    [typeSel, $('cbm-time')].forEach(f => setMsg(f, ''));

    if (mode === 'add') {
      refreshPickerModules(day);
      picker.clear();
      setMsg(picker.field, '');
    }
    $('cbm-overlay').hidden = false;
    (mode === 'add' ? picker.field : typeSel).focus();
  }

  function closeModal() { $('cbm-overlay').hidden = true; modal = null; }

  function wireModal() {
    ['Leads', 'Contacts', 'Deals', 'Vendors'].forEach(m => { pickerModules[m] = []; });
    picker = RecordPicker.create($('cbm-record-host'), {
      modules: pickerModules, placeholder: t('createBeat.modal.record.placeholder'),
      mandatory: true, fieldId: 'cbm-record',
      onChange: () => setMsg(picker.field, ''),
    });

    const typeSel = $('cbm-type');
    typeSel.addEventListener('change', () => {
      setMsg(typeSel, '');
      typeSel.classList.remove('is-placeholder');
      /* A new type brings its own duration */
      setTimeField(typeSel.value, null);
      setMsg($('cbm-time'), '');
    });
    $('cbm-time').addEventListener('input', () => {
      const input = $('cbm-time');
      input.value = input.value.replace(/\D/g, '').slice(0, 3);
      setMsg(input, '');
    });
    $('cbm-status').addEventListener('change', () => $('cbm-status').classList.remove('is-placeholder'));

    $('cbm-cancel').addEventListener('click', closeModal);
    $('cbm-overlay').addEventListener('click', e => { if (e.target === $('cbm-overlay')) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) closeModal(); });

    $('cbm-submit').addEventListener('click', () => {
      let ok = true;
      if (modal.mode === 'add' && !picker.value) { setMsg(picker.field, t('createBeat.modal.error.record')); ok = false; }
      if (!typeSel.value) { setMsg(typeSel, t('createBeat.modal.error.type')); ok = false; }
      const timeMsg = typeSel.value ? timeProblem($('cbm-time')) : '';
      if (timeMsg) { setMsg($('cbm-time'), timeMsg); ok = false; }
      if (!ok) return;

      let v = modal.visit;
      if (modal.mode === 'add') {
        const rec = CB_RECORDS.find(r => r.label === picker.value && r.module === picker.module && !onDay(modal.day, r));
        v = makeVisit(rec, typeSel.value);
        modal.day.visits.push(v);
      }
      v.type = typeSel.value;
      v.mins = Number($('cbm-time').value);
      v.badMins = null;
      v.desc = $('cbm-desc').value.trim();
      closeModal();
      render();
    });
  }

  /* ── Map: pins, tooltip, lasso ─────────────────────── */
  /* Soft pin (map-pins/soft-pin-svg, from the Figma "pins ref" files):
     drawn from its 48 × 64 path, head centre 24,31, point at 24,60.4.
     Two sizes so the chosen ones scan at a glance: a plain record's body
     is 22 px across, a selected or planned one (any day) 28 px — the
     map's hit box. */
  const SOFT_PIN = new Path2D('M24.0045 9.91016C35.6017 9.91183 45.0025 19.2553 45.0025 30.8933C45.2136 39.4007 40.2147 44.3318 35.5428 48.9405C34.7682 49.7044 34.0026 50.4595 33.2714 51.2207C30.6049 53.9956 28.2898 56.7285 26.6404 58.7685C25.3049 60.4204 22.7042 60.4204 21.3686 58.7685C19.7192 56.7285 17.404 53.9956 14.7376 51.2207C14.0064 50.4595 13.2409 49.7044 12.4664 48.9405C7.79436 44.3318 2.79535 39.4007 3.00646 30.8933C3.00646 19.2553 12.4073 9.91183 24.0045 9.91016Z');
  const PIN_K = 28 / 42;                     // path units → screen px: selected / planned
  const PIN_K_OFF = 22 / 42;                 // a plain record, smaller
  const PIN_TIP = 60.4;                      // the point, in path units
  const PIN_H = (PIN_TIP - 9.9) * PIN_K;     // body height on screen, for the tooltip (planned pins)
  const PIN_INK = '#4F5BEF', PIN_RING = '#D0D3F4', PIN_DISC = '#DEE0FE';
  const PIN_NUM = 18;                        // day number, in path units: digits ~13 tall

  /* Record (white, indigo edge, dot) · Selected — ticked in Records
     selected (indigo, lavender outer ring, white disc, dot) · Planned on
     the selected day (indigo, white disc, its number) · Planned on another
     day (white, indigo edge, lavender disc, indigo number) */
  function pinState(rec) {
    if (state.view === 'picked' && state.picked.some(p => p.rec === rec && p.checked)) return { kind: 'picked' };
    /* A planned pin carries its day's number — every Day 1 pin reads 1,
       every Day 2 pin 2. The selected day's pins are full purple; other
       days' are lighter. A record on several days shows the selected day,
       else its latest day (on Days 1 and 2, seen from Day 3: 2). */
    if (curDay() && onDay(curDay(), rec)) return { kind: 'current', n: state.selected + 1 };
    const other = state.days.findLastIndex(d => onDay(d, rec));
    if (other > -1) return { kind: 'other', n: other + 1 };
    return { kind: 'off' };
  }

  /* Pin motion. Hovering a pin grows it to 105% around its point;
     hovering its row on the left (a visit in a day card, a record in the
     records list) makes the pin hop so the eye finds it (FieldMap.pinHopLift,
     shared with Beat Detail). */
  const PIN_HOVER = 1.05, GROW_MS = 120, HOP_MS = FieldMap.PIN_HOP_FX_MS;   /* hop + ripples */
  const motion = new Map();      // rec → { s: scale now, to: target scale, hop: start time }
  let motionFrame = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function animatePins() {
    if (motionFrame) return;
    let last = performance.now();
    const step = now => {
      const dt = now - last; last = now;
      let busy = false;
      motion.forEach((m, rec) => {
        if (m.s !== m.to) {
          const d = (PIN_HOVER - 1) * dt / GROW_MS;
          m.s = m.to > m.s ? Math.min(m.to, m.s + d) : Math.max(m.to, m.s - d);
          busy = true;
        }
        if (m.hop != null) { if (now - m.hop >= HOP_MS) m.hop = null; else busy = true; }
        if (m.s === 1 && m.to === 1 && m.hop == null) motion.delete(rec);
      });
      fieldMap.draw();
      motionFrame = busy ? requestAnimationFrame(step) : 0;
    };
    motionFrame = requestAnimationFrame(step);
  }
  const pinMotion = rec => motion.get(rec) || (motion.set(rec, { s: 1, to: 1, hop: null }), motion.get(rec));
  let grownPin = null;
  function growPin(rec) {
    if (rec === grownPin) return;
    if (grownPin) pinMotion(grownPin).to = 1;
    grownPin = rec;
    if (rec) pinMotion(rec).to = PIN_HOVER;
    if (reduceMotion.matches) motion.forEach(m => { m.s = m.to; });
    animatePins();
  }
  function hopPin(rec) {
    if (!rec || reduceMotion.matches || !ready()) return;
    pinMotion(rec).hop = performance.now();
    animatePins();
  }
  /* A hop's lift in screen px (see FieldMap.pinHopLift) */
  function hopLift(m) {
    if (!m || m.hop == null) return 0;
    return FieldMap.pinHopLift(performance.now() - m.hop);
  }

  function drawPin(ctx, pin, { x, tipY, scale }) {
    /* No pins until the rep and the dates are chosen */
    if (!ready()) return;
    const s = pinState(pin);
    const m = motion.get(pin);
    const k = (s.kind === 'off' ? PIN_K_OFF : PIN_K) / scale * (m ? m.s : 1);
    if (m && m.hop != null) FieldMap.drawPinRipple(ctx, x, tipY, scale, performance.now() - m.hop);
    tipY -= hopLift(m) / scale;
    const hollow = s.kind === 'off' || s.kind === 'other';
    const edge = PIN_INK;
    const dot = (cx, cy, r, fill) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
    ctx.save();
    /* Into the pin's own 48 × 64 units, its point on the record */
    ctx.translate(x - 24 * k, tipY - PIN_TIP * k);
    ctx.scale(k, k);
    ctx.lineJoin = 'round';
    /* Selected: a lavender ring outside the white edge */
    if (s.kind === 'picked') { ctx.strokeStyle = PIN_RING; ctx.lineWidth = 6; ctx.stroke(SOFT_PIN); }
    /* Body, with a soft shadow so it lifts off street and satellite alike */
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = hollow ? '#fff' : PIN_INK;
    ctx.fill(SOFT_PIN);
    ctx.restore();
    ctx.strokeStyle = hollow ? edge : '#fff';
    ctx.lineWidth = s.kind === 'off' ? 3.2 : 3;
    ctx.stroke(SOFT_PIN);
    if (s.kind === 'off') {
      dot(24, 31, 7, PIN_INK);
    } else if (s.kind === 'picked') {
      dot(24.1, 30.8, 9.65, '#fff');
      dot(24.1, 30.8, 4.565, PIN_INK);
    } else {
      /* soft-pin-day 1 / next 1 — the selected day: indigo pin, white
         disc, indigo number. soft-pin-day 2 — another day: white pin,
         indigo edge, lavender disc with a faint inner shadow, indigo
         number. One number size for 1 and 99 alike. */
      if (s.kind === 'current') {
        dot(24, 31, 15, '#fff');
      } else {
        dot(24, 31, 15, PIN_DISC);
        /* Inner shadow: a ring just outside the disc, clipped to it, so
           only its blur falls inside */
        ctx.save();
        ctx.beginPath(); ctx.arc(24, 31, 15, 0, Math.PI * 2); ctx.clip();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 2;
        ctx.beginPath(); ctx.arc(24, 31, 17, 0, Math.PI * 2);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = PIN_INK;
      ctx.font = `700 ${PIN_NUM}px 'Zoho Puvi', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(s.n), 24, 36.65);
    }
    ctx.restore();
  }

  /* The lasso. The shape, in world points, shows under the pins only while
     it is being drawn; on release its pins are ticked and it goes. */
  let shape = null;          // [[x, y], …] the drawn shape
  let tool = null;           // 'lasso' | null
  let lassoOn = false;       // a drawing tool is on (the map draws instead of panning)
  let setLassoOff = () => {};
  let syncCoach = () => {};      // the Lasso callout follows the map being open
  function drawLasso(ctx, scale) {
    if (!shape || shape.length < 2) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(shape[0][0], shape[0][1]);
    shape.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.closePath();
    /* Distribute's lasso: a dashed indigo line, a faint indigo fill */
    ctx.fillStyle = 'rgba(84, 100, 242, 0.08)';
    ctx.fill();
    ctx.setLineDash([4 / scale, 4 / scale]);
    ctx.lineWidth = 1.5 / scale;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#5464f2';
    ctx.stroke();
    ctx.restore();
  }
  const inPolygon = (x, y, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };

  function wireMap() {
    fieldMap.setPinRenderer(drawPin);
    /* Pin numbers use Zoho Puvi: redraw once it has loaded */
    document.fonts?.load("700 15px 'Zoho Puvi'").then(() => fieldMap.draw(), () => {});
    /* The selected day's visits keep their pins whatever the module menu,
       the Filter or the page shows; other days' visits show only where the
       toolbar shows them. Switching the selected day swaps them. Pins drawn,
       hovered, clicked and lassoed all come from this one list. */
    const toolbarPins = fieldMap._visiblePins.bind(fieldMap);
    fieldMap._visiblePins = () => {
      const pins = toolbarPins();
      const day = ready() && curDay();
      if (!day) return pins;
      const extra = day.visits.map(v => v.rec).filter(r => r && r.x != null && !pins.includes(r));
      return extra.length ? pins.concat(extra) : pins;
    };
    /* The bigger selected / planned pins draw over the small plain ones,
       and win the click where they overlap */
    const visible = fieldMap._visiblePins;
    const byWeight = pins => {
      if (!ready()) return pins;
      const off = [], on = [];
      pins.forEach(p => (pinState(p).kind === 'off' ? off : on).push(p));
      return off.concat(on);
    };
    const drawPins = fieldMap._drawPins.bind(fieldMap);
    fieldMap._drawPins = () => {
      drawLasso(fieldMap.ctx, fieldMap.scale);
      fieldMap._visiblePins = () => byWeight(visible());
      try { drawPins(); } finally { fieldMap._visiblePins = visible; }
    };
    const pinAtScreen = fieldMap.pinAtScreen.bind(fieldMap);
    fieldMap.pinAtScreen = (mx, my) => {
      fieldMap._visiblePins = () => byWeight(visible()).reverse();
      try { return pinAtScreen(mx, my); } finally { fieldMap._visiblePins = visible; }
    };

    const canvas = fieldMap.canvas;
    const area = $('map-area');
    const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const pinAt = e => fieldMap.pinAtScreen(...local(e));

    /* A pin toggles its record: added ticked, or ticked ⇄ unticked. One
       already planned on the target day is skipped, with a toast. */
    canvas.addEventListener('click', e => {
      if (fieldMap.didDrag || lassoOn || !ready() || pickingBlocked()) return;
      const pin = pinAt(e);
      if (!pin) return;
      if (onDay(curDay(), pin)) { toastPlanned([pin]); return; }
      if (state.view === 'picked') captureRows(recId(pin));
      togglePick(pin);
      if (state.picked.length) state.view = 'picked';
      render();
    });

    /* Before a rep and dates: the locked map says what is missing */
    $('cbv-map-empty').addEventListener('click', () => toast(t('createBeat.toast.pickLocked'), null, 'warning'));

    /* Hover: the visit a pin already is, on whichever day. The card waits
       until the pointer rests on a pin (HOVER_DELAY), so sweeping across
       pins doesn't flash it; once a card is up, moving to the next pin
       swaps it straight away. */
    const tip = $('cbv-pin-tip');
    const HOVER_DELAY = 350;
    let hoverPin = null, hoverTimer = 0;
    const showTip = pin => {
      const at = pinVisit(pin);
      if (!at) { tip.hidden = true; return; }
      tip.innerHTML = `
        <p class="cbv-tip-title">${esc(t('createBeat.tooltip.title', { day: dayLabel(at.i), name: at.v.name }))}</p>
        <p class="cbv-tip-line">${esc(at.v.type)}<span class="dot">•</span>${esc(timeLabel(at.v))}</p>
        <p class="cbv-tip-line">${esc(at.v.module)}</p>`;
      tip.hidden = false;
      const [sx, sy] = fieldMap.worldToScreen(pin.x, pin.y);
      tip.style.left = `${sx - 39}px`;
      tip.style.top = `${sy - PIN_H - tip.offsetHeight - 10}px`;
    };
    const hideTip = () => { clearTimeout(hoverTimer); hoverPin = null; tip.hidden = true; };
    canvas.addEventListener('mousemove', e => {
      const pin = !fieldMap.isDragging && !lassoOn ? pinAt(e) : null;
      canvas.classList.toggle('cbv-over-pin', Boolean(pin) && ready());
      growPin(pin && ready() ? pin : null);
      const target = pin && pinVisit(pin) ? pin : null;
      if (!target) { hideTip(); return; }
      if (target === hoverPin) return;               // still resting on the same pin
      clearTimeout(hoverTimer);
      hoverPin = target;
      if (!tip.hidden) { showTip(target); return; }  // a card is up: swap now
      hoverTimer = setTimeout(() => { if (hoverPin === target && !lassoOn) showTip(target); }, HOVER_DELAY);
    });
    canvas.addEventListener('mouseleave', () => { hideTip(); growPin(null); });

    /* Hovering a row on the left hops its pin */
    let hoveredRow = null, rowHopTimer = 0;
    const ROW_HOP_DELAY = 600;
    $('cb-panel').addEventListener('mouseover', e => {
      const row = e.target.closest('.cbv-visit, .cbv-pick');
      if (row === hoveredRow) return;
      hoveredRow = row;
      if (!row) return;
      let rec = null;
      if (row.matches('.cbv-pick')) rec = CB_RECORDS[Number(row.dataset.id)];
      else {
        const day = state.days[Number(row.closest('.cbv-day').dataset.day)];
        const v = day && day.visits[Number(row.dataset.visit)];
        rec = v && v.rec;
      }
      /* Only once the pointer rests on the row: scrolling the list slides
         rows under a still pointer, and those passes shouldn't hop pins */
      clearTimeout(rowHopTimer);
      if (rec && fieldMap._visiblePins().includes(rec)) rowHopTimer = setTimeout(() => { if (hoveredRow === row) hopPin(rec); }, ROW_HOP_DELAY);
    });
    $('cb-panel').addEventListener('mouseleave', () => { hoveredRow = null; clearTimeout(rowHopTimer); });
    $('cb-panel').addEventListener('scroll', () => clearTimeout(rowHopTimer), true);
    canvas.addEventListener('mousedown', hideTip);

    /* ── Lasso: one button, two tools (as on Distribute). Off, it offers
       the lasso; on, its icon turns to the pointer, to go back. The lasso
       stays on after a draw, so several shapes can be drawn in a row. ── */
    const btns = { lasso: $('cb-lasso') };
    const hint = $('cbv-lasso-hint');
    const setTool = next => {
      tool = next;
      lassoOn = Boolean(next);
      const b = btns.lasso;
      b.classList.toggle('is-active', lassoOn);
      b.setAttribute('aria-pressed', String(lassoOn));
      /* The icon stays the lasso; the blue fill says it is on */
      const label = t(lassoOn ? 'createBeat.lasso.offAriaLabel' : 'createBeat.lasso.ariaLabel');
      b.setAttribute('aria-label', label);
      b.title = label;
      canvas.classList.toggle('cbv-lasso-mode', lassoOn);
      hint.hidden = !next;
      tip.hidden = true;
    };
    btns.lasso.addEventListener('click', () => setTool(lassoOn ? null : 'lasso'));

    /* ── Lasso callout ──
       The first time the map opens up (rep and dates chosen), a card
       points at the Lasso: a looping picture of a lasso picking pins, and
       Got it. Got it — or using the Lasso — puts it away for good (kept in
       this browser). ?lassoTip=1 shows it again, for reviews. */
    const coach = $('cbv-lasso-coach');
    const COACH_KEY = 'beatPlanner.createBeat.lassoTipSeen';
    const seen = () => { try { return localStorage.getItem(COACH_KEY) === '1'; } catch (_) { return false; } };
    if (new URLSearchParams(location.search).get('lassoTip') === '1') { try { localStorage.removeItem(COACH_KEY); } catch (_) {} }
    const placeCoach = () => {
      if (coach.hidden) return;
      const a = area.getBoundingClientRect(), b = btns.lasso.getBoundingClientRect();
      const h = coach.offsetHeight, GAP = 14, EDGE = 12;
      /* The arrow sits on the white part, beside the title: never on the
         picture's edge */
      const white = coach.querySelector('.cbv-coach-media').offsetHeight;
      const cy = b.top + b.height / 2 - a.top;                 // the button's centre, in the map
      const top = Math.max(EDGE, Math.min(cy - (white + 30), a.height - h - EDGE));
      coach.style.top = `${top}px`;
      coach.style.right = `${a.right - b.left + GAP}px`;
      coach.style.setProperty('--arrow-y', `${Math.max(white + 18, Math.min(cy - top, h - 24))}px`);
    };
    const dismissCoach = () => {
      try { localStorage.setItem(COACH_KEY, '1'); } catch (_) {}
      coach.hidden = true;
    };
    syncCoach = open => {
      const want = open && !seen();
      if (want === !coach.hidden) return;
      coach.hidden = !want;
      placeCoach();
    };
    $('cbv-coach-ok').addEventListener('click', () => { dismissCoach(); btns.lasso.focus(); });
    btns.lasso.addEventListener('click', () => { if (!coach.hidden) dismissCoach(); });
    window.addEventListener('resize', placeCoach);
    setLassoOff = () => { setTool(null); shape = null; fieldMap.draw(); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && lassoOn && !modal) setTool(null); });

    /* While a tool is on, a press draws instead of panning: taken in the
       capture phase, before the map's own handler sees it. When the shape
       is let go, every pin inside is ticked and the shape goes. */
    let drawing = false, start = null;
    area.addEventListener('mousedown', e => {
      if (!lassoOn || e.target !== canvas || e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      if (!ready() || pickingBlocked()) { if (!ready()) toast(t('createBeat.toast.pickLocked'), null, 'warning'); return; }
      drawing = true;
      start = fieldMap.screenToWorld(...local(e));
      shape = [start];
    }, true);
    window.addEventListener('mousemove', e => {
      if (!drawing) return;
      const pt = fieldMap.screenToWorld(...local(e));
      shape.push(pt);
      fieldMap.draw();
    });
    window.addEventListener('mouseup', () => {
      if (!drawing) return;
      drawing = false;
      const area2 = shape && shape.length > 2;
      if (area2) {
        const inside = fieldMap._visiblePins().filter(p => inPolygon(p.x, p.y, shape));
        if (state.view === 'picked') captureRows(null);
        addToPicked(inside);
      }
      shape = null;
      render();
    });
  }

  /* The visit a record is: on the selected day first, else the first day */
  function pinVisit(rec) {
    const order = [state.selected, ...state.days.keys()];
    for (const i of order) {
      const v = state.days[i] && state.days[i].visits.find(x => x.rec === rec);
      if (v) return { i, v };
    }
    return null;
  }

  /* ── Rep ───────────────────────────────────────────── */
  /* Visits belong to the rep they are planned for: changing the rep
     erases them, after a confirmation. The days stay, fresh. */
  function wireRep() {
    const wrap = $('cb-rep-wrap');
    wrap.insertAdjacentHTML('beforeend', CbMenu.html({ id: 'cb-rep-list', options: REPS.map(r => [r, r]) }));

    function applyRep(rep) {
      state.rep = rep;
      setDurationLocked(false);
      const val = $('cb-rep-value');
      val.textContent = rep;
      val.classList.remove('cb-placeholder');
      val.removeAttribute('data-t');
      /* The unassigned visits are the rep's own */
      state.unassigned = UNASSIGNED.slice();
      if (ready() && !state.days.length) buildDays();
      render();
    }

    CbMenu.attach(wrap, {
      trigger: $('cb-assign-rep'),
      /* Records are not tied to a rep, so a new rep keeps every visit,
         day and setting. Whether the new rep can take those dates is
         checked when the beat is saved, on the server. */
      onPick(rep) { if (!EDIT && rep !== state.rep) applyRep(rep); },
    });
  }

  /* Beat Duration waits for a rep: until one is chosen its date boxes
     are locked */
  function setDurationLocked(locked) {
    ['cb-start-date', 'cb-end-date'].forEach(id => {
      $(id).disabled = locked;
      $(id).closest('.cb-input').classList.toggle('is-disabled', locked);
    });
  }

  /* After Save the page starts over for the next beat */
  function resetPage() {
    state.rep = '';
    setDurationLocked(true);
    const val = $('cb-rep-value');
    val.textContent = t('createBeat.info.rep.placeholder');
    val.classList.add('cb-placeholder');
    CbMenu.select($('cb-rep-wrap').querySelector('.cb-menu'), '');
    $('cb-start-date').value = '';
    $('cb-end-date').value = '';
    limitDates();
    $('cb-date-msg').hidden = true;
    document.querySelectorAll('.cb-duration .cb-input').forEach(b => b.classList.remove('is-invalid'));
    state.start = state.end = null;
    applied.start = applied.end = null;
    state.days = [];
    state.selected = 0;
    state.open = new Set();
    state.picked = [];
    state.view = 'info';
    state.unassigned = UNASSIGNED.slice();
    startPickers.clear();
    $('cb-panel').scrollTop = 0;
    render();
  }

  /* ── Init ──────────────────────────────────────────── */
  async function init(map) {
    fieldMap = map;
    await Strings.ready;
    wireRep();
    wireDate($('cb-start-date'));
    wireDate($('cb-end-date'));
    limitDates();
    setDurationLocked(true);
    wireDays();
    wirePicked();
    wireUnassigned();
    wireModal();
    wireMap();

    document.addEventListener('click', e => {
      if (!e.composedPath().some(n => n.classList && (n.classList.contains('cbv-dd-wrap') || n.classList.contains('cbv-row-dd')))) closeMenus();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && confirmOpen) { e.stopImmediatePropagation(); confirmOpen(); return; }
      if (e.key === 'Escape') closeMenus();
    }, true);
    $('cbc-overlay').addEventListener('click', e => { if (e.target === $('cbc-overlay') && confirmOpen) confirmOpen(); });

    /* Cancel: straight back to the beat list, unless there is something
       to lose — then a Discard changes confirmation first */
    $('cb-cancel').addEventListener('click', () => {
      const leave = () => { window.location.href = EDIT ? EDIT.back : 'beat-list.html'; };
      const nothingToLose = EDIT ? !isDirty() && !tickedPicks().length
        : !state.days.some(d => d.visits.length) && !tickedPicks().length;
      if (nothingToLose) { leave(); return; }
      confirmDialog({
        title: t('createBeat.confirm.leave.title'),
        body: `<p>${esc(t('createBeat.confirm.leave.body'))}</p>`,
        actions: [
          { label: t('createBeat.confirm.leave.stay'), run() {} },
          { label: t('createBeat.confirm.leave.submit'), danger: true, run: leave },
        ],
      });
    });
    /* Save: the beat is saved and the page stays as it is. Optimizing the
       routes of days whose order was not changed happens on the server
       side when the beat is created — nothing to show here. */
    $('cb-save').addEventListener('click', () => {
      if ($('cb-save').disabled) return;
      /* No saving while a visit time is wrong: open its day and go to it */
      const badDay = state.days.findIndex(d => d.visits.some(v => v.badMins != null));
      if (badDay > -1) {
        state.open.add(badDay);
        render();
        const bad = document.querySelector(`.cbv-day[data-day="${badDay}"] .cbv-mins.invalid`);
        if (bad) { bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); bad.focus({ preventScroll: true }); }
        return;
      }
      /* Every day of the beat needs a visit */
      if (state.days.some(d => !d.visits.length)) {
        toast(t('createBeat.toast.emptyDays'), null, 'error');
        return;
      }
      /* A day holds at most 48 visits */
      if (state.days.some(d => d.visits.length > MAX_DAY_VISITS)) {
        toast(t('createBeat.toast.dayLimit', { max: MAX_DAY_VISITS }), null, 'error');
        return;
      }
      if (EDIT) { saveEdit(); return; }
      resetPage();
      toast(t('createBeat.toast.saved'));
    });
    if (EDIT) loadEdit();
    render();
  }

  /* ── Edit Beat: load, change tracking, Save and Submit ── */
  /* Everything Save would send, as one string: the page has changes when
     it differs from what was loaded */
  let baseline = null;
  const snapshot = () => JSON.stringify(state.days.map(d => [isoDate(d.date), d.from, d.at, d.to, d.manual,
    d.visits.map(v => [v.seq, v.type, v.mins, v.desc])]));
  const isDirty = () => baseline != null && snapshot() !== baseline;

  function loadEdit() {
    document.body.classList.add('cb-is-edit');
    const title = document.querySelector('.cb-title');
    title.dataset.t = 'createBeat.header.editTitle';
    title.dataset.tVarBeat = EDIT.code;
    if (APPROVAL) $('cb-save').dataset.t = 'createBeat.header.saveSubmit';
    Strings.apply(document.querySelector('.cb-header'));
    document.title = `${title.textContent} — Beat Planner`;

    /* The beat's owner: shown, not changed here */
    state.rep = EDIT.rep;
    const val = $('cb-rep-value');
    val.textContent = EDIT.rep;
    val.classList.remove('cb-placeholder');
    val.removeAttribute('data-t');
    const repBox = $('cb-assign-rep');
    repBox.classList.add('is-disabled');
    repBox.setAttribute('aria-disabled', 'true');
    repBox.tabIndex = -1;
    setDurationLocked(false);

    const start = addDays(today(), EDIT.startIn);
    const end = addDays(start, EDIT.days.length - 1);
    $('cb-start-date').value = isoDate(start);
    $('cb-end-date').value = isoDate(end);
    limitDates();
    state.start = start;
    state.end = end;
    buildDays();

    /* Each visit sits on a prototype record of its module (Accounts has
       none here, so it borrows Vendors') */
    const used = new Set();
    const recordFor = module => {
      const m = CB_RECORDS.some(r => r.module === module) ? module : 'Vendors';
      const rec = CB_RECORDS.find(r => r.module === m && !used.has(r));
      used.add(rec);
      return rec;
    };
    EDIT.days.forEach((visits, di) => {
      const day = state.days[di];
      visits.forEach(([name, type, status, module = 'Contacts']) => {
        const v = makeVisit(recordFor(module), type);
        v.name = visitName({ label: name });
        v.module = module;
        if (REJECTED.includes(v.name)) status = 'rejected';
        else if (AWAITING.includes(v.name)) status = 'pending';
        v.orig = { type: v.type, mins: v.mins, desc: v.desc, date: isoDate(day.date), status };
        day.visits.push(v);
      });
    });
    baseline = snapshot();
  }

  /* Beat Detail's bottom-up BP-003, approved and now sent again: hand Beat
     Detail what went for approval, so it opens on Pending Approval with
     those visits waiting. Read once there; a refresh shows the beat as it
     was. */
  function handBackSubmission() {
    if (!APPROVAL || EDIT.back !== 'beat-detail.html') return;
    const sent = [];
    state.days.forEach((day, d) => day.visits.forEach(v => {
      const s = visitStatus(v, day);
      if (s === 'pending') {
        sent.push(v.orig ? { name: v.name }
          : { name: v.name, day: d, module: v.module, type: v.type, address: (v.rec && v.rec.address) || '' });
      }
    }));
    const rejected = state.days.flatMap((day, d) => day.visits.filter(v => visitStatus(v, day) === 'rejected').map(v => v.name));
    try { sessionStorage.setItem('bd-resubmitted', JSON.stringify({ sent, rejected })); } catch (_) { /* private mode */ }
  }

  function saveEdit() {
    const done = () => {
      handBackSubmission();
      baseline = snapshot();
      refreshSave();
      toast(t(APPROVAL ? 'createBeat.toast.submitted' : 'createBeat.toast.updated'));
      /* Back to the beat once the message has been seen */
      setTimeout(() => { window.location.href = EDIT.back; }, 1500);
    };
    if (!APPROVAL) { done(); return; }
    confirmDialog({
      title: t('createBeat.confirm.submit.title'),
      body: `<p>${esc(t('createBeat.confirm.submit.body'))}</p>`,
      actions: [
        { label: t('createBeat.confirm.submit.cancel'), run() {} },
        { label: t('createBeat.confirm.submit.submit'), primary: true, run: done },
      ],
    });
  }

  return { init };
})();
