/* ============================================================
   Onboarding — install to a configured planner
   Figma BP-Internal 2:39130: the CRM app switcher (2:39131), Install
   (2:39140), Installing (2:39196), Installed (2:39268) and CRM Setup's
   Beat Planner › Planner Configuration (2:39361). Go to Setup opens
   Setup with the Welcome popup over it, then Quick Setup and User
   Permission in a popup (the PM's prototype, install.html).

   Built from the wizard's components: the stepper, model cards, Add
   Module dialog (src/module-modal-b.js, through window.PCModules),
   visit-type rows, switches, info tooltips, field errors, dialogs
   (Planner.dialog) and the shared User Permission component.

   Nothing reaches the planner until Save on the last step: Skip and
   leaves Setup on its Configure Beat Planner page. Save writes the
   choices to the wizard state, closes the popup and shows the planner
   card in Setup. Invite Users has no action yet.

   Each stage has a hash so a review can open straight on it:
   #install #loading #success #setup #welcome #quick #perms
   ============================================================ */
(function () {
  const $ = id => document.getElementById(id);
  const { escape, toast } = Planner;
  const S = Planner.state;

  const INSTALL_MS = 3500;          // how long the route loader plays

  /* ── Stages ────────────────────────────────────────── */
  const CRM_STAGES = ['crm', 'install', 'loading', 'success'];
  const STAGES = [...CRM_STAGES, 'setup', 'welcome', 'quick', 'perms'];
  let stage = 'crm';
  let installed = false;

  /* Whether Quick Setup was saved in this run. The planner state starts
     on the demo planner, so it cannot tell a fresh install apart */
  const SETUP_KEY = 'bp-quick-setup';
  const isConfigured = () => { try { return sessionStorage.getItem(SETUP_KEY) === '1'; } catch { return false; } };
  function markConfigured(on) {
    try { if (on) sessionStorage.setItem(SETUP_KEY, '1'); else sessionStorage.removeItem(SETUP_KEY); } catch { /* private mode */ }
  }

  /* The switcher lists Beat Planner as installed from here on */
  function markInstalled(on) {
    try { if (on) sessionStorage.setItem('bp-installed', '1'); else sessionStorage.removeItem('bp-installed'); } catch { /* private mode */ }
  }

  function setStage(next, { focus = true } = {}) {
    stage = next;
    document.body.dataset.stage = next;
    const crm = CRM_STAGES.includes(next);
    $('ob-dim').hidden = !['install', 'loading', 'success'].includes(next);
    $('ob-install').hidden = next !== 'install';
    $('ob-loading').hidden = next !== 'loading';
    $('ob-success').hidden = next !== 'success';
    $('ob-crm').hidden = !crm;
    $('ob-app').hidden = crm;
    if (!crm) drawSetup();
    const wizard = ['quick', 'perms'].includes(next);
    $('ob-pop-welcome').hidden = next !== 'welcome';
    $('ob-pop-wizard').hidden = !wizard;
    /* Setup sits behind the popups, out of reach */
    $('ob-app').inert = next === 'welcome' || wizard;
    if (wizard) drawWizard();
    history.replaceState(null, '', next === 'crm' ? location.pathname : '#' + next);
    if (crm) fit();
    if (focus) {
      const target = {
        install: $('ob-install-btn'), loading: $('ob-minimize'),
        success: $('ob-go-setup'), setup: isConfigured() ? null : $('ob-configure'), welcome: $('ob-get-started'),
      }[next];
      if (target) requestAnimationFrame(() => target.focus());
    }
  }

  /* The dialogs keep Figma's 1440 × 900 placement, so their layer scales
     to the window as one */
  function fit() {
    const frame = $('ob-frame');
    const s = Math.min(window.innerWidth / 1440, window.innerHeight / 900);
    frame.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  window.addEventListener('resize', () => { if (CRM_STAGES.includes(stage)) fit(); });

  /* The cards' hex texture: Figma tiles one crop of the pattern on a
     174.5 × 216 grid, screened over the wash; nine tiles cover a card */
  document.querySelectorAll('.ob-card-bg').forEach(bg => {
    bg.innerHTML = '<div class="ob-hex">'
      + '<span><img src="src/onboarding/hex-tile.png" alt="" /></span>'.repeat(9) + '</div>';
  });

  /* ── CRM: switcher → Install → Installing → Installed ── */
  let installTimer = null;

  function startInstall() {
    setStage('loading');
    /* Restart the GIF so the route draws from its first stop */
    const route = document.querySelector('.ob-route');
    route.src = route.src.split('?')[0] + '?t=' + Date.now();
    clearTimeout(installTimer);
    installTimer = setTimeout(() => {
      installed = true;
      markInstalled(true);
      setStage('success');
    }, INSTALL_MS);
  }

  /* The CRM Home's app switcher (src/sidebar.js, in the frame) says
     which it was: Beat Planner from Ready to install, or once installed */
  window.addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data || e.data.source !== 'bp-sidebar') return;
    if (e.data.action === 'install') setStage(installed ? 'setup' : 'install');
    else if (e.data.action === 'open') { if (isConfigured()) location.href = 'home.html'; else setStage('setup'); }
  });
  $('ob-install-btn').addEventListener('click', startInstall);

  /* Minimize: the install carries on behind the CRM and the Installed
     dialog appears when it is done */
  $('ob-minimize').addEventListener('click', () => {
    setStage('crm', { focus: false });
    toast('We will notify once installed.');
  });

  $('ob-cancel-install').addEventListener('click', () => {
    clearTimeout(installTimer);
    setStage('crm');
    toast('Installation cancelled.');
  });

  document.querySelectorAll('[data-close]').forEach(btn =>
    btn.addEventListener('click', () => setStage('crm')));

  $('ob-go-setup').addEventListener('click', () => setStage('welcome'));
  /* Invite Users: no action yet */

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (stage === 'install' || stage === 'success') setStage('crm');
    else if (stage === 'welcome') setStage('setup');
  });

  /* ── Setup: Configure Beat Planner → Welcome ───────── */
  $('ob-configure').addEventListener('click', () => setStage('welcome'));

  /* Beat Planner joins Setup's navigation once it is installed; its page
     is the Configure prompt until Quick Setup is saved, then the card */
  function drawSetup() {
    const done = isConfigured();
    $('ob-sn-bp').hidden = false;
    $('ob-empty').hidden = done;
    $('ob-configured').hidden = !done;
    if (!done) return;
    $('ob-card-name').textContent = S.name || 'Untitled planner';
    $('ob-card-modules').innerHTML = S.modules.map(m => `<span class="pst-chip">${escape(m.module)}</span>`).join('');
    const stats = [
      ['Visit types', String(S.visitTypes.length)],
      ['Model', S.model === 'top-down' ? 'Top Down' : 'Bottom Up'],
      ...(S.model === 'bottom-up' && S.approval ? [['Approval', 'Required']] : []),
      ['Last Updated by', 'Murali'],
    ];
    $('ob-card-stats').innerHTML = stats
      .map(([k, v]) => `<div class="pst-stat"><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('');
  }
  $('ob-get-started').addEventListener('click', () => { startQuickSetup(); setStage('quick'); });

  /* ── Quick Setup draft ─────────────────────────────── */
  /* Billing fields for Accounts and Deals, Shipping for Contacts, all
     records: the PM prototype's defaults, on the modules this build has */
  const BILLING = { street: 'Billing Street', city: 'Billing City', state: 'Billing State', pincode: 'Billing Code', country: 'Billing Country' };
  const SHIPPING = { street: 'Shipping Street', city: 'Shipping City', state: 'Shipping State', pincode: 'Shipping Code', country: 'Shipping Country' };
  const moduleRow = (module, fields) =>
    ({ module, addressType: 'structured', fields: { ...fields }, scope: 'all', criteria: [], pattern: '' });

  const VT_DEFAULT = [
    { name: 'Sales Call', duration: '15' },
    { name: 'Follow-up',  duration: '15' },
    { name: 'Demo',       duration: '15' },
  ].map(v => ({ ...v, image: 'visible', file: 'visible', notes: 'visible' }));

  const approvalDefaults = () => ({ sla: '24', slaUnit: 'hr', reminders: '4', interval: '30', intervalUnit: 'min', expiry: 'approve' });
  const adhocApprovalDefaults = () => ({ sla: '24', slaUnit: 'hr', expiry: 'approve' });

  let D = null;   // the draft

  function startQuickSetup() {
    if (D) return;
    D = {
      model: 'top-down',
      approval: false,
      approvalSettings: approvalDefaults(),
      modules: [moduleRow('Contacts', SHIPPING), moduleRow('Deals', BILLING), moduleRow('Accounts', BILLING)],
      visitTypes: VT_DEFAULT.map(v => ({ ...v })),
      adhoc: false,
      adhocApproval: false,
      adhocApprovalSettings: adhocApprovalDefaults(),
      radius: '25',
      mode: 'Manual',
    };
    drawQuick();
  }

  /* ── Wizard frame ──────────────────────────────────── */
  const STEP_NAMES = ['Quick Setup', 'User Permission'];

  function drawWizard() {
    const first = stage === 'quick';
    $('ob-quick').hidden = !first;
    $('ob-perms').hidden = first;
    $('ob-step-1').className = 'pc-step ' + (first ? 'active' : 'done');
    $('ob-step-2').className = 'pc-step ' + (first ? 'idle' : 'active');
    $('ob-step-1').toggleAttribute('aria-current', first);
    $('ob-step-2').toggleAttribute('aria-current', !first);
    if (first) $('ob-step-1').setAttribute('aria-current', 'step');
    else $('ob-step-2').setAttribute('aria-current', 'step');
    $('ob-step-label').textContent = `Step ${first ? 1 : 2} of 2: ${STEP_NAMES[first ? 0 : 1]}`;
    $('ob-back').disabled = first;
    $('ob-next').textContent = first ? 'Next' : 'Save';
    document.querySelector('#ob-wizard .pc-body').scrollTop = 0;
  }

  $('ob-back').addEventListener('click', () => { if (stage === 'perms') setStage('quick'); });

  $('ob-next').addEventListener('click', () => {
    if (stage === 'quick') {
      if (!validateQuick()) return;
      setStage('perms');
      return;
    }
    save();
  });

  /* Skip: back to Setup's Configure Beat Planner page */
  $('ob-skip').addEventListener('click', () => setStage('setup'));

  /* ── Operating model + Require Approval ────────────── */
  function drawModel() {
    document.querySelectorAll('#ob-models .pc-model').forEach(card =>
      card.setAttribute('aria-pressed', String(card.dataset.model === D.model)));
    const bu = D.model === 'bottom-up';
    $('ob-approval-wrap').hidden = !bu;
    setSwitch($('ob-approval'), D.approval);
    $('ob-approval-sum').hidden = !(bu && D.approval);
    $('ob-approval-txt').innerHTML = summaryHtml(D.approvalSettings, true);
    drawAdhoc();
  }

  document.querySelectorAll('#ob-models .pc-model').forEach(card =>
    card.addEventListener('click', () => {
      const model = card.dataset.model;
      if (model === D.model) return;
      D.model = model;
      /* Bottom-Up starts with approval on, as in the prototype */
      if (model === 'bottom-up') D.approval = true;
      drawModel();
    }));

  $('ob-approval').addEventListener('click', () => { D.approval = !D.approval; drawModel(); });

  const expiryLabel = v => (v === 'reject' ? 'Auto-Reject' : 'Auto-Approve');
  const kv = (k, v) => `<span class="ob-kv"><b>${escape(k)}:</b> ${escape(v)}</span>`;
  function summaryHtml(a, beat) {
    return kv('SLA for Approval', `${a.sla} ${a.slaUnit}`)
      + (beat ? kv('Reminders', a.reminders) + kv('Interval', `${a.interval} ${a.intervalUnit}`) : '')
      + kv('On SLA Expiry', expiryLabel(a.expiry));
  }

  function setSwitch(btn, on) { btn.setAttribute('aria-checked', String(Boolean(on))); }

  /* ── Modules: the Add Module dialog writes through PCModules ── */
  const MODULES = ['Contacts', 'Accounts', 'Deals', 'Leads'];
  const ADDRESS_FIELDS = [
    'Billing Street', 'Billing City', 'Billing State', 'Billing Country', 'Billing Code',
    'Shipping Street', 'Shipping City', 'Shipping State', 'Shipping Country', 'Shipping Code',
    'Mailing Address', 'Office Address',
  ];
  const MULTILINE_FIELDS = ['Billing Address', 'Shipping Address', 'Mailing Address', 'Other Address', 'Address Description'];
  const ADDRESS_PARTS = {
    structured: [
      { key: 'street',  label: 'Street',  required: true },
      { key: 'city',    label: 'City',    required: true },
      { key: 'state',   label: 'State',   required: true },
      { key: 'pincode', label: 'Pincode', required: true },
      { key: 'country', label: 'Country', required: false },
    ],
    unstructured: [{ key: 'full', label: 'Full Address', required: true, fields: MULTILINE_FIELDS }],
  };
  const CRITERIA_FIELDS = ['Division', 'Status', 'Contact Owner', 'Account Owner', 'Priority', 'Lead Status'];
  const OPERATORS = ['is', 'is not', 'contains', 'starts with', 'is empty', 'is not empty'];
  const VALUELESS = new Set(['is empty', 'is not empty']);

  function fillSelect(el, values, selected, label) {
    el.innerHTML = `<option value="" ${selected ? '' : 'selected'} disabled>${label}</option>`
      + values.map(v => `<option value="${v}" ${v === selected ? 'selected' : ''}>${v}</option>`).join('');
  }

  window.PCModules = {
    add(row) { D.modules.push(row); drawModules(); },
    update(index, row) { D.modules[index] = row; drawModules(); },
    get: index => D.modules[index],
    takenModules: ignoreIndex => D.modules.filter((_, i) => i !== ignoreIndex).map(r => r.module),
    constants: { MODULES, ADDRESS_FIELDS, ADDRESS_PARTS, CRITERIA_FIELDS, OPERATORS, VALUELESS, MESSAGES: Planner.MESSAGES },
    helpers: { fillSelect, escape, toast },
  };

  function addressText(row) {
    return ADDRESS_PARTS[row.addressType].filter(p => row.fields[p.key]).map(p => row.fields[p.key]).join(', ');
  }

  function drawModules() {
    const rows = D.modules;
    $('pc-mod-rows').innerHTML = rows.map((row, i) => `
      <div class="pc-mod-tr pc-mod-row" data-index="${i}">
        <span class="pc-mod-actions">
          <button class="pc-mod-act" type="button" data-act="delete" aria-label="Remove ${escape(row.module)}">
            <i class="ti ti-x" aria-hidden="true"></i>
          </button>
          <button class="pc-mod-act" type="button" data-act="edit" aria-label="Edit ${escape(row.module)}">
            <i class="ti ti-pencil" aria-hidden="true"></i>
          </button>
        </span>
        <span class="pc-mod-cell">${escape(row.module)}</span>
        <span><span class="pc-addr-fields">${escape(addressText(row))}</span></span>
        <span class="pc-mod-cell">${row.scope === 'specific' && row.criteria.length ? 'Specific Records' : 'All Records'}</span>
      </div>`).join('');
    const any = rows.length > 0;
    $('pc-modules').hidden = !any;
    $('pc-add-module-btn').hidden = any;
    $('pc-add-module-link').hidden = !any || rows.length >= MODULES.length;
  }

  $('pc-mod-rows').addEventListener('click', e => {
    const btn = e.target.closest('.pc-mod-act');
    if (!btn) return;
    const index = Number(btn.closest('.pc-mod-row').dataset.index);
    if (btn.dataset.act === 'delete') {
      D.modules.splice(index, 1);
      drawModules();
      ($('pc-add-module-btn').hidden ? $('pc-add-module-link') : $('pc-add-module-btn')).focus();
    } else {
      window.PCModuleModal.open(index);
    }
  });

  /* ── Visit Types: chips here, the step's rows in a dialog ── */
  function drawVisitTypes() {
    $('ob-vt-chips').innerHTML = D.visitTypes.length
      ? D.visitTypes.map(v => `<span class="ob-chip">${escape(v.name)} - ${escape(v.duration)} mins</span>`).join('')
        + '<button class="pc-link-btn" type="button" id="ob-vt-edit">Edit</button>'
      : '<button class="pc-btn outline-blue" type="button" id="ob-vt-edit">Add Visit Types</button>';
  }

  const VIS = [['visible', 'Visible'], ['mandatory', 'Mandatory'], ['hide', 'Hide']];
  const VT_FIELDS = [{ key: 'image', label: 'Image Upload' }, { key: 'file', label: 'File Upload' }, { key: 'notes', label: 'Comments' }];
  const VTM = Object.assign({ duplicateName: 'Visit type already exists.', zeroDuration: 'Duration must be above 0.' }, Planner.MESSAGES);

  const vtRowsEl = $('ob-vt-rows');
  const vtErrors = PCErrors.create({ scope: vtRowsEl, scroller: document.querySelector('#ob-vt-overlay .mb-body'), tip: $('pc-tip') });
  const vtDlg = Planner.dialog($('ob-vt-overlay'), { onDismiss: () => closeVt() });

  function vtRowHtml(v) {
    const sel = f => `<span class="pc-cell"><select class="pc-field vt-visibility" data-field="${f.key}" aria-label="${f.label}">${
      VIS.map(([val, text]) => `<option value="${val}"${val === (v[f.key] || 'visible') ? ' selected' : ''}>${text}</option>`).join('')}</select></span>`;
    return `
      <span class="pc-cell"><input class="pc-field pc-name" type="text" placeholder="Visit Type" aria-label="Visit type name" value="${escape(v.name || '')}" /></span>
      <span class="pc-cell"><input class="pc-field pc-duration" type="text" inputmode="numeric" aria-label="Duration in minutes" value="${escape(v.duration || '15')}" /></span>
      ${VT_FIELDS.map(sel).join('')}
      <span class="pc-actions">
        <button class="pc-icon-btn remove" type="button" aria-label="Remove visit type"><i class="ti ti-circle-minus" aria-hidden="true"></i></button>
        <button class="pc-icon-btn add" type="button" aria-label="Add visit type"><i class="ti ti-circle-plus" aria-hidden="true"></i></button>
      </span>`;
  }

  function vtAddRow(v = {}, after = null) {
    const tr = document.createElement('div');
    tr.className = 'pc-tr';
    tr.innerHTML = vtRowHtml(v);
    if (after) after.insertAdjacentElement('afterend', tr); else vtRowsEl.appendChild(tr);
    vtSync();
    return tr;
  }

  function vtSync() {
    const rows = [...vtRowsEl.children];
    rows.forEach((tr, i) => {
      tr.querySelector('.remove').hidden = rows.length === 1;
      tr.querySelector('.add').hidden = i !== rows.length - 1 || rows.length >= Planner.LIMITS.visitTypes;
    });
  }

  function openVt(opener) {
    vtRowsEl.innerHTML = '';
    vtErrors.clearAll();
    (D.visitTypes.length ? D.visitTypes : [{}]).forEach(v => vtAddRow(v));
    vtDlg.open(opener, vtRowsEl.querySelector('.pc-name'));
  }

  function closeVt() { vtErrors.clearAll(); vtDlg.close(); }

  $('ob-vt-chips').addEventListener('click', e => { if (e.target.closest('#ob-vt-edit')) openVt(e.target.closest('#ob-vt-edit')); });

  vtRowsEl.addEventListener('click', e => {
    const btn = e.target.closest('.pc-icon-btn');
    if (!btn) return;
    if (btn.classList.contains('add')) vtAddRow().querySelector('.pc-name').focus();
    else { btn.closest('.pc-tr').remove(); vtSync(); vtRowsEl.querySelector('.pc-name').focus(); }
    vtErrors.retarget();
  });

  vtRowsEl.addEventListener('input', e => {
    if (e.target.classList.contains('pc-duration')) e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
  });

  /* Return in a name adds the next row, as on the Visit Types step */
  vtRowsEl.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.classList.contains('pc-name')) return;
    e.preventDefault();
    if (!e.target.value.trim()) { vtErrors.set(e.target, VTM.empty); return; }
    if (vtRowsEl.children.length >= Planner.LIMITS.visitTypes) return;
    vtAddRow({}, e.target.closest('.pc-tr')).querySelector('.pc-name').focus();
  });

  $('ob-vt-cancel').addEventListener('click', closeVt);
  $('ob-vt-save').addEventListener('click', () => {
    vtErrors.clearAll();
    const seen = new Set();
    [...vtRowsEl.children].forEach(tr => {
      const name = tr.querySelector('.pc-name');
      const key = name.value.trim().toLowerCase();
      if (!key) vtErrors.set(name, VTM.empty);
      else if (seen.has(key)) vtErrors.set(name, VTM.duplicateName);
      seen.add(key);
      const dur = tr.querySelector('.pc-duration');
      if (!dur.value.trim()) vtErrors.set(dur, VTM.empty);
      else if (Number(dur.value) === 0) vtErrors.set(dur, VTM.zeroDuration);
    });
    if (!vtErrors.showFirst()) return;
    D.visitTypes = [...vtRowsEl.children].map(tr => {
      const row = { name: tr.querySelector('.pc-name').value.trim(), duration: tr.querySelector('.pc-duration').value };
      VT_FIELDS.forEach(f => { row[f.key] = tr.querySelector(`[data-field="${f.key}"]`).value; });
      return row;
    });
    closeVt();
    drawVisitTypes();
  });

  /* ── Ad hoc Visits ─────────────────────────────────── */
  function drawAdhoc() {
    setSwitch($('ob-adhoc'), D.adhoc);
    /* Ad hoc approval exists only where beats themselves need approval */
    const gate = D.adhoc && D.model === 'bottom-up' && D.approval;
    $('ob-adhoc-ap-wrap').hidden = !gate;
    setSwitch($('ob-adhoc-ap'), D.adhocApproval);
    $('ob-adhoc-sum').hidden = !(gate && D.adhocApproval);
    $('ob-adhoc-txt').innerHTML = summaryHtml(D.adhocApprovalSettings, false);
  }
  $('ob-adhoc').addEventListener('click', () => { D.adhoc = !D.adhoc; drawAdhoc(); });
  $('ob-adhoc-ap').addEventListener('click', () => { D.adhocApproval = !D.adhocApproval; drawAdhoc(); });

  /* ── Approval settings dialog (beat or ad hoc) ─────── */
  const apOverlay = $('ob-ap-overlay');
  const apErrors = PCErrors.create({ scope: apOverlay, inline: true });
  const apDlg = Planner.dialog(apOverlay, { onDismiss: () => closeAp() });
  let apFor = null;   // 'beat' | 'adhoc'

  ['ob-ap-sla', 'ob-ap-int'].forEach(id => Planner.digitsOnly($(id), 3));
  Planner.digitsOnly($('ob-ap-rem'), 1);

  function openAp(kind, opener) {
    apFor = kind;
    const beat = kind === 'beat';
    const a = beat ? D.approvalSettings : D.adhocApprovalSettings;
    $('ob-ap-title').textContent = beat ? 'Beat Approval Settings' : 'Ad hoc Approval Settings';
    apOverlay.querySelectorAll('[data-beat-only]').forEach(r => { r.hidden = !beat; });
    $('ob-ap-sla').value = a.sla;
    $('ob-ap-sla-unit').value = a.slaUnit;
    if (beat) {
      $('ob-ap-rem').value = a.reminders;
      $('ob-ap-int').value = a.interval;
      $('ob-ap-int-unit').value = a.intervalUnit;
    }
    apOverlay.querySelectorAll('input[name="ob-ap-exp"]').forEach(r => { r.checked = r.value === a.expiry; });
    apErrors.clearAll();
    apDlg.open(opener, $('ob-ap-sla'));
  }

  function closeAp() { apErrors.clearAll(); apDlg.close(); }

  $('ob-approval-edit').addEventListener('click', e => openAp('beat', e.currentTarget));
  $('ob-adhoc-edit').addEventListener('click', e => openAp('adhoc', e.currentTarget));
  $('ob-ap-cancel').addEventListener('click', closeAp);

  $('ob-ap-save').addEventListener('click', () => {
    apErrors.clearAll();
    const beat = apFor === 'beat';
    const positive = id => {
      const el = $(id);
      if (!el.value.trim()) { apErrors.set(el, Planner.MESSAGES.empty); return false; }
      if (Number(el.value) === 0) { apErrors.set(el, 'Must be above 0.'); return false; }
      return true;
    };
    positive('ob-ap-sla');
    if (beat) {
      if (positive('ob-ap-rem') && Number($('ob-ap-rem').value) > 4) apErrors.set($('ob-ap-rem'), 'Enter 1 to 4 reminders.');
      positive('ob-ap-int');
    }
    if (!apErrors.showFirst()) return;
    const expiry = apOverlay.querySelector('input[name="ob-ap-exp"]:checked').value;
    const common = { sla: $('ob-ap-sla').value, slaUnit: $('ob-ap-sla-unit').value, expiry };
    if (beat) {
      D.approvalSettings = { ...common, reminders: $('ob-ap-rem').value, interval: $('ob-ap-int').value, intervalUnit: $('ob-ap-int-unit').value };
    } else {
      D.adhocApprovalSettings = common;
    }
    closeAp();
    drawModel();
  });

  /* ── Check-in ──────────────────────────────────────── */
  const { radiusMin, radiusMax } = Planner.LIMITS;
  const radiusEl = $('ob-radius');
  Planner.digitsOnly(radiusEl, 3);
  radiusEl.addEventListener('input', () => { D.radius = radiusEl.value; });
  /* Clamped on leaving the field, as the prototype does */
  radiusEl.addEventListener('blur', () => {
    const n = parseInt(radiusEl.value, 10);
    radiusEl.value = String(Number.isNaN(n) ? radiusMin : Math.min(radiusMax, Math.max(radiusMin, n)));
    D.radius = radiusEl.value;
  });
  $('ob-auto').addEventListener('click', () => {
    D.mode = D.mode === 'Automatic' ? 'Manual' : 'Automatic';
    setSwitch($('ob-auto'), D.mode === 'Automatic');
  });

  function drawQuick() {
    drawModel();
    drawModules();
    drawVisitTypes();
    radiusEl.value = D.radius;
    setSwitch($('ob-auto'), D.mode === 'Automatic');
  }

  function validateQuick() {
    if (!D.modules.length) {
      toast('Add at least one module.');
      $('pc-add-module-btn').focus();
      return false;
    }
    if (!D.visitTypes.length) {
      openVt($('ob-vt-edit'));
      return false;
    }
    return true;
  }

  /* ── User Permission ───────────────────────────────── */
  BPPermissions.mount($('ob-perm-rows'), { idPrefix: 'ob' });

  /* ── Save: the draft becomes the planner ───────────── */
  function save() {
    Object.assign(S, {
      name: S.saved && S.name ? S.name : 'Beat Planner',
      model: D.model,
      approval: D.model === 'bottom-up' && D.approval,
      /* Not in the wizard state yet: kept for the backend contract */
      approvalSettings: { ...D.approvalSettings },
      adhocApprovalSettings: D.adhocApproval ? { ...D.adhocApprovalSettings } : null,
      modules: D.modules.map(m => ({ ...m, fields: { ...m.fields }, criteria: m.criteria.map(c => ({ ...c })) })),
      visitTypes: D.visitTypes.map(v => ({ ...v })),
      engine: Planner.engineDefaults(),
      saved: true,
      furthest: Planner.STEPS.length - 1,
    });
    Object.assign(S.fieldRules, { adhoc: D.adhoc, radius: D.radius, mode: D.mode });
    Planner.save();
    markConfigured(true);
    setStage('setup', { focus: false });
    toast('Beat Planner is set up.');
    document.querySelector('#ob-card .pst-edit').focus();
  }

  /* ── Open ──────────────────────────────────────────── */
  const start = location.hash.slice(1) === 'app' ? 'setup' : location.hash.slice(1);
  if (STAGES.includes(start)) {
    if (!CRM_STAGES.includes(start) || start === 'success') { installed = true; markInstalled(true); }
    if (start === 'quick' || start === 'perms') startQuickSetup();
    if (start === 'loading') startInstall(); else setStage(start, { focus: false });
  } else {
    /* A fresh run: Beat Planner is not installed yet */
    markInstalled(false);
    markConfigured(false);
    setStage('crm', { focus: false });
  }
})();
