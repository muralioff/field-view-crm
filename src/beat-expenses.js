/* ============================================================
   Beat Expenses — the module's list view

   Built on the Beat list (beat-list.html): one view, the toolbar, and a
   tick on a row swapping the toolbar for the bulk actions. The columns
   are the expense record's own fields, as its detail page shows them:
   Expenses Name, Owner, Beat, Travelled distance, and the Fuel and Other Expenses subform totals that add up
   to the Overall Expense.

   A name opens the expense's detail page (expense-detail.html); the Beat
   link opens Beat Detail. Edits and deletes there show here too.
   ============================================================ */
Strings.ready.then(() => {
  const { t } = Strings;
  const $ = id => document.getElementById(id);
  const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* The records, shared with the detail page (beat-expenses-data.js) */
  const store = window.BeatExpenses;
  const records = () => store.records;

  const selected = new Set();     /* expense ids */

  const money = n => t('beatExpenses.amount', { amount: n.toFixed(2) });

  /* ── Table ─────────────────────────────────────────── */
  function render() {
    const list = records();
    $('be-rows').innerHTML = list.map(e => {
      const on = selected.has(e.id);
      const tot = store.totals(e);
      return `
        <tr class="${on ? 'selected' : ''}" data-id="${e.id}">
          <td class="bl-check-col"><input type="checkbox" class="bl-check" ${on ? 'checked' : ''}
                aria-label="${escape(t('beatExpenses.row.select.ariaLabel', { name: e.name }))}" /></td>
          <td class="be-col-name"><a class="bl-link" href="expense-detail.html?id=${encodeURIComponent(e.id)}">${escape(e.name)}</a></td>
          <td class="be-col-owner">${escape(e.owner)}</td>
          <td class="be-col-beat"><a class="bl-link" href="beat-detail.html">${escape(e.beat)}</a></td>
          <td class="be-col-num">${tot.travelledKm}</td>
          <td class="be-col-num">${escape(money(tot.fuel))}</td>
          <td class="be-col-num">${escape(money(tot.other))}</td>
          <td class="be-col-num be-overall">${escape(money(tot.overall))}</td>
          <td class="bl-col-settings"></td>
        </tr>`;
    }).join('');
    $('be-empty').hidden = list.length > 0;
    $('be-total').textContent = list.length;
    $('be-range').textContent = list.length ? t('beatExpenses.footer.range', { from: 1, to: list.length }) : '0';
    renderSelection();
  }

  function renderSelection() {
    const n = selected.size;
    const all = $('be-check-all');
    all.checked = n > 0 && n === records().length;
    all.indeterminate = n > 0 && n < records().length;
    $('be-tools').hidden = n > 0;
    $('be-bulk').hidden = n === 0;
    /* "2 Records Selected." with the number in bold */
    $('be-bulk-count').innerHTML = escape(t(n === 1 ? 'beatExpenses.bulk.selected.one' : 'beatExpenses.bulk.selected.other', { count: '\u0000' }))
      .replace('\u0000', `<b>${n}</b>`);
  }

  $('be-rows').addEventListener('change', e => {
    if (!e.target.classList.contains('bl-check')) return;
    const tr = e.target.closest('tr');
    if (e.target.checked) selected.add(tr.dataset.id); else selected.delete(tr.dataset.id);
    tr.classList.toggle('selected', e.target.checked);
    renderSelection();
  });

  $('be-check-all').addEventListener('change', e => {
    records().forEach(x => (e.target.checked ? selected.add(x.id) : selected.delete(x.id)));
    render();
  });

  $('be-clear').addEventListener('click', () => { selected.clear(); closeMenus(); render(); });

  /* Buttons the prototype does not build out */
  document.querySelectorAll('[data-proto]').forEach(btn => btn.addEventListener('click', () =>
    toast(t('beatExpenses.toast.notInPrototype', { action: t(btn.dataset.proto) }))));

  /* ── Menus (Tags, ⋯) ───────────────────────────────── */
  function closeMenus(except) {
    document.querySelectorAll('.bl-menu').forEach(m => {
      if (m === except) return;
      m.hidden = true;
      document.querySelector(`[aria-controls="${m.id}"]`).setAttribute('aria-expanded', 'false');
    });
  }
  function toggleMenu(btn, focusFirst) {
    const menu = $(btn.getAttribute('aria-controls'));
    const open = menu.hidden;
    closeMenus(menu);
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open && focusFirst) menu.querySelector('.bd-vmenu-item').focus();
  }
  ['be-tags-btn', 'be-more-btn'].forEach(id => $(id).addEventListener('click', e => {
    e.stopPropagation();
    toggleMenu(e.currentTarget, e.detail === 0);
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.bl-menu-wrap')) closeMenus(); });
  document.addEventListener('keydown', e => {
    const menu = e.target.closest && e.target.closest('.bl-menu');
    if (!menu) return;
    const items = [...menu.querySelectorAll('.bd-vmenu-item')];
    const at = items.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      closeMenus();
      document.querySelector(`[aria-controls="${menu.id}"]`).focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    }
  });

  /* ── Bulk actions ──────────────────────────────────── */
  $('be-bulk').addEventListener('click', e => {
    const btn = e.target.closest('[data-bulk]');
    if (!btn) return;
    closeMenus();
    const act = btn.dataset.bulk;
    if (act === 'delete') openDelete();
    else toast(t('beatExpenses.toast.notInPrototype', { action: t(`beatExpenses.bulk.${act}`) }));
  });

  function openDelete() {
    const n = selected.size;
    $('be-delete-text').textContent = t(n === 1 ? 'beatExpenses.delete.text.one' : 'beatExpenses.delete.text.other', { count: n });
    openOverlay('be-delete-overlay');
    $('be-delete-go').focus();
  }

  $('be-delete-go').addEventListener('click', () => {
    const n = selected.size;
    store.remove([...selected]);
    selected.clear();
    closeOverlays();
    render();
    toast(t(n === 1 ? 'beatExpenses.toast.deleted.one' : 'beatExpenses.toast.deleted.other', { count: n }));
  });

  /* ── Dialogs ───────────────────────────────────────── */
  let returnFocus = null;
  function openOverlay(id) {
    returnFocus = document.activeElement;
    $(id).hidden = false;
  }
  function closeOverlays() {
    document.querySelectorAll('.bd-overlay').forEach(o => { o.hidden = true; });
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
  }
  document.querySelectorAll('[data-be-close]').forEach(b => b.addEventListener('click', closeOverlays));
  document.querySelectorAll('.bd-overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeOverlays(); }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && [...document.querySelectorAll('.bd-overlay')].some(o => !o.hidden)) closeOverlays();
  });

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

  render();
});
