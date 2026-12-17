/* ============================================================
   Live Tracking — where every rep is right now

   A map of the reps on the road, the All Reps list grouped by what each
   one is doing, and a rep's Beat Details when they are picked from either.

   The cases a rep can be in (GROUPS):
     visit       at a visit                 pin, green ring
     travelling  between two visits         pin, green ring, pulsing; the
                                            road behind it trails in blue
     idle        same place for over 5 min  pin, amber ring
     notStarted  day not started            list only, nothing to open
     completed   day finished               no pin; opens the day's route
   `noLive` is laid over any of the first three: the rep's phone has
   stopped reporting, so the pin is dashed red at the last known place.

   The map is Beat Detail's street image and traced routes. Everything is
   placed in that map's 900 × 780 world, so it holds at any zoom. The day
   timeline and tags use Beat Detail's classes (style-beat-detail.css).
   ============================================================ */
Strings.ready.then(() => {
  const { t } = Strings;
  const $ = id => document.getElementById(id);
  const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Sample data: Mon, 4 May 2026, 10:30 AM ────────── */
  const DATE = 'Mon, 4 May 2026';
  const IDLE_MIN = 5;                 /* longer than this in one place is idle */
  const PAGE = 5;                     /* reps a group shows before View more */

  const GROUPS = [
    { key: 'visit',      label: t('liveTracking.group.visit') },
    { key: 'travelling', label: t('liveTracking.group.travelling') },
    { key: 'idle',       label: t('liveTracking.group.idle') },
    { key: 'notStarted', label: t('liveTracking.group.notStarted') },
    { key: 'completed',  label: t('liveTracking.group.completed') },
  ];

  /* Stops on the map's streets that src/beat-routes.js has routes between */
  const SPOT = {
    A: [236, 618], B: [186, 314], C: [218, 468], D: [286, 510], E: [362, 562], F: [688, 546],
    G: [392, 256], H: [434, 210], I: [564, 194], J: [662, 334], K: [530, 370], L: [616, 480],
  };

  /* `stops` is Home, then each visit. A visit: name, type, start, minutes,
     status (done | active | pending, as on Beat Detail). `updated` is how
     many minutes ago the rep's phone last reported. */
  const visit = (name, type, start, mins, status) => ({ name: `${name} Visit`, type, start, mins, status });
  const REPS = [
    { id: 'priya', name: 'Priya Raghavan', group: 'visit', updated: 5, atVisit: 8, stops: 'GHIJ',
      home: { time: '09:50 AM', addr: '245 Park Ave S, New York, NY 10003, USA' },
      visits: [visit('Anand Kumar', 'Order Delivery', '09:55 AM', 10, 'done'),
               visit('Priya Retail Co', 'Shop Delivery', '10:22 AM', 10, 'active'),
               visit('Green Organics', 'Gate Approval', '11:00 AM', 15, 'pending')] },
    { id: 'karthik', name: 'Karthik Subramanian', group: 'visit', updated: 0, atVisit: 10, stops: 'AKLF',
      home: { time: '09:30 AM', addr: '401 Broadway, New York, NY 10013, USA' },
      visits: [visit('Metro Distributors', 'Shop Delivery', '09:50 AM', 10, 'done'),
               visit('Sun Electronics', 'Order Approval', '10:20 AM', 20, 'active'),
               visit('Prime Auto Parts', 'Order Delivery', '11:00 AM', 10, 'pending')] },
    { id: 'arjun', name: 'Arjun Mehta', group: 'travelling', updated: 0, along: 0.85, stops: 'FJIH',
      home: { time: '10:23 AM', addr: '721 Broadway, New York, NY 10003, USA' },
      visits: [visit('Harbour Textiles', 'Order Delivery', '10:36 AM', 10, 'pending'),
               visit('Raj & Sons', 'Shop Delivery', '10:55 AM', 10, 'pending'),
               visit('Pacific Imports', 'Order Approval', '11:15 AM', 20, 'pending')] },
    { id: 'devon', name: 'Devon Lane', group: 'travelling', updated: 18, noLive: true, along: 0.85, stops: 'FJGH',
      home: { time: '09:50 AM', addr: '98 Spring St, New York, NY 10012, USA' },
      visits: [visit('Anitha Reddy', 'Gate Approval', '10:11 AM', 15, 'done'),
               visit('Vikram Joshi', 'Order Delivery', '10:45 AM', 10, 'pending'),
               visit('Meena Sharma', 'Shop Delivery', '11:20 AM', 10, 'pending')] },
    { id: 'sneha', name: 'Sneha Kulkarni', group: 'idle', idleFor: 20, stops: 'AEF',
      home: { time: '09:40 AM', addr: '350 5th Ave, New York, NY 10118, USA' },
      visits: [visit('City Pharma', 'Gate Approval', '09:55 AM', 15, 'done'),
               visit('Sunrise Traders', 'Order Delivery', '11:15 AM', 10, 'pending')] },
    { id: 'rahul', name: 'Rahul Nair', group: 'completed', endedAt: '09:45 AM', stops: 'ADEC',
      home: { time: '08:15 AM', addr: '200 Park Ave, New York, NY 10166, USA' },
      visits: [visit('Ramesh Iyer', 'Order Delivery', '08:30 AM', 10, 'done'),
               visit('Kavitha Menon', 'Order Approval', '09:00 AM', 20, 'done'),
               visit('Suresh Patil', 'Shop Delivery', '09:30 AM', 10, 'done')] },
    ...[['Cameron Williamson', '10:45 AM', 4], ['Annette Black', '11:00 AM', 2], ['Cody Fisher', '11:15 AM', 4],
        ['Jenny Wilson', '11:30 AM', 3], ['Kathryn Murphy', '12:00 PM', 2], ['Meera Iyer', '12:30 PM', 4],
        ['Rohan Desai', '01:00 PM', 2], ['Savannah Nguyen', '02:00 PM', 6]]
      .map(([name, startsAt, planned]) => ({ id: name.split(' ')[0].toLowerCase(), name, group: 'notStarted', startsAt, planned })),
  ];
  const byId = id => REPS.find(r => r.id === id);
  const canOpen = r => r.group !== 'notStarted';

  /* The same colour per rep as the Beat list gives them */
  const AVATAR_COLOURS = ['#6865f1', '#12aa67', '#d48714', '#3359db', '#e5484d', '#0e9aa7', '#9b51e0'];
  const avatarColour = name => AVATAR_COLOURS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLOURS.length];
  const initials = name => name.split(' ').map(w => w[0]).join('').slice(0, 2);
  const avatarHtml = r => `<span class="lt-avatar" style="background:${avatarColour(r.name)}" aria-hidden="true">${escape(initials(r.name))}</span>`;

  /* ── Clock and durations ───────────────────────────── */
  function toMinutes(clock) {
    const [, h, m, half] = clock.match(/(\d+):(\d+) (AM|PM)/);
    return (Number(h) % 12 + (half === 'PM' ? 12 : 0)) * 60 + Number(m);
  }
  function toClock(mins) {
    const h = Math.floor(mins / 60) % 24;
    return `${String(h % 12 || 12).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  }
  const span = mins => {
    const h = Math.floor(mins / 60), m = mins % 60;
    if (!h) return t('common.elapsed.minutes', { m });
    return m ? t('common.elapsed.hoursMinutes', { h, m }) : t('common.elapsed.hours', { h });
  };

  /* ── Routes ────────────────────────────────────────── */
  const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const lengthOf = pts => pts.reduce((n, p, i) => (i ? n + gap(pts[i - 1], p) : 0), 0);

  /* Along the streets, either way round */
  function legPoints(a, b) {
    const routes = window.BEAT_ROUTES || {};
    const back = routes[`${b}>${a}`];
    return routes[`${a}>${b}`] || (back ? back.slice().reverse() : [a, b]);
  }

  /* The part of a polyline between two distances along it */
  function cut(pts, from, to) {
    const at = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const out = [];
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = gap(a, b) || 1e-6;
      if (run + len >= from && run <= to) {
        if (!out.length) out.push(at(a, b, Math.max(0, (from - run) / len)));
        out.push(at(a, b, Math.min(1, (to - run) / len)));
      }
      run += len;
    }
    return out;
  }
  const pointAlong = (pts, k) => cut(pts, 0, lengthOf(pts) * k).pop();

  /* What each rep's day comes to, from the route and the visits */
  REPS.filter(canOpen).forEach(r => {
    r.points = [...r.stops].map(s => SPOT[s]);
    r.legs = r.visits.map((v, i) => {
      const pts = legPoints(r.points[i], r.points[i + 1]);
      const km = Math.round(lengthOf(pts) * 0.05) / 10;
      return { pts, km, mins: Math.max(3, Math.round(km * 4 + 2)) };
    });
    r.planned = r.visits.length;
    r.done = r.visits.filter(v => v.status === 'done').length;
    /* How far the rep has got: the visit they are at, or last finished */
    r.upto = r.visits.reduce((n, v, i) => (v.status === 'pending' ? n : i), -1);

    const sum = { travel: 0, visit: 0, idle: r.idleFor || 0, km: 0 };
    let clock = toMinutes(r.home.time);
    r.visits.slice(0, r.upto + 1).forEach((v, i) => {
      const leg = r.legs[i], start = toMinutes(v.start);
      const wait = start - clock - leg.mins;
      if (wait > IDLE_MIN) { sum.idle += wait; leg.idle = wait; }   /* a stop on the way */
      sum.travel += leg.mins;
      sum.km += leg.km;
      sum.visit += v.status === 'active' ? r.atVisit : v.mins;
      clock = start + v.mins;
    });
    if (r.group === 'travelling') {
      r.road = r.legs[r.upto + 1];
      sum.travel += Math.round(r.road.mins * r.along);
      sum.km += r.road.km * r.along;
    }
    r.sum = sum;
    r.at = r.group === 'completed' ? null
      : r.road ? pointAlong(r.road.pts, r.along) : r.points[r.upto + 1];
  });

  const statusLine = r => {
    if (r.group === 'notStarted') return t('liveTracking.rep.startsAt', { time: r.startsAt });
    if (r.group === 'completed') return t('liveTracking.rep.endedAt', { time: r.endedAt });
    if (r.group === 'idle') return t('liveTracking.rep.idleFor', { duration: span(r.idleFor) });
    return r.updated ? t('liveTracking.rep.updatedAgo', { duration: span(r.updated) }) : t('liveTracking.rep.updatedNow');
  };

  /* ── State ─────────────────────────────────────────── */
  const ui = {
    rep: null,              /* the rep whose Beat Details are open */
    stop: null,             /* 'home' or a visit's index, picked in the details */
    closed: new Set(['notStarted', 'completed']),
    shown: {},              /* group → how many reps, once past PAGE */
    query: '',
  };

  /* ── All Reps ──────────────────────────────────────── */
  function metricHtml(icon, label, value) {
    return `<span class="lt-metric" data-tip="${escape(label)}"><i class="ti ti-${icon}" aria-hidden="true"></i><span class="lt-sr">${escape(label)}: </span>${escape(value)}</span>`;
  }

  function metricsHtml(r) {
    const visits = metricHtml('circle-check', t('liveTracking.metric.visits'),
      t('liveTracking.metric.visitsValue', { done: r.done || 0, total: r.planned }));
    if (!canOpen(r)) return `<span class="lt-metrics">${visits}</span>`;
    return `
      <span class="lt-metrics">
        ${metricHtml('car', t('liveTracking.metric.travel'), span(r.sum.travel))}
        ${metricHtml('map-pin-check', t('liveTracking.metric.visitTime'), span(r.sum.visit))}
        ${metricHtml('clock-pause', t('liveTracking.metric.idle'), span(r.sum.idle))}
      </span>
      <span class="lt-metrics">
        ${metricHtml('route', t('liveTracking.metric.distance'), t('common.distance.km', { km: r.sum.km.toFixed(1) }))}
        ${visits}
      </span>`;
  }

  const noLiveHtml = r => (r.noLive
    ? `<span class="lt-nolive"><i class="ti ti-map-pin-off" aria-hidden="true"></i><span>${escape(t('liveTracking.rep.noLive'))}</span></span>` : '');

  function repHtml(r) {
    const open = canOpen(r);
    return `
      <li class="lt-rep ${open ? 'can-open' : ''}" data-rep="${r.id}" ${open ? 'role="button" tabindex="0"' : ''}>
        <span class="lt-ring ${r.group} ${r.noLive ? 'nolive' : ''}">${avatarHtml(r)}</span>
        <span class="lt-rep-text">
          <span class="lt-rep-name">${escape(r.name)}</span>
          <span class="lt-rep-sub">${escape(statusLine(r))}</span>
          ${noLiveHtml(r)}
          ${metricsHtml(r)}
        </span>
      </li>`;
  }

  /* Searching looks at the names and at the groups' own names ("idle"),
     opens every group with a match and drops the ones without */
  function renderList() {
    const q = ui.query.trim().toLowerCase();
    const html = GROUPS.map(g => {
      const all = REPS.filter(r => r.group === g.key).sort((a, b) => a.name.localeCompare(b.name));
      const reps = !q || g.label.toLowerCase().includes(q) ? all : all.filter(r => r.name.toLowerCase().includes(q));
      if (q && !reps.length) return '';
      const open = q ? true : !ui.closed.has(g.key);
      const count = q ? reps.length : ui.shown[g.key] || PAGE;
      return `
        <section class="lt-group ${open ? 'open' : ''}">
          <h2 class="lt-group-h"><button class="lt-group-btn" type="button" data-group="${g.key}" aria-expanded="${open}" ${q ? 'disabled' : ''}>
            <img src="src/day-chevron.svg" alt="" aria-hidden="true" />${escape(t('liveTracking.group.heading', { group: g.label, count: reps.length }))}</button></h2>
          <ul class="lt-reps" ${open ? '' : 'hidden'}>
            ${reps.slice(0, count).map(repHtml).join('') || `<li class="lt-none">${escape(t('liveTracking.group.empty'))}</li>`}
            ${reps.length > count ? `<li><button class="lt-more" type="button" data-more="${g.key}">${escape(t('liveTracking.group.viewMore'))}</button></li>` : ''}
          </ul>
        </section>`;
    }).join('');
    $('lt-list').innerHTML = html || `<p class="lt-empty">${escape(t('liveTracking.search.none', { query: ui.query.trim() }))}</p>`;
    $('lt-search-x').hidden = !ui.query;
  }

  /* ── Beat Details ──────────────────────────────────── */
  const VISIT_TAG = {
    done:    { key: 'beatDetail.visit.tag.completed',  cls: 'approved' },
    active:  { key: 'beatDetail.visit.tag.inProgress', cls: 'pending' },
    pending: { key: 'liveTracking.visit.tag.upcoming', cls: 'lt-tag-upcoming' },
  };

  /* Same rail as Beat Detail's day: blue as far as the rep has got. On the
     road, the blue stops on the leg, at a dot for the rep. */
  function timelineHtml(r) {
    const started = r.upto >= 0 || r.road;
    const rows = [`
      <li class="bd-row bd-place bd-place-home first ${started ? 'reached' : ''} ${ui.stop === 'home' ? 'bd-focus' : ''}" data-stop="home" role="button" tabindex="0">
        <span class="bd-rail"><span class="bd-place-icon"><img src="src/loc-home.svg" alt="" aria-hidden="true" /></span></span>
        <span class="bd-text">
          <span class="bd-place-line"><span class="name">${escape(t('beatDetail.timeline.home'))}</span><span class="at">${escape(t('beatDetail.timeline.at'))}</span><span class="time">${escape(r.home.time)}</span></span>
          <span class="bd-place-addr">${escape(r.home.addr)}</span>
        </span>
      </li>`];
    r.visits.forEach((v, i) => {
      const leg = r.legs[i], reached = i <= r.upto, live = leg === r.road;
      const last = i === r.visits.length - 1;
      const tag = VISIT_TAG[v.status];
      const drive = t('liveTracking.leg.drive', { duration: span(leg.mins), km: leg.km });
      rows.push(`
        <li class="bd-row bd-leg ${reached ? 'reached' : ''} ${live ? `lt-leg-live ${r.noLive ? 'nolive' : ''}` : ''}">
          <span class="bd-leg-rule"></span>
          <img class="bd-leg-car" src="src/car.svg" alt="" aria-hidden="true" />
          <span class="bd-leg-text ${reached ? 'actual' : ''}">${escape(reached ? drive : t('beatDetail.timeline.legEstimate', { drive }))}</span>
        </li>
        <li class="bd-row bd-visit ${reached ? 'reached' : ''} ${i === r.upto && !last ? 'bd-current' : ''} ${last ? 'last' : ''} ${ui.stop === i ? 'bd-focus' : ''}" data-stop="${i}" role="button" tabindex="0">
          <span class="bd-rail ${v.status === 'active' ? 'bd-pulsing' : ''}"><span class="bp-visit-num ${v.status}">${i + 1}</span></span>
          <span class="bd-text">
            <span class="bd-visit-head">
              <span class="bd-visit-name"><span class="vname">${escape(v.name)}</span></span>
              <span class="bp-visit-tag ${tag.cls}">${escape(t(tag.key))}</span>
            </span>
            <span class="bd-visit-meta bd-visit-when"><span class="vtime">${escape(t('liveTracking.visit.time', { from: v.start, to: toClock(toMinutes(v.start) + v.mins) }))}</span><span class="dot">•</span><span class="vtype">${escape(v.type)}</span></span>
          </span>
        </li>`);
    });
    return `<ol class="bd-timeline">${rows.join('')}</ol>`;
  }

  function renderDetail() {
    const r = ui.rep;
    $('lt-detail').hidden = !r;
    if (!r) { $('lt-detail').innerHTML = ''; return; }
    const body = $('lt-detail').querySelector('.lt-scroll');
    const keep = body && body.dataset.rep === r.id ? body.scrollTop : 0;
    $('lt-detail').innerHTML = `
      <header class="lt-detail-head">
        <button class="lt-icon-btn" type="button" data-act="back" aria-label="${escape(t('liveTracking.detail.back'))}" data-tip="${escape(t('liveTracking.detail.back'))}"><i class="ti ti-arrow-left" aria-hidden="true"></i></button>
        <div class="lt-detail-title">
          <h2 id="lt-detail-title">${escape(t('liveTracking.detail.title', { name: r.name }))}</h2>
          <a class="lt-link" href="beat-detail.html" target="_blank" rel="noopener">${escape(t('liveTracking.detail.viewBeat'))} <i class="ti ti-external-link" aria-hidden="true"></i></a>
        </div>
        <button class="lt-icon-btn" type="button" data-act="close" aria-label="${escape(t('liveTracking.detail.close'))}" data-tip="${escape(t('liveTracking.detail.close'))}"><i class="ti ti-x" aria-hidden="true"></i></button>
      </header>
      <div class="lt-scroll bd-day lt-day" data-rep="${r.id}">
        ${noLiveHtml(r)}
        <h3 class="lt-visits-h">${escape(t('beatDetail.visits.title'))}</h3>
        <p class="lt-date"><b>${escape(t('beatDetail.day.label', { n: 1 }))}</b><span class="dot">•</span>${DATE}</p>
        ${timelineHtml(r)}
      </div>`;
    $('lt-detail').querySelector('.lt-scroll').scrollTop = keep;
  }

  /* ── Map: view ─────────────────────────────────────── */
  const map = $('lt-map'), img = $('lt-img');
  /* Where the street image lies in the world — as in beat-detail.js */
  const PX = 0.375;
  const IMG = { x: -1450 * PX, y: -290 * PX, w: 5992 * PX, h: 2670 * PX };
  const MAX_SCALE = 2.4;
  const PIN_ROOM = 76;                    /* a rep pin's height, kept in view */
  const view = { s: 1, x: 0, y: 0 };      /* screen = world × s + (x, y) */
  let moved = false;                      /* the viewer has panned or zoomed */
  let anim = 0;

  img.onload = () => map.classList.remove('lt-loading');
  img.onerror = () => map.classList.remove('lt-loading');
  img.src = 'src/maps/beat-map.webp';

  const minScale = () => Math.max(map.clientWidth / IMG.w, map.clientHeight / IMG.h);

  /* The image always covers the whole box */
  function clamp(v) {
    const s = Math.min(MAX_SCALE, Math.max(minScale(), v.s));
    const keep = (p, size, at, len) => Math.min(-at * s, Math.max(size - (at + len) * s, p));
    return { s, x: keep(v.x, map.clientWidth, IMG.x, IMG.w), y: keep(v.y, map.clientHeight, IMG.y, IMG.h) };
  }

  /* The part of the map no panel covers */
  function freeBox() {
    const w = map.clientWidth, h = map.clientHeight;
    const panel = [$('lt-detail'), $('lt-list-panel')].find(p => !p.hidden);
    const left = panel ? panel.offsetLeft + panel.offsetWidth : 0;
    return { left: w - left > 320 ? left : 0, w, h };
  }

  /* Centre these world points in the free part, as close in as they fit */
  function viewFor(points, maxScale) {
    const box = freeBox(), pad = 48;
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = box.w - box.left - pad * 2, h = box.h - pad * 2 - PIN_ROOM;
    const s = Math.max(minScale(), Math.min(maxScale, w / Math.max(1, x1 - x0), h / Math.max(1, y1 - y0)));
    return clamp({ s, x: (box.left + box.w) / 2 - (x0 + x1) / 2 * s, y: (box.h + PIN_ROOM) / 2 - (y0 + y1) / 2 * s });
  }

  function applyView() {
    const { s, x, y } = view;
    img.style.transform = `translate(${IMG.x * s + x}px, ${IMG.y * s + y}px) scale(${s})`;
    $('lt-routes').setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
    map.querySelectorAll('[data-x]').forEach(placePin);
    $('lt-zoom-in').disabled = s >= MAX_SCALE - 1e-3;
    $('lt-zoom-out').disabled = s <= minScale() + 1e-3;
  }
  function placePin(el) {
    el.style.transform = `translate(${el.dataset.x * view.s + view.x}px, ${el.dataset.y * view.s + view.y}px)`;
  }

  function glideTo(to) {
    cancelAnimationFrame(anim);
    const from = { ...view }, t0 = performance.now();
    const step = now => {
      const k = still ? 1 : Math.min(1, (now - t0) / 450);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      ['s', 'x', 'y'].forEach(p => { view[p] = from[p] + (to[p] - from[p]) * e; });
      applyView();
      if (k < 1) anim = requestAnimationFrame(step);
    };
    step(t0);
    if (!still) anim = requestAnimationFrame(step);
  }

  /* What the map is about: the open rep's whole route, or every rep */
  function homeView() {
    const r = ui.rep;
    return r ? viewFor(r.legs.flatMap(l => l.pts), 1.8)
             : viewFor(REPS.filter(q => q.at).map(q => q.at), 1.6);
  }
  function showHome() { moved = false; glideTo(homeView()); }

  function zoomAt(factor, cx, cy, glide) {
    const s = Math.min(MAX_SCALE, Math.max(minScale(), view.s * factor)), k = s / view.s;
    const to = clamp({ s, x: cx - (cx - view.x) * k, y: cy - (cy - view.y) * k });
    moved = true;
    if (glide) glideTo(to);
    else { cancelAnimationFrame(anim); Object.assign(view, to); applyView(); }
  }

  /* ── Map: routes and pins ──────────────────────────── */
  const BLUE = '#5464f2', GREY = '#979faf';        /* Beat Detail's ahead / driven */
  const line = (pts, colour, opacity = 1) =>
    `<polyline points="${pts.map(p => p.join()).join(' ')}" stroke="${colour}" stroke-width="4" opacity="${opacity}"/>`;

  function renderRoutes() {
    const r = ui.rep;
    if (r) {
      const drivenTo = r.road ? lengthOf(r.road.pts) * r.along : 0;
      const driven = r.legs.slice(0, r.upto + 1).map(l => l.pts);
      const ahead = r.legs.slice(r.upto + (r.road ? 2 : 1)).map(l => l.pts);
      if (r.road) {
        driven.push(cut(r.road.pts, 0, drivenTo));
        ahead.unshift(cut(r.road.pts, drivenTo, Infinity));
      }
      $('lt-routes').innerHTML = driven.map(p => line(p, GREY)).join('') + ahead.map(p => line(p, BLUE)).join('');
      return;
    }
    /* No rep open: a fading tail on the road behind each one travelling */
    $('lt-routes').innerHTML = REPS.filter(q => q.road).map(q => {
      const end = lengthOf(q.road.pts) * q.along, tail = 90, parts = 6;
      return Array.from({ length: parts }, (_, i) =>
        line(cut(q.road.pts, Math.max(0, end - tail + tail * i / parts), end - tail + tail * (i + 1) / parts), BLUE, (i + 1) / parts * 0.9)).join('');
    }).join('');
  }

  const PIN = 'M24 12.2857C24 21.1429 13.1163 34.2857 12 34.2857C10.8837 34.2857 0 20.8571 0 12.2857C0 5.5005 5.37258 0 12 0C18.6274 0 24 5.5005 24 12.2857Z';
  const at = p => `data-x="${p[0]}" data-y="${p[1]}"`;

  /* Beat Detail's markers: a numbered pin ahead, a green tick once done,
     a ring for Home. The stop the rep is standing on is a small disc, so
     the rep's own pin can stand over it. */
  function renderStops() {
    const r = ui.rep;
    if (!r) { $('lt-stops').innerHTML = ''; return; }
    const visits = r.visits.map((v, i) => {
      const done = v.status === 'done';
      const here = r.at && !r.road && i === r.upto;
      const label = escape(v.name);
      const cls = `lt-stop ${v.status} ${here ? 'here' : ''} ${ui.stop === i ? 'picked' : ''}`;
      const face = done ? '<i class="ti ti-check" aria-hidden="true"></i>' : i + 1;
      return `<button class="${cls}" type="button" ${at(r.points[i + 1])} data-stop="${i}" aria-label="${label}" data-tip="${label}">
          <span class="lt-stop-body">${here ? '' : `<svg width="24" height="35" viewBox="-2 -2 28 39" aria-hidden="true"><path d="${PIN}"/></svg>`}<span class="lt-stop-face">${face}</span></span></button>`;
    });
    const idles = r.legs.filter(l => l.idle).map(l => {
      const tip = escape(t('liveTracking.rep.idleFor', { duration: span(l.idle) }));
      return `<span class="lt-idle-stop" ${at(pointAlong(l.pts, 0.55))} role="img" aria-label="${tip}" data-tip="${tip}"><i class="ti ti-clock-pause" aria-hidden="true"></i></span>`;
    });
    const home = escape(t('beatDetail.timeline.home'));
    $('lt-stops').innerHTML = `<span class="lt-home" ${at(r.points[0])} role="img" aria-label="${home}" data-tip="${home}"></span>${visits.join('')}${idles.join('')}`;
    $('lt-stops').querySelectorAll('[data-x]').forEach(placePin);
  }

  function renderReps() {
    $('lt-reps').innerHTML = REPS.filter(r => r.at).map(r => {
      const label = t('liveTracking.map.pin.ariaLabel', { name: r.name, status: GROUPS.find(g => g.key === r.group).label });
      return `
        <button class="lt-pin ${r.group} ${r.noLive ? 'nolive' : ''}" type="button" data-rep="${r.id}" ${at(r.at)}
                aria-label="${escape(label)}" data-tip="${escape(r.name)}">
          ${r.road && !r.noLive ? '<span class="lt-pulse"></span>' : ''}
          <span class="lt-pin-dot"></span>
          <span class="lt-pin-head">${avatarHtml(r)}</span>
        </button>`;
    }).join('');
  }
  function markPicked() {
    $('lt-reps').classList.toggle('has-picked', Boolean(ui.rep));
    $('lt-reps').querySelectorAll('.lt-pin').forEach(el => el.classList.toggle('picked', Boolean(ui.rep) && el.dataset.rep === ui.rep.id));
  }

  /* ── Moving between the views ──────────────────────── */
  function setList(open) {
    $('lt-list-panel').hidden = !open;
    $('lt-all').setAttribute('aria-expanded', String(open));
    if (!open) setSearch(false);
  }
  function setSearch(open) {
    $('lt-search').hidden = !open;
    $('lt-search-btn').setAttribute('aria-expanded', String(open));
    if (!open && ui.query) { ui.query = ''; $('lt-search-in').value = ''; renderList(); }
  }

  function openRep(id) {
    const r = byId(id);
    if (!r || !canOpen(r)) return;
    ui.rep = r; ui.stop = null;
    hideTip();
    setList(false);
    renderDetail(); renderRoutes(); renderStops(); markPicked();
    showHome();
    $('lt-detail').querySelector('[data-act="back"]').focus({ preventScroll: true });
  }

  /* Back returns to All Reps; close leaves just the map */
  function closeRep(toList) {
    const id = ui.rep.id;
    ui.rep = null; ui.stop = null;
    hideTip();
    setList(toList);
    renderDetail(); renderRoutes(); renderStops(); markPicked();
    showHome();
    const row = toList && $('lt-list').querySelector(`[data-rep="${id}"]`);
    (row && row.offsetParent ? row : $('lt-all')).focus();
  }

  function pickStop(stop) {
    const r = ui.rep;
    ui.stop = stop;
    renderDetail(); renderStops();
    const row = $('lt-detail').querySelector(`[data-stop="${stop}"]`);
    row.scrollIntoView({ block: 'nearest' });
    row.focus({ preventScroll: true });
    moved = true;
    glideTo(viewFor([stop === 'home' ? r.points[0] : r.points[stop + 1]], Math.max(1.8, view.s)));
  }
  const stopOf = el => (el.dataset.stop === 'home' ? 'home' : Number(el.dataset.stop));

  /* ── Events ────────────────────────────────────────── */
  $('lt-all').addEventListener('click', () => setList($('lt-list-panel').hidden));
  $('lt-search-btn').addEventListener('click', () => {
    const open = $('lt-search').hidden;
    if (open) setList(true);
    setSearch(open);
    if (open) $('lt-search-in').focus();
  });
  $('lt-search-in').addEventListener('input', e => { ui.query = e.target.value; renderList(); $('lt-list').scrollTop = 0; });
  $('lt-search-in').addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); setSearch(false); $('lt-search-btn').focus(); }
  });
  $('lt-search-x').addEventListener('click', () => {
    ui.query = ''; $('lt-search-in').value = '';
    renderList();
    $('lt-search-in').focus();
  });

  $('lt-list').addEventListener('click', e => {
    const group = e.target.closest('[data-group]'), more = e.target.closest('[data-more]'), rep = e.target.closest('[data-rep]');
    if (group) {
      const key = group.dataset.group;
      if (!ui.closed.delete(key)) ui.closed.add(key);
      renderList();
      $('lt-list').querySelector(`[data-group="${key}"]`).focus({ preventScroll: true });
    } else if (more) {
      const key = more.dataset.more;
      ui.shown[key] = (ui.shown[key] || PAGE) + PAGE;
      renderList();
    } else if (rep) openRep(rep.dataset.rep);
  });

  $('lt-detail').addEventListener('click', e => {
    const act = e.target.closest('[data-act]'), stop = e.target.closest('[data-stop]');
    if (act) closeRep(act.dataset.act === 'back');
    else if (stop) pickStop(stopOf(stop));
  });

  /* Rows that act as buttons answer to the keys a button does */
  $('lt-page').addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('li[role="button"]')) { e.preventDefault(); e.target.click(); }
    if (e.key !== 'Escape') return;
    if (!$('lt-list-panel').hidden) { setList(false); $('lt-all').focus(); }
    else if (ui.rep) closeRep(true);
  });

  $('lt-locate').addEventListener('click', showHome);
  const middle = () => { const b = freeBox(); return [(b.left + b.w) / 2, b.h / 2]; };
  $('lt-zoom-in').addEventListener('click', () => zoomAt(1.35, ...middle(), true));
  $('lt-zoom-out').addEventListener('click', () => zoomAt(1 / 1.35, ...middle(), true));

  /* The map fills the page, so the wheel zooms it outright */
  map.addEventListener('wheel', e => {
    e.preventDefault();
    const r = map.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  /* Drag to pan. Under 3px of travel it is still a click on a pin. */
  let drag = null, dragged = false;
  map.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { id: e.pointerId, px: e.clientX, py: e.clientY, x: view.x, y: view.y };
    dragged = false;
  });
  map.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
    if (!dragged) {
      if (Math.hypot(dx, dy) < 3) return;
      dragged = moved = true;
      cancelAnimationFrame(anim);
      map.setPointerCapture(e.pointerId);
      map.classList.add('dragging');
      hideTip();
    }
    Object.assign(view, clamp({ s: view.s, x: drag.x + dx, y: drag.y + dy }));
    applyView();
  });
  const endDrag = () => { drag = null; map.classList.remove('dragging'); };
  map.addEventListener('pointerup', endDrag);
  map.addEventListener('pointercancel', endDrag);
  map.addEventListener('click', e => {
    if (dragged) return;
    const pin = e.target.closest('.lt-pin'), stop = e.target.closest('.lt-stop');
    if (pin) openRep(pin.dataset.rep);
    else if (stop) pickStop(stopOf(stop));
  });

  /* ── Tooltip: the black one from Beat Detail ───────── */
  const tip = document.createElement('div');
  tip.className = 'bd-trunc-tip bd-tip-dark';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.appendChild(tip);
  function hideTip() { tip.hidden = true; }
  function showTip(e) {
    const el = e.target.closest('[data-tip]');
    if (!el || drag) { hideTip(); return; }
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    const r = (el.querySelector('.lt-pin-head, .lt-stop-body') || el).getBoundingClientRect();
    const top = r.top - tip.offsetHeight - 6;
    tip.style.left = `${Math.min(Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2), window.innerWidth - tip.offsetWidth - 8)}px`;
    tip.style.top = `${top < 8 ? r.bottom + 6 : top}px`;
  }
  $('lt-page').addEventListener('mouseover', showTip);
  $('lt-page').addEventListener('mouseleave', hideTip);
  $('lt-page').addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) showTip(e); });
  $('lt-page').addEventListener('focusout', hideTip);
  $('lt-page').addEventListener('scroll', hideTip, true);

  /* ── Live movement (prototype) ─────────────────────── */
  /* Travelling reps with a live point drive the middle of their leg over
     half a minute, then hold where the sample data has them */
  function startDriving() {
    const drivers = REPS.filter(r => r.road && !r.noLive);
    if (still || !drivers.length) return;
    const DRIVE_MS = 30000, t0 = performance.now();
    const ends = drivers.map(r => r.along);
    const tick = now => {
      const k = Math.min(1, (now - t0) / DRIVE_MS);
      drivers.forEach((r, i) => {
        r.along = ends[i] * (0.5 + 0.5 * k);
        r.at = pointAlong(r.road.pts, r.along);
        const el = $('lt-reps').querySelector(`[data-rep="${r.id}"]`);
        [el.dataset.x, el.dataset.y] = r.at;
        placePin(el);
      });
      renderRoutes();
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ── Start ─────────────────────────────────────────── */
  renderList(); renderReps(); renderRoutes();
  new ResizeObserver(() => {
    cancelAnimationFrame(anim);
    Object.assign(view, moved ? clamp(view) : homeView());
    applyView();
  }).observe(map);
  startDriving();
});
