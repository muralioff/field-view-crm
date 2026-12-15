/* ============================================================
   Beat Expense — the record's detail page (expense-detail.html?id=e1)

   Built to the CRM record screenshots: the record header, Overview /
   Timeline, then one card that Hide Details folds away —
     Expenses Information  the record's fields. The "(Beat)" ones come
                           from the Beat, so they are read-only and show a
                           lock on hover.
     Fuel Expenses         subform: one row per Beat day
     Other Expenses        subform: a type from Field Rules, and a receipt
   then Notes and Connected Records.

   Subform cells edit in place and the totals follow at once: Travelled
   distance is the Fuel rows' distances, Overall Expense is the two
   subform totals. Changes are kept for the session (beat-expenses-data.js)
   so the list shows them too.
   ============================================================ */
Strings.ready.then(() => {
  const { t } = Strings;
  const $ = id => document.getElementById(id);
  const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = window.BeatExpenses;

  const id = new URLSearchParams(location.search).get('id') || 'e1';
  const rec = store.find(id) || store.records[0];
  if (!rec) { location.replace('beat-expenses.html'); return; }

  const money = n => t('beatExpenses.amount', { amount: Number(n).toFixed(2) });
  const fixed2 = n => (n === '' || n == null ? '' : Number(n).toFixed(2));

  document.title = `${rec.name} — ${t('beatExpenses.topbar.title')}`;
  $('ed-title').textContent = rec.name;
  $('ed-updated').textContent = t('expenseDetail.lastUpdate', { time: rec.updated });

  /* ── Expenses Information ──────────────────────────── */
  function renderFields() {
    const tot = store.totals(rec);
    /* [label key, value html, read-only from the Beat] */
    const left = [
      ['owner', escape(rec.owner)],
      ['name', escape(rec.name)],
      ['travelTime', rec.travelHrs, true],
      ['visitTime', rec.visitHrs, true],
    ];
    const right = [
      ['beat', `<a class="bd-rl-link" href="beat-detail.html">${escape(rec.beat)}</a>`],
      ['plannedVisits', rec.visits, true],
      ['plannedDistance', rec.plannedKm, true],
      ['travelledDistance', tot.travelledKm, true],
      ['overall', tot.overall],
    ];
    const field = ([key, value, locked]) => `
      <div class="ed-field">
        <span class="ed-label">${escape(t(`expenseDetail.field.${key}`))}</span>
        <span class="ed-value${locked ? ' ed-locked' : ''}"${locked ? ` title="${escape(t('expenseDetail.field.lockedTip'))}"` : ''}>
          <span>${value}</span>${locked ? '<i class="ti ti-lock ed-lock" aria-hidden="true"></i>' : ''}</span>
      </div>`;
    $('ed-fields').innerHTML = `
      <div class="ed-field-col">${left.map(field).join('')}</div>
      <div class="ed-field-col">${right.map(field).join('')}</div>`;
  }

  /* ── Subforms ──────────────────────────────────────── */
  const removeBtn = (kind, i) => `
    <button class="ed-row-remove" type="button" data-remove="${kind}" data-i="${i}"
            aria-label="${escape(t('expenseDetail.subform.removeRow.ariaLabel'))}"><i class="ti ti-trash" aria-hidden="true"></i></button>`;

  const receiptCell = r => r.receipt
    ? `<span class="ed-receipt"><i class="ti ti-photo" aria-hidden="true"></i><span class="ed-receipt-name">${escape(r.receipt.name)}</span><span class="ed-receipt-size">- (${escape(r.receipt.size)})</span></span>`
    : '';

  function renderFuel() {
    const days = Array.from({ length: Math.max(rec.days, ...rec.fuel.map(r => r.day)) }, (_, i) => i + 1);
    $('ed-fuel-rows').innerHTML = rec.fuel.map((r, i) => `
      <tr data-kind="fuel" data-i="${i}">
        <td class="ed-col-day"><select class="ed-cell" data-key="day" aria-label="${escape(t('expenseDetail.fuel.col.day'))}">
          ${days.map(d => `<option value="${d}"${d === r.day ? ' selected' : ''}>${escape(t('expenseDetail.fuel.day', { n: d }))}</option>`).join('')}
        </select></td>
        <td class="ed-col-km"><input class="ed-cell" type="number" min="0" step="any" data-key="km" value="${r.km}" aria-label="${escape(t('expenseDetail.fuel.col.distance'))}" /></td>
        <td class="ed-col-amount"><input class="ed-cell" type="number" min="0" step="0.01" data-key="amount" value="${fixed2(r.amount)}" aria-label="${escape(t('expenseDetail.fuel.col.amount'))}" /></td>
        <td class="ed-col-comments"><input class="ed-cell" type="text" data-key="comment" value="${escape(r.comment)}" aria-label="${escape(t('expenseDetail.fuel.col.comments'))}" /></td>
        <td class="ed-col-receipt">${receiptCell(r)}</td>
        <td class="ed-col-filter">${removeBtn('fuel', i)}</td>
      </tr>`).join('');
  }

  function renderOther() {
    $('ed-other-rows').innerHTML = rec.other.map((r, i) => {
      const types = store.OTHER_TYPES.includes(r.type) || !r.type ? store.OTHER_TYPES : [r.type, ...store.OTHER_TYPES];
      return `
      <tr data-kind="other" data-i="${i}">
        <td class="ed-col-type"><select class="ed-cell" data-key="type" aria-label="${escape(t('expenseDetail.other.col.type'))}">
          ${r.type ? '' : `<option value="" selected>${escape(t('expenseDetail.subform.select'))}</option>`}
          ${types.map(x => `<option${x === r.type ? ' selected' : ''}>${escape(x)}</option>`).join('')}
        </select></td>
        <td class="ed-col-amount"><input class="ed-cell" type="number" min="0" step="0.01" data-key="amount" value="${fixed2(r.amount)}" aria-label="${escape(t('expenseDetail.other.col.amount'))}" /></td>
        <td class="ed-col-comments"><input class="ed-cell" type="text" data-key="comment" value="${escape(r.comment)}" aria-label="${escape(t('expenseDetail.other.col.comments'))}" /></td>
        <td class="ed-col-receipt">${receiptCell(r)}</td>
        <td class="ed-col-filter">${removeBtn('other', i)}</td>
      </tr>`;
    }).join('');
  }

  function renderTotals() {
    const tot = store.totals(rec);
    $('ed-fuel-total').textContent = money(tot.fuel);
    $('ed-other-total').textContent = money(tot.other);
    renderFields();
  }

  /* A cell edit goes straight into the record, and the totals follow */
  document.addEventListener('input', e => {
    const cell = e.target.closest('.ed-cell');
    if (!cell) return;
    const tr = cell.closest('tr');
    const row = rec[tr.dataset.kind][Number(tr.dataset.i)];
    const key = cell.dataset.key;
    row[key] = key === 'day' ? Number(cell.value)
      : cell.type === 'number' ? (cell.value === '' ? '' : Math.max(0, Number(cell.value)))
      : cell.value;
    store.save();
    renderTotals();
  });
  /* Amounts settle to two places once the cell is left */
  document.addEventListener('focusout', e => {
    const cell = e.target.closest && e.target.closest('.ed-cell[data-key="amount"]');
    if (cell && cell.value !== '') cell.value = fixed2(cell.value);
  });

  document.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => {
    const kind = btn.dataset.add;
    if (kind === 'fuel') {
      const next = Math.min(rec.days, (rec.fuel.reduce((n, r) => Math.max(n, r.day), 0) || 0) + 1) || 1;
      rec.fuel.push({ day: next, km: '', amount: '', comment: '' });
      renderFuel();
    } else {
      rec.other.push({ type: '', amount: '', receipt: null, comment: '' });
      renderOther();
    }
    store.save();
    renderTotals();
    /* straight into the new row's first empty cell */
    const rows = $(`ed-${kind}-rows`).rows;
    rows[rows.length - 1].querySelector(kind === 'fuel' ? '[data-key="km"]' : '[data-key="type"]').focus();
  }));

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    rec[btn.dataset.remove].splice(Number(btn.dataset.i), 1);
    store.save();
    btn.dataset.remove === 'fuel' ? renderFuel() : renderOther();
    renderTotals();
  });

  /* ── Hide / Show Details ───────────────────────────── */
  const toggle = $('ed-toggle');
  function setDetails(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = t(open ? 'expenseDetail.details.hide' : 'expenseDetail.details.show');
    $('ed-details').hidden = !open;
  }
  toggle.addEventListener('click', () => setDetails(toggle.getAttribute('aria-expanded') !== 'true'));

  /* ── ⋯ menu ────────────────────────────────────────── */
  const moreBtn = $('ed-more'), menu = $('ed-menu');
  const closeMenu = () => { menu.hidden = true; moreBtn.setAttribute('aria-expanded', 'false'); };
  moreBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = menu.hidden;
    menu.hidden = !open;
    moreBtn.setAttribute('aria-expanded', String(open));
    if (open && e.detail === 0) menu.querySelector('.bd-vmenu-item').focus();
  });
  document.addEventListener('click', e => { if (!e.target.closest('.bd-beat-menu-wrap')) closeMenu(); });
  menu.addEventListener('keydown', e => {
    const items = [...menu.querySelectorAll('.bd-vmenu-item')];
    const at = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { closeMenu(); moreBtn.focus(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    }
  });

  /* ── Delete ────────────────────────────────────────── */
  const overlay = $('ed-delete-overlay');
  $('ed-delete').addEventListener('click', () => { closeMenu(); overlay.hidden = false; $('ed-delete-go').focus(); });
  const closeOverlay = () => { overlay.hidden = true; moreBtn.focus(); };
  document.querySelectorAll('[data-ed-close]').forEach(b => b.addEventListener('click', closeOverlay));
  overlay.addEventListener('click', e => { if (e.target === overlay) closeOverlay(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !overlay.hidden) closeOverlay(); });
  $('ed-delete-go').addEventListener('click', () => {
    store.remove([rec.id]);
    location.href = 'beat-expenses.html';
  });

  /* Buttons the prototype does not build out */
  document.querySelectorAll('[data-proto]').forEach(btn => btn.addEventListener('click', () => {
    closeMenu();
    toast(t('expenseDetail.toast.notInPrototype', { action: t(btn.dataset.proto) }));
  }));

  /* ── Toast (the detail page's) ─────────────────────── */
  const toastEl = $('bd-toast');
  function toast(message) {
    toastEl.innerHTML = `
      <img class="bd-toast-icon" src="src/toast-tick.svg" alt="" aria-hidden="true" />
      <span class="bd-toast-text">${escape(message)}</span>
      <button class="bd-toast-close" type="button" aria-label="${escape(t('beatDetail.toast.dismiss.ariaLabel'))}">
        <img src="src/toast-close.svg" alt="" aria-hidden="true" /></button>`;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }
  toastEl.addEventListener('click', e => {
    if (!e.target.closest('.bd-toast-close')) return;
    clearTimeout(toast._t);
    toastEl.classList.remove('show');
  });

  setDetails(true);
  renderFuel();
  renderOther();
  renderTotals();
});
