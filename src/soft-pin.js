/* ============================================================
   Soft pin — the map pin from the Figma "pins ref" files
   (map-pins/soft-pin-svg), drawn on a map canvas.

   SoftPin.draw(ctx, { x, tipY, scale, kind, color, n })
     x, tipY, scale — as FieldMap's pin renderer gets them (world
       coordinates, so sizes are divided by the map's scale)
     kind  — 'record'    white pin, coloured edge and dot (soft-pin-record)
             'selected'  indigo pin, lavender outer ring, white disc, dot
                         (soft-pin-selected); with a color, that colour and
                         a pale tint of it for the ring — Field View's pins,
                         in the module colour (soft-pin-fv-*)
             'day'       indigo pin, white disc, its number (soft-pin-day 1);
                         with a color, that colour instead of indigo
             'other'     white pin, indigo edge, lavender disc, its number
                         (soft-pin-day 2)
             'muted'     white pin, grey edge, grey dot, no number —
                         the beat detail map's other days (soft-pin-other-detail)
             'done'      green pin, white disc, a tick
             'missed'    red pin, white disc, a bar
             'rejected'  red pin, white disc, a cross
             'cancelled' grey pin, white disc, a bar
             'start'     pastel green pin, white disc, a deep green house
                         (soft-pin-start)
             'end'       pastel red pin, white disc, a deep red flag
                         (soft-pin-end)
     color — the record pin's edge and dot, the day pin's body; indigo
             when left out
     n     — the number, for 'day' and 'other' (three characters, e.g.
             '99+', set smaller)

   SoftPin.cluster(ctx, { x, y, scale, n, color }) draws the cluster puck
   (soft-pin-cluster): a disc in a pale halo of its colour, white rim,
   the count in white, no tail. Indigo when color is left out; Field View
   passes the module colour. It is centred on x, y and drawn 37 px
   across on screen — the 48-unit box at 1.25 × the pin's width.

   SoftPin.paint(ctx, kind, { color, n, tick, shadow }) draws the same pin
   in its own 48 × 64 units, for a caller that sets up the transform itself
   (the beat detail map, which grows and turns its pins). `tick` (0–1) is
   how far the done tick is drawn; `shadow` replaces the body's shadow.

   The pin's own box is 48 × 64, head centre 24,31, point at 24,60.4. It
   is drawn 26 px across on screen (K), inside FieldMap's 28 px hit box.
   Create Beat draws the same pin in create-beat-visits.js.
   ============================================================ */
const SoftPin = (() => {
  const PATH = new Path2D('M24.0045 9.91016C35.6017 9.91183 45.0025 19.2553 45.0025 30.8933C45.2136 39.4007 40.2147 44.3318 35.5428 48.9405C34.7682 49.7044 34.0026 50.4595 33.2714 51.2207C30.6049 53.9956 28.2898 56.7285 26.6404 58.7685C25.3049 60.4204 22.7042 60.4204 21.3686 58.7685C19.7192 56.7285 17.404 53.9956 14.7376 51.2207C14.0064 50.4595 13.2409 49.7044 12.4664 48.9405C7.79436 44.3318 2.79535 39.4007 3.00646 30.8933C3.00646 19.2553 12.4073 9.91183 24.0045 9.91016Z');
  const K = 26 / 42;                         // path units → screen px
  const TIP = 60.4;                          // the point, in path units
  const HEAD = 31;                           // head centre, in path units
  const INK = '#4F5BEF', RING = '#D0D3F4', DISC = '#DEE0FE';
  const NUM = 18;                            // Zoho Puvi Bold: digits ~13 units tall, as in Figma

  /* Status pins: body colour and the mark on the disc */
  const MARK = {
    done:      { body: '#0F9D58', mark: 'tick' },
    missed:    { body: '#E5484D', mark: 'bar' },
    rejected:  { body: '#E5484D', mark: 'cross' },
    cancelled: { body: '#8A93A6', mark: 'bar' },
    /* Pastel, so Home and Office never read as a done or missed visit;
       the icon in a deep shade of the same colour */
    start:     { body: '#8FD9B2', ink: '#0B7A43', mark: 'home' },
    end:       { body: '#F5A9AB', ink: '#C42F35', mark: 'flag' },
  };
  /* Start and end icons, exactly as drawn in the Figma pins */
  const ICON = {
    home: new Path2D('M16.209 30.2999L24.1041 22.9688L31.9991 30.2999M18.6903 28.3825V37.0671H29.5178V28.3825'),
    flag: new Path2D('M19.209 37.4719V24.5645L30.0009 24.5645L27.3303 28.1251L30.0009 31.6858H19.209'),
  };
  /* The house to fill: roof and walls wound the same way, so the strip
     where they overlap stays filled under the nonzero rule */
  const ICON_FILL = { home: new Path2D('M16.209 30.2999L24.1041 22.9688L31.9991 30.2999ZM18.6903 28.3825H29.5178V37.0671H18.6903Z') };
  /* Tick, cross and bar about the head centre, at 1.1 × their 3-unit stroke */
  const TICK = [[-6, 0.5], [-2, 4.5], [6.5, -4]];
  const TICK_LEN = Math.hypot(4, 4) + Math.hypot(8.5, 8.5);

  const MUTED = '#6B7385';                 // grey edge, ~4.8:1 on white
  /* A pale tint of a colour, for the selected pin's outer ring: indigo's
     comes out near its Figma #D0D3F4 */
  const tint = (hex, t = 0.72) => '#' + [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
    .map(v => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0')).join('');

  function dot(ctx, cx, cy, r, fill) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
  }

  function mark(ctx, m, col, tick) {
    ctx.save();
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (ICON[m]) { ctx.lineWidth = 2.5; ctx.stroke(ICON[m]); ctx.restore(); return; }
    ctx.translate(24, HEAD); ctx.scale(1.1, 1.1);
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (m === 'tick') {
      ctx.moveTo(...TICK[0]); ctx.lineTo(...TICK[1]); ctx.lineTo(...TICK[2]);
      if (tick < 1) ctx.setLineDash([TICK_LEN * Math.max(0, tick), TICK_LEN]);
    } else if (m === 'cross') {
      ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(5, -5); ctx.lineTo(-5, 5);
    } else {
      ctx.moveTo(-6.5, 0); ctx.lineTo(6.5, 0);
    }
    if (m !== 'tick' || tick > 0) ctx.stroke();
    ctx.restore();
  }

  function paint(ctx, kind = 'record', { color = INK, n, tick = 1, shadow } = {}) {
    const st = MARK[kind];
    const hollow = kind === 'record' || kind === 'other' || kind === 'muted';
    const edge = kind === 'record' ? color : kind === 'muted' ? MUTED : INK;
    const body = st ? st.body : kind === 'day' || kind === 'selected' ? color : INK;
    ctx.save();
    ctx.lineJoin = 'round';
    if (kind === 'selected') { ctx.strokeStyle = color === INK ? RING : tint(color); ctx.lineWidth = 6; ctx.stroke(PATH); }
    /* Body, with a soft shadow so it lifts off street and satellite alike */
    ctx.save();
    const sh = shadow || { color: 'rgba(0, 0, 0, 0.3)', blur: 3, y: 1 };
    ctx.shadowColor = sh.color;
    ctx.shadowBlur = sh.blur;
    ctx.shadowOffsetY = sh.y;
    ctx.fillStyle = hollow ? '#fff' : body;
    ctx.fill(PATH);
    ctx.restore();
    ctx.strokeStyle = hollow ? edge : '#fff';
    ctx.lineWidth = kind === 'record' || kind === 'muted' ? 3.2 : 3;
    ctx.stroke(PATH);
    if (kind === 'record' || kind === 'muted') {
      dot(ctx, 24, 31, 7, kind === 'muted' ? MUTED : color);
    } else if (kind === 'selected') {
      dot(ctx, 24.1, 30.8, 9.65, '#fff');
      dot(ctx, 24.1, 30.8, 4.565, color);
    } else if (st) {
      dot(ctx, 24, HEAD, 13, '#fff');
      mark(ctx, st.mark, st.ink || body, tick);
    } else {
      if (kind === 'day') {
        dot(ctx, 24, 31, 15, '#fff');
      } else {
        dot(ctx, 24, 31, 15, DISC);
        /* Inner shadow: a ring just outside the disc, clipped to it */
        ctx.save();
        ctx.beginPath(); ctx.arc(24, 31, 15, 0, Math.PI * 2); ctx.clip();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 2;
        ctx.beginPath(); ctx.arc(24, 31, 17, 0, Math.PI * 2);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = kind === 'day' ? color : INK;
      ctx.font = `700 ${String(n).length > 2 ? 13 : NUM}px 'Zoho Puvi', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(n), 24, 36.65);
    }
    ctx.restore();
  }

  function draw(ctx, { x, tipY, scale, kind = 'record', color = INK, n }) {
    const k = K / scale;
    ctx.save();
    ctx.translate(x - 24 * k, tipY - TIP * k);
    ctx.scale(k, k);
    paint(ctx, kind, { color, n });
    ctx.restore();
  }

  /* The cluster puck, in its own 48 × 48 units, centre 24,24 */
  const CLUSTER_PX = 37;
  function cluster(ctx, { x, y, scale, n, color = INK }) {
    const k = CLUSTER_PX / 48 / scale;
    const label = String(n);
    ctx.save();
    ctx.translate(x - 24 * k, y - 24 * k);
    ctx.scale(k, k);
    /* one drop shadow under the whole puck, as the SVG's feDropShadow */
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 3.2;
    ctx.shadowOffsetY = 2;
    ctx.globalAlpha = 0.25;
    dot(ctx, 24, 24, 23, color);
    ctx.globalAlpha = 1;
    ctx.shadowColor = 'transparent';
    dot(ctx, 24, 24, 16.5, color);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `700 ${label.length > 2 ? 11 : 15}px 'Zoho Puvi', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, 24, label.length > 2 ? 28 : 29.5);
    ctx.restore();
  }

  /* Home and Office: a round marker centred on its point, so it never
     reads as a visit (map-pins: soft-pin-start / soft-pin-end). Solid, as
     the pins are: a filled body with a white edge and the soft shadow, a
     white disc, the house or flag filled in the body colour. In its own 48 × 48
     units, centre 24,24. */
  const PLACE_PX = 36;                       // on screen, across
  const PLACE = {
    start: { icon: 'home', at: [24.1, 30], color: '#0F9D58' },
    end:   { icon: 'flag', at: [24.6, 31], color: '#E5484D' },
  };
  function place(ctx, { x, y, scale, kind }) {
    const pl = PLACE[kind];
    const k = PLACE_PX / 48 / scale;
    ctx.save();
    ctx.translate(x - 24 * k, y - 24 * k);
    ctx.scale(k, k);
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
    dot(ctx, 24, 24, 19.5, pl.color);
    ctx.restore();
    ctx.beginPath(); ctx.arc(24, 24, 19.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    dot(ctx, 24, 24, 13, '#fff');
    ctx.translate(24, 24.4); ctx.scale(0.92, 0.92); ctx.translate(-pl.at[0], -pl.at[1]);
    // Filled: the outline closes into the roof, walls and flag; the stroke
    // over it rounds the corners. Home keeps a white door.
    ctx.fillStyle = ctx.strokeStyle = pl.color;
    ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fill(ICON_FILL[pl.icon] || ICON[pl.icon]); ctx.stroke(ICON[pl.icon]);
    if (pl.icon === 'home') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(22.3, 32.1, 3.6, 6.6, [1.8, 1.8, 0, 0]); ctx.fill(); }
    ctx.restore();
  }

  /* Redraws a map once Zoho Puvi has loaded, so numbers aren't drawn in
     the fallback font */
  function whenFontReady(map) {
    document.fonts?.load(`700 ${NUM}px 'Zoho Puvi'`).then(() => map.draw(), () => {});
  }

  return { draw, paint, cluster, place, whenFontReady, PATH, INK, K, TIP, HEAD, CLUSTER_PX, PLACE_PX };
})();
