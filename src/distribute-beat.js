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

  /* ── Lasso (Create Beat's): drawn around pins, it adds them to the picks ── */
  let lasso = null;          // [[x, y], …] in world points while drawing
  let lassoOn = false;
  const drawPinsOnly = fieldMap._drawPins.bind(fieldMap);
  fieldMap._drawPins = () => {
    if (lasso && lasso.length > 1) {
      const ctx = fieldMap.ctx, scale = fieldMap.scale;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(lasso[0][0], lasso[0][1]);
      lasso.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.closePath();
      ctx.fillStyle = 'rgba(84, 100, 242, 0.08)';
      ctx.fill();
      ctx.setLineDash([4 / scale, 4 / scale]);
      ctx.lineWidth = 1.5 / scale;
      ctx.strokeStyle = '#5464f2';
      ctx.stroke();
      ctx.restore();
    }
    drawPinsOnly();
  };
  const inPolygon = (x, y, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  const lassoBtn = $('cb-lasso');
  const lassoLabel = (key, fallback) => (window.Strings ? Strings.t(key, null, fallback) : fallback);
  /* One button, two tools: off, it offers the lasso; on, the pointer back */
  function setLasso(on) {
    lassoOn = on;
    lassoBtn.classList.toggle('is-active', on);
    lassoBtn.setAttribute('aria-pressed', String(on));
    lassoBtn.querySelector('i').className = `ti ${on ? 'ti-pointer' : 'ti-lasso'}`;
    const label = on ? lassoLabel('createBeat.lasso.offAriaLabel', 'Turn off lasso')
      : lassoLabel('createBeat.lasso.ariaLabel', 'Lasso select');
    lassoBtn.setAttribute('aria-label', label);
    lassoBtn.title = label;
    canvas.classList.toggle('cbv-lasso-mode', on);
    $('cbv-lasso-hint').hidden = !on;
  }
  lassoBtn.addEventListener('click', () => setLasso(!lassoOn));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lassoOn && $('dbm-overlay').hidden) setLasso(false);
  });
  /* While the lasso is on, a press draws instead of panning: taken in the
     capture phase, before the map's own handler sees it */
  let drawing = false;
  const localPt = e => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  $('map-area').addEventListener('mousedown', e => {
    if (!lassoOn || e.target !== canvas || e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    drawing = true;
    lasso = [fieldMap.screenToWorld(...localPt(e))];
  }, true);
  window.addEventListener('mousemove', e => {
    if (!drawing) return;
    lasso.push(fieldMap.screenToWorld(...localPt(e)));
    fieldMap.draw();
  });
  window.addEventListener('mouseup', () => {
    if (!drawing) return;
    drawing = false;
    if (lasso.length > 2) {
      fieldMap._visiblePins()
        .filter(p => inPolygon(p.x, p.y, lasso) && !picked.has(p))
        .forEach(p => picked.set(p, VISIT_TYPES[0]));
    }
    lasso = null;
    renderPicked();
  });

  /* A pin picks its record, and picks it back out */
  canvas.addEventListener('click', e => {
    if (fieldMap.didDrag || lassoOn) return;
    const pin = pinAt(e);
    if (!pin) return;
    if (picked.has(pin)) picked.delete(pin);
    else picked.set(pin, VISIT_TYPES[0]);
    renderPicked();
  });
  canvas.addEventListener('mousemove', e => {
    canvas.classList.toggle('db-over-pin', !fieldMap.isDragging && !lassoOn && !!pinAt(e));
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
  /* What Continue opens (Figma Flow 12 Distribute Beat, screens 9–12): how
     the records are handed out, the fallback start and end, and the reps.
     Distribute goes back to the Beats list, which says the beats are being made. */
  const tv = (key, vars, fallback) => (window.Strings ? Strings.t(key, vars, fallback) : fallback);
  const TICK = 'src/cb-filter/dropdown-tick.svg';
  /* Sample reps and Address Book entries */
  const REPS = [
    { id: 'kg', name: 'Kevin Griffin', email: 'kevin.griffin@zylker.com' },
    { id: 'sn', name: 'Savannah Nguyen', email: 'savannah.nguyen@zylker.com' },
    { id: 'km', name: 'Kathryn Murphy', email: 'kathryn.murphy@zylker.com' },
    { id: 'cw', name: 'Cameron Williamson', email: 'cameron.williamson@zylker.com' },
    { id: 'dl', name: 'Devon Lane', email: 'devon.lane@zylker.com' },
  ];
  const ADDRESSES = [
    { value: 'home', text: 'Home', sub: '789 Pine Road, Hillcrest, CA 92040' },
    { value: 'office', text: 'Office', sub: '123 Maple Street, Springfield, IL 62704' },
    { value: 'event', text: 'Event Location', sub: '321 Elm Drive, Lakeview, FL 33460' },
    { value: 'warehouse', text: 'Warehouse', sub: '456 Oak Avenue, Rivertown, TX 75001' },
  ];
  const methods = () => [
    { value: 'equal', text: tv('distribute.modal.method.equal', null, 'Equal Split'),
      sub: tv('distribute.modal.method.equal.info', null, 'Split records evenly across the selected reps.') },
    { value: 'dist', text: tv('distribute.modal.method.distance', null, 'By Distance'),
      sub: tv('distribute.modal.method.distance.info', null, 'Assign records to reps without exceeding the max distance per Beat.') },
    { value: 'shift', text: tv('distribute.modal.method.shift', null, 'By Shift Hours'),
      sub: tv('distribute.modal.method.shift.info', null, "Fit each rep's Visits within their shift hours.") },
  ];
  const units = () => [
    { value: 'km', text: tv('distribute.modal.maxDistance.unit.km', null, 'km') },
    { value: 'mi', text: tv('distribute.modal.maxDistance.unit.mi', null, 'mi') },
  ];
  const MAX_DISTANCE = 10000;
  const AVATAR_COLOURS = ['#6865f1', '#12aa67', '#d48714', '#3359db', '#e5484d', '#0e9aa7', '#9b51e0'];
  const initials = name => name.split(' ').map(w => w[0]).join('').slice(0, 2);
  const avatar = (name, cls) => {
    const colour = AVATAR_COLOURS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLOURS.length];
    return `<span class="${cls}" style="background:${colour}" aria-hidden="true">${esc(initials(name))}</span>`;
  };

  const overlay = $('dbm-overlay');
  const distanceIn = $('dbm-distance');
  const repsDd = $('dbm-reps'), repsBox = repsDd.querySelector('.dbm-reps-box');
  const repsMenu = repsDd.querySelector('.dbm-dd-menu');
  const overflowSw = $('dbm-overflow');
  const submitBtn = $('dbm-submit');
  const chosenReps = [];
  let saving = false;

  function setMsg(el, text) {
    el.hidden = !text;
    el.textContent = text || '';
  }

  /* ── Single-pick dropdowns (Figma "Dropdown" + "Dropdown Value"): the
     options carry a second, grey line when they have one ── */
  const dropdowns = [];
  function optionHtml(o, selected) {
    const on = o.value === selected;
    return `
      <li class="dbm-opt${on ? ' is-selected' : ''}" role="option" aria-selected="${on}" data-value="${esc(o.value)}">
        <span class="dbm-opt-tick" aria-hidden="true"><img src="${TICK}" alt="" /></span>
        <span class="dbm-opt-text"><span class="dbm-opt-title">${esc(o.text)}</span>${o.sub ? `<span class="dbm-opt-sub">${esc(o.sub)}</span>` : ''}</span>
      </li>`;
  }
  function setDdOpen(dd, open) {
    dropdowns.forEach(d => { if (d !== dd) d.classList.remove('open'); d.querySelector('.dbm-dd-btn').setAttribute('aria-expanded', 'false'); });
    dd.classList.toggle('open', open);
    dd.querySelector('.dbm-dd-btn').setAttribute('aria-expanded', String(open));
  }
  function makeDropdown(dd, options, onPick) {
    dropdowns.push(dd);
    const btn = dd.querySelector('.dbm-dd-btn'), menu = dd.querySelector('.dbm-dd-menu');
    const render = () => {
      const list = options();
      const value = dd.dataset.value;
      menu.innerHTML = list.map(o => optionHtml(o, value)).join('');
      const pickedOpt = list.find(o => o.value === value);
      dd.querySelector('.dbm-dd-value').textContent = pickedOpt ? pickedOpt.text : '';
      if (onPick) onPick(pickedOpt);
    };
    dd.set = value => { dd.dataset.value = value; render(); };
    btn.addEventListener('click', () => setDdOpen(dd, !dd.classList.contains('open')));
    menu.addEventListener('click', e => {
      const li = e.target.closest('.dbm-opt');
      if (!li) return;
      dd.set(li.dataset.value);
      setDdOpen(dd, false);
      btn.focus();
    });
    render();
    return dd;
  }

  const methodDd = makeDropdown($('dbm-method'), methods, () => {
    const dist = $('dbm-method').dataset.value === 'dist';
    $('dbm-distance-row').hidden = !dist;
    setMsg($('dbm-distance-msg'), '');
    distanceIn.classList.remove('invalid');
  });
  const unitDd = makeDropdown($('dbm-unit'), units);
  const showAddress = id => o => { $(id).textContent = o ? o.sub : ''; };
  const startDd = makeDropdown($('dbm-start'), () => ADDRESSES, showAddress('dbm-start-address'));
  const endDd = makeDropdown($('dbm-end'), () => ADDRESSES, showAddress('dbm-end-address'));

  /* ── Reps (Figma "Multiselect" + "Multi-Dropdown Value") ── */
  dropdowns.push(repsDd);
  function renderReps() {
    $('dbm-reps-tags').innerHTML = chosenReps.map(id => {
      const r = REPS.find(x => x.id === id);
      return `<span class="dbm-tag">${avatar(r.name, 'dbm-tag-avatar')}<span class="dbm-tag-name">${esc(r.name)}</span>
        <button class="dbm-tag-x" type="button" data-id="${r.id}" aria-label="${esc(tv('distribute.modal.reps.remove.ariaLabel', { name: r.name }, `Remove ${r.name}`))}"></button></span>`;
    }).join('');
    $('dbm-reps-ph').hidden = chosenReps.length > 0;
    const rest = REPS.filter(r => !chosenReps.includes(r.id));
    repsMenu.innerHTML = rest.length
      ? rest.map(r => `
        <li class="dbm-opt dbm-rep-opt" role="option" aria-selected="false" data-id="${r.id}">
          ${avatar(r.name, 'dbm-rep-avatar')}
          <span class="dbm-opt-text"><span class="dbm-opt-title">${esc(r.name)}</span><span class="dbm-opt-sub">${esc(r.email)}</span></span>
        </li>`).join('')
      : `<li class="dbm-opt-empty">${esc(tv('distribute.modal.reps.none', null, 'All reps are selected.'))}</li>`;
    $('dbm-note').hidden = chosenReps.length === 0;
    if (chosenReps.length) { repsDd.classList.remove('invalid'); setMsg($('dbm-reps-msg'), ''); }
  }
  repsBox.addEventListener('click', e => {
    const x = e.target.closest('.dbm-tag-x');
    if (x) {
      chosenReps.splice(chosenReps.indexOf(x.dataset.id), 1);
      renderReps();
      return;
    }
    setDdOpen(repsDd, !repsDd.classList.contains('open'));
  });
  repsBox.addEventListener('keydown', e => {
    if (e.target !== repsBox || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    setDdOpen(repsDd, !repsDd.classList.contains('open'));
  });
  repsMenu.addEventListener('click', e => {
    const li = e.target.closest('.dbm-rep-opt');
    if (!li) return;
    chosenReps.push(li.dataset.id);
    renderReps();   /* the list stays open, so several reps go in one after another */
  });

  document.addEventListener('click', e => {
    dropdowns.forEach(dd => { if (dd.classList.contains('open') && !dd.contains(e.target)) setDdOpen(dd, false); });
  });

  overflowSw.addEventListener('click', () => {
    overflowSw.setAttribute('aria-checked', String(overflowSw.getAttribute('aria-checked') !== 'true'));
  });
  distanceIn.addEventListener('input', () => {
    distanceIn.classList.remove('invalid');
    setMsg($('dbm-distance-msg'), '');
  });

  function openDialog() {
    const n = picked.size;
    $('dbm-title').textContent = n === 1
      ? tv('distribute.modal.title.one', null, 'Distribute 1 Record')
      : tv('distribute.modal.title.other', { count: n }, `Distribute ${n} Records`);
    methodDd.set('equal');
    distanceIn.value = '50';
    unitDd.set('km');
    overflowSw.setAttribute('aria-checked', 'false');
    startDd.set('home');
    endDd.set('office');
    chosenReps.length = 0;
    repsDd.classList.remove('invalid');
    setMsg($('dbm-reps-msg'), '');
    renderReps();
    dropdowns.forEach(dd => setDdOpen(dd, false));
    setSaving(false);
    overlay.hidden = false;
    methodDd.querySelector('.dbm-dd-btn').focus();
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
    if (methodDd.dataset.value !== 'dist') return '';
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
    const open = dropdowns.find(dd => dd.classList.contains('open'));
    if (open) { setDdOpen(open, false); open.querySelector('.dbm-dd-btn').focus(); } else closeDialog();
  });

  submitBtn.addEventListener('click', () => {
    if (saving) return;
    const distanceMsg = distanceProblem();
    setMsg($('dbm-distance-msg'), distanceMsg);
    distanceIn.classList.toggle('invalid', !!distanceMsg);
    const repsMsg = chosenReps.length ? '' : tv('distribute.modal.reps.error.required', null, 'Select at least one rep to distribute.');
    setMsg($('dbm-reps-msg'), repsMsg);
    repsDd.classList.toggle('invalid', !!repsMsg);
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
