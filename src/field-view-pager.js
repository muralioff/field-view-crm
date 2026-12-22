/* ============================================================
   Field View — record pagination and Records per Page

   The map loads at most 50 records at a time, so Field View pages them
   the way Create Beat does (src/cb-toolbar.js): "‹ 1 to 50 ›" and the
   bullets icon that opens a titled CbMenu of 10–50.

   The page follows whatever decides which pins match — the module picker,
   the Filter, search — without each of them telling it: every draw
   counts the matching pins first, and when that count changes it goes
   back to page one.
   ============================================================ */
const FieldViewPager = {
  attach(fieldMap) {
    const $ = id => document.getElementById(id);
    const root = $('fv-pager');
    if (!root) return;

    const prevBtn = $('fv-prev');
    const nextBtn = $('fv-next');
    const ppWrap  = $('fv-perpage');
    const ppBtn   = $('fv-settings');
    const topbar  = root.closest('.map-topbar');

    let page = 0;
    let perPage = 50;
    let lastTotal = -1;

    function setArrow(btn, enabled, img) {
      btn.disabled = !enabled;
      btn.querySelector('img').src = `src/cb-filter/${enabled ? img : 'arrow-back-disabled'}.svg`;
    }

    /* Works out the page window and the label; sets _page directly, as it
       runs inside draw() */
    function update() {
      const total = fieldMap.matchingPins().length;
      if (total !== lastTotal) { page = 0; lastTotal = total; }
      const pages = Math.max(1, Math.ceil(total / perPage));
      page = Math.min(page, pages - 1);
      fieldMap._page = { offset: page * perPage, size: perPage };
      $('fv-page-from').textContent = total ? page * perPage + 1 : 0;
      $('fv-page-to').textContent   = Math.min(total, (page + 1) * perPage);
      setArrow(prevBtn, page > 0, 'arrow-back');
      setArrow(nextBtn, page < pages - 1, 'arrow-next');
      /* Figma has no disabled Next, so it is the disabled Back, mirrored */
      nextBtn.classList.toggle('is-mirrored', nextBtn.disabled);
    }

    const draw = fieldMap.draw.bind(fieldMap);
    fieldMap.draw = (...args) => { update(); return draw(...args); };

    prevBtn.addEventListener('click', () => { page--; fieldMap.draw(); });
    nextBtn.addEventListener('click', () => { page++; fieldMap.draw(); });

    ppWrap.insertAdjacentHTML('beforeend', CbMenu.html({
      id: 'fv-perpage-list',
      title: 'Records per Page',
      options: [10, 20, 30, 40, 50].map(n => [n, n]),
      selected: perPage,
    }));
    CbMenu.attach(ppWrap, {
      trigger: ppBtn,
      onPick(size) {
        /* stay on the page holding the first record now on show */
        const first = page * perPage;
        perPage = Number(size);
        page = Math.floor(first / perPage);
        ppBtn.setAttribute('aria-label', `Records per Page: ${size}`);
        ppBtn.title = `Records per Page: ${size}`;
        fieldMap.draw();
      },
      /* above the map's own controls while it is down */
      onToggle: open => topbar && topbar.classList.toggle('cbf-raised', open),
    });

    fieldMap.draw();
  },
};
