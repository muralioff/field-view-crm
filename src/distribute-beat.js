/* ============================================================
   Distribute Beat

   Figma: 1384:56699 (nothing picked yet), 1406:36561 and 1406:37302
   (records picked, Filter on All Modules). The toolbar, Filter and
   Records per Page are Create Beat's own (cb-toolbar.js,
   create-beat-filter.js); this file adds what is Distribute's alone —
   picking records off the map, the list of them with a visit type
   each, and the beat's name and duration.
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const VISIT_TYPES = ['Order Delivery', 'Order Approval', 'Gate Approval', 'Shop Delivery', 'Stock Check'];
  const visitOptions = VISIT_TYPES.map(t => [t, t]);

  /* ── Map ── */
  const fieldMap = new FieldMap('map-canvas', 'map-area');
  fieldMap._visiblePinsOverride = CB_RECORDS;
  /* Field View's street map, with the records on its streets */
  FieldViewMap.configure(fieldMap, { records: CB_RECORDS, layersButton: 'cb-layers', current: false });
  /* The toolbar's Filter narrows the same map — see create-beat-filter.js */
  window.cbMap = fieldMap;

  $('zoom-in').addEventListener('click', () =>
    fieldMap.zoom(1.25, fieldMap.viewW / 2, fieldMap.viewH / 2));
  $('zoom-out').addEventListener('click', () =>
    fieldMap.zoom(0.8, fieldMap.viewW / 2, fieldMap.viewH / 2));
  $('cb-locate').addEventListener('click', () => fieldMap.centreOnCurrent());

  CbToolbar.init(fieldMap, {
    modules: [['all', 'All Modules'], ['leads', 'Leads'], ['contacts', 'Contacts'],
              ['deals', 'Deals'], ['vendors', 'Vendors']],
    selected: 'all',
  });

  /* ── Picked records ── */
  /* record → its visit type, in the order they were picked */
  const picked = new Map();

  /* Figma Map-Pin, Unselected / Selected: the Bg asset with the circle
     drawn over it — a 12px #5464F2 dot, or a 14px ring of 2px white */
  const pinImg = src => {
    const img = new Image();
    img.onload = () => fieldMap.draw();
    img.src = src;
    return img;
  };
  const PIN = { off: pinImg('src/distribute/pin.svg'), on: pinImg('src/distribute/pin-selected.svg') };
  const PIN_W = 24, PIN_H = 34.2857;

  fieldMap.setPinRenderer((ctx, pin, { x, tipY, scale }) => {
    const on = picked.has(pin);
    const w = PIN_W / scale, h = PIN_H / scale;
    const top = tipY - h;
    const img = on ? PIN.on : PIN.off;
    if (img.complete) ctx.drawImage(img, x - w / 2, top, w, h);

    ctx.beginPath();
    ctx.arc(x, top + 12 / scale, 6 / scale, 0, Math.PI * 2);
    if (on) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2 / scale;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#5464f2';
      ctx.fill();
    }
  });

  const canvas = fieldMap.canvas;
  const pinAt = e => {
    const r = canvas.getBoundingClientRect();
    return fieldMap.pinAtScreen(e.clientX - r.left, e.clientY - r.top);
  };

  /* A pin picks its record, and picks it back out */
  canvas.addEventListener('click', e => {
    if (fieldMap.didDrag) return;
    const pin = pinAt(e);
    if (!pin) return;
    if (picked.has(pin)) picked.delete(pin);
    else picked.set(pin, VISIT_TYPES[0]);
    renderPicked();
  });
  canvas.addEventListener('mousemove', e => {
    canvas.classList.toggle('db-over-pin', !fieldMap.isDragging && !!pinAt(e));
  });

  const listEl = $('db-list');

  function rowHtml(pin, type, i) {
    return `
      <li class="db-rec" data-i="${i}">
        <div class="db-rec-main">
          <div class="db-rec-text">
            <p class="db-rec-name" title="${esc(pin.label)}">${esc(pin.label)}</p>
            <p class="db-rec-mod">${esc(pin.module)}</p>
          </div>
          <div class="cb-module-wrap db-vt">
            <button class="db-small-dd" type="button" aria-haspopup="listbox" aria-expanded="false"
                    aria-label="Visit type for ${esc(pin.label)}: ${esc(type)}">
              <img class="db-small-strip" src="src/distribute/small-strip.svg" alt="" aria-hidden="true" />
              <span class="db-small-text">${esc(type)}</span>
              <span class="db-small-caret"><img src="src/cb-filter/caret.svg" alt="" aria-hidden="true" /></span>
            </button>
            ${CbMenu.html({ options: visitOptions, selected: type })}
          </div>
        </div>
        <button class="db-rec-remove" type="button" aria-label="Remove ${esc(pin.label)}">
          <span><img src="src/distribute/close-small.svg" alt="" aria-hidden="true" /></span>
        </button>
      </li>`;
  }

  function renderPicked() {
    const list = [...picked];
    const n = list.length;
    $('db-selected').hidden = n === 0;
    $('db-count').textContent = `${n} Record${n === 1 ? '' : 's'} selected`;
    listEl.innerHTML = list.map(([pin, type], i) => rowHtml(pin, type, i)).join('');
    fieldMap.draw();
    refreshContinue();
  }

  const pinAtRow = el => [...picked.keys()][Number(el.closest('.db-rec').dataset.i)];

  function closeRowMenus(except) {
    listEl.querySelectorAll('.db-vt.open').forEach(w => {
      if (w === except) return;
      w.classList.remove('open');
      w.querySelector('.db-small-dd').setAttribute('aria-expanded', 'false');
    });
  }

  listEl.addEventListener('click', e => {
    const remove = e.target.closest('.db-rec-remove');
    if (remove) { picked.delete(pinAtRow(remove)); renderPicked(); return; }

    const opt = e.target.closest('.db-vt .cb-menu-opt');
    if (opt) { picked.set(pinAtRow(opt), opt.dataset.value); renderPicked(); return; }

    const dd = e.target.closest('.db-small-dd');
    if (dd) {
      const wrap = dd.parentElement;
      const open = !wrap.classList.contains('open');
      closeRowMenus(wrap);
      wrap.classList.toggle('open', open);
      dd.setAttribute('aria-expanded', String(open));
    }
  });

  /* Read from the click's path: picking re-renders the list, so the clicked
     option has left the document by the time this runs */
  document.addEventListener('click', e => {
    if (!e.composedPath().some(n => n.classList && n.classList.contains('db-vt'))) closeRowMenus();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeRowMenus();
  });

  $('db-clear').addEventListener('click', () => { picked.clear(); renderPicked(); });

  /* Apply to all: one visit type for every picked record */
  const applyWrap = $('db-apply-wrap');
  applyWrap.insertAdjacentHTML('beforeend', CbMenu.html({ options: visitOptions }));
  CbMenu.attach(applyWrap, {
    trigger: $('db-apply'),
    onPick(type) {
      picked.forEach((_, pin) => picked.set(pin, type));
      renderPicked();
    },
  });

  /* ── Name and duration ── */
  const nameIn  = $('db-name');
  const startIn = $('db-start');
  const endIn   = $('db-end');

  /* The dates use the browser's own picker, as on Create Beat
     (create-beat-visits.js): a click opens the calendar, past days are
     greyed out, and a first start date fills the end with the same day */
  const t = (key, fallback) => (window.Strings ? Strings.t(key, {}, fallback) : fallback);
  const pad = n => String(n).padStart(2, '0');
  const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  /* the picker's value: yyyy-mm-dd, or '' */
  const parseDate = v => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };

  /* Start: today on. End: the start on */
  function limitDates() {
    const from = parseDate(startIn.value);
    startIn.min = isoDate(today());
    endIn.min = isoDate(from && from > today() ? from : today());
  }

  /* A date typed past the picker's limits is still checked */
  function dateProblem() {
    const s = parseDate(startIn.value), e = parseDate(endIn.value);
    if (s && s < today()) return { input: startIn, msg: t('createBeat.info.error.pastStart', "The start date can't be in the past") };
    if (s && e && e < s) return { input: endIn, msg: t('createBeat.info.error.endBeforeStart', "The end date can't be before the start date") };
    return null;
  }

  function showDateMsg() {
    const problem = dateProblem();
    [startIn, endIn].forEach(input =>
      input.closest('.db-input').classList.toggle('is-invalid', !!problem && problem.input === input));
    const msg = $('db-date-msg');
    msg.hidden = !problem;
    msg.textContent = problem ? problem.msg : '';
  }

  [startIn, endIn].forEach(input => {
    input.addEventListener('click', () => {
      try { input.showPicker(); } catch (err) { /* not offered here: typing still works */ }
    });
    input.addEventListener('change', () => {
      /* a first start date makes a one-day beat; a later end can be picked from there */
      if (input === startIn && parseDate(startIn.value) && !endIn.value) endIn.value = startIn.value;
      limitDates();
      showDateMsg();
      refreshContinue();
    });
  });
  nameIn.addEventListener('input', refreshContinue);
  limitDates();

  /* The end may be left empty for a one-day beat, and may not come first */
  function dateOk(input) {
    const start = parseDate(startIn.value);
    if (input === startIn) return !!start && start >= today();
    const end = parseDate(endIn.value);
    return !!end && (!start || end >= start);
  }

  const continueBtn = $('db-continue');
  function refreshContinue() {
    const ok = nameIn.value.trim() !== ''
      && dateOk(startIn)
      && (endIn.value === '' || dateOk(endIn))
      && picked.size > 0;
    continueBtn.disabled = !ok;
    continueBtn.classList.toggle('enabled', ok);
  }

  $('cb-cancel').addEventListener('click', () => { window.location.href = 'beat-list.html'; });

  /* ── Distribution dialog ── */
  /* What Continue opens, as in CRM: how the records are handed out, the
     fallback start and end, and the reps. Distribute goes back to the
     Beats list, which says the beats are being made. */
  const REPS = ['Kevin Griffin', 'Savannah Nguyen', 'Kathryn Murphy', 'Cameron Williamson', 'Cody Fisher'];
  /* Address Book entries (sample) */
  const ADDRESSES = ['Head Office', 'North Warehouse', 'South Depot', 'City Distribution Hub'];
  const MAX_DISTANCE = 10000;
  const METHOD_INFO = {
    equal: ['distribute.modal.method.equal.info', 'Split records evenly across all selected reps'],
    dist:  ['distribute.modal.method.distance.info', 'Assign records to reps within a max distance per beat'],
    shift: ['distribute.modal.method.shift.info', 'Assign records to reps within their shift hours'],
  };
  const tv = (key, vars, fallback) => (window.Strings ? Strings.t(key, vars, fallback) : fallback);

  const overlay = $('dbm-overlay');
  const methodIn = $('dbm-method'), distanceIn = $('dbm-distance');
  const repsWrap = $('dbm-reps'), repsBtn = $('dbm-reps-btn'), repsList = $('dbm-reps-list');
  const submitBtn = $('dbm-submit');
  const chosenReps = new Set();
  let saving = false;

  function fillAddresses(select, key, fallback) {
    select.innerHTML = `<option value="">${esc(tv(key, null, fallback))}</option>` +
      ADDRESSES.map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
    select.value = '';
    select.classList.add('is-placeholder');
    select.onchange = () => select.classList.toggle('is-placeholder', !select.value);
  }

  function showMethod() {
    const [key, fallback] = METHOD_INFO[methodIn.value];
    $('dbm-method-info').textContent = tv(key, null, fallback);
    $('dbm-distance-row').hidden = methodIn.value !== 'dist';
    setMsg($('dbm-distance-msg'), '');
    distanceIn.classList.remove('invalid');
  }

  function setMsg(el, text) {
    el.hidden = !text;
    el.textContent = text || '';
  }

  function renderReps() {
    repsList.innerHTML = REPS.map((r, i) => `
      <label class="dbm-rep"><input type="checkbox" value="${i}" ${chosenReps.has(r) ? 'checked' : ''} />${esc(r)}</label>`).join('');
    const n = chosenReps.size;
    $('dbm-reps-value').textContent = n === 0 ? tv('distribute.modal.reps.placeholder', null, 'Select Reps')
      : n === 1 ? [...chosenReps][0]
      : tv('distribute.modal.reps.count', { count: n }, `${n} reps selected`);
    repsBtn.classList.toggle('is-placeholder', n === 0);
  }

  function setRepsOpen(open) {
    repsList.hidden = !open;
    repsWrap.classList.toggle('open', open);
    repsBtn.setAttribute('aria-expanded', String(open));
  }

  repsBtn.addEventListener('click', () => setRepsOpen(repsList.hidden));
  repsList.addEventListener('change', e => {
    const rep = REPS[Number(e.target.value)];
    if (e.target.checked) chosenReps.add(rep); else chosenReps.delete(rep);
    renderReps();
    if (chosenReps.size) { repsWrap.classList.remove('invalid'); setMsg($('dbm-reps-msg'), ''); }
  });
  document.addEventListener('click', e => {
    if (!repsList.hidden && !repsWrap.contains(e.target)) setRepsOpen(false);
  });

  methodIn.addEventListener('change', showMethod);
  distanceIn.addEventListener('input', () => {
    distanceIn.classList.remove('invalid');
    setMsg($('dbm-distance-msg'), '');
  });

  function openDialog() {
    const n = picked.size;
    $('dbm-title').textContent = n === 1
      ? tv('distribute.modal.title.one', null, 'Distribute Beat for 1 record')
      : tv('distribute.modal.title.other', { count: n }, `Distribute Beat for ${n} records`);
    methodIn.value = 'equal';
    distanceIn.value = '50';
    $('dbm-unit').value = 'km';
    fillAddresses($('dbm-start'), 'distribute.modal.fallbackStart.placeholder', 'Start location');
    fillAddresses($('dbm-end'), 'distribute.modal.fallbackEnd.placeholder', 'End location');
    chosenReps.clear();
    repsWrap.classList.remove('invalid');
    setMsg($('dbm-reps-msg'), '');
    setRepsOpen(false);
    renderReps();
    showMethod();
    setSaving(false);
    overlay.hidden = false;
    methodIn.focus();
  }

  function closeDialog() {
    if (saving) return;
    overlay.hidden = true;
    continueBtn.focus();
  }

  function setSaving(on) {
    saving = on;
    submitBtn.disabled = on;
    $('dbm-cancel').disabled = on;
    submitBtn.textContent = on
      ? tv('distribute.modal.distributing', null, 'Distributing...')
      : tv('distribute.modal.distribute', null, 'Distribute');
  }

  function distanceProblem() {
    if (methodIn.value !== 'dist') return '';
    const raw = distanceIn.value.trim();
    const value = Number(raw);
    if (!raw || isNaN(value)) return tv('distribute.modal.maxDistance.error.required', null, 'Enter the maximum distance per beat.');
    if (value <= 0) return tv('distribute.modal.maxDistance.error.aboveZero', null, 'Maximum distance must be above 0.');
    if (Math.floor(value) !== value) return tv('distribute.modal.maxDistance.error.whole', null, 'Maximum distance must be a whole number.');
    if (value > MAX_DISTANCE) return tv('distribute.modal.maxDistance.error.limit', { max: MAX_DISTANCE }, `Maximum distance must be ${MAX_DISTANCE} or less.`);
    return '';
  }

  continueBtn.addEventListener('click', () => {
    if (!continueBtn.disabled) openDialog();
  });
  $('dbm-cancel').addEventListener('click', closeDialog);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeDialog(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || overlay.hidden) return;
    if (!repsList.hidden) setRepsOpen(false); else closeDialog();
  });

  submitBtn.addEventListener('click', () => {
    if (saving) return;
    const distanceMsg = distanceProblem();
    setMsg($('dbm-distance-msg'), distanceMsg);
    distanceIn.classList.toggle('invalid', !!distanceMsg);
    const repsMsg = chosenReps.size ? '' : tv('distribute.modal.reps.error.required', null, 'Select at least one rep to distribute.');
    setMsg($('dbm-reps-msg'), repsMsg);
    repsWrap.classList.toggle('invalid', !!repsMsg);
    if (distanceMsg || repsMsg) return;
    setSaving(true);
    /* The prototype has no server: a short wait stands in for the save, then
       the Beats list shows the message (src/beat-list.js reads it) */
    setTimeout(() => {
      sessionStorage.setItem('bp.flash', tv('distribute.toast.submitted', { name: nameIn.value.trim() },
        `${nameIn.value.trim()} submitted. Beats are being generated, you will be notified once they are ready.`));
      window.location.href = 'beat-list.html';
    }, 800);
  });

  renderPicked();
});
