/* ============================================================
   Field View — Cluster · Heatmap · Pins

   Figma: BP-Internal, Flow 11 Field View, Screens 1–3. A round control
   above the locate button opens a menu of the three views, the one in use
   ticked; the control's icon is the view in use.

   Cluster (Screen 1, the default) — pins of one module that would sit on
     top of each other at the current zoom become one pin in the module's
     colour with the count inside. Zooming in splits them; clicking one
     zooms in on it.
   Heatmap (Screen 2) — no pins; where records are dense the map glows,
     green through yellow to red.
   Pins (Screen 3) — every record its own pin, as the map has always drawn.

   Attached by src/field-view-map.js when the page has #fv-view-wrap.
   ============================================================ */
const MapViewModes = (() => {
  const MODES = [['cluster', 'Cluster'], ['heatmap', 'Heatmap'], ['pins', 'Pins']];

  /* The control's icon for each view, after the Figma frames */
  const ICONS = {
    cluster: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="11.5" cy="6" r="3.6" stroke="currentColor" stroke-width="1.6"/><circle cx="4.8" cy="10.2" r="2.4" stroke="currentColor" stroke-width="1.6"/><circle cx="11.2" cy="13.6" r="1.9" fill="currentColor"/></svg>',
    heatmap: '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="3.4" height="3.4" rx=".8"/><rect x="7.3" y="3" width="3.4" height="3.4" rx=".8"/><rect x="11.6" y="3" width="3.4" height="3.4" rx=".8"/><rect x="3" y="7.3" width="3.4" height="3.4" rx=".8"/><rect x="7.3" y="7.3" width="3.4" height="3.4" rx=".8"/><rect x="3.5" y="12.1" width="2.4" height="2.4" rx=".5" fill="none" stroke="currentColor" stroke-width="1"/></svg>',
    pins: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 3v12h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="11" r="1.3" fill="currentColor"/><circle cx="10" cy="8.2" r="1.3" fill="currentColor"/><circle cx="12.6" cy="11.2" r="1.3" fill="currentColor"/><circle cx="12.4" cy="5" r="1.3" fill="currentColor"/><circle cx="7.6" cy="6" r="1.3" fill="currentColor"/></svg>',
  };

  /* Pins closer than this on screen, of one module, cluster */
  const CLUSTER_PX = 40;
  /* A record's glow on the heatmap, in screen pixels, and how much it adds */
  const HEAT_R = 48, HEAT_A = 0.56;

  /* The record pin's outline (map.js _makePinSvg), 24 × 34.29 */
  const PIN = new Path2D('M24 12.2857C24 21.1429 13.1163 34.2857 12 34.2857C10.8837 34.2857 0 20.8571 0 12.2857C0 5.5005 5.37258 0 12 0C18.6274 0 24 5.5005 24 12.2857Z');

  /* Green → yellow → orange → red, by how much glow has built up */
  const PALETTE = (() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 1;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 256, 0);
    /* One record alone reads green; two overlapping, yellow; three or
       more, orange into red */
    grad.addColorStop(0.00, '#66ee00');
    grad.addColorStop(0.45, '#7cfc00');
    grad.addColorStop(0.62, '#e6f400');
    grad.addColorStop(0.74, '#ff9a00');
    grad.addColorStop(0.84, '#ff0000');
    grad.addColorStop(1.00, '#ff0000');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 1);
    return g.getImageData(0, 0, 256, 1).data;
  })();

  function attach(fieldMap, { wrap, maxScale = 1.6 }) {
    let mode = 'cluster';
    const btn = wrap.querySelector('.mv-btn');
    wrap.insertAdjacentHTML('beforeend', CbMenu.html({ options: MODES, selected: mode }));

    function paintButton() {
      const label = MODES.find(m => m[0] === mode)[1];
      btn.innerHTML = ICONS[mode];
      btn.setAttribute('aria-label', `Map view: ${label}`);
      btn.title = `Map view: ${label}`;
    }

    CbMenu.attach(wrap, {
      trigger: btn,
      onPick(value) { mode = value; paintButton(); fieldMap._clusters = null; fieldMap.draw(); },
    });
    paintButton();

    const basePins = fieldMap._drawPins.bind(fieldMap);
    const basePinAt = fieldMap.pinAtScreen.bind(fieldMap);
    const colorOf = p => fieldMap._colorForPin(p);

    /* ── Cluster ─────────────────────────────────────── */
    /* Greedy, per module, in screen space at the current zoom: a pin joins
       the first group whose first pin is within CLUSTER_PX, else starts one.
       A pin that is bouncing in (just placed) stays on its own. */
    function clusters() {
      const out = [];
      const byModule = {};
      fieldMap._visiblePins().forEach(p => {
        if (fieldMap._bouncingPins.has(p)) { out.push({ members: [p], solo: true }); return; }
        (byModule[p.module] = byModule[p.module] || []).push(p);
      });
      Object.values(byModule).forEach(list => {
        const groups = [];
        list.forEach(p => {
          const [sx, sy] = fieldMap.worldToScreen(p.x, p.y);
          const g = groups.find(q => Math.hypot(q.sx - sx, q.sy - sy) < CLUSTER_PX);
          if (g) g.members.push(p);
          else groups.push({ sx, sy, members: [p] });
        });
        groups.forEach(g => {
          const n = g.members.length;
          g.x = g.members.reduce((s, p) => s + p.x, 0) / n;
          g.y = g.members.reduce((s, p) => s + p.y, 0) / n;
          out.push(g);
        });
      });
      return out;
    }

    /* The cluster pin: a Soft pin (src/soft-pin.js) solid in the module
       colour, the count on its white disc. Pages without soft-pin.js keep
       the record pin's shape with the count in white. */
    function drawCluster(ctx, g) {
      const s = fieldMap.scale;
      const color = colorOf(g.members[0]);
      const n = g.members.length;
      if (typeof SoftPin !== 'undefined') {
        SoftPin.draw(ctx, { x: g.x, tipY: g.y, scale: s, kind: 'day', color, n: n > 99 ? '99+' : n });
        return;
      }
      const w = 28 / s, h = w * (34.2857 / 24), k = w / 24;
      ctx.save();
      /* ground shadow, as the single pins have */
      ctx.save();
      ctx.translate(g.x, g.y); ctx.scale(1, 0.15);
      ctx.beginPath(); ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
      ctx.restore();
      ctx.translate(g.x - w / 2, g.y - h);
      ctx.scale(k, k);
      ctx.fillStyle = color;
      ctx.fill(PIN);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke(PIN);
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${n > 99 ? 9 : 12}px 'Zoho Puvi', 'Puvi', -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n > 99 ? '99+' : String(n), 12, 12.6);
      ctx.restore();
    }

    function drawClusters() {
      const { ctx } = fieldMap;
      const now = performance.now();
      const list = clusters();
      fieldMap._clusters = list;
      list.forEach(g => {
        if (g.members.length > 1) { drawCluster(ctx, g); return; }
        const p = g.members[0];
        let yOff = 0;
        if (fieldMap._bouncingPins.has(p)) {
          yOff = fieldMap._bounceY(Math.min((now - fieldMap._bouncingPins.get(p)) / 900, 1));
        }
        fieldMap._drawSinglePin(p.x, p.y, colorOf(p), yOff, false);
      });
    }

    /* ── Heatmap ─────────────────────────────────────── */
    /* Each record lays a soft dark disc on an offscreen canvas at screen
       size; where discs overlap the alpha builds up, and the built-up alpha
       is then coloured through PALETTE */
    const heat = document.createElement('canvas');
    const hctx = heat.getContext('2d', { willReadFrequently: true });
    function drawHeat() {
      const w = fieldMap.viewW, h = fieldMap.viewH;
      if (!w || !h) return;
      if (heat.width !== w || heat.height !== h) { heat.width = w; heat.height = h; }
      hctx.clearRect(0, 0, w, h);
      const r = HEAT_R * Math.max(0.8, Math.min(1.4, fieldMap.scale));
      fieldMap._visiblePins().forEach(p => {
        const [x, y] = fieldMap.worldToScreen(p.x, p.y);
        if (x < -r || y < -r || x > w + r || y > h + r) return;
        const g = hctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(0,0,0,${HEAT_A})`);
        g.addColorStop(0.5, `rgba(0,0,0,${HEAT_A * 0.85})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        hctx.fillStyle = g;
        hctx.beginPath(); hctx.arc(x, y, r, 0, Math.PI * 2); hctx.fill();
      });
      const img = hctx.getImageData(0, 0, w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a < 10) { d[i + 3] = 0; continue; }
        const j = a * 4;
        d[i] = PALETTE[j]; d[i + 1] = PALETTE[j + 1]; d[i + 2] = PALETTE[j + 2];
        d[i + 3] = Math.min(240, a * 3);
      }
      hctx.putImageData(img, 0, 0);
      const { ctx } = fieldMap;
      ctx.save();
      ctx.setTransform(fieldMap.dpr, 0, 0, fieldMap.dpr, 0, 0);
      ctx.drawImage(heat, 0, 0);
      ctx.restore();
    }

    /* ── Drawing and hit-testing by view ─────────────── */
    fieldMap._drawPins = function () {
      fieldMap._clusters = null;
      /* Placing a record on the map shows every pin, dimmed */
      if (this.pickMode || mode === 'pins') return basePins();
      if (mode === 'heatmap') return drawHeat();
      return drawClusters();
    };

    /* A cluster answers for its records: the tooltip names how many */
    function clusterAt(mx, my) {
      if (mode !== 'cluster' || !fieldMap._clusters) return null;
      const [wx, wy] = fieldMap.screenToWorld(mx, my);
      const w = 28 / fieldMap.scale, h = w * (34.2857 / 24);
      return fieldMap._clusters.find(g => g.members.length > 1 &&
        wx >= g.x - w / 2 && wx <= g.x + w / 2 && wy <= g.y && wy >= g.y - h) || null;
    }

    fieldMap.pinAtScreen = function (mx, my) {
      if (mode === 'heatmap' && !this.pickMode) return null;
      const g = clusterAt(mx, my);
      if (g) {
        return { label: `${g.members.length} records`, module: g.members[0].module,
                 status: 'Click to zoom in', cluster: g };
      }
      if (mode === 'cluster' && this._clusters) {
        /* only the pins standing on their own can be hit */
        const solo = new Set(this._clusters.filter(c => c.members.length === 1).map(c => c.members[0]));
        const p = basePinAt(mx, my);
        return p && solo.has(p) ? p : null;
      }
      return basePinAt(mx, my);
    };

    /* Clicking a cluster zooms in on it, twice as close, centred */
    fieldMap.canvas.addEventListener('click', e => {
      if (fieldMap.didDrag || fieldMap.pickMode) return;
      const rect = fieldMap.canvas.getBoundingClientRect();
      const g = clusterAt(e.clientX - rect.left, e.clientY - rect.top);
      if (!g) return;
      fieldMap.scale = Math.min(maxScale, fieldMap.scale * 2);
      fieldMap.panX = fieldMap.viewW / 2 - g.x * fieldMap.scale;
      fieldMap.panY = fieldMap.viewH / 2 - (g.y - 14 / fieldMap.scale) * fieldMap.scale;
      fieldMap._clamp();
      fieldMap.draw();
    });

    return { get mode() { return mode; } };
  }

  return { attach };
})();
