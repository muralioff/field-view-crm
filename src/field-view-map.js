/* ============================================================
   Field View — the map

   The same street map the Beat Detail route map draws on
   (src/maps/beat-map.webp, see configureBeatMap in beat-detail.js): the
   image at its own resolution, a 900 × 780 world inside it that the map
   opens on, panning and zooming held to the image's edges. The records
   are plotted on its streets, and the rep's current location shows as a
   blue dot that the map opens centred on and the locate button returns to.

   Where the rep really is is not something this prototype knows, so the
   current location is a fixed point on the map.

   Create Beat and Distribute Beat use the same map with their own records:
     FieldViewMap.configure(fieldMap, { records: CB_RECORDS,
       layersButton: 'cb-layers', current: false })
   Those records are spread over the map's streets (points sampled along
   the streets traced in src/beat-routes.js), each module on its own
   spread, so every pin sits on a street. Without `records` it places
   data.js's PINS on STREET_POINTS, as Field View always has.
   ============================================================ */
const FieldViewMap = (() => {
  /* Street points of the map image — the stops beat-routes.js was traced
     between — one per record in data.js's PINS, in order */
  const STREET_POINTS = [
    [186, 314], [392, 256], [434, 210], [218, 468], [530, 370], [564, 194],
    [286, 510], [362, 562], [616, 480], [662, 334], [480, 446], [331, 675],
  ];

  /* What the Filter can test each record on (create-beat-filter.js's
     fields). Fixed per record, so the same filter always finds the same pins. */
  const CITIES = ['Chennai', 'Bengaluru', 'Hyderabad', 'Coimbatore'];
  const OWNERS = ['Cameron Williamson', 'Priya Raman', 'Vikram Shah'];

  const CURRENT = { x: 453, y: 373 };

  const WORLD_W = 900, WORLD_H = 780;
  const IMG_PX = 0.375;
  const IMG = { x: -1450 * IMG_PX, y: -290 * IMG_PX, w: 5992 * IMG_PX, h: 2670 * IMG_PX };
  const MAX_SCALE = 1.6;

  /* Field View's records come in groups around some of the stops, each in
     the stop's own module, so the Cluster and Heatmap views have something
     to gather. A group's records stand on street points 26–44 map units
     from the stop and 26 apart: close enough to cluster at the zoom the
     map opens on, far enough apart to split when zoomed all the way in. */
  const NEARBY = [
    { at: [218, 468], module: 'Accounts', status: 'Pending',   names: ['Bay Logistics', 'Indus Hardware', 'Silverline Foods'] },
    { at: [530, 370], module: 'Contacts', status: 'Visited',   names: ['Kavin Stores', 'Lotus Medicals', 'Asha Bakery'] },
    { at: [662, 334], module: 'Accounts', status: 'Visited',   names: ['Orbit Electricals', 'Kaveri Agencies'] },
    { at: [362, 562], module: 'Contacts', status: 'Scheduled', names: ['Meera Textiles', 'Nila Cafe'] },
    { at: [616, 480], module: 'Deals',    status: 'Follow-up', names: ['Ganesh Motors'] },
    { at: [434, 210], module: 'Deals',    status: 'New',       names: ['Delta Paints'] },
  ];

  function addNearby() {
    if (PINS.some(p => p.nearby)) return;
    const pts = streetPoints();
    if (!pts.length) return;
    NEARBY.forEach(g => {
      const chosen = [g.at];
      pts
        .map(([x, y]) => ({ x, y, d: Math.hypot(x - g.at[0], y - g.at[1]) }))
        .filter(q => q.d >= 26 && q.d <= 44)
        .sort((a, b) => a.d - b.d)
        .forEach(q => {
          if (chosen.length > g.names.length) return;
          if (chosen.some(([x, y]) => Math.hypot(q.x - x, q.y - y) < 26)) return;
          chosen.push([q.x, q.y]);
        });
      chosen.slice(1).forEach(([x, y], i) => {
        PINS.push({ x, y, label: g.names[i], module: g.module, status: g.status, nearby: true });
      });
    });
  }

  function placePins() {
    PINS.forEach((p, i) => {
      if (!p.nearby) { const pt = STREET_POINTS[i % STREET_POINTS.length]; p.x = pt[0]; p.y = pt[1]; }
      if (p.city === undefined)      p.city = CITIES[i % CITIES.length];
      if (p.owner === undefined)     p.owner = OWNERS[i % OWNERS.length];
      if (p.revenue === undefined)   p.revenue = 250000 + ((i * 7919) % 20) * 50000;
      if (p.lastVisit === undefined) p.lastVisit = (i * 5) % 31;
    });
  }

  /* Points along the traced streets, about STEP apart, no two within
     GRID of each other — where records can stand */
  function streetPoints() {
    const STEP = 18, GRID = 16;
    const seen = new Set(), out = [];
    const add = (x, y) => {
      const k = `${Math.round(x / GRID)},${Math.round(y / GRID)}`;
      if (seen.has(k)) return;
      seen.add(k);
      out.push([Math.round(x), Math.round(y)]);
    };
    Object.values(window.BEAT_ROUTES || {}).forEach(line => {
      for (let i = 1; i < line.length; i++) {
        const [x0, y0] = line[i - 1], [x1, y1] = line[i];
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / STEP));
        for (let k = 0; k <= n; k++) add(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n);
      }
    });
    return out;
  }

  /* Each module's records over the street points, in a fixed shuffled
     order, so a reload puts every record in the same place */
  function placeOnStreets(records) {
    /* The whole map's street points (src/street-points.js), else the
       beat routes' streets */
    const pts = (window.STREET_POINTS && window.STREET_POINTS.length) ? window.STREET_POINTS : streetPoints();
    if (!pts.length) return;
    let seed = 20261221;
    const rand = () => {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const byModule = {};
    records.forEach(r => { (byModule[r.module] = byModule[r.module] || []).push(r); });
    /* A page of records (50) shows at once, so each page is spread out on
       its own: every next pin takes the best of a few random street points
       — the one farthest from the pins already placed (pins are taller than
       wide, so vertical gaps count a little more). Few pins overlap. */
    const PAGE = 50, TRIES = 16;
    const gap = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.35);
    Object.values(byModule).forEach(list => {
      for (let start = 0; start < list.length; start += PAGE) {
        const placed = [];
        const free = pts.slice();
        list.slice(start, start + PAGE).forEach(r => {
          let best = -1, bestGap = -1;
          for (let k = 0; k < TRIES && free.length; k++) {
            const i = Math.floor(rand() * free.length);
            const g = placed.length ? Math.min(...placed.map(p => gap(p, free[i]))) : 0;
            if (g > bestGap) { bestGap = g; best = i; }
          }
          const [pt] = free.splice(best, 1);
          placed.push(pt);
          r.x = pt[0]; r.y = pt[1];
        });
      }
    });
  }

  function configure(fieldMap, opts = {}) {
    if (opts.records) placeOnStreets(opts.records);
    else { placePins(); addNearby(); placePins(); }   /* again: the added records' filter fields */
    const showCurrent = opts.current !== false;

    /* The street map loads up front; the satellite picture (MapLayers) the
       first time Satellite is picked */
    const img = new Image();
    let state = 'loading';   /* loading | ready | failed */
    let view = 'map';        /* map | satellite */
    fieldMap.area.classList.add('fv-map-loading');
    const settle = s => {
      state = s;
      fieldMap.area.classList.remove('fv-map-loading');
      fieldMap.viewW = 0;   /* re-fit, now the image decides the bounds */
      fieldMap.draw();
    };
    img.onload = () => (img.decode ? img.decode() : Promise.resolve())
      .catch(() => {}).then(() => settle('ready'));
    img.onerror = () => settle('failed');
    img.src = 'src/maps/beat-map.webp';

    fieldMap.viewW = 0; fieldMap.viewH = 0; fieldMap.dpr = 1;

    const openScale  = m => Math.max(m.viewW / WORLD_W, m.viewH / WORLD_H);

    /* On Satellite the view stays on the part the satellite picture covers */
    const SAT = {
      x: IMG.x + MapLayers.COVER.x * IMG_PX, y: IMG.y + MapLayers.COVER.y * IMG_PX,
      w: MapLayers.COVER.w * IMG_PX, h: MapLayers.COVER.h * IMG_PX,
    };
    const satPic = () => (view === 'satellite' ? MapLayers.satellite() : null);
    const bounds = () => (satPic() ? SAT : IMG);

    fieldMap._clamp = function () {
      if (state === 'failed') return FieldMap.prototype._clamp.call(this);
      const w = this.viewW, h = this.viewH, B = bounds();
      this.scale = Math.min(MAX_SCALE, Math.max(w / B.w, h / B.h, this.scale));
      this.panX = Math.min(-B.x * this.scale, Math.max(w - (B.x + B.w) * this.scale, this.panX));
      this.panY = Math.min(-B.y * this.scale, Math.max(h - (B.y + B.h) * this.scale, this.panY));
    };

    /* Centre the current location at the zoom the map opens at */
    function centreOnCurrent(m) {
      m.scale = state === 'failed' ? 0.65 : openScale(m);
      m.panX = m.viewW / 2 - CURRENT.x * m.scale;
      m.panY = m.viewH / 2 - CURRENT.y * m.scale;
      m._clamp();
    }

    /* The backing store follows the box at full screen density; panning,
       zooming and hit-testing work in CSS pixels */
    fieldMap.fit = function () {
      const w = this.area.clientWidth, h = this.area.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      if (!w || !h || (this.viewW === w && this.viewH === h && this.dpr === dpr)) return false;
      const first = !this.viewW;
      this.viewW = w; this.viewH = h; this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      if (first) centreOnCurrent(this); else this._clamp();
      return true;
    };

    fieldMap.resize = function () { this.draw(); };

    fieldMap.draw = function () {
      this.fit();
      const { ctx, canvas } = this;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (state === 'loading') return;   /* the skeleton is showing */
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.translate(this.panX, this.panY);
      ctx.scale(this.scale, this.scale);
      if (state === 'ready') {
        ctx.imageSmoothingQuality = 'high';
        /* The satellite picture is on the street map's grid, so it is
           drawn into the same rectangle */
        ctx.drawImage(satPic() || img, IMG.x, IMG.y, IMG.w, IMG.h);
      } else {
        this._drawBackground(); this._drawBlocks(); this._drawWater(); this._drawRoads();
      }
      if (showCurrent) drawCurrent(this);
      this._drawPins();
      ctx.restore();
    };

    /* Blue dot in a soft halo, a constant size at any zoom */
    function drawCurrent(m) {
      const { ctx } = m;
      const s = 1 / m.scale;
      ctx.save();
      ctx.beginPath();
      ctx.arc(CURRENT.x, CURRENT.y, 22 * s, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(66, 133, 244, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(CURRENT.x, CURRENT.y, 8 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 4;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.beginPath();
      ctx.arc(CURRENT.x, CURRENT.y, 5.5 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#4285f4';
      ctx.fill();
      ctx.restore();
    }

    /* The Locate button glides there */
    fieldMap.centreOnCurrent = function () { this.glideWith(() => centreOnCurrent(this)); };

    /* ── Layers: Default ⇄ Satellite ── */
    const layersBtn = document.getElementById(opts.layersButton || 'fv-layers');
    if (layersBtn) {
      const layers = MapLayers.attach({
        button: layersBtn, view,
        onPick(next) {
          view = next;
          if (view === 'satellite' && !MapLayers.satellite(st => {
            /* Missing picture: back to Default */
            if (st !== 'ready') { view = 'map'; layers.set('map'); }
            fieldMap._clamp(); fieldMap.draw();
          })) return;
          fieldMap._clamp(); fieldMap.draw();
        },
      });
    }

    /* ── Cluster · Heatmap · Pins (Field View only) ── */
    const viewWrap = document.getElementById(opts.viewModes || 'fv-view-wrap');
    if (viewWrap && typeof MapViewModes !== 'undefined') {
      MapViewModes.attach(fieldMap, { wrap: viewWrap, maxScale: MAX_SCALE });
    }

    /* The Filter (create-beat-filter.js) narrows the pins through this map */
    window.cbMap = fieldMap;
    fieldMap.draw();
  }

  return { configure, CURRENT };
})();
