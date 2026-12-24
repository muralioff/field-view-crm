/* ============================================================
   Beat detail — day by day
   Figma "Detail View" frames (1963:69357, 2055:44041, 3255:124174)

   The beat is not started and ended in one go. The rep logs in each
   morning, starts that day, works its visits, and ends the day. So:

     · every day carries its own status and its own clock
     · only one day can be open for work at a time, and days are worked
       in order — Day 2 cannot start before Day 1 has ended
     · a visit is completed or missed while its day is running
     · ending a day settles whatever is left on it as missed
     · the beat's own status is derived: Upcoming until the first day
       starts, In Progress while any day is running or part-done,
       Completed once the last day ends

   The layout, the day accordion and the visit cards come from
   style-bottom-up.css; only the day-flow pieces are new.

   Every string the page shows is a content key (src/strings.js,
   content/strings.json), read through t(). Nothing renders until the
   strings are in.
   ============================================================ */
Strings.ready.then(() => {

  /* ── Data ──────────────────────────────────────────── */
  /* `drive` is the planned leg out of a stop; `actualDrive` is what it really
     took, and replaces the estimate once the rep has driven it. */
  const HOME   = { title: t('beatDetail.timeline.home'), time: '10:45 AM',
                   drive: '8 min (1.5 km)', actualDrive: '9 min (1.6 km)',
                   addr: '721 Broadway, New York, NY 10003, USA' };
  const OFFICE = { title: t('beatDetail.timeline.office'), addr: '33 3rd Ave, New York, NY 10003, US' };

  /* `pins` are the day's stops on the route map */
  const DAYS = [
    {
      label: 'Day 1', date: '4 May',
      pins: [{ x: 186, y: 314 }, { x: 218, y: 468 }, { x: 286, y: 510 }, { x: 362, y: 562 }],
      visits: [
        { name: 'Alex Newman Visit',  module: 'Contacts',
          address: '533 Broadway, New York, NY 10105, USA', type: 'Order Delivery',  time: '10:53 AM to 11:03 AM', drive: '20 min (2.5 km)',
          actual: '10:55 AM to 11:06 AM', actualDrive: '22 min (2.6 km)' },
        { name: 'Jordan Smith Visit', module: 'Contacts',
          address: '512 Broadway, New York, NY 10004, USA', type: 'Gate Approval',   time: '11:30 AM to 11:45 AM', drive: '12 min (1.2 km)',
          actual: '11:33 AM to 11:49 AM', actualDrive: '14 min (1.3 km)' },
        { name: 'Taylor Smith Visit', module: 'Leads',
          address: '19 Washington Square N, New York, NY 10011, USA',    type: 'Shop Delivery',   time: '11:57 AM to 12:07 PM', drive: '15 min (2.5 km)',
          actual: '12:02 PM to 12:14 PM', actualDrive: '17 min (2.6 km)' },
        { name: 'Morgan Kite Visit',  module: 'Deals',
          address: '371 7th Ave, New York, NY 10001, USA',    type: 'Order Approval',  time: '12:22 PM to 12:32 PM', drive: '20 min (3.2 km)',
          actual: '12:31 PM to 12:44 PM', actualDrive: '21 min (3.3 km)' },
      ],
    },
    {
      label: 'Day 2', date: '5 May',
      /* Day 2 has visits sharing a building — same latitude and longitude,
         different floors (Address Line 2): two at 89 E 42nd St, three at
         1 Liberty Plaza. Their pins share a point and draw as one stack. */
      pins: [{ x: 392, y: 256 }, { x: 434, y: 210 }, { x: 434, y: 210 }, { x: 564, y: 194 },
             { x: 662, y: 334 }, { x: 662, y: 334 }, { x: 662, y: 334 }],
      visits: [
        { name: 'Priya Raman Visit',  module: 'Contacts', lat: 40.748441, lng: -73.985664,
          address: '350 5th Ave, New York, NY 10118, USA', type: 'Order Delivery', time: '10:15 AM to 10:30 AM', drive: '18 min (2.2 km)',
          actual: '10:18 AM to 10:34 AM', actualDrive: '19 min (2.3 km)' },
        { name: 'Vikram Shah Visit',  module: 'Accounts', lat: 40.751930, lng: -73.977450,
          address: '89 E 42nd St, Floor 1, New York, NY 10017, USA', type: 'Stock Check', time: '11:00 AM to 11:20 AM', drive: '0 min (0 km)',
          actual: '11:04 AM to 11:26 AM', actualDrive: '0 min (0 km)' },
        { name: 'Ananya Rao Visit',   module: 'Contacts', lat: 40.751930, lng: -73.977450,
          address: '89 E 42nd St, Floor 3, New York, NY 10017, USA', type: 'Order Approval', time: '11:25 AM to 11:40 AM', drive: '14 min (1.8 km)',
          actual: '11:29 AM to 11:46 AM', actualDrive: '15 min (1.9 km)' },
        { name: 'Nisha Kumar Visit',  module: 'Leads',    lat: 40.706480, lng: -74.009150,
          address: '11 Wall St, New York, NY 10005, USA',    type: 'Shop Delivery',  time: '12:00 PM to 12:15 PM', drive: '16 min (2.1 km)',
          actual: '12:03 PM to 12:20 PM', actualDrive: '17 min (2.2 km)' },
        { name: 'Rohan Mehta Visit',  module: 'Leads',    lat: 40.709530, lng: -74.010820,
          address: '1 Liberty Plaza, Floor 2, New York, NY 10006, USA', type: 'Order Delivery', time: '12:35 PM to 12:50 PM', drive: '0 min (0 km)',
          actual: '12:38 PM to 12:55 PM', actualDrive: '0 min (0 km)' },
        { name: 'Sara Thomas Visit',  module: 'Deals',    lat: 40.709530, lng: -74.010820,
          address: '1 Liberty Plaza, Floor 5, New York, NY 10006, USA', type: 'Gate Approval', time: '12:55 PM to 1:10 PM', drive: '0 min (0 km)',
          actual: '12:59 PM to 1:15 PM', actualDrive: '0 min (0 km)' },
        { name: 'Daniel Brooks Visit', module: 'Accounts', lat: 40.709530, lng: -74.010820,
          address: '1 Liberty Plaza, Floor 9, New York, NY 10006, USA', type: 'Stock Check', time: '1:15 PM to 1:30 PM', drive: '22 min (3.4 km)',
          actual: '1:19 PM to 1:36 PM', actualDrive: '23 min (3.5 km)' },
      ],
    },
    {
      label: 'Day 3', date: '6 May',
      pins: [{ x: 530, y: 370 }, { x: 616, y: 480 }],
      visits: [
        { name: 'Arun Menon Visit',   module: 'Deals',
          address: '200 Park Ave, New York, NY 10166, USA',    type: 'Order Approval', time: '10:30 AM to 10:50 AM', drive: '16 min (2.1 km)',
          actual: '10:34 AM to 10:56 AM', actualDrive: '18 min (2.2 km)' },
        { name: 'Divya Nair Visit',   module: 'Contacts',
          address: '30 Rockefeller Plaza, New York, NY 10112, USA', type: 'Gate Approval',  time: '11:25 AM to 11:40 AM', drive: '19 min (2.7 km)',
          actual: '11:29 AM to 11:46 AM', actualDrive: '20 min (2.8 km)' },
      ],
    },
  ];

  /* What the rep spent on this beat, by day — { name, category, day, amount }.
     Empty for now, so Expenses shows its empty state and the summary's
     Total Expenses reads "—". */
  const EXPENSES = [];

  /* Files left on the beat — { file, size, by, on }. Empty for now, so
     Attachments shows "No Attachment". */
  const ATTACHMENTS = [];

  /* The business card shown on hovering a visit's name (Figma 6444:572006).
     Visits come from different modules, so each module brings the five
     fields the CRM card would show for it; `phone: true` marks a number
     that carries the call icon. The second header line is the record's
     company or account. */
  const CARD_FIELDS = {
    Contacts: [['contactOwner', 'owner'], ['email', 'email'], ['phone', 'phone', true],
               ['mobile', 'mobile', true], ['preferredCommunication', 'pref']],
    Leads:    [['leadOwner', 'owner'], ['email', 'email'], ['phone', 'phone', true],
               ['mobile', 'mobile', true], ['leadStatus', 'status']],
    Accounts: [['accountOwner', 'owner'], ['website', 'website'], ['phone', 'phone', true],
               ['accountType', 'accType'], ['industry', 'industry']],
    Deals:    [['dealOwner', 'owner'], ['contactName', 'contact'], ['amount', 'amount'],
               ['stage', 'stage'], ['closingDate', 'closing']],
  };

  const CARDS = {
    'Alex Newman Visit':  { owner: 'Cameron Williamson', sub: 'Royal Inc.', email: 'alexnewman@royalinc.com', phone: '044 58163540', mobile: '981113617', pref: 'Phone' },
    'Jordan Smith Visit': { owner: 'Olivia Bennett', sub: 'Hudson Retail', email: 'jordan.smith@hudsonretail.com', phone: '212 555 0147', mobile: '917 555 0182', pref: 'Email' },
    'Taylor Smith Visit': { owner: 'Ethan Brooks', sub: 'Greenleaf Grocers', email: 'taylor@greenleafgrocers.com', phone: '212 555 0193', mobile: '646 555 0121', status: 'Contacted' },
    'Morgan Kite Visit':  { owner: 'Sophia Turner', sub: 'Kite Distributors', contact: 'Morgan Kite', amount: '$12,400.00', stage: 'Negotiation', closing: 'May 20, 2026' },
    'Priya Raman Visit':  { owner: 'Liam Carter', sub: 'Empire Foods', email: 'priya.raman@empirefoods.com', phone: '212 555 0164', mobile: '917 555 0139', pref: 'Phone' },
    'Vikram Shah Visit':  { owner: 'Ava Mitchell', sub: 'New York', website: 'www.shahwholesale.com', phone: '212 555 0108', accType: 'Distributor', industry: 'Wholesale' },
    'Nisha Kumar Visit':  { owner: 'Noah Parker', sub: 'Wall St Mart', email: 'nisha@wallstmart.com', phone: '212 555 0175', mobile: '646 555 0156', status: 'Qualified' },
    'Arun Menon Visit':   { owner: 'Emma Collins', sub: 'Park Avenue Stores', contact: 'Arun Menon', amount: '$8,750.00', stage: 'Proposal', closing: 'May 28, 2026' },
    'Divya Nair Visit':   { owner: 'Lucas Reed', sub: 'Plaza Pharmacy', email: 'divya.nair@plazapharmacy.com', phone: '212 555 0130', mobile: '917 555 0117', pref: 'Email' },
  };

  /* The visit's ⋯ menu, by visit state (docs/beat-detail-view-spec.md §5.1).
     The destructive Cancel Visit comes last. Revise Visit is added to a
     missed visit only when its day can be revised (visitMenuHtml). Edit opens on every
     visit; how much it lets change depends on the visit. */
  const VISIT_ACTIONS = {
    pending:   ['edit', 'reschedule', 'reassign', 'location', 'cancel'],
    active:    ['forceCheckout', 'edit', 'reschedule', 'reassign', 'location', 'cancel'],
    missed:    ['edit', 'reschedule', 'reassign'],
    cancelled: ['edit', 'reschedule'],
    done:      ['edit'],
  };

  const actionLabel = action => t(`beatDetail.visit.action.${action}`);

  /* Where each record in the Add Visit picker lives, so a visit added there
     shows its address like the planned ones */
  /* The records the Add Visit lookup offers, by module, in the order the
     module menu lists them (Figma 6678:569481) */
  const RECORDS = {
    Leads:    ['Karthik Rao', 'Anita Desai', 'Rohan Mehta', 'Sara Thomas', 'Vivek Nair', 'Lena Park'],
    Contacts: ['Rahul Verma', 'Meera Iyer', 'Daniel Brooks', 'Priya Shah'],
    Deals:    ['Q2 Renewal — Apollo', 'Fleet Upgrade — Northwind', 'Annual Contract — Zenith'],
    Accounts: ['Sunrise Traders', 'Metro Wholesale', 'Harbor Foods', 'Crescent Retail'],
  };

  const RECORD_ADDRESS = {
    'Rahul Verma':         '245 Park Ave S, New York, NY 10003, USA',
    'Meera Iyer':          '60 E 8th St, New York, NY 10003, USA',
    'Sunrise Traders':     '120 Lafayette St, New York, NY 10013, USA',
    'Metro Wholesale':     '401 Broadway, New York, NY 10013, USA',
    'Karthik Rao':         '75 Spring St, New York, NY 10012, USA',
    'Anita Desai':         '1 E 14th St, New York, NY 10003, USA',
    'Q2 Renewal — Apollo': '100 W 33rd St, New York, NY 10001, USA',
  };

  /* status: day 'pending' | 'active' | 'done' | 'missed' (its date passed unstarted)
     · visit 'pending' | 'active' | 'done' | 'missed' */
  DAYS.forEach((day, i) => {
    day.label = t('beatDetail.day.label', { n: i + 1 });
    day.status = 'pending';
    day.startedAt = null;
    day.endedAt = null;
    day.visits.forEach(v => { v.status = 'pending'; });
  });

  /* ── Simulated "today" (prototype only) ─────────────── */
  /* The beat runs 4–6 May 2026, so the real clock cannot show the Start
     rules. The header's Simulate picker sets the date, the time, whether
     the rep has a day running on another beat, and who is viewing — and
     every rule below reads the clock from here. */
  const BUSINESS = { start: 9 * 60, end: 19 * 60 };   /* Company Settings: 09:00 AM – 07:00 PM */
  const BEAT_YEAR = 2026, BEAT_MONTH = 'May';
  const SIM = { day: 4, minutes: 10 * 60, viewer: 'owner' };

  /* ── Operating model (prototype switch in the top bar) ── */
  /* Top-down: the manager's plan, worked by the rep. Bottom-up: the rep's
     plan, which the manager approves before it can be worked. Remembered
     for this viewer. */
  const MODEL_KEY = 'bd-model';
  let model = 'top';
  try { model = localStorage.getItem(MODEL_KEY) === 'bottom' ? 'bottom' : 'top'; } catch { /* private mode */ }
  const isBU = () => model === 'bottom';
  /* Bottom-up opens on the manager, the one with something to do first */
  if (model === 'bottom') SIM.viewer = 'manager';
  const isManager = () => SIM.viewer === 'manager';
  const MANAGER = 'Jenny Wilson';
  const REP = 'Cameron Williamson';   /* the beat's owner, who submitted it */
  /* Who the simulator is viewing as — whose bell, whose banner */
  const role = () => (isManager() ? 'manager' : 'rep');
  /* The waiting status's icons (Figma 3080:166192); here because the first
     render can run before the approval section below */
  /* Beat Details' five picked fields (renderDetailsCard); up here because
     render() runs before the rest of the script */
  /* Every load opens in this order: Beat Owner, Created By, Beat Duration,
     Total Planned Visits, Total Planned Distance */
  const DETAIL_DEFAULT = ['beatOwner', 'createdBy', 'beatDuration', 'plannedVisits', 'plannedDistance'];
  let detailSlots = DETAIL_DEFAULT.slice();
  let detailMenuSlot = -1;   /* the slot whose list is open */

  const DD_CARET = '<svg class="bd-dd-caret" width="10" height="5" viewBox="0 0 10 5" aria-hidden="true"><path d="M8.79289 0H1.20711C0.761654 0 0.53857 0.53857 0.853553 0.853553L4.64645 4.64645C4.84171 4.84171 5.15829 4.84171 5.35355 4.64645L9.14645 0.853553C9.46143 0.538571 9.23835 0 8.79289 0Z" fill="currentColor"/></svg>';
  const DD_TICK = '<svg class="bd-dd-tick" width="11" height="9" viewBox="0 0 11 8.38833" fill="none" aria-hidden="true"><path d="M1 4.333L3.769 7L10 1" stroke-width="2" stroke-linecap="round" stroke="currentColor"/></svg>';

  const CLOCK_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.25" stroke="#616E88" stroke-width="1.5"/><path d="M6.99988 8.99997H10.9999C11.2999 8.99997 11.4999 8.79997 11.4999 8.49997C11.4999 8.19997 11.2999 7.99997 10.9999 7.99997H7.99988V4.99997C7.99988 4.69997 7.79988 4.49997 7.49988 4.49997C7.19988 4.49997 6.99988 4.69997 6.99988 4.99997V8.99997Z" fill="#616E88"/></svg>';
  const APPROVAL_ICON = '<svg width="16" height="16" viewBox="0 0 16.0565 16" fill="none" aria-hidden="true"><path d="M10 12.8761L11.7688 14.7523L15.3065 11" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#616E88"/><path d="M7.28571 12H2.47466C1.76783 12 1.2841 11.2867 1.54563 10.63L1.89195 9.76043C2.04345 9.38004 2.41153 9.13043 2.82098 9.13043H3.57143C4.676 9.13043 5.57143 8.235 5.57143 7.13043V4.82609L5.07503 3.99515C4.65196 3.28698 4.42857 2.47746 4.42857 1.65254C4.42857 1.29215 4.72072 1 5.08111 1H9.49032C9.8507 1 10.1429 1.29215 10.1429 1.65254C10.1429 2.47746 9.91947 3.28698 9.4964 3.99515L9 4.82609V7.13043C9 8.235 9.89543 9.13043 11 9.13043H11.8611C12.2131 9.13043 12.5391 9.31544 12.7196 9.61758L13 10.087" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#616E88"/><path d="M2 15H8" stroke-width="1.5" stroke-linecap="round" stroke="#616E88"/></svg>';

  const MAX_VISITS_PER_DAY = 6;     /* Beat Engine · Max Visits per day */

  /* Bottom-up approval. The beat's approval status (phase) is only
     pending (Pending Approval) → approving (the manager reviewing, still
     Pending Approval) → approved, or rejected. During a review each visit
     carries its decision in visit.approval; completing it turns rejected
     ones into status 'rejected', and visits never reviewed count as
     rejected.

     After approval, before the beat starts, the rep changes the beat on
     the Edit Beat page (Edit → create-beat.html?edit=…, Save and Submit);
     there is no Resubmit here. What they send comes back as Pending
     Approval (status 'awaiting') while the beat stays Approved. BU.review runs
     'waiting' → 'reviewing' (the manager's second round, on the awaiting
     visits only) → '' once completed. */
  const SUBMITTED_AT = '7:00 AM';
  const BU = { phase: 'pending', review: '', resubmitRejected: false,
               rejectReason: '', rejectedAt: '', approvedAt: '', notes: [], updatedAt: SUBMITTED_AT };
  /* A review is running: the first approval, or a resubmission's */
  const inReview = () => isBU() && (BU.phase === 'approving' || BU.review === 'reviewing');
  /* The visits that review decides on: all of them the first time, the
     resubmitted ones after */
  const inScope = v => (BU.phase === 'approving' ? v.status === 'pending'
    : BU.review === 'reviewing' ? v.status === 'awaiting' : false);
  const beatStarted = () => DAYS.some(d => d.status !== 'pending');

  /* Off the route: rejected. Such visits stay listed but leave the map,
     the counts and the distance. A rejection made during a review takes
     effect when the approval is completed. Visits waiting on the manager
     (sent again from Edit Beat) stay on the route, in order, so the
     manager approves them where they fall in the day. */
  const offRoute = v => v.status === 'rejected';
  const onRoute = day => day.visits.filter(v => !offRoute(v));

  /* ── Visits at one location ────────────────────────── */
  /* Two visits are at the same location when their latitude and longitude
     match, rounded to 5 decimals (about a metre) — different floors of one
     building, say, told apart by Address Line 2. On the map they draw as
     one stacked pin, which fans out on a click. A visit with no
     coordinates never stacks. */
  const spotKey = v => (v && v.lat != null && v.lng != null
    ? `${Number(v.lat).toFixed(5)},${Number(v.lng).toFixed(5)}` : null);

  /* For one day: each route visit's number, and the stack it belongs to
     ({ key, members } — visit indices in route order) where two or more
     share a spot */
  function routeInfo(d) {
    const no = {}, groups = new Map();
    let n = 0;
    DAYS[d].visits.forEach((v, i) => {
      if (offRoute(v)) return;
      no[i] = ++n;
      const k = spotKey(v);
      if (!k) return;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(i);
    });
    const stackOf = {};
    groups.forEach((members, key) => {
      if (members.length > 1) members.forEach(i => { stackOf[i] = { key, members }; });
    });
    return { no, stackOf };
  }
  const stackFor = (d, v) => routeInfo(d).stackOf[v] || null;

  /* A fanned stack spreads its pins on an arc above the real point, in
     route order, in screen pixels. Each is joined to the point by a
     dashed leader. */
  function fanOffset(k, n) {
    const spread = Math.min(150, 50 * (n - 1)) * Math.PI / 180;
    const a = n === 1 ? 0 : -spread / 2 + spread * k / (n - 1);
    const r = 48 + Math.max(0, n - 3) * 8;
    return { dx: r * Math.sin(a), dy: -r * Math.cos(a) };
  }

  /* Where a visit's pin stands now: its own point, or its place in a
     fanned stack */
  function pinPoint(map, d, v) {
    const p = DAYS[d].pins[v];
    const f = map._fan;
    const k = f && f.day === d ? f.members.indexOf(v) : -1;
    if (k < 0) return p;
    const o = fanOffset(k, f.members.length), t = fanProgress(map);
    return { x: p.x + o.dx * t / map.scale, y: p.y + o.dy * t / map.scale };
  }

  /* Opening and folding a stack glide rather than jump: the pins travel
     out from the shared point, and back into it, over FAN_MS. While it
     folds the fan is kept, so the pins can be drawn on their way in. */
  const FAN_MS = 260;
  function fanProgress(map) {
    if (!map._fan) return 0;
    const a = map._fanAnim;
    if (!a) return 1;
    const t = Math.max(0, Math.min(1, (performance.now() - a.start) / FAN_MS));
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    return a.to ? e : 1 - e;
  }
  /* Open (and not on its way back in) */
  const fanOpen = map => Boolean(map._fan && (!map._fanAnim || map._fanAnim.to === 1));
  function setFan(map, fan) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (fan) {
      if (fanOpen(map) && map._fan.key === fan.key && map._fan.day === fan.day) return;
      map._fan = fan;
      map._fanAnim = reduce ? null : { to: 1, start: performance.now() };
    } else {
      if (!fanOpen(map)) return;
      if (reduce) { map._fan = null; map._fanAnim = null; }
      else map._fanAnim = { to: 0, start: performance.now() };
    }
    map.draw();
  }

  /* A visit drawn inside a folded stack, behind its first pin */
  function hiddenInStack(map, d, v) {
    const st = stackFor(d, v);
    if (!st || st.members[0] === v) return false;
    return !(map._fan && map._fan.day === d && map._fan.key === st.key);
  }


  const dayNum = i => Number(DAYS[i].date.split(' ')[0]);
  const dayName = n => {
    const d = new Date(`${BEAT_MONTH} ${n}, ${BEAT_YEAR}`);
    return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}, ${BEAT_MONTH} ${n}`;
  };
  /* A day with nothing left to work — every visit cancelled, or rejected
     or waiting in bottom-up — is skipped: closed, but never missed */
  const isEmptyDay = d => d.status === 'pending' && !d.visits.some(v => v.status === 'pending');
  const isClosed = d => d.status === 'done' || d.status === 'missed' || d.status === 'cancelled' || isEmptyDay(d);

  /* After business hours a day not yet started can still be started for
     this long; then it is missed */
  const START_GRACE = 3 * 60;

  /* Set by Cancel Beat; the simulator's reset clears it */
  let beatCancelled = false;
  let beatCancelReason = '';
  let beatCancelledAt = '';

  /* What the clock has made true since it last moved.
     - A day not started by the end of business hours plus the grace (or
       whose date has passed) is missed, with all its visits, and the
       Start moves on to the next day.
     - A started day is never cut off by business hours: the rep ends it,
       and whatever was not worked is missed then. One still running when
       its date is over ends itself at midnight, the same way.
     - A day with nothing to work is skipped, not missed.
     Bottom-up: only once the beat is approved — an unapproved beat's days
     are not the rep's to miss. */
  function applyClock() {
    if (isBU() && BU.phase !== 'approved') return;
    DAYS.forEach((day, i) => {
      const n = dayNum(i);
      if (day.status === 'active' && n < SIM.day) {
        day.visits.forEach(v => { if (v.status === 'pending' || v.status === 'active') v.status = 'missed'; });
        day.status = 'done';
        day.endedAt = t('beatDetail.day.endedAuto', { time: minutesToClock(24 * 60 - 1) });
        day.endedMin = 24 * 60 - 1;
      }
      const tooLate = n < SIM.day || (n === SIM.day && SIM.minutes >= BUSINESS.end + START_GRACE);
      if (day.status === 'pending' && !isEmptyDay(day) && tooLate) {
        day.visits.forEach(v => { if (v.status === 'pending') v.status = 'missed'; });
        day.status = 'missed';
      }
    });
  }

  /* Two separate things: which day is selected — highlighted, and the one
     the route map draws — and which days have their visits showing. Any
     number can be open; the selected one can be folded too, so the rep can
     see all the days at once without losing the one they are on. Today's
     day starts open, the rest folded. */
  let selectedDay = 0;
  const openDays = new Set([selectedDay]);
  /* During the approval every day stays open, so the manager reads the
     whole plan; these are the ones they folded away themselves */
  const reviewFolded = new Set();
  const reviewing = () => inReview();
  const dayOpen = index => (reviewing() ? !reviewFolded.has(index) : openDays.has(index));

  /* The stop picked on either side — its row in the list, its pin on the
     map — so both show the same one. { day, visit } for a visit,
     { day, place: 'home' | 'office' } for the day's start or end, or null. */
  let focused = null;
  const sameStop = (a, b) => Boolean(a && b) &&
    a.day === b.day && a.visit === b.visit && a.place === b.place;

  /* Which of the three arrangements is showing. Type 3 is Type 2 with the
     day's action moved onto the day itself, so it wears both classes — see
     setLayout(). Read here because where the Start / End button goes
     depends on it. */
  let layout = '1';

  /* ── Elements ──────────────────────────────────────── */
  const $ = id => document.getElementById(id);
  const daysEl   = $('bd-days');
  const statusEl = $('bd-beat-status');
  const band     = $('bd-band');
  const bandIcon = $('bd-band-icon');
  const bandText = $('bd-band-text');
  const toastEl  = $('bd-toast');
  const dayAction = $('bd-day-action');

  const escape = s => String(s).replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* The time as the simulated day has it */
  const clock = () => minutesToClock(SIM.minutes);

  /* ── Derived state ─────────────────────────────────── */
  const activeIndex = () => DAYS.findIndex(d => d.status === 'active');

  /* A day opens for work only when it is next in line and nothing else
     is running — the rep works the beat in order, one day at a time. */
  function canStart(index) {
    if (DAYS[index].status !== 'pending' || isEmptyDay(DAYS[index])) return false;
    if (activeIndex() !== -1) return false;
    return DAYS.slice(0, index).every(isClosed);
  }

  /* The day next in line: the first one not yet worked, with every day
     before it closed one way or the other */
  const nextIndex = () => DAYS.findIndex((d, i) =>
    d.status === 'pending' && !isEmptyDay(d) && DAYS.slice(0, i).every(isClosed));

  /* Why the next day cannot be started right now, or null when it can.
     Checked in this order, so the reason given is the one to act on first. */
  function startBlock(i) {
    const day = DAYS[i], n = dayNum(i);
    if (n > SIM.day) return t('beatDetail.day.startBlock.notYet', { date: `${BEAT_MONTH} ${n}` });
    const running = activeIndex();
    if (running !== -1 && running !== i) {
      return t('beatDetail.day.startBlock.otherDayRunning', { running: DAYS[running].label, day: day.label });
    }
    if (!day.visits.length) return t('beatDetail.day.startBlock.noVisits');
    if (SIM.minutes < BUSINESS.start) return t('beatDetail.day.startBlock.beforeHours', { time: minutesToClock(BUSINESS.start) });
    /* Late is fine, up to the grace after business hours */
    if (SIM.minutes >= BUSINESS.end + START_GRACE) return t('beatDetail.day.startBlock.afterHours');
    return null;
  }

  /* What this day offers the rep, if anything — Type 3 only, where the
     action sits on the day rather than in the record header. The order
     falls straight out of canStart(): at the outset only Day 1 can be
     started, and each later day earns its button when the one before it is
     closed. A day that is done offers nothing, and nor does one still
     waiting its turn. */
  /* Revise is offered only when all of these hold: the beat owner, a day
     that ended (End Day ran) and was not cancelled, dated today, not yet
     revised, with at least one missed visit. Otherwise no button at all. */
  function canRevise(day, i) {
    return SIM.viewer === 'owner'
      && day.status === 'done'
      && dayNum(i) === SIM.day
      && !day.revisedAt
      && day.visits.some(v => v.status === 'missed');
  }

  function dayAct(i) {
    /* Only the beat owner logs their own day; anyone else sees none */
    if (SIM.viewer !== 'owner') return null;
    /* Bottom-up: a beat is worked only once it is approved, and not while
       the rep is editing it or the manager is reviewing a resubmission */
    if (isBU() && (BU.phase !== 'approved' || BU.review === 'reviewing')) return null;
    if (DAYS[i].status === 'active') {
      return { act: 'end', label: t('beatDetail.day.action.end'), cls: 'bd-day-act-end' };
    }
    /* Revise is not here: it lives in the opened day's info strip
       (reviseInfoHtml), where long or translated text can wrap */
    /* The next day in line always shows its Start — greyed, with the
       reason on hover, when it cannot be used yet */
    if (i === nextIndex()) {
      return { act: 'start', label: t('beatDetail.day.action.start'), cls: 'bd-day-act-start', blocked: startBlock(i) };
    }
    return null;
  }

  /* A bottom-up beat turned down as a whole (its badge reads Rejected) */
  function beatRejected() {
    if (!isBU() || beatCancelled) return false;
    if (BU.phase === 'rejected') return true;
    return BU.phase === 'approved' && !BU.review && BU.resubmitRejected;
  }

  /* The record's own badge — a solid pill, not the pastel tags the days and
     visits use (Figma 2383:48054 · 2055:44440 · 2055:44842) */
  function beatStatus() {
    /* Cancelled after some of it was worked: what was done stands, so the
       beat reads Partially Completed (green), not Cancelled */
    if (beatCancelled) {
      return DAYS.some(d => d.status === 'done')
        ? { label: t('beatDetail.status.partiallyCompleted'), cls: 'bd-done' }
        : { label: t('beatDetail.status.cancelled'), cls: 'bd-missed' };
    }
    if (isBU()) {
      if (BU.phase === 'rejected') return { label: t('bottomUp.status.rejected'), cls: 'bd-missed' };
      if (BU.phase !== 'approved') return { label: t('bottomUp.status.pendingApproval'), cls: 'bd-progress' };
      /* Sent again from Edit Beat: the beat reads Pending Approval until the
         manager decides, and Rejected if they turn all of it down */
      if (BU.review) return { label: t('bottomUp.status.pendingApproval'), cls: 'bd-progress' };
      if (BU.resubmitRejected) return { label: t('bottomUp.status.rejected'), cls: 'bd-missed' };
      /* Once approved, the beat reads like any other: Upcoming until the
         rep starts it */
    }
    /* Every day missed (skipped empty ones aside) reads Missed; any day
       worked and the rest closed reads Completed */
    if (DAYS.some(d => d.status === 'missed') && DAYS.every(d => d.status === 'missed' || isEmptyDay(d))) {
      return { label: t('beatDetail.status.missed'), cls: 'bd-missed' };
    }
    if (DAYS.every(isClosed)) return { label: t('beatDetail.status.completed'), cls: 'bd-done' };
    if (DAYS.some(d => d.status !== 'pending')) return { label: t('beatDetail.status.inProgress'), cls: 'bd-progress' };
    return { label: t('beatDetail.status.upcoming'), cls: 'bd-upcoming' };
  }

  /* ── Rendering ─────────────────────────────────────── */
  /* Only a finished day is tagged. A day still ahead needs no tag — that is
     what every day starts out as — and a running one is already named by the
     banner at the top of the record, marked by its border and dated by the
     "Started …" clock in its own header. */
  const DAY_TAG = {
    done:   { label: t('beatDetail.day.tag.completed'), cls: 'approved' },
    missed: { label: t('beatDetail.day.tag.missed'),    cls: 'rejected' },
    cancelled: { label: t('beatDetail.day.tag.cancelled'), cls: 'rejected' },
    partial:   { label: t('beatDetail.day.tag.partiallyCompleted'), cls: 'approved' },
    rejected:  { label: t('bottomUp.day.tag.rejected'), cls: 'rejected bu-tag-rejected' },
  };
  /* The day row's tag. A finished day with any visit missed or cancelled
     reads Partially Completed (green, as the beat's own badge does) — if
     at least one visit was completed; with none completed it reads
     Cancelled (or Missed, when every visit was missed), as the beat's
     badge does. A bottom-up beat rejected as a whole tags every day
     Rejected. */
  function dayTagFor(day) {
    if (beatRejected()) return DAY_TAG.rejected;
    if (day.status === 'done') {
      const visits = onRoute(day);
      const short = visits.filter(v => v.status === 'missed' || v.status === 'cancelled');
      if (short.length) {
        if (visits.some(v => v.status === 'done')) return DAY_TAG.partial;
        return short.some(v => v.status === 'cancelled') ? DAY_TAG.cancelled : DAY_TAG.missed;
      }
    }
    return DAY_TAG[day.status];
  }

  /* A visit the rep has not reached yet carries no tag — the tags arrive one
     at a time as the day moves through the stops. `pending` is deliberately
     absent from this map. */
  const VISIT_TAG = {
    active:    { label: t('beatDetail.visit.tag.inProgress'), cls: 'pending' },
    done:      { label: t('beatDetail.visit.tag.completed'),  cls: 'approved' },
    missed:    { label: t('beatDetail.visit.tag.missed'),     cls: 'rejected' },
    cancelled: { label: t('beatDetail.visit.tag.cancelled'),  cls: 'rejected' },
    rejected:  { label: t('bottomUp.tag.rejected'),           cls: 'rejected bu-tag-rejected' },
    awaiting:  { label: t('bottomUp.tag.awaiting'),           cls: 'pending' },
    approved:  { label: t('bottomUp.tag.approved'),           cls: 'approved' },
  };

  /* A cancelled visit says so even on a day not yet started */
  /* Bottom-up adds three that show at once: Rejected; Approved, only while
     a review runs (it goes once the approval is completed); and Pending
     Approval on a resubmitted visit until the manager decides it */
  const tagFor = (day, visit) => {
    if (visit.status === 'rejected' || (isBU() && visit.approval === 'rejected')) return VISIT_TAG.rejected;
    if (inReview() && inScope(visit) && visit.approval === 'approved') return VISIT_TAG.approved;
    if (visit.status === 'awaiting') return VISIT_TAG.awaiting;
    return (visit.status === 'cancelled' || day.status !== 'pending') ? VISIT_TAG[visit.status] || null : null;
  };

  /* A day still ahead has nothing to be part-way through, so it states its
     size the way the frame does — "3 visits". The fraction only appears
     once there is progress to report. */
  function dayTally(day) {
    if (day.status === 'pending' || day.status === 'missed' || day.status === 'cancelled') {
      return t('beatDetail.day.tally.planned', { count: onRoute(day).length });
    }
    /* Only visits actually completed count — a missed one is not progress */
    const completed = day.visits.filter(v => v.status === 'done').length;
    return t('beatDetail.day.tally.progress', { done: completed, total: onRoute(day).length });
  }

  /* Only a day that has been worked has a clock to show */
  function dayClockHtml(day) {
    if (day.status === 'active') return `<span class="bd-day-clock">${escape(t('beatDetail.day.startedAt', { time: day.startedAt }))}</span>`;
    return '';
  }

  /* What a finished day came to, at the top of its opened body (Type A,
     neutral): the travel actually driven and the time spent at the stops. The visit count is already the tally
     on the title row, so it is not repeated here. */
  /* A day that ended today with visits missed can be revised, once. The
     offer heads the opened day, full width so the button never squeezes
     into the header row, tinted like the Missed tags so it reads apart
     from the Travel / Visit Time card under it. */
  function reviseInfoHtml(day, i) {
    if (!canRevise(day, i)) return '';
    const count = day.visits.filter(v => v.status === 'missed').length;
    const text = count === 1 ? t('beatDetail.day.revise.missed.one')
                             : t('beatDetail.day.revise.missed.other', { count });
    return `
      <div class="bd-revise-info">
        <p class="bd-revise-info-text"><i class="ti ti-alert-triangle" aria-hidden="true"></i><span>${escape(text)}</span></p>
        <button class="bp-btn primary bd-btn-primary bd-day-act-revise" type="button" data-act="revise" data-day="${i}"
                aria-label="${escape(t('beatDetail.day.action.reviseAriaLabel', { day: day.label }))}">${escape(t('beatDetail.day.action.revise'))}</button>
      </div>`;
  }

  function daySumHtml(day) {
    if (day.status !== 'done') return '';
    const { travelMin, travelKm, visitMin } = daySummary(day);
    return `
      <div class="bd-day-sum">
        <div class="bd-sum-col">
          <span class="bd-sum-label">${escape(t('beatDetail.day.summary.travel'))}</span>
          <span class="bd-sum-row"><span class="bd-sum-value">${escape(span(travelMin))}</span><span class="bd-sum-km">${escape(t('beatDetail.day.summary.km', { km: travelKm.toFixed(1) }))}</span></span>
        </div>
        <span class="bd-sum-divider" aria-hidden="true"></span>
        <div class="bd-sum-col">
          <span class="bd-sum-label">${escape(t('beatDetail.day.summary.visitTime'))}</span>
          <span class="bd-sum-value">${escape(span(visitMin))}</span>
        </div>
      </div>`;
  }

  /* "4 hrs 25 mins", "12 hrs", "39 mins" */
  function span(mins) {
    const h = Math.floor(mins / 60), m = mins % 60;
    const hrs = h ? t(h === 1 ? 'common.duration.hour' : 'common.duration.hours', { n: h }) : '';
    const min = m || !h ? t(m === 1 ? 'common.duration.minute' : 'common.duration.minutes', { n: m }) : '';
    return [hrs, min].filter(Boolean).join(' ');
  }

  /* What a finished day came to. Travel counts the legs actually driven —
     the same ones the rail draws blue: each leg into a stop the rep
     reached, and the last one into Office when every stop was done. Visit
     time adds up how long each completed stop really ran. */
  function daySummary(day) {
    const lastDone = day.visits.reduce((n, v, i) => (v.status === 'done' ? i : n), -1);
    const route = onRoute(day);
    const allDone = route.length > 0 && route.every(v => v.status === 'done');
    const legs = [];
    for (let i = 0; i <= lastDone; i++) legs.push(i === 0 ? HOME : day.visits[i - 1]);
    if (allDone) legs.push(route[route.length - 1]);
    let travelMin = 0, travelKm = 0;
    legs.forEach(from => {
      const text = from.actualDrive || from.drive || '';
      const m = text.match(/(\d+)\s*min/);
      travelMin += m ? Number(m[1]) : 0;
      const km = text.match(/([\d.]+)\s*km/);
      travelKm += km ? Number(km[1]) : 0;
    });
    const visitMin = day.visits.filter(v => v.status === 'done').reduce((n, v) => {
      const [from, to] = (v.actual || v.time).split(' to ');
      return n + (to ? Math.max(0, clockToMinutes(to) - clockToMinutes(from)) : 0);
    }, 0);
    return { travelMin, travelKm, visitMin };
  }

  /* ── The day's timeline ────────────────────────────── */
  /* One continuous rail from Home to Office. Every row draws its own slice
     of the line behind the circles, so consecutive rows join with no gap;
     Home starts its slice at its circle and Office ends there. The blue runs
     as far as the rep has got, grey from there on. */

  function placeHtml(place, kind, reached, edge, dayIndex) {
    const time = place.time
      ? `<span class="at">${escape(t('beatDetail.timeline.at'))}</span><span class="time">${escape(place.time)}</span>` : '';
    const isFocused = focused && focused.day === dayIndex && focused.place === kind;
    return `
      <div class="bd-row bd-place bd-place-${kind} ${edge} ${reached ? 'reached' : ''} ${isFocused ? 'bd-focus' : ''}"
           data-place="${kind}">
        <span class="bd-rail">
          <span class="bd-place-icon"><img src="src/loc-${kind}.svg" alt="" aria-hidden="true" /></span>
        </span>
        <div class="bd-text">
          <p class="bd-place-line"><span class="name" data-trunc>${escape(place.title)}</span>${time}</p>
          <p class="bd-place-addr">${place.addr}</p>
        </div>
      </div>`;
  }

  /* The leg between two stops: a rule out to the right, then the car and the
     time (Figma 3479:98007). Until the rep has driven it that time is an
     estimate, marked with a ~; once they arrive it is replaced by what the
     leg actually took, and the ~ comes off. */
  function legHtml(from, travelled, to) {
    if (!from || !from.drive) return '';
    /* Two visits in one building: no drive between them */
    if (to && spotKey(from) && spotKey(from) === spotKey(to)) {
      return `
      <div class="bd-row bd-leg bd-leg-same ${travelled ? 'reached' : ''}">
        <span class="bd-leg-rule"></span>
        <i class="ti ti-building bd-leg-building" aria-hidden="true"></i>
        <span class="bd-leg-text">${escape(t('beatDetail.timeline.legSameBuilding'))}</span>
      </div>`;
    }
    const done = travelled && from.actualDrive;
    return `
      <div class="bd-row bd-leg ${travelled ? 'reached' : ''}">
        <span class="bd-leg-rule"></span>
        <img class="bd-leg-car" src="src/car.svg" alt="" aria-hidden="true" />
        <span class="bd-leg-text ${done ? 'actual' : ''}">${escape(done ? from.actualDrive : t('beatDetail.timeline.legEstimate', { drive: from.drive }))}</span>
      </div>`;
  }

  /* Read-only: completing a visit is the rep's job out in the field, so this
     page reports what happened rather than offering to change it. The tick
     and cross belong to the bottom-up screen, where a manager approves.
     No card either — the stop is plain text beside the rail. */
  function visitHtml(visit, i, day, reached, isCurrent, no, sameAs) {
    const tag = tagFor(day, visit);
    /* Only the stop in hand answers to a click, and only while its day runs */
    const settle = day.status === 'active' && visit.status === 'active';
    /* A completed stop reports when it really happened, not when it was
       planned for; one never reached keeps its plan */
    const when = visit.status === 'done' && visit.actual ? visit.actual : visit.time;
    const isFocused = focused && DAYS[focused.day] === day && focused.visit === i;
    return `
      <div class="bd-row bd-visit ${reasonLineHtml(visit) ? 'bu-rejected-row' : ''} ${reached ? 'reached' : ''} ${isCurrent ? 'bd-current' : ''} ${settle ? 'bd-settleable' : ''} ${isFocused ? 'bd-focus' : ''}"
           data-visit="${i}" ${settle ? `title="${escape(t('beatDetail.visit.completeHint'))}"` : ''}>
        <span class="bd-rail ${visit.status === 'active' ? 'bd-pulsing' : ''}"><span class="bp-visit-num ${visit.status}${no ? '' : ' bu-off'}">${no || ''}</span></span>
        <div class="bd-text">
          <p class="bd-visit-head">
            <span class="bd-visit-name"><span class="vname" data-trunc>${escape(visit.name)}</span></span>
            ${tag ? `<span class="bp-visit-tag ${tag.cls}">${escape(tag.label)}</span>` : ''}
          </p>
          <!-- Figma 6522:80059: time • type, then the address, 6 apart -->
          <div class="bd-visit-where">
            ${reasonLineHtml(visit)}
            <p class="bd-visit-meta bd-visit-when"><span class="vtime">${escape(when)}</span><span class="dot">•</span><span class="vtype" data-trunc>${escape(visit.type)}</span></p>
            ${visit.address ? `<p class="bd-visit-addr">${escape(visit.address)}</p>` : ''}
            ${sameAs ? `<p class="bd-visit-same">${escape(t('beatDetail.visit.sameLocation', { no: sameAs }))}</p>` : ''}
          </div>
        </div>
        ${approvalIconsHtml(visit)}
        ${visitMenuHtml(visit, day)}
      </div>`;
  }

  function visitMenuHtml(visit, day) {
    const actions = visitActions(visit).slice();   /* a copy: VISIT_ACTIONS is shared */
    /* A missed visit on a day that can be revised also offers Revise
       Visit, first: the same table as the day's Revise, this visit filled
       in (canRevise) */
    if (visit.status === 'missed' && canRevise(day, DAYS.indexOf(day))) actions.unshift('revise');
    if (!actions.length) return '';
    return `
        <div class="bd-vmenu-wrap">
          <button class="bd-vmore" type="button" aria-haspopup="menu" aria-expanded="false"
                  aria-label="${escape(t('beatDetail.visit.menu.ariaLabel', { name: visit.name }))}"><svg class="bd-dots" width="12" height="3" viewBox="0 0 12 3" aria-hidden="true"><circle cx="1.5" cy="1.5" r="1.5"/><circle cx="6" cy="1.5" r="1.5"/><circle cx="10.5" cy="1.5" r="1.5"/></svg></button>
          <div class="bd-vmenu" role="menu" hidden>
            ${actions.map(a => `<button class="bd-vmenu-item${a === 'cancel' || a === 'remove' ? ' danger' : ''}" type="button"
                    role="menuitem" tabindex="-1" data-action="${a}">${escape(actionLabel(a))}</button>`).join('')}
          </div>
        </div>`;
  }

  function timelineHtml(day, index) {
    /* The blue reaches the stop the rep is on, or the last one they finished */
    const current = day.visits.findIndex(v => v.status === 'active');
    const lastDone = day.visits.reduce((n, v, i) => (v.status === 'done' ? i : n), -1);
    const upto = current !== -1 ? current : lastDone;
    const route = onRoute(day);
    const allDone = route.length > 0 && route.every(v => v.status === 'done');
    const canAdd = index === selectedDay && day.status !== 'done' && canAddVisit();

    const rows = [placeHtml(HOME, 'home', upto >= 0, 'first', index)];
    /* Numbered along the route. A visit off it (rejected, or waiting on
       the manager) leaves the timeline, so the last visit leads straight
       on to the Office; it is listed under the day instead. */
    let prev = HOME, no = 0;
    const { no: numbers, stackOf } = routeInfo(index);
    const off = [];
    day.visits.forEach((v, i) => {
      if (offRoute(v)) { off.push({ v, html: visitHtml(v, i, day, false, false, 0) }); return; }
      /* the leg into this stop, then the stop itself — one sharing a spot
         with an earlier visit says which */
      const st = stackOf[i];
      const sameAs = st && st.members[0] !== i ? numbers[st.members[0]] : 0;
      rows.push(legHtml(prev, upto >= i, v));
      rows.push(visitHtml(v, i, day, upto >= i, i === upto && !allDone, ++no, sameAs));
      prev = v;
    });
    rows.push(legHtml(prev === HOME ? null : prev, allDone));
    if (canAdd) {
      rows.push(`
        <div class="bd-row bd-add-row">
          <span class="bd-rail">
            <span class="bp-visit-num bd-add-num"><img src="src/add-visit.svg" alt="" aria-hidden="true" /></span>
          </span>
          <div class="bd-text">
            <button class="bd-add-visit" type="button" data-act="add">${escape(t('beatDetail.timeline.addVisit'))}</button>
          </div>
        </div>`);
    }
    rows.push(placeHtml({ ...OFFICE, time: officeTime(prev, allDone) }, 'office', allDone, 'last', index));
    const title = escape(t('beatDetail.timeline.offRoute', { n: off.length }));
    const offHtml = off.length ? `
      <section class="bd-offroute" aria-label="${title}">
        <p class="bd-offroute-title">${title}</p>
        ${off.map(o => o.html).join('')}
      </section>` : '';
    return `<div class="bd-timeline">${rows.join('')}</div>${offHtml}`;
  }

  /* When the day reaches the Office: the last stop's end, plus the drive
     out of it (what it really took, once driven) */
  function officeTime(last, driven) {
    const visitEnd = last.status === 'done' && last.actual ? last.actual : last.time;
    const clocks = (visitEnd || '').match(/\d+:\d+ (AM|PM)/g);
    const drive = ((driven && last.actualDrive) || last.drive || '').match(/(\d+)\s*min/);
    if (!clocks || !drive) return '';
    return minutesToClock(clockToMinutes(clocks[clocks.length - 1]) + Number(drive[1]));
  }

  function dayHtml(day, index) {
    const tag = dayTagFor(day);
    const act = layout === '3' ? dayAct(index) : null;
    return `
      <div class="bp-day bd-day ${index === selectedDay ? 'selected' : ''} ${dayOpen(index) ? 'expanded' : ''} ${day.status}" data-day="${index}">
        <div class="bp-day-header">
          <button class="bd-chev" type="button" aria-expanded="${dayOpen(index)}"
                  aria-label="${escape(t(dayOpen(index) ? 'beatDetail.day.collapseAriaLabel' : 'beatDetail.day.expandAriaLabel', { day: day.label }))}"><img src="src/day-chevron.svg" alt="" aria-hidden="true" /></button>
          <span class="bd-day-title">${escape(day.label)}<span class="dot">&nbsp;&nbsp;•&nbsp;&nbsp;</span><span class="date">${escape(day.date)}</span></span>
          ${tag ? `<span class="bp-visit-tag ${tag.cls}">${escape(tag.label)}</span>` : ''}
          <span class="bd-day-count">${escape(dayTally(day))}</span>
          ${act ? `<button class="bd-day-act ${act.cls}${act.blocked ? ' is-blocked' : ''}" type="button"
                    data-act="${act.act}" data-day="${index}"
                    ${act.blocked ? `aria-disabled="true" data-tip="${escape(act.blocked)}"` : ''}
                    aria-label="${escape(act.blocked
                      ? t('beatDetail.day.action.blockedAriaLabel', { action: act.label, day: day.label, reason: act.blocked })
                      : act.act === 'revise' ? t('beatDetail.day.action.reviseAriaLabel', { day: day.label })
                      : t('beatDetail.day.action.ariaLabel', { action: act.label, day: day.label }))}">${escape(act.label)}</button>` : ''}
          ${dayClockHtml(day)}
        </div>
        <div class="bp-day-body">${reviseInfoHtml(day, index)}${daySumHtml(day)}${timelineHtml(day, index)}</div>
      </div>`;
  }

  function renderBand() {
    /* Bottom-up before approval has no banner: the tab row says who the
       beat is waiting on */
    if (isBU() && (BU.phase === 'pending' || BU.phase === 'approving')) { band.hidden = true; return; }
    const running = activeIndex();
    if (running !== -1) {
      band.hidden = false;
      band.className = 'bp-status-band bp-band-waiting';
      bandIcon.className = 'ti ti-clock-play';
      bandText.textContent = t('beatDetail.band.dayInProgress',
        { day: DAYS[running].label, time: DAYS[running].startedAt });
      return;
    }
    /* A completed or cancelled beat says so in its badge; it needs no
       banner as well */
    band.hidden = true;
  }

  /* The one thing the rep is here to do, in the record header in both
     layouts, named after the day it acts on so they never have to hunt
     down the row first. Only ever one day is actionable, so there is only
     ever one button. */
  function renderDayAction() {
    /* Type 3 puts it on the day row instead — and on desktop this is a
       rarely used action, so it does not also hold the record's most
       prominent slot */
    if (layout === '3') { dayAction.hidden = true; return; }
    const running = activeIndex();
    if (running !== -1) {
      dayAction.hidden = false;
      dayAction.className = 'bp-btn bd-end';
      dayAction.textContent = t('beatDetail.header.endDay.label', { day: DAYS[running].label });
      dayAction.dataset.act = 'end';
      dayAction.dataset.day = running;
      return;
    }
    const next = DAYS.findIndex((d, i) => canStart(i));
    if (next === -1) { dayAction.hidden = true; return; }
    dayAction.hidden = false;
    dayAction.className = 'bp-btn primary';
    dayAction.textContent = t('beatDetail.header.startDay.label', { day: DAYS[next].label });
    dayAction.dataset.act = 'start';
    dayAction.dataset.day = next;
  }

  /* The whole list is rebuilt on every change, so the details column would
     jump back to the top each time a day is folded. Hold its scroll. */
  const scroller = daysEl.closest('.bp-details');

  /* ── Hop a visit's pin from its row (Create Beat's hop) ─ */
  /* Resting the pointer on a visit row in the list makes its pin on the
     map hop — one big jump, then two smaller bounces (FieldMap.pinHopLift,
     shared with Create Beat) — so the eye finds it. Only after the pointer rests, so scrolling rows under a still
     pointer hops nothing. A visit inside a folded stack hops the stack. */
  const ROW_HOP_DELAY = 600;
  function hopLift(map, key, now) {
    const start = map._hops.get(key);
    if (start === undefined) return 0;
    if (now - start >= FieldMap.PIN_HOP_FX_MS) { map._hops.delete(key); return 0; }
    return FieldMap.pinHopLift(now - start);
  }
  function hopVisit(d, v) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (d !== fieldMap._activeBeatDay) return;          /* only pins on the map's day stand up */
    /* A visit clicked took the map to its pin already — no hop on top */
    if (focused && focused.day === d && focused.visit === v) return;
    const visit = DAYS[d].visits[v];
    if (!visit || offRoute(visit) && visit.status !== 'rejected') return;
    const st = stackFor(d, v);
    const shown = st && hiddenInStack(fieldMap, d, v) ? st.members[0] : v;
    fieldMap._hops.set(`${d}:${shown}`, performance.now());
    fieldMap.draw();
  }
  let hopRow = null, hopTimer = 0;
  daysEl.addEventListener('mouseover', e => {
    const row = e.target.closest('.bd-visit');
    if (row === hopRow) return;
    hopRow = row;
    clearTimeout(hopTimer);
    if (!row) return;
    const d = Number(row.closest('.bd-day').dataset.day), v = Number(row.dataset.visit);
    hopTimer = setTimeout(() => { if (hopRow === row) hopVisit(d, v); }, ROW_HOP_DELAY);
  });
  daysEl.addEventListener('mouseleave', () => { hopRow = null; clearTimeout(hopTimer); });
  if (scroller) scroller.addEventListener('scroll', () => clearTimeout(hopTimer), { passive: true });

  /* ── Related lists under Notes, and the summary's counts (Type 2) ── */
  const money = n => `$${n.toFixed(2)}`;
  const dayRef = i => t('common.dayRef', { day: DAYS[i].label, date: DAYS[i].date });
  const km = n => t('common.distance.km', { km: n.toFixed(1) });

  function tableHtml(head, rows, empty) {
    if (!rows.length) return `<p class="bd-rl-empty">${escape(empty)}</p>`;
    return `
      <table class="bd-rl-table">
        <thead><tr>${head.map(h => `<th>${escape(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;
  }

  const link = text => `<a href="#" class="bd-rl-link">${escape(text)}</a>`;

  function renderRelatedLists() {
    $('bd-expenses-body').innerHTML = tableHtml(
      ['name', 'category', 'day', 'amount'].map(c => t(`beatDetail.expenses.col.${c}`)),
      EXPENSES.map(e => [link(e.name), escape(e.category), link(dayRef(e.day)), money(e.amount)]),
      t('beatDetail.expenses.empty'));

    $('bd-attachments-body').innerHTML = tableHtml(
      ['file', 'size', 'by', 'date'].map(c => t(`beatDetail.attachments.col.${c}`)),
      ATTACHMENTS.map(a => [link(a.file), a.size, escape(a.by), a.on]),
      t('beatDetail.attachments.empty'));

    renderInfo();
    renderDetailsCard();
  }

  /* ── Show / Hide Details ─────────────────────────────── */
  /* The record's information as the CRM lists it: the beat's own facts —
     planned, then what actually happened — and the record's housekeeping.
     Actuals are read off the days, so they move as the beat is worked. */
  const infoToggle = $('bd-info-toggle'), infoBody = $('bd-info-body');
  infoToggle.addEventListener('click', () => {
    const open = infoBody.hidden;
    infoBody.hidden = !open;
    infoToggle.setAttribute('aria-expanded', String(open));
    infoToggle.querySelector('span').textContent = t(open ? 'beatDetail.info.hide' : 'beatDetail.info.show');
  });

  /* Every Show Details field as [key, value, value is HTML]; Beat Details
     shows five of them */
  function infoFields() {
    const visits = DAYS.reduce((n, d) => n + onRoute(d).length, 0);
    const doneVisits = DAYS.reduce((n, d) => n + d.visits.filter(v => v.status === 'done').length, 0);
    const doneDays = DAYS.filter(d => d.status === 'done').length;
    const travelled = DAYS.filter(d => d.status === 'done')
      .reduce((n, d) => n + daySummary(d).travelKm, 0);
    const spent = EXPENSES.reduce((n, e) => n + e.amount, 0);
    const none = `<span class="bd-info-empty">${escape(t('common.empty'))}</span>`;
    /* Labels are content keys under beatDetail.info. Sections as the
       record lays them out (as on the published Slate build): Beat
       Information in two columns with Additional Information under them,
       then Planned and Actual Information in one column each. */
    const rejected = isBU() && BU.phase === 'rejected';
    const infoLeft = [
      ['beatName', 'BP - 003'],
      ['beatOwner', 'Cameron Williamson'],
      ['beatDuration', '4 May 2026 - 6 May 2026'],
      ['expenses', EXPENSES.length ? money(spent) : null],
    ];
    const infoRight = [
      ['status', beatStatus().label],
      /* Bottom-up only, while the beat is rejected: under Beat Status */
      ...(rejected ? [['rejectionReason', BU.rejectReason || null]] : []),
      /* A cancelled beat's reason, under Beat Status (as the Blueprint
         keeps it), not in a note on the tab row */
      ...(beatCancelled ? [['cancellationReason', beatCancelReason || null]] : []),
      ['createdBy', 'Jenny Wilson<small>Mon, 27 Apr 2026 10:12 AM</small>', true],
      ['modifiedBy', 'Cameron Williamson<small>Mon, 4 May 2026 09:40 AM</small>', true],
      ...(isBU() && BU.approvedAt
        ? [['approvedBy', `${escape(MANAGER)}<small>${escape(BU.approvedAt)}</small>`, true]] : []),
      ['tag', null],
    ];
    const planned = [
      ['plannedDays', String(DAYS.length)],
      ['plannedVisits', String(visits)],
      ['plannedDistance', km(DAYS.reduce((n, d) => n + plannedKm(d), 0))],
    ];
    const actual = [
      ['completedDays', String(doneDays)],
      ['completedVisits', String(doneVisits)],
      ['travelled', doneDays ? km(travelled) : null],
    ];
    const additional = [['additionalInfo', null]];
    const sections = [
      ['title', infoLeft, infoRight, additional],
      ['section.planned', planned, []],
      ['section.actual', actual, []],
    ];
    const left = [...infoLeft, ...planned, ...actual, ...additional];
    const right = infoRight;
    return { left, right, none, sections };
  }

  function renderInfo() {
    const { sections, none } = infoFields();
    const col = (rows, cls = '') => `<dl class="bd-info-col${cls}">${rows.map(([k, v, html]) => `
        <div class="bd-info-row"><dt>${escape(t(`beatDetail.info.${k}`))}</dt><dd>${v == null ? none : html ? v : escape(v)}</dd></div>`).join('')}
      </dl>`;
    $('bd-info-sections').innerHTML = sections.map(([title, l, r, full]) => `
      <h3 class="bd-info-title">${escape(t(`beatDetail.info.${title}`))}</h3>
      <div class="bd-info-grid">${col(l) + col(r)}</div>${full ? col(full, ' bd-info-full') : ''}`).join('');
  }

  /* ── Beat Details: five picked fields ──────────────── */
  /* Each slot shows one Show Details field. Hovering it boxes the
     label (Figma BP-Internal 49:80645); it opens the list of fields not
     already on the card, this slot's own ticked. No field is editable
     here, so the value never gets a box. A reload goes back to the initial
     five. */
  function renderDetailsCard() {
    const { left, right, none } = infoFields();
    const all = [...left, ...right];
    const byKey = Object.fromEntries(all.map(f => [f[0], f]));
    /* a field that has gone (Approved By, outside bottom-up) falls back */
    detailSlots = detailSlots.map((k, i) => (byKey[k] ? k : DETAIL_DEFAULT[i]));
    /* The card shows the name alone; the stamp under it stays in Show Details */
    const short = html => html.replace(/<small>[\s\S]*?<\/small>/g, '');
    $('bd-detail-grid').classList.toggle('has-open', detailMenuSlot !== -1);
    $('bd-detail-grid').innerHTML = detailSlots.map((k, i) => {
      const [, v, html] = byKey[k];
      const open = i === detailMenuSlot;
      return `
        <div class="bp-detail bd-pick${open ? ' open' : ''}" data-slot="${i}">
          <button class="bp-detail-label bd-pick-label" type="button" aria-haspopup="listbox" aria-expanded="${open}"
                  aria-label="${escape(t('beatDetail.details.pick.ariaLabel', { field: t(`beatDetail.info.${k}`) }))}">
            <span>${escape(t(`beatDetail.info.${k}`))}</span>${DD_CARET}</button>
          <div class="bp-detail-value bd-pick-value">${v == null ? none : html ? short(v) : escape(v)}</div>
          ${open ? `<ul class="bd-vmenu bd-pick-menu" role="listbox" aria-label="${escape(t('beatDetail.details.pick.listLabel'))}">
            ${all.filter(([f]) => f === k || !detailSlots.includes(f)).map(([f]) => `<li class="bd-vmenu-item${f === k ? ' selected' : ''}" role="option" tabindex="-1"
                  aria-selected="${f === k}" data-field="${f}">${f === k ? DD_TICK : ''}<span>${escape(t(`beatDetail.info.${f}`))}</span></li>`).join('')}
          </ul>` : ''}
        </div>`;
    }).join('');
  }

  function pickDetailField(slot, field) {
    const other = detailSlots.indexOf(field);
    if (other !== -1) detailSlots[other] = detailSlots[slot];   /* swap */
    detailSlots[slot] = field;
  }

  function closeDetailMenu(refocus) {
    if (detailMenuSlot === -1) return;
    const slot = detailMenuSlot;
    detailMenuSlot = -1;
    renderDetailsCard();
    if (refocus) $('bd-detail-grid').querySelector(`[data-slot="${slot}"] .bd-pick-label`).focus();
  }

  $('bd-detail-grid').addEventListener('click', e => {
    const label = e.target.closest('.bd-pick-label');
    if (label) {
      const slot = Number(label.closest('.bd-pick').dataset.slot);
      detailMenuSlot = detailMenuSlot === slot ? -1 : slot;
      renderDetailsCard();
      const sel = $('bd-detail-grid').querySelector('.bd-pick-menu .selected');
      if (sel) { sel.scrollIntoView({ block: 'nearest' }); if (e.detail === 0) sel.focus(); }
      return;
    }
    const opt = e.target.closest('.bd-pick-menu [data-field]');
    if (opt) {
      const slot = detailMenuSlot;
      pickDetailField(slot, opt.dataset.field);
      closeDetailMenu(false);
      $('bd-detail-grid').querySelector(`[data-slot="${slot}"] .bd-pick-label`).focus();
    }
  });
  $('bd-detail-grid').addEventListener('keydown', e => {
    const menu = $('bd-detail-grid').querySelector('.bd-pick-menu');
    if (!menu) return;
    const items = [...menu.querySelectorAll('[data-field]')];
    const at = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); closeDetailMenu(true); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      items[at === -1 ? 0 : (at + step + items.length) % items.length].focus();
    } else if ((e.key === 'Enter' || e.key === ' ') && at !== -1) {
      e.preventDefault();
      items[at].click();
    }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.bd-pick')) closeDetailMenu(false); });

  /* ── The tab-row note and its popover: no longer shown. A cancelled
     or rejected beat's reason is in Show Details only (it follows the
     Blueprint). ── */
  const cancelNote = $('bd-cancel-note'), cancelLink = $('bd-cancel-link'), cancelPop = $('bd-cancel-pop');
  function renderCancelNote() {
    cancelNote.hidden = true;
    setCancelPop(false);
  }
  function setCancelPop(open) {
    cancelPop.hidden = !open;
    cancelLink.setAttribute('aria-expanded', String(open));
  }
  cancelLink.addEventListener('click', e => { e.stopPropagation(); setCancelPop(cancelPop.hidden); });
  document.addEventListener('click', e => {
    if (!cancelPop.hidden && !cancelPop.contains(e.target)) setCancelPop(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !cancelPop.hidden) { setCancelPop(false); cancelLink.focus(); }
  });

  function render() {
    const scrollTop = scroller ? scroller.scrollTop : 0;
    renderCancelNote();
    daysEl.innerHTML = DAYS.map(dayHtml).join('');
    renderRelatedLists();
    if (scroller) scroller.scrollTop = scrollTop;
    const s = beatStatus();
    statusEl.textContent = s.label;
    statusEl.className = `bp-badge ${s.cls}`;
    renderDayAction();
    renderBand();
    renderApproval();
    if (window.bdMap) { window.bdMap._activeBeatDay = selectedDay; window.bdMap.draw(); }
  }

  /* The product's message box (Figma 5988:150020): tick, message, close.
     Every confirmation on the page goes through it. */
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

  /* ── Actions ───────────────────────────────────────── */
  /* Completing the stop in hand hands the day on to the next one */
  function completeVisit(day, visit) {
    visit.status = 'done';
    const next = day.visits.find(v => v.status === 'pending');
    if (next) next.status = 'active';
    render();
  }

  function startDay(i) {
    DAYS[i].status = 'active';
    DAYS[i].startedAt = clock();
    DAYS[i].startedMin = SIM.minutes;
    /* The first stop is the one the rep is on */
    const first = DAYS[i].visits.find(v => v.status === 'pending');
    if (first) first.status = 'active';
    selectedDay = i;
    openDays.add(i);
    render();
    revealDay(i);
    toast(t('beatDetail.toast.dayStarted', { day: DAYS[i].label, time: DAYS[i].startedAt }));
  }

  function endDay(i) {
    const day = DAYS[i];
    /* Whatever was not worked today did not happen today, the stop in hand
       included */
    const left = day.visits.filter(v => v.status === 'pending' || v.status === 'active');
    left.forEach(v => { v.status = 'missed'; });
    day.status = 'done';
    day.endedAt = clock();
    day.endedMin = SIM.minutes;
    /* The ended day stays open, so the rep sees how it closed; the next
       day is theirs to open */
    render();
    toast(left.length
      ? t(left.length === 1 ? 'beatDetail.toast.dayEndedMissed.one' : 'beatDetail.toast.dayEndedMissed.other',
          { day: day.label, count: left.length })
      : t('beatDetail.toast.dayEnded', { day: day.label, time: day.endedAt }));
  }

  /* Acting from the toolbar means the day the rep just opened may be far
     down the list, so bring it to them.

     Not in a related list, though: there the button is on the day row, so
     the day is already under the rep's finger — and scrollIntoView moves
     every scrollable ancestor it has, which now includes the page column,
     carrying the card's own header off the top of the screen. */
  function revealDay(i) {
    if (document.body.classList.contains('bd-in-list')) return;
    const el = daysEl.querySelector(`.bd-day[data-day="${i}"]`);
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* Type 2 asks before starting, with the same confirmation Type 3 uses
     from the day row. Type 1 is the reference and still starts on the
     click, as it always did. */
  dayAction.addEventListener('click', () => {
    const i = Number(dayAction.dataset.day);
    if (dayAction.dataset.act !== 'start') openEndDay(i);
    else if (layout === '2') openStartDay(i);
    else startDay(i);
  });

  /* Distance is read off the legs: what was actually driven where we have
     it, the estimate where we do not. Both confirmations use it. */
  /* A day's planned route: the drive out of Home, then the drive out of each
     stop — estimates, before anything has been driven */
  const kmIn = text => { const m = (text || '').match(/([\d.]+)\s*km/); return m ? Number(m[1]) : 0; };
  /* A day left with no visits on its route (all rejected) is not driven */
  function plannedKm(day) {
    const route = onRoute(day);
    return route.length ? kmIn(HOME.drive) + route.reduce((n, v) => n + kmIn(v.drive), 0) : 0;
  }

  const kmOf = visit => {
    const m = (visit.actualDrive || visit.drive || '').match(/([\d.]+)\s*km/);
    return m ? Number(m[1]) : 0;
  };

  /* ── Start Day confirmation ────────────────────────── */
  /* The click stamps a time that stands for "the rep began work, here,
     now", and nothing afterwards can correct it — so it is asked for
     rather than taken. Ending already asked; this closes the pair. */
  const startOverlay = $('bd-start-overlay');
  let startingDay = null;

  function openStartDay(i) {
    startingDay = i;
    const day = DAYS[i];
    const planned = plannedKm(day);   /* the same figure Beat Details adds up */
    const first = day.visits[0];

    /* The day and its date ride in the title; the count is in the summary */
    $('bd-start-title').textContent = t('startDay.title', { day: day.label, date: day.date });
    $('bd-start-note').textContent = t('startDay.note.text', { day: day.label });
    $('bd-start-visits').textContent = String(onRoute(day).length);
    $('bd-start-km').textContent = km(planned);
    $('bd-start-first').textContent = first ? first.name : t('common.empty');
    $('bd-start-clock').textContent = clock();

    startOverlay.hidden = false;
    $('bd-start-confirm').focus();
  }

  function closeStartDay() { startOverlay.hidden = true; startingDay = null; }

  $('bd-start-cancel').addEventListener('click', closeStartDay);
  $('bd-start-confirm').addEventListener('click', () => {
    const i = startingDay;
    closeStartDay();
    startDay(i);
  });
  startOverlay.addEventListener('click', e => {
    if (e.target === startOverlay) closeStartDay();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !startOverlay.hidden) closeStartDay();
  });

  /* ── End Day confirmation ──────────────────────────── */
  /* Ending a day is the moment the rep's log is closed, so it shows what the
     day came to before it is settled, and says what will happen to anything
     left open. */
  const endOverlay = $('bd-end-overlay');
  let endingDay = null;

  function elapsed(day) {
    if (day.startedMin == null) return t('common.empty');
    const mins = Math.max(1, (day.endedMin ?? SIM.minutes) - day.startedMin);
    const h = Math.floor(mins / 60), m = mins % 60;
    if (mins < 60) return t('common.elapsed.minutes', { m: mins });
    return m ? t('common.elapsed.hoursMinutes', { h, m }) : t('common.elapsed.hours', { h });
  }

  /* What the day came to if it ends now. Missed counts what is already
     missed and whatever is still open, since ending the day closes those
     too; cancelled and rescheduled visits are counted apart. */
  function openEndDay(i) {
    endingDay = i;
    const day = DAYS[i];
    const count = (...states) => day.visits.filter(v => states.includes(v.status)).length;
    const done = day.visits.filter(v => v.status === 'done');
    /* Distance counts the legs actually driven — the ones out of a stop the
       rep reached */
    const driven = done.reduce((n, v) => n + kmOf(v), 0);

    $('bd-end-title').textContent = t('endDay.title', { day: day.label, date: day.date });
    $('bd-sum-done').textContent = t('endDay.summary.doneValue', { done: done.length, total: onRoute(day).length });
    $('bd-sum-missed').textContent = String(count('missed', 'pending', 'active'));
    $('bd-sum-canceled').textContent = String(count('cancelled'));
    $('bd-sum-rescheduled').textContent = String(count('rescheduled'));
    $('bd-sum-time').textContent = elapsed(day);
    $('bd-sum-km').textContent = km(driven);

    endOverlay.hidden = false;
    $('bd-end-confirm').focus();
  }

  function closeEndDay() { endOverlay.hidden = true; endingDay = null; }

  $('bd-end-cancel').addEventListener('click', closeEndDay);
  /* PROTOTYPE ONLY: a day that ends with missed visits moves the simulated
     clock on to 10:00 PM, so Revise's time pickers have the whole day open
     (they grey out anything later than now). Not product behaviour. */
  const PROTO_REVISE_CLOCK = 22 * 60;
  $('bd-end-confirm').addEventListener('click', () => {
    const i = endingDay;
    closeEndDay();
    endDay(i);
    if (DAYS[i].visits.some(v => v.status === 'missed') && SIM.minutes < PROTO_REVISE_CLOCK) setSim({ minutes: PROTO_REVISE_CLOCK });
  });
  endOverlay.addEventListener('click', e => { if (e.target === endOverlay) closeEndDay(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !endOverlay.hidden) closeEndDay();
  });

  /* ── Visit ⋯ menu ───────────────────────────────────── */
  /* Handled before anything else on the row, so opening the menu on the
     visit in progress never also completes it (spec §5.1.3). */
  function closeVisitMenus(except) {
    daysEl.querySelectorAll('.bd-vmenu-wrap.open').forEach(w => {
      if (w === except) return;
      w.classList.remove('open');
      w.querySelector('.bd-vmenu').hidden = true;
      w.querySelector('.bd-vmore').setAttribute('aria-expanded', 'false');
    });
  }

  function toggleVisitMenu(wrap, focusFirst) {
    const open = !wrap.classList.contains('open');
    closeVisitMenus(wrap);
    wrap.classList.toggle('open', open);
    wrap.querySelector('.bd-vmenu').hidden = !open;
    wrap.querySelector('.bd-vmore').setAttribute('aria-expanded', String(open));
    if (open) {
      hideCard();
      if (focusFirst) wrap.querySelector('.bd-vmenu-item').focus();
    }
  }

  daysEl.addEventListener('click', e => {
    const more = e.target.closest('.bd-vmore');
    if (more) {
      e.stopPropagation();
      toggleVisitMenu(more.parentElement, e.detail === 0);   /* keyboard opens onto the first item */
      return;
    }
    const item = e.target.closest('.bd-vmenu-item');
    if (item) {
      e.stopPropagation();
      const row = item.closest('.bd-visit');
      const name = row.querySelector('.vname').textContent;
      closeVisitMenus();
      const d = Number(row.closest('.bd-day').dataset.day), v = Number(row.dataset.visit);
      const open = VISIT_ACTION_OPEN[item.dataset.action];
      if (open) open(d, v);
      else toast(t('beatDetail.toast.visitActionNotInPrototype', { action: actionLabel(item.dataset.action), name }));
      return;
    }
  }, true);

  document.addEventListener('click', e => {
    if (!e.target.closest('.bd-vmenu-wrap')) closeVisitMenus();
  });

  /* Escape closes and returns focus to the ⋯; arrows move through items */
  daysEl.addEventListener('keydown', e => {
    const wrap = e.target.closest('.bd-vmenu-wrap.open');
    if (!wrap) return;
    const items = [...wrap.querySelectorAll('.bd-vmenu-item')];
    const at = items.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      closeVisitMenus();
      wrap.querySelector('.bd-vmore').focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      items[(at + step + items.length) % items.length].focus();
    }
  });

  daysEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]');

    if (btn && btn.dataset.act === 'add') {
      openAddVisit(Number(btn.closest('.bd-day').dataset.day));
      return;
    }

    /* Starting or ending the day from its own row. Returning here keeps the
       click off the card, which would otherwise fold the day away. */
    if (btn && (btn.dataset.act === 'start' || btn.dataset.act === 'end' || btn.dataset.act === 'revise')) {
      if (btn.getAttribute('aria-disabled') === 'true') return;   /* the tooltip says why */
      const i = Number(btn.dataset.day);
      if (btn.dataset.act === 'start') openStartDay(i);
      else if (btn.dataset.act === 'revise') openRevise(i);
      else openEndDay(i);
      return;
    }

    /* A visit, or the day's Home or Office, in the list: take the map to its
       pin. The visit in progress still completes on its click, below — this
       only moves the map. */
    const vrow = e.target.closest('.bd-visit, .bd-place');
    if (vrow) {
      const d = Number(vrow.closest('.bd-day').dataset.day);
      focused = vrow.dataset.place
        ? { day: d, place: vrow.dataset.place }
        : { day: d, visit: Number(vrow.dataset.visit) };
      daysEl.querySelectorAll('.bd-focus').forEach(el => el.classList.remove('bd-focus'));
      vrow.classList.add('bd-focus');
      /* A stop in another open day takes the map to that day */
      if (d !== selectedDay) { selectedDay = d; render(); }
      /* One of several at a spot: fan them out so its own pin shows */
      const st = focused.place ? null : stackFor(d, focused.visit);
      setFan(fieldMap, st ? { day: d, key: st.key, members: st.members } : null);
      /* The map goes to it, so a pending or running hop stops */
      clearTimeout(hopTimer);
      fieldMap._hops.clear();
      popPinned = true;
      placeVisitPop();    /* shows at once; the glide's redraws keep it on the pin */
      panToStop(focused);
    }

    /* Completing the stop in hand */
    const row = e.target.closest('.bd-settleable');
    if (row) {
      const day = DAYS[Number(row.closest('.bd-day').dataset.day)];
      completeVisit(day, day.visits[Number(row.dataset.visit)]);
      return;
    }

    /* Anywhere on the card counts, except inside the visit list — a
       collapsed card is all header, so the whole thing is the hit area */
    if (e.target.closest('.bp-day-body')) return;
    const card = e.target.closest('.bd-day');
    if (!card) return;
    const i = Number(card.dataset.day);
    /* The whole header folds or opens its day. Opening one selects it, so
       the map follows the day just opened; folding leaves the selection
       where it is, even when the selected day folds. A visit row, or the
       day's stops on the map, select an open day without folding it. */
    const open = dayOpen(i);
    if (reviewing()) {
      if (open) reviewFolded.add(i); else reviewFolded.delete(i);
    } else if (open) openDays.delete(i);
    else openDays.add(i);
    if (!open && i !== selectedDay) { selectedDay = i; focused = null; }
    render();
  });

  /* ── Add Visit modal (Figma 4007:113738) ───────────── */
  const overlay = $('bd-overlay');
  const avTitle = $('bd-av-title');
  /* Module & Record: the lookup in src/record-picker.js */
  const avRecord = RecordPicker.create($('av-record-host'), {
    modules: RECORDS, placeholder: t('visitForm.placeholder.selectRecord'), mandatory: true, fieldId: 'av-record',
    onChange: () => setMsg(avRecord.field, ''),
  });
  const avType   = $('av-type');
  const avDur    = $('av-dur');
  const avDesc   = $('av-desc');

  /* Half-hour slots across a working day */
  const SLOTS = (() => {
    const out = [];
    for (let m = 9 * 60; m <= 17 * 60; m += 30) out.push(minutesToClock(m));
    return out;
  })();

  function minutesToClock(mins) {
    const h24 = Math.floor(mins / 60) % 24;
    const h = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h}:${String(mins % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
  }

  function clockToMinutes(label) {
    const [, h, m, ap] = label.match(/(\d+):(\d+) (AM|PM)/);
    return ((Number(h) % 12) + (ap === 'PM' ? 12 : 0)) * 60 + Number(m);
  }

  let addingTo = null;   // the day index the modal is filling

  function setMsg(field, text) {
    /* The message sits in the field's control, beside any unit wrapper */
    const msg = (field.closest('.bd-control') || field.parentElement).querySelector('.bd-msg');
    field.classList.toggle('invalid', Boolean(text));
    if (!msg) return;
    msg.textContent = text || '';
    msg.hidden = !text;
  }

  /* Fifteen minutes is what the other visits on these beats run to */
  const VISIT_MINUTES = 15;

  /* Where a visit added without a time begins: TRAVEL_MINUTES after the
     latest end among the day's timed visits, or 9:00 AM on an empty day */
  const TRAVEL_MINUTES = 15;
  function nextFreeStart(day) {
    const ends = day.visits.map(v => v.time.split(' to ')[1]).filter(t => t && /^\d/.test(t))
      .map(clockToMinutes);
    return ends.length ? minutesToClock(Math.max(...ends) + TRAVEL_MINUTES) : '9:00 AM';
  }

  /* Visit Duration is typed in minutes: whole numbers only, 1 to 480 */
  const MAX_VISIT_MINUTES = 480;
  function durationProblem(input) {
    const raw = input.value.trim();
    if (!raw) return t('visitForm.error.durationEmpty');
    const n = Number(raw);
    if (n < 1) return t('visitForm.error.durationMin');
    if (n > MAX_VISIT_MINUTES) return t('visitForm.error.durationMax', { max: MAX_VISIT_MINUTES });
    return '';
  }
  /* Digits only, as they are typed or pasted */
  function wireDuration(input) {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 3);
      setMsg(input, '');
    });
  }
  /* How long a "9:00 AM to 9:15 AM" span runs, in minutes */
  const spanMinutes = span => {
    const [from, to] = (span || '').split(' to ');
    return to && /^\d/.test(from) ? Math.max(1, clockToMinutes(to) - clockToMinutes(from)) : VISIT_MINUTES;
  };

  function openAddVisit(dayIndex) {
    addingTo = dayIndex;
    const day = DAYS[dayIndex];
    /* The title's • is drawn as the dialog's styled dot */
    avTitle.innerHTML = escape(t('addVisit.title', { day: day.label, date: day.date }))
      .replace('•', '<span class="dot">•</span>');

    avRecord.clear(); setMsg(avRecord.field, '');
    avType.value = ''; setMsg(avType, '');
    avDesc.value = '';
    avDur.value = String(VISIT_MINUTES); setMsg(avDur, '');

    overlay.hidden = false;
    avRecord.field.focus();
  }

  function closeAddVisit() {
    overlay.hidden = true;
    addingTo = null;
  }

  avType.addEventListener('change', () => setMsg(avType, ''));

  wireDuration(avDur);

  $('av-cancel').addEventListener('click', closeAddVisit);

  overlay.addEventListener('click', e => { if (e.target === overlay) closeAddVisit(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !overlay.hidden) closeAddVisit();
  });

  $('av-add').addEventListener('click', () => {
    let ok = true;
    if (!avRecord.value) { setMsg(avRecord.field, t('visitForm.error.selectRecord')); ok = false; }
    if (!avType.value)   { setMsg(avType, t('visitForm.error.selectType')); ok = false; }
    const durMsg = durationProblem(avDur);
    if (durMsg) { setMsg(avDur, durMsg); ok = false; }
    if (!ok) return;

    /* No time is asked for: the visit joins the end of the day, starting
       a travel allowance after the last visit ends (or when the day's
       first visit would, on an empty day) */
    const day = DAYS[addingTo];
    const time = timeRange(nextFreeStart(day), Number(avDur.value));
    const issues = isBU()
      ? limitIssues(day, { addVisits: 1, newEnd: clockToMinutes(time.split(' to ')[1]) }) : [];
    confirmLimits(issues, () => addVisitNow(day, time));
  });

  function addVisitNow(day, time) {
    /* Bottom-up: the manager's additions are approved as they are made.
       One the rep adds while editing for a resubmission goes for approval
       with the other changes; one added once the beat runs counts at once
       (default until the PM says otherwise). */
    day.visits.push({
      name: avRecord.value,
      module: avRecord.module || 'Contacts',
      type: avType.value,
      address: RECORD_ADDRESS[avRecord.value] || '',
      time,
      drive: '',
      comments: avDesc.value.trim(),
      status: 'pending',
      ...(isBU() && isManager() ? { approval: 'approved', addedByManager: true } : {}),
    });
    /* Every visit keeps a pin, so the map's numbers stay in step */
    const last = day.pins[day.pins.length - 1] || BEAT_HOME;
    day.pins.push({ x: last.x + 40, y: last.y + 30 });
    /* It starts after the day's last visit ends, so it is already the
       last in order; a re-sort here would leave the pins out of step */

    closeAddVisit();
    render();
    toast(t('beatDetail.toast.visitAdded', { name: avRecord.value, day: day.label }));
  }

  /* ── Route map ─────────────────────────────────────── */
  /* Placed on streets of the map image (src/maps/beat-map.webp) */
  const BEAT_HOME   = { x: 236, y: 618 };
  const BEAT_OFFICE = { x: 688, y: 546 };

  /* A day's route, leg by leg: Home, the visits still on it, Office, each
     leg along the streets (src/beat-routes.js, traced off the map image) —
     straight across for a pair of stops never traced, like a visit added
     on the page. A day with no visit left on it (all rejected) has no
     route at all. Each leg says whether it has been driven: every one up
     to the last visit done, and the drive in once the day has ended. */
  function dayLegs(i) {
    const day = DAYS[i];
    const on = day.pins.map((p, vi) => ({ p, v: day.visits[vi] || {} })).filter(s => !offRoute(s.v));
    if (!on.length) return [];
    const stops = [BEAT_HOME, ...on.map(s => s.p), BEAT_OFFICE];
    let driven = 0;
    on.forEach((s, k) => { if (s.v.status === 'done') driven = k + 1; });
    if (day.status === 'done') driven = stops.length - 1;
    const routes = window.BEAT_ROUTES || {};
    const legs = [];
    for (let k = 1; k < stops.length; k++) {
      const a = stops[k - 1], b = stops[k];
      const leg = routes[`${a.x},${a.y}>${b.x},${b.y}`];
      legs.push({ pts: leg ? leg.map(([x, y]) => ({ x, y })) : [a, b], driven: k <= driven });
    }
    return legs;
  }
  /* The same route as one polyline, for hit-testing */
  const dayRoute = i => dayLegs(i).flatMap((l, k) => (k ? l.pts.slice(1) : l.pts));

  /* A visit pin grows on an ease while it is under the pointer or its
     card is showing, and shrinks back on one once neither holds. Each map
     keeps its own: the stops that are moving, with where each set off
     from and when. */
  const PICK_MS = 220;
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function pickValue(map, key, now) {
    const a = map._pickAnims.get(key);
    if (!a) return 0;
    const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : PICK_MS;
    const t = dur ? Math.min(1, (now - a.start) / dur) : 1;
    const v = a.from + (a.to - a.from) * easeInOut(t);
    if (t === 1 && a.to === 0) map._pickAnims.delete(key);
    return v;
  }
  const pinKey = stop => (stop && !stop.place ? `${stop.day}:${stop.visit}` : null);
  /* Sends up the pins that should stand tall and down the rest, each from
     wherever it is now. Called from drawing too (the card is placed on
     every draw), so the redraw it needs waits for the next frame. */
  function liftPins(map) {
    const want = new Set([pinKey(map._hoverPin), pinKey(map._popPin)].filter(Boolean));
    const now = performance.now();
    let changed = false;
    for (const [key, a] of map._pickAnims) {
      if (a.to === 1 && !want.has(key)) { map._pickAnims.set(key, { from: pickValue(map, key, now), to: 0, start: now }); changed = true; }
    }
    for (const key of want) {
      const a = map._pickAnims.get(key);
      if (!a || a.to !== 1) { map._pickAnims.set(key, { from: pickValue(map, key, now), to: 1, start: now }); changed = true; }
    }
    if (changed && !map._pickRaf) map._pickRaf = requestAnimationFrame(() => { map._pickRaf = 0; map.draw(); });
  }
  function setHoverPin(map, stop) {
    if (pinKey(stop) === pinKey(map._hoverPin)) return;
    map._hoverPin = stop && !stop.place ? stop : null;
    liftPins(map);
  }
  const pickMoving = (map, now) => [...map._pickAnims.values()].some(a => now - a.start < PICK_MS);

  /* Everything that makes a plain FieldMap draw *this beat*. Factored out
     because there are two of them now — the one in the card and the one in
     the full-map sheet — and they must draw the day identically. */
  function configureBeatMap(fieldMap) {
  fieldMap._beatDays      = DAYS.map(d => ({ visits: d.pins }));
  fieldMap._beatHome      = BEAT_HOME;
  fieldMap._beatOffice    = BEAT_OFFICE;
  fieldMap._activeBeatDay = 0;
  fieldMap._pickAnims = new Map();      /* 'day:visit' → { from, to, start } */
  fieldMap._hoverPin = null;           /* the visit under the pointer */
  fieldMap._popPin = null;             /* the visit whose card is showing */
  fieldMap._lastStatus = new Map();    /* 'day:visit' → status at the last draw */
  fieldMap._doneAnims = new Map();     /* 'day:visit' → when its turn to done began */
  fieldMap._hops = new Map();          /* 'day:visit' → when its hop began */
  fieldMap._fan = null;                /* the stack fanned out: { day, key, members } */

  /* Panning or zooming folds a fanned stack back */
  const basePan = fieldMap.pan, baseZoom = fieldMap.zoom;
  fieldMap.pan = function (...a) { this._fan = null; this._fanAnim = null; return basePan.apply(this, a); };
  fieldMap.zoom = function (...a) { this._fan = null; this._fanAnim = null; return baseZoom.apply(this, a); };

  /* The canvas's backing store has to match its box, and the box changes
     for reasons no single event reports: switching layout, the card
     opening, the window or the embedding pane being dragged. Checking it
     as part of drawing keeps the two in step wherever the change came
     from, and costs two offset reads on a frame that was going to lay the
     map out anyway. */
  /* ── The map image ──────────────────────────────────── */
  /* A real street map (lower Manhattan) is the backdrop, at its original
     resolution. The beat's stops live in a 900 × 780 world inside it —
     the area the map opens on — and the rest of the image lies round it,
     there to pan into. Until the image has loaded and decoded, the area
     shows a skeleton in the map's colours and nothing is plotted; if it
     fails, the drawn map takes over. Pins and routes draw on top. */
  const WORLD_W = 900, WORLD_H = 780;
  /* Where the image sits in world units: 0.375 a source pixel, the beat's
     area starting 1450 px in and 290 px down (src/maps/beat-map.webp,
     5992 × 2670, Google's own buttons trimmed off) */
  const IMG_PX = 0.375;
  const IMG = { x: -1450 * IMG_PX, y: -290 * IMG_PX, w: 5992 * IMG_PX, h: 2670 * IMG_PX };
  /* Past this the image's own pixels start to show */
  const MAX_SCALE = 1.6;
  const mapImg = new Image();
  let mapState = 'loading';                 /* loading | ready | failed */
  fieldMap.area.classList.add('bd-map-loading');
  const settleMap = state => {
    mapState = state;
    fieldMap.area.classList.remove('bd-map-loading');
    fieldMap.draw();
  };
  mapImg.onload = () => (mapImg.decode ? mapImg.decode() : Promise.resolve())
    .catch(() => {}).then(() => settleMap('ready'));
  mapImg.onerror = () => settleMap('failed');
  mapImg.src = 'src/maps/beat-map.webp';

  /* The box in CSS pixels. The canvas itself is drawn at the screen's
     full density (devicePixelRatio) so the image and pins stay crisp on a
     Retina display; everything that pans, zooms or hit-tests works in
     these CSS pixels. */
  fieldMap.viewW = 0; fieldMap.viewH = 0; fieldMap.dpr = 1;

  /* The zoom the map opens at: the beat's area just filling the box */
  const openScale = map => Math.max(map.viewW / WORLD_W, map.viewH / WORLD_H);

  /* Keep the image under the whole box: no zooming out past it, no dragging
     an edge into view, and no zooming in past sharp */
  /* Default or Satellite (src/map-layers.js). The satellite picture sits
     on this image's grid, so it draws into the same rectangle — but it
     covers a little less, and on Satellite the view keeps inside that. */
  fieldMap._view = 'map';
  const SAT = {
    x: IMG.x + MapLayers.COVER.x * IMG_PX, y: IMG.y + MapLayers.COVER.y * IMG_PX,
    w: MapLayers.COVER.w * IMG_PX, h: MapLayers.COVER.h * IMG_PX,
  };
  const satPic = () => (fieldMap._view === 'satellite' ? MapLayers.satellite() : null);
  const mapBounds = () => (satPic() ? SAT : IMG);
  fieldMap.setView = function (view, done) {
    this._view = view;
    const settle = ok => { if (!ok) this._view = 'map'; this._clamp(); this.draw(); if (done) done(ok); };
    if (view !== 'satellite' || MapLayers.satellite(st => settle(st === 'ready'))) settle(true);
  };

  fieldMap._clamp = function () {
    if (mapState === 'failed') return FieldMap.prototype._clamp.call(this);
    const w = this.viewW, h = this.viewH, B = mapBounds();
    this.scale = Math.min(MAX_SCALE, Math.max(w / B.w, h / B.h, this.scale));
    this.panX = Math.min(-B.x * this.scale, Math.max(w - (B.x + B.w) * this.scale, this.panX));
    this.panY = Math.min(-B.y * this.scale, Math.max(h - (B.y + B.h) * this.scale, this.panY));
  };

  fieldMap.fit = function () {
    /* clientWidth, not offsetWidth: the sheet's map box carries a 1px
       border, and the canvas fills the content box inside it — measuring
       the border box made the backing store 2px bigger than the element
       and the whole map drew very slightly stretched. */
    const w = this.area.clientWidth, h = this.area.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    if (!w || !h || (this.viewW === w && this.viewH === h && this.dpr === dpr)) return false;
    this.viewW = w; this.viewH = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    /* Opens on the beat's area, centred and just filling the box */
    this.scale = mapState === 'failed' ? 0.65 : openScale(this);
    this.panX = w / 2 - (WORLD_W / 2) * this.scale;
    this.panY = h / 2 - (WORLD_H / 2) * this.scale;
    this._clamp();
    return true;
  };

  fieldMap.draw = function () {
    this.fit();
    const { ctx, canvas } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(this.dpr, this.dpr);                 /* draw in CSS pixels at full density */
    ctx.translate(this.panX, this.panY);
    ctx.scale(this.scale, this.scale);
    if (mapState === 'loading') { ctx.restore(); return; }   /* the skeleton is showing */
    if (mapState === 'ready') {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(satPic() || mapImg, IMG.x, IMG.y, IMG.w, IMG.h);
    } else {
      this._drawBackground(); this._drawBlocks(); this._drawWater(); this._drawRoads();
    }
    this._drawBeatRoutes(); this._drawBeatPins();
    ctx.restore();
  };

  /* The days behind the selected one draw first, so its route and pins
     always sit on top of theirs */
  const dayOrder = map => map._beatDays.map((d, i) => i)
    .sort((a, b) => (a === map._activeBeatDay) - (b === map._activeBeatDay));

  fieldMap._drawBeatRoutes = function () {
    const { ctx } = this;
    const stroke = (pts, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width / this.scale;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    };
    dayOrder(this).forEach(i => {
      const active = i === this._activeBeatDay;
      const legs = dayLegs(i);
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      /* Other days: the grey line on a white casing, so it reads on the
         street map and on satellite alike */
      if (!active) {
        legs.forEach(l => stroke(l.pts, 'rgba(255, 255, 255, 0.85)', 5.5));
        legs.forEach(l => stroke(l.pts, OFF_ROUTE, 3));
      }
      else {
        /* A fanned stack is what matters for now: the route steps back */
        if (this._fan && this._fan.day === i) ctx.globalAlpha = 1 - 0.65 * fanProgress(this);
        /* A completed day, selected, shows its whole route in colour: there
           is nothing left ahead to tell apart from what was driven */
        if (DAYS[i].status === 'done') legs.forEach(l => stroke(l.pts, '#5464f2', 4));
        else {
          /* What has been driven goes grey; what is still ahead keeps the
             link colour, drawn over it where the two meet */
          legs.filter(l => l.driven).forEach(l => stroke(l.pts, PIN_GREY, 4));
          legs.filter(l => !l.driven).forEach(l => stroke(l.pts, '#5464f2', 4));
        }
      }
      ctx.restore();
    });
  };

  /* Map markers: Soft pins (src/soft-pin.js, from the Figma "pins ref"
     files). Every stop stands as a pin on its point; Home and Office are
     round markers centred on theirs.
     Drawn in screen pixels, so they keep their size at any zoom. */
  const PIN_GREY = '#979faf';
  /* Other days' routes: the grey they always had, on a white casing that
     keeps them visible on satellite */
  const OFF_ROUTE = '#979faf';
  /* The Soft pin's head centre, in screen px above its tip */
  const PIN_HEAD = (SoftPin.TIP - SoftPin.HEAD) * SoftPin.K;

  /* Into screen pixels with the origin on a world point */
  function atPoint(map, p) {
    map.ctx.translate(p.x, p.y);
    map.ctx.scale(1 / map.scale, 1 / map.scale);
  }

  /* A visit on the selected day: a pin in its colour, a light ring round
     the number. The one under the pointer stands taller, lifted off the
     map by a shadow, growing from its tip so it stays on its point. */
  const PIN_PICKED = 1.3;

  /* A visit done: the pin turns green and its number becomes a tick (the
     number stays in the list). Points in the pin's 24-wide box. */
  const TICK = [[7.6, 12.4], [10.6, 15.3], [16.4, 9.0]];
  const TICK_LEN = Math.hypot(3, 2.9) + Math.hypot(5.8, 6.3);
  function strokeTick(ctx, progress) {
    ctx.beginPath();
    ctx.moveTo(...TICK[0]); ctx.lineTo(...TICK[1]); ctx.lineTo(...TICK[2]);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (progress < 1) ctx.setLineDash([TICK_LEN * progress, TICK_LEN]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  /* `pick` runs 0 (resting) to 1 (hovered), part way while it moves.
     `face` is what the pin carries: { no } a number, { tick } a tick drawn
     that far (0–1). `flip` (0–1, with `pop` and `ring`) is the turn from
     number to tick as a visit completes — see doneAnim(). */
  function drawVisitPin(map, p, color, face, pick, anim) {
    const done = face.tick !== undefined;
    softAt(map, p, done ? 'done' : 'day', { n: face.no, tick: face.tick }, pick, anim);
  }

  /* Every pin on this map is a Soft pin (src/soft-pin.js), drawn in screen
     pixels with its tip on the point. `pick` grows it from the tip and
     lifts it off the map with a shadow; `anim` turns it over (flipX),
     swells it (pop) and ripples a ring off its head (ring). */
  function softAt(map, p, kind, opts, pick, anim, size = 1) {
    const { ctx } = map;
    const K = SoftPin.K;
    ctx.save();
    atPoint(map, p);
    const k = (1 + (PIN_PICKED - 1) * pick) * (anim ? anim.pop : 1) * size;
    ctx.scale(k, k);
    /* A ring rippling out from the head as the tick lands */
    if (anim && anim.ring) {
      ctx.beginPath(); ctx.arc(0, -PIN_HEAD, 12 + 12 * anim.ring, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(15, 157, 88, ${0.45 * (1 - anim.ring)})`;
      ctx.lineWidth = 2 * (1 - anim.ring) + 0.5; ctx.stroke();
    }
    /* The turn: the pin narrows to its edge about its own centre line, so
       its tip stays on the point, and opens again showing the other face */
    if (anim && anim.flipX < 1) ctx.scale(Math.max(0.001, anim.flipX), 1);
    ctx.scale(K, K);
    ctx.translate(-24, -SoftPin.TIP);
    /* Shadows ignore the transform: sized in device pixels */
    const shadow = pick ? { color: `rgba(16, 24, 40, ${0.35 * pick})`, blur: 8 * map.dpr, y: 3 * map.dpr } : null;
    SoftPin.paint(ctx, kind, { ...opts, shadow });
    ctx.restore();
  }

  /* Rejected, missed or cancelled: the Soft pin with a cross or a bar, and
     no number. `kind` is the visit's status. */
  function drawMarkPin(map, p, kind, pick) {
    softAt(map, p, kind, {}, pick, null);
  }

  /* A visit turning done on the selected day: the pin turns over like a
     card — number on the way out, green on the way back — then the tick
     writes itself in, the pin swells a touch and settles, and a ring
     ripples off the head. 900 ms, on its own clock per pin. */
  const DONE_MS = 900;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  function doneAnim(map, key, now) {
    const start = map._doneAnims.get(key);
    if (start === undefined) return null;
    const t = (now - start) / DONE_MS;
    if (t >= 1) { map._doneAnims.delete(key); return null; }
    const turn = easeInOut(clamp01(t / 0.5));            /* 0 → 1 over the first half */
    return {
      back: turn >= 0.5,                                 /* past edge-on: the done face */
      flipX: Math.abs(Math.cos(Math.PI * turn)),
      tick: easeOut(clamp01((t - 0.45) / 0.35)),
      pop: 1 + 0.12 * Math.sin(Math.PI * clamp01((t - 0.4) / 0.45)),
      ring: t > 0.5 ? easeOut(clamp01((t - 0.5) / 0.5)) : 0,
    };
  }

  /* An other day's pin: white, a grey edge and grey dot, no number
     (soft-pin-other-detail). Hovered, it grows the same way (it opens
     that day). */
  function drawOffPin(map, p, pick) {
    softAt(map, p, 'muted', {}, pick, null, OFF_PIN_SIZE);
  }

  /* Home and Office: round, solid markers centred on their points
     (SoftPin.place), so they never read as a visit */
  function drawPlace(map, p, kind) {
    SoftPin.place(map.ctx, { x: p.x, y: p.y, scale: map.scale, kind });
  }

  /* A fanned stack's visits draw round, not as pins: a disc where a pin's
     head would be (so clicks, hovers and the card find them the same),
     joined to the real point by its leader */
  const ROUND_R = 12;
  function drawRoundVisit(map, p, color, face, pick) {
    const { ctx } = map;
    ctx.save();
    atPoint(map, p);
    const k = 1 + (PIN_PICKED - 1) * pick;
    ctx.translate(0, -PIN_HEAD);
    ctx.scale(k, k);
    if (pick) {
      ctx.shadowColor = `rgba(16, 24, 40, ${0.35 * pick})`;
      ctx.shadowBlur = 8 * map.dpr;
      ctx.shadowOffsetY = 3 * map.dpr;
    }
    ctx.beginPath(); ctx.arc(0, 0, ROUND_R, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = color; ctx.fill();
    ctx.translate(-12, -12);              /* the pin face's own frame */
    if (face.tick !== undefined) strokeTick(ctx, face.tick);
    else {
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${face.no > 9 ? 9 : 11}px "Zoho Puvi", Puvi, system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(face.no, 12, 12.5);
    }
    ctx.restore();
  }
  /* Rejected, missed or cancelled, round: white, grey edge, the red disc */
  function drawRoundMark(map, p, mark, pick) {
    const { ctx } = map;
    ctx.save();
    atPoint(map, p);
    const k = 1 + (PIN_PICKED - 1) * pick;
    ctx.translate(0, -PIN_HEAD);
    ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, ROUND_R, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = PIN_GREY; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ff5d5a'; ctx.fill();
    ctx.translate(-12, -12);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath();
    if (mark === 'cross') {
      ctx.moveTo(8.67, 8.67); ctx.lineTo(15.33, 15.33);
      ctx.moveTo(15.33, 8.67); ctx.lineTo(8.67, 15.33);
    } else {
      ctx.moveTo(7.29, 12); ctx.lineTo(16.71, 12);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* Behind a folded stack's pin: two paler Soft pins side by side along
     the x-axis, so the stack reads at a glance */
  function drawStackBack(map, p) {
    const { ctx } = map;
    [[6, 0], [3, 0]].forEach(([dx, dy], k) => {
      ctx.save();
      atPoint(map, p);
      ctx.translate(dx, dy);
      ctx.scale(SoftPin.K, SoftPin.K);
      ctx.translate(-24, -SoftPin.TIP);
      ctx.fillStyle = k ? '#a9b1f7' : '#c9cefb';
      ctx.fill(SoftPin.PATH);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.stroke(SoftPin.PATH);
      ctx.restore();
    });
  }

  /* On it: a dark "+N" badge at the head's top right, growing with the pin */
  function drawStackBadge(map, p, more, pick) {
    const { ctx } = map;
    const k = 1 + (PIN_PICKED - 1) * pick;
    ctx.save();
    atPoint(map, p);
    ctx.translate(12 * k, -28 * k);   /* the Soft head's top right */
    ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = '#313949'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 9.5px "Zoho Puvi", Puvi, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`+${more}`, 0, 0.5);
    ctx.restore();
  }

  /* The real point of a fanned stack, and a leader to each of its pins */
  function drawFanLeaders(map, d, f) {
    const { ctx } = map;
    const p = DAYS[d].pins[f.members[0]];
    ctx.save();
    ctx.globalAlpha = fanProgress(map);
    ctx.strokeStyle = '#8c91ab';
    ctx.lineWidth = 1.25 / map.scale;
    ctx.setLineDash([3 / map.scale, 3 / map.scale]);
    f.members.forEach(v => {
      const q = pinPoint(map, d, v);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y - PIN_HEAD / map.scale); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.5 / map.scale, 0, Math.PI * 2);
    ctx.fillStyle = '#5464f2'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5 / map.scale; ctx.stroke();
    ctx.restore();
  }

  /* A stop the rep has settled goes green on the map too, so the day's
     progress reads the same on both sides of the screen */
  fieldMap._drawBeatPins = function () {
    const now = performance.now();
    const ACTIVE = '#5464f2', DONE = '#12aa67';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* A fan belongs to the day on show, and to a stack still there */
    if (this._fan) {
      const st = this._fan.day === this._activeBeatDay && stackFor(this._fan.day, this._fan.members[0]);
      if (!st || st.key !== this._fan.key) { this._fan = null; this._fanAnim = null; }
      else this._fan.members = st.members;
    }
    /* The glide out or back in: done folding, the fan goes */
    const fanning = Boolean(this._fanAnim && now - this._fanAnim.start < FAN_MS);
    if (this._fanAnim && !fanning) {
      if (!this._fanAnim.to) this._fan = null;
      this._fanAnim = null;
    }
    dayOrder(this).forEach(i => {
      const day = this._beatDays[i];
      const active = i === this._activeBeatDay;
      const info = active ? routeInfo(i) : null;
      const fan = active && this._fan && this._fan.day === i ? this._fan : null;
      if (fan) drawFanLeaders(this, i, fan);
      let no = 0;
      const pins = [];
      day.visits.forEach((p, vi) => {
        const visit = DAYS[i].visits[vi] || {};
        const state = visit.status || 'pending';
        const key = `${i}:${vi}`;
        /* A visit that has just turned done on the selected day plays its
           turn; one already done when the page drew first does not */
        const was = this._lastStatus.get(key);
        if (active && !reduce && was && was !== 'done' && state === 'done') this._doneAnims.set(key, now);
        this._lastStatus.set(key, state);
        /* Rejected: shown on the selected day, off the route, no number.
           Awaiting the manager: not on the map at all. */
        const onIt = !offRoute(visit);
        if (onIt) no += 1;
        if (!onIt && !(active && state === 'rejected')) return;
        if (!active) { pins.push({ p, pick: pickValue(this, key, now), draw: pk => drawOffPin(this, p, pk) }); return; }
        /* Visits sharing a spot: folded, the first stands for them all;
           fanned, each stands on its place in the arc */
        const st = onIt ? info.stackOf[vi] : null;
        const open = Boolean(st && fan && fan.key === st.key);
        if (st && !open && st.members[0] !== vi) return;
        const base = open ? pinPoint(this, i, vi) : p;
        /* A row rested on in the list hops its pin once (as in Create Beat) */
        const lift = hopLift(this, key, now);
        const at = lift ? { x: base.x, y: base.y - lift / this.scale } : base;
        const n = no;
        /* A folded stack takes the colour of its next visit not yet
           settled, so a finished stop never hides work still to do */
        const folded = st && !open;
        const shownVi = folded
          ? (st.members.find(m => !['done', 'missed', 'cancelled'].includes(DAYS[i].visits[m].status)) ?? vi)
          : vi;
        const shown = folded ? (DAYS[i].visits[shownVi].status || 'pending') : state;
        const anim = shown === 'done' && shownVi === vi ? doneAnim(this, key, now) : null;
        const face = open ? (shown === 'rejected' ? pk => drawRoundMark(this, at, 'cross', pk)
            : shown === 'missed' || shown === 'cancelled' ? pk => drawRoundMark(this, at, 'bar', pk)
            : shown === 'done' ? pk => drawRoundVisit(this, at, DONE, { tick: anim ? anim.tick : 1 }, pk)
            : pk => drawRoundVisit(this, at, ACTIVE, { no: n }, pk))
          : shown === 'rejected' || shown === 'missed' || shown === 'cancelled' ? pk => drawMarkPin(this, at, shown, pk)
          : shown === 'done' ? pk => (anim && !anim.back
            ? drawVisitPin(this, at, ACTIVE, { no: n }, pk, anim)
            : drawVisitPin(this, at, DONE, { tick: anim ? anim.tick : 1 }, pk, anim))
          : pk => drawVisitPin(this, at, ACTIVE, { no: n }, pk);
        const pinDraw = folded
          ? pk => { drawStackBack(this, at); face(pk); drawStackBadge(this, at, st.members.length - 1, pk); }
          : face;
        /* …with ripples spreading round its point on the ground */
        const hopStart = this._hops.get(key);
        const draw = hopStart === undefined ? pinDraw
          : pk => { FieldMap.drawPinRipple(this.ctx, base.x, base.y, this.scale, now - hopStart); pinDraw(pk); };
        pins.push({ p: at, pick: pickValue(this, key, now), draw, lifted: Boolean(anim) });
      });
      /* A stop hovered, turning over, or on its way up or down draws last,
         over its neighbours */
      pins.filter(x => !x.pick && !x.lifted).forEach(x => x.draw(0));
      pins.filter(x => x.pick || x.lifted).sort((a, b) => a.pick - b.pick).forEach(x => x.draw(x.pick));
    });
    drawPlace(this, this._beatHome,   'start');
    drawPlace(this, this._beatOffice, 'end');
    /* Keep drawing while a pin is growing, shrinking or turning over */
    if ((pickMoving(this, now) || this._doneAnims.size || fanning || this._hops.size) && !this._pickRaf) {
      this._pickRaf = requestAnimationFrame(() => { this._pickRaf = 0; this.draw(); });
    }
  };

  fieldMap.resize = function () { this.fit(); this.draw(); };
  SoftPin.whenFontReady(fieldMap);   /* pin numbers in Zoho Puvi */
  return fieldMap;
  }

  /* ── Picking a day off the map ──────────────────────── */
  /* The days a rep is not on are drawn dashed and grey behind the one they
     are. Clicking one of those routes moves the whole view onto that day —
     the timeline, the card's map and the sheet's, because all three draw
     from selectedDay. */
  function distToSegment(px, py, a, b) {
    const vx = b.x - a.x, vy = b.y - a.y;
    const len = vx * vx + vy * vy;
    let t = len ? ((px - a.x) * vx + (py - a.y) * vy) / len : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (a.x + t * vx), py - (a.y + t * vy));
  }

  /* A visit pin's tip is on its point: its head is centred HEAD_UP screen
     pixels above it, and it stands VISIT_PIN_H tall (see drawVisitPin) */
  const HEAD_UP = 18, VISIT_PIN_H = 31;   /* the Soft pin, 26 px across */
  /* Other days' pins stand smaller than the selected day's, so the day
     in view leads and the rest read as background (drawOffPin) */
  const OFF_PIN_SIZE = 0.72;
  /* Other days' pins are drawn smaller, so their heads sit lower */
  const headUp = (map, d) => (d === map._activeBeatDay ? HEAD_UP : HEAD_UP * OFF_PIN_SIZE);

  /* Which day a point landed on, or -1. Stops are tested before the lines
     between them, so a pin always wins over a route passing behind it. The
     tolerances are in screen pixels, hence the division by scale. */
  function dayAt(map, mx, my) {
    const [wx, wy] = map.screenToWorld(mx, my);
    let hit = -1, best = Infinity;

    const pinTol = 15 / map.scale;
    DAYS.forEach((day, i) => day.pins.forEach(p => {
      const d = Math.hypot(p.x - wx, p.y - headUp(map, i) / map.scale - wy);
      if (d <= pinTol && d < best) { best = d; hit = i; }
    }));
    if (hit !== -1) return hit;

    const lineTol = 10 / map.scale;
    DAYS.forEach((day, i) => {
      const pts = dayRoute(i);
      for (let k = 1; k < pts.length; k++) {
        const d = distToSegment(wx, wy, pts[k - 1], pts[k]);
        if (d <= lineTol && d < best) { best = d; hit = i; }
      }
    });
    return hit;
  }

  /* The stop under a point, or null — the pin test of dayAt() on its own */
  function visitAt(map, mx, my) {
    const [wx, wy] = map.screenToWorld(mx, my);
    const tol = 15 / map.scale;
    let hit = null, best = Infinity;
    DAYS.forEach((day, d) => day.pins.forEach((_, v) => {
      if (!day.visits[v] || hiddenInStack(map, d, v)) return;
      const p = pinPoint(map, d, v);
      const dist = Math.hypot(p.x - wx, p.y - headUp(map, d) / map.scale - wy);
      if (dist <= tol && dist < best) { best = dist; hit = { day: d, visit: v }; }
    }));
    return hit;
  }

  /* Home and Office are round markers centred on their point
     (SoftPin.place, PLACE_PX across). A hit anywhere on one counts, for
     the day on the map. */
  const RING_R = SoftPin.PLACE_PX / 2;
  function placeAt(map, mx, my) {
    for (const [kind, pt] of [['home', BEAT_HOME], ['office', BEAT_OFFICE]]) {
      const [sx, sy] = map.worldToScreen(pt.x, pt.y);
      if (Math.hypot(mx - sx, my - sy) <= RING_R) {
        return { day: selectedDay, place: kind };
      }
    }
    return null;
  }

  /* A visit's pin wins over a marker it overlaps */
  const stopAt = (map, mx, my) => visitAt(map, mx, my) || placeAt(map, mx, my);

  const stopPoint = stop => stop.place
    ? (stop.place === 'home' ? BEAT_HOME : BEAT_OFFICE)
    : pinPoint(fieldMap, stop.day, stop.visit);

  const stopExists = stop => Boolean(stop && DAYS[stop.day] &&
    (stop.place || DAYS[stop.day].visits[stop.visit]));

  /* Glide the map onto one stop, zooming in if it is further out than
     this. A short ease rather than a jump, so the eye follows. */
  const FOCUS_SCALE = 1.4;
  function panToStop(stop) {
    const map = fieldMap, pin = stopPoint(stop);
    if (!pin) return;
    const from = { s: map.scale, x: map.panX, y: map.panY };
    const s1 = Math.max(map.scale, FOCUS_SCALE);
    const to = { s: s1, x: map.viewW / 2 - pin.x * s1, y: map.viewH / 2 - pin.y * s1 };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now(), DUR = reduce ? 0 : 350;
    cancelAnimationFrame(panToStop._raf);
    const step = now => {
      const t = DUR ? Math.min(1, (now - start) / DUR) : 1;
      const k = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;   /* ease-in-out */
      map.scale = from.s + (to.s - from.s) * k;
      map.panX = from.x + (to.x - from.x) * k;
      map.panY = from.y + (to.y - from.y) * k;
      map.draw();
      if (t < 1) panToStop._raf = requestAnimationFrame(step);
      else { map._clamp(); map.draw(); }
    };
    panToStop._raf = requestAnimationFrame(step);
  }

  /* Bring the focused row into the middle of the list, if it is not in view */
  function revealFocusedRow() {
    const row = daysEl.querySelector('.bd-focus');
    if (!row || !scroller) return;
    const box = scroller.getBoundingClientRect(), r = row.getBoundingClientRect();
    /* The day's header pins over the top of the list, so a row under it
       is not in view (10 floating gap + 8 room) */
    const head = row.closest('.bd-day')?.querySelector('.bp-day-header');
    const top = box.top + (head ? head.offsetHeight : 0) + 18;
    if (r.top >= top && r.bottom <= box.bottom - 8) return;
    scroller.scrollTop += r.top - box.top - (box.height - r.height) / 2;
  }

  function bindDayPicking(map) {
    const at = e => {
      const r = map.canvas.getBoundingClientRect();
      return dayAt(map, e.clientX - r.left, e.clientY - r.top);
    };

    map.canvas.addEventListener('click', e => {
      if (map.didDrag) return;
      /* A stop: open its day in the list and point at its row */
      const r = map.canvas.getBoundingClientRect();
      const stop = stopAt(map, e.clientX - r.left, e.clientY - r.top);
      /* A folded stack on the day on show: the click fans it out */
      const st = stop && !stop.place && stop.day === map._activeBeatDay ? stackFor(stop.day, stop.visit) : null;
      if (st && !(fanOpen(map) && map._fan.key === st.key && map._fan.day === stop.day)) {
        popHover = null;
        setFan(map, { day: stop.day, key: st.key, members: st.members });
        return;
      }
      /* Any click that is not on a fanned pin folds the fan back */
      if (map._fan && !(stop && st)) setFan(map, null);
      if (stop) {
        focused = stop;
        popPinned = true;
        selectedDay = stop.day;
        openDays.add(stop.day);
        reviewFolded.delete(stop.day);
        render();
        revealFocusedRow();
        placeVisitPop();
        return;
      }
      /* Anywhere else on the map puts a pinned card away */
      if (popPinned) { popPinned = false; placeVisitPop(); }
      const i = at(e);
      if (i === -1 || i === selectedDay) {
        /* ...and sets the picked stop back down */
        if (focused) { focused = null; render(); }
        return;
      }
      selectedDay = i;
      openDays.add(i);
      reviewFolded.delete(i);
      focused = null;
      render();
      revealDay(i);
    });

    /* So the routes read as something you can click */
    map.canvas.addEventListener('mousemove', e => {
      if (map.isDragging) return;
      map.canvas.classList.toggle('bd-over-route', at(e) !== -1);
      const r = map.canvas.getBoundingClientRect();
      setHoverPin(map, visitAt(map, e.clientX - r.left, e.clientY - r.top));
    });
    map.canvas.addEventListener('mouseleave', () => {
      map.canvas.classList.remove('bd-over-route');
      setHoverPin(map, null);
    });
  }

  const fieldMap = configureBeatMap(new FieldMap('map-canvas', 'map-area'));
  window.bdMap = fieldMap;
  bindDayPicking(fieldMap);

  /* ── Visit card on the map ─────────────────────────── */
  /* Hovering a stop on the map shows its card; clicking a stop — on the
     map or in the list — pins the card there until a click lands outside
     it. The list itself never opens a card on hover. The card sits above
     its pin and follows it through every pan and zoom, because each
     redraw of the map places it again. */
  const VISIT_POP_DELAY = 250;
  const VISIT_POP_HIDE  = 150;
  const CRM_TAB = { Contacts: 'Contacts', Leads: 'Leads', Accounts: 'Accounts', Deals: 'Potentials' };

  const visitPop = document.createElement('div');
  visitPop.className = 'bd-vpop';
  visitPop.setAttribute('role', 'dialog');
  visitPop.setAttribute('aria-label', t('visitCard.ariaLabel'));
  visitPop.hidden = true;
  $('map-area').appendChild(visitPop);

  let popHover = null;        /* the stop under the pointer on the map */
  let popPinned = false;      /* the focused visit's card stays open */
  let popShown = null, popTimer = 0, popHideTimer = 0;

  /* One compact block, in the order a manager scans it: which stop and
     what for, then when, then where. The way into the record rides on
     the name's line, so the card needs no footer. */
  const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function visitPopHtml(d, v) {
    const day = DAYS[d], visit = day.visits[v];
    const when = visit.status === 'done' && visit.actual ? visit.actual : visit.time;
    const [dd, mon] = day.date.split(' ');
    const weekday = WEEKDAY[new Date(`${mon} ${dd}, 2026`).getDay()];
    const tag = tagFor(day, visit);
    const tab = CRM_TAB[visit.module] || 'Contacts';
    return `
      <div class="bd-vpop-head">
        <p class="bd-vpop-name">${escape(visit.name)}</p>
        <a class="bd-vpop-open" href="https://crm.zoho.com/crm/tab/${tab}" target="_blank" rel="noopener"
           aria-label="${escape(t('visitCard.open.ariaLabel', { name: visit.name }))}">${escape(t('visitCard.open'))} <i class="ti ti-external-link" aria-hidden="true"></i></a>
      </div>
      <p class="bd-vpop-sub">${escape(visit.type)}<span class="dot">•</span>${escape(visit.module)}${tag
        ? `<span class="dot">•</span><span class="bd-vpop-state ${tag.cls}">${escape(tag.label)}</span>` : ''}</p>
      <p class="bd-vpop-row"><i class="ti ti-clock" aria-hidden="true"></i>
        <span>${weekday}, ${mon} ${dd} · ${escape(when).replace(' to ', ' – ')}</span></p>
      <p class="bd-vpop-row bd-vpop-addr-row"><i class="ti ti-map-pin" aria-hidden="true"></i>
        <span class="bd-vpop-addr">${escape(visit.address || t('visitCard.noAddress'))}</span></p>`;
  }

  /* A folded stack: how many visits share the spot, their numbers, and the
     building's address without the floor */
  function stackPopHtml(d, st) {
    const { no } = routeInfo(d);
    const first = DAYS[d].visits[st.members[0]];
    const building = (first.address || '').replace(/,\s*Floor [^,]+/i, '');
    return `
      <p class="bd-vpop-name">${escape(t('beatDetail.map.stack.title', { count: st.members.length }))}</p>
      <p class="bd-vpop-sub">${escape(t('beatDetail.map.stack.hint', { numbers: st.members.map(m => no[m]).join(', ') }))}</p>
      <p class="bd-vpop-row bd-vpop-addr-row"><i class="ti ti-map-pin" aria-hidden="true"></i>
        <span class="bd-vpop-addr">${escape(building || t('visitCard.noAddress'))}</span></p>`;
  }

  /* Home and Office: where the day starts or ends, and nothing more */
  function placePopHtml(kind) {
    const place = kind === 'home' ? HOME : OFFICE;
    return `
      <p class="bd-vpop-name">${escape(place.title)}</p>
      <p class="bd-vpop-row"><i class="ti ti-map-pin" aria-hidden="true"></i>
        <span class="bd-vpop-addr">${escape(place.addr)}</span></p>`;
  }

  /* Whatever the card should show now: the hovered stop, else the pinned one */
  /* The visit whose card is showing keeps its pin standing tall */
  function popPinIs(stop) {
    fieldMap._popPin = stop;
    liftPins(fieldMap);
  }

  function placeVisitPop() {
    const want = popHover || (popPinned && focused) || null;
    if (!stopExists(want)) { visitPop.hidden = true; popShown = null; popPinIs(null); return; }
    /* Hovering a folded stack: how many visits, and their numbers */
    const st = !want.place && want === popHover ? stackFor(want.day, want.visit) : null;
    const asStack = Boolean(st && !(fanOpen(fieldMap) && fieldMap._fan.key === st.key && fieldMap._fan.day === want.day));
    const key = `${want.day}:${want.place || want.visit}${asStack ? ':stack' : ''}`;
    if (popShown !== key) {
      visitPop.innerHTML = want.place ? placePopHtml(want.place)
        : asStack ? stackPopHtml(want.day, st) : visitPopHtml(want.day, want.visit);
      visitPop.classList.toggle('bd-vpop-place', Boolean(want.place));
      popShown = key;
    }
    const pin = stopPoint(want);
    const [px, py] = fieldMap.worldToScreen(pin.x, pin.y);
    const W = fieldMap.viewW, H = fieldMap.viewH;
    /* A stop panned out of view takes its card with it */
    if (px < 0 || py < 0 || px > W || py > H) { visitPop.hidden = true; popPinIs(null); return; }
    visitPop.hidden = false;
    popPinIs(want);
    const w = visitPop.offsetWidth, h = visitPop.offsetHeight;
    /* A visit pin stands above its point; Home and Office ring it */
    const pinH = VISIT_PIN_H * 1.3;   /* its pin stands tall while the card shows: PIN_PICKED */
    const topEdge = want.place ? py - RING_R - 6 : py - pinH - 6;
    const bottomEdge = want.place ? py + RING_R + 6 : py + 6;
    const above = topEdge - h >= 8;
    const left = Math.min(Math.max(8, px - w / 2), W - w - 8);
    visitPop.style.left = `${left}px`;
    visitPop.style.top = `${above ? topEdge - h : bottomEdge}px`;
    visitPop.classList.toggle('below', !above);
    visitPop.style.setProperty('--arrow-x', `${Math.max(14, Math.min(px - left, w - 14))}px`);
  }

  const baseDraw = fieldMap.draw;
  fieldMap.draw = function () { baseDraw.call(this); placeVisitPop(); };

  fieldMap.canvas.addEventListener('mousemove', e => {
    if (fieldMap.isDragging) return;
    const r = fieldMap.canvas.getBoundingClientRect();
    const stop = stopAt(fieldMap, e.clientX - r.left, e.clientY - r.top);
    const same = sameStop(stop, popHover);
    if (same) { clearTimeout(popHideTimer); return; }
    clearTimeout(popTimer);
    if (stop) {
      clearTimeout(popHideTimer);
      popTimer = setTimeout(() => { popHover = stop; placeVisitPop(); }, VISIT_POP_DELAY);
    } else if (popHover) {
      popHideTimer = setTimeout(() => { popHover = null; placeVisitPop(); }, VISIT_POP_HIDE);
    }
  });

  fieldMap.canvas.addEventListener('mouseleave', () => {
    clearTimeout(popTimer);
    popHideTimer = setTimeout(() => { popHover = null; placeVisitPop(); }, VISIT_POP_HIDE);
  });

  /* The pointer may cross into the card, to reach Open in CRM */
  visitPop.addEventListener('mouseenter', () => clearTimeout(popHideTimer));
  visitPop.addEventListener('mouseleave', () => {
    popHideTimer = setTimeout(() => { popHover = null; placeVisitPop(); }, VISIT_POP_HIDE);
  });

  /* Escape folds a fanned stack back */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && fieldMap._fan) setFan(fieldMap, null);
  });

  /* A click anywhere but the card, a stop or a visit row puts it away */
  document.addEventListener('click', e => {
    if (!popPinned) return;
    if (e.target.closest('.bd-vpop, .bd-visit, .bd-place, #map-canvas')) return;
    popPinned = false;
    placeVisitPop();
  });

  fieldMap.resize();

  /* A resized window changes the map's box too */
  window.addEventListener('resize', () => fieldMap.resize());

  /* ── Layout toggle ─────────────────────────────────── */
  /* Only the arrangement changes; every behaviour above is shared. */
  const content = $('bd-content');
  const LAYOUT_KEY = 'bd-layout';

  function setLayout(type) {
    layout = type;
    content.classList.toggle('type-1', type === '1');
    /* Type 3 is Type 2's arrangement with the day's action moved, so it
       wears type-2 as well and inherits the whole layout rather than
       copying thirty selectors */
    content.classList.toggle('type-2', type === '2' || type === '3');
    content.classList.toggle('type-3', type === '3');
    document.querySelectorAll('.bd-layout-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.layout === type));
    /* Reaches the rail and the toolbar button, both outside .bp-content */
    document.body.classList.toggle('bd-in-list', type === '2' || type === '3');
    try { localStorage.setItem(LAYOUT_KEY, type); } catch { /* private mode */ }
    render();   /* the action moves between the toolbar and the day rows */
    /* Flush the new arrangement, then fit the canvas to it */
    void content.offsetWidth;
    fieldMap.resize();
    if (window.bdMarkRail) window.bdMarkRail();   /* the column's travel changed */
  }

  document.querySelector('.bd-layout').addEventListener('click', e => {
    const btn = e.target.closest('.bd-layout-btn');
    if (btn) setLayout(btn.dataset.layout);
  });

  /* The switch is hidden and the page is fixed on Type 3 — Type 2's
     layout with Start / End on the day row — so a layout remembered from
     before must not win: with no switch, it could not be undone. Unhide
     .bd-layout to compare the types again. */
  const FIXED_LAYOUT = '3';
  const switchShown = !document.querySelector('.bd-layout').hidden;
  let savedLayout = FIXED_LAYOUT;
  if (switchShown) {
    try { savedLayout = localStorage.getItem(LAYOUT_KEY) || FIXED_LAYOUT; } catch { /* private mode */ }
    if (!['1', '2', '3'].includes(savedLayout)) savedLayout = FIXED_LAYOUT;
  }
  setLayout(savedLayout);


  /* ── The related-list rail (Type 2) ────────────────── */
  /* The related lists carry no expand/collapse of their own — this rail is
     what moves between them. Closed on arrival; the toggle beside the tab
     pill opens it, and an item brings its card to the top of the column.
     The highlight follows the column as it scrolls, so the rail always says
     where the reader is. */
  const rail = $('bd-rlist');
  const railToggle = $('bd-rlist-toggle');
  const railItems = [...rail.querySelectorAll('.bd-rlist-item')];

  railToggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('bd-rlist-open');
    railToggle.setAttribute('aria-expanded', String(open));
    railToggle.setAttribute('aria-label', t(open ? 'beatDetail.relatedRail.toggle.hide' : 'beatDetail.relatedRail.toggle.show'));
    /* The column just changed width, and the map canvas with it. Reading a
       layout property flushes the new width, so the canvas can be fitted
       here and now rather than from a frame that may never be scheduled. */
    void content.offsetWidth;
    fieldMap.resize();
  });

  rail.addEventListener('click', e => {
    const item = e.target.closest('.bd-rlist-item');
    if (!item) return;
    const card = $(item.dataset.target);
    if (!card) return;
    /* Relative, not card.offsetTop: the cards' offsetParent is the page,
       not the scrolling column. Assigning scrollTop rather than asking for
       behavior: 'smooth' — the column carries scroll-behavior in CSS, which
       animates where it can and lands the jump where it cannot. */
    content.scrollTop += card.getBoundingClientRect().top - content.getBoundingClientRect().top;
    /* Light the item up from the click rather than waiting for the scroll
       it causes: the glide takes a moment, and the last card can only come
       part of the way up when the column runs out of travel */
    railItems.forEach(i => i.classList.toggle('active', i === item));
    pinned = item;
  });

  /* A clicked item stays lit through the scroll it causes, even when the
     column bottoms out before its card reaches the top. The reader's own
     scrolling hands the highlight back to markRail(). */
  let pinned = null;
  ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(type =>
    content.addEventListener(type, () => { pinned = null; }, { passive: true }));

  /* The last listed card whose top has passed the top of the column is
     the one being read — except at the very bottom, where the last card may
     never reach the top and is nonetheless what the reader is looking at.
     Above Notes the reader is on the Beat Detail View or summary, which the
     rail does not list, so nothing is marked. */
  function markRail() {
    if (pinned) return;
    /* Only meaningful when there is travel to be at the end of */
    const travel = content.scrollHeight - content.clientHeight;
    const atEnd = travel > 2 && content.scrollTop >= travel - 2;
    let current = atEnd ? railItems[railItems.length - 1] : null;
    if (!atEnd) {
      const edge = content.getBoundingClientRect().top + 8;
      railItems.forEach(item => {
        const card = $(item.dataset.target);
        if (card && card.getBoundingClientRect().top <= edge) current = item;
      });
    }
    railItems.forEach(item => item.classList.toggle('active', item === current));
  }

  /* ── Business card on a visit's name ───────────────── */
  /* Opens after a short rest on the name, so passing the pointer over the
     timeline does not flash cards; stays while the pointer moves from the
     name into the card, and closes shortly after it leaves both. */
  const SHOW_DELAY = 500;
  const HIDE_DELAY = 150;
  const card = document.createElement('div');
  card.className = 'bd-bcard';
  card.setAttribute('role', 'tooltip');
  card.hidden = true;
  document.body.appendChild(card);
  let showTimer = 0, hideTimer = 0, cardFor = null;

  function cardHtml(visit) {
    const info = CARDS[visit.name] || {};
    const fields = CARD_FIELDS[visit.module] || CARD_FIELDS.Contacts;
    const rows = fields.map(([label, key, isPhone]) => {
      const value = info[key];
      const shown = escape(value || t('common.empty'));
      return `<dt>${escape(t(`bizCard.field.${label}`))}</dt><dd><span class="bd-bcard-val" data-trunc>${shown}</span>${isPhone && value
        ? '<img src="src/phone-small.svg" alt="" aria-hidden="true" />' : ''}</dd>`;
    }).join('');
    return `
      <div class="bd-bcard-head">
        <span class="bd-bcard-avatar" aria-hidden="true">${escape(visit.name.charAt(0))}</span>
        <div class="bd-bcard-title">
          <p class="bd-bcard-name">${escape(visit.name)}</p>
          <p class="bd-bcard-sub">${escape(info.sub || visit.module)}</p>
        </div>
      </div>
      <dl class="bd-bcard-fields">${rows}</dl>`;
  }

  /* Below the name with the arrow under its first letters; above it when
     there is no room below, and never past the window's edges */
  function placeCard(nameEl) {
    const r = nameEl.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const below = r.bottom + 10 + h <= window.innerHeight - 8;
    const left = Math.min(Math.max(8, r.left - 20), window.innerWidth - w - 8);
    card.style.left = `${left}px`;
    card.style.top = `${below ? r.bottom + 10 : r.top - 10 - h}px`;
    card.classList.toggle('above', !below);
    card.style.setProperty('--arrow-x', `${Math.max(12, Math.min(r.left - left + 10, w - 32))}px`);
  }

  function hideCard() {
    clearTimeout(showTimer);
    hideTruncTip();   /* a value's tooltip goes with its card */
    card.hidden = true;
    cardFor = null;
  }

  /* The visit's name is a link to its record, opened in a new tab: hover
     shows only the link colour and underline (the business card is off),
     and a click confirms with a toast. Capture phase, so the click does
     not also select the visit on the map. */
  daysEl.addEventListener('click', e => {
    const nameEl = e.target.closest('.vname');
    if (!nameEl) return;
    e.preventDefault();
    e.stopPropagation();
    toast(t('beatDetail.toast.recordOpened', { name: nameEl.textContent }));
  }, true);

  card.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  card.addEventListener('mouseleave', () => { hideTimer = setTimeout(hideCard, HIDE_DELAY); });
  content.addEventListener('scroll', hideCard, { passive: true });
  if (scroller) scroller.addEventListener('scroll', hideCard, { passive: true });
  window.addEventListener('resize', hideCard);

  /* ── Tooltip for cut-off text (Figma 6444:572054) ───── */
  /* Anything marked data-trunc that ends in an ellipsis shows its full text
     here on hover — the address, the visit type, a business-card value.
     Text that fits shows nothing. One tooltip serves the timeline and the
     card, and it sits above the card. */
  const truncTip = document.createElement('div');
  truncTip.className = 'bd-trunc-tip';
  truncTip.setAttribute('role', 'tooltip');
  truncTip.hidden = true;
  document.body.appendChild(truncTip);
  let truncTimer = 0;

  const hideTruncTip = () => { clearTimeout(truncTimer); truncTip.hidden = true; };

  /* Below the element, or above it when there is no room */
  /* The approve and reject buttons, and the address switch, take the
     black tooltip (Figma 6996:570505), centred on them */
  function placeTruncTip(el, above = false) {
    const dark = el.classList.contains('bu-icon') || el.id === 'bd-addr-link';
    truncTip.classList.toggle('bd-tip-dark', dark);
    truncTip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = truncTip.offsetWidth, h = truncTip.offsetHeight;
    const below = above ? r.top - 6 - h < 8 : r.bottom + 6 + h <= window.innerHeight - 8;
    const left = dark ? r.left + r.width / 2 - w / 2 : r.left;
    truncTip.style.left = `${Math.min(Math.max(8, left), window.innerWidth - w - 8)}px`;
    truncTip.style.top = `${below ? r.bottom + 6 : r.top - 6 - h}px`;
  }

  /* Set by the simulator's Show content keys; while on, the tooltip names
     keys instead */
  let showKeys = false;

  /* Also carries a fixed message for anything marked data-tip — the reason
     a greyed-out Start cannot be used — which shows whether or not the
     text is cut off */
  function onTruncOver(e) {
    if (showKeys) return;
    const el = e.target.closest('[data-trunc], [data-tip]');
    if (!el) return;
    if (!el.dataset.tip && el.scrollWidth <= el.clientWidth) return;
    clearTimeout(truncTimer);
    /* Cut-off text waits a little longer and opens above it, so moving
       across the list does not flash tooltips (handoff §8) */
    const cut = !el.dataset.tip;
    truncTimer = setTimeout(() => {
      truncTip.textContent = el.dataset.tip || el.textContent.trim();
      placeTruncTip(el, cut);
    }, cut ? 500 : 300);
  }

  function onTruncOut(e) {
    const el = e.target.closest('[data-trunc], [data-tip]');
    if (el && !el.contains(e.relatedTarget)) hideTruncTip();
  }

  [daysEl, card].forEach(root => {
    root.addEventListener('mouseover', onTruncOver);
    root.addEventListener('mouseout', onTruncOut);
  });
  /* A blocked Start explains itself to the keyboard too */
  daysEl.addEventListener('focusin', e => { if (e.target.matches('[data-tip]')) onTruncOver(e); });
  daysEl.addEventListener('focusout', e => { if (e.target.matches('[data-tip]')) hideTruncTip(); });
  content.addEventListener('scroll', hideTruncTip, { passive: true });
  if (scroller) scroller.addEventListener('scroll', hideTruncTip, { passive: true });

  /* ── Show Address ──────────────────────────────────── */
  /* Every address in the list — the visits', Home's and Office's — can be
     folded away for a tighter list with the icon toggle beside the
     heading. Shown by default; the choice is remembered for this viewer.
     A click glides the rows into place; the page opens without motion. */
  const ADDR_KEY = 'bd-show-address';
  const addrLink = $('bd-addr-link');

  /* The toggle's icon (src/address-icons.js), by state */
  function drawAddrIcon() {
    const shown = !daysEl.classList.contains('bd-hide-addr');
    addrLink.innerHTML = ADDRESS_ICON[shown ? 'shown' : 'hidden'];
  }
  function setShowAddress(on, animate = false) {
    addrLink.setAttribute('aria-pressed', String(on));    /* pressed = shown */
    addrLink.dataset.tip = t(on ? 'beatDetail.visits.addressToggle.hideTip' : 'beatDetail.visits.addressToggle.showTip');
    /* The icon shows the current state — the set's plain icon while
       addresses show, its struck-out pair once hidden; the tooltip names
       what a click will do */
    if (!truncTip.hidden && !showKeys) truncTip.textContent = addrLink.dataset.tip;
    if (animate) stageAddress(on);
    else daysEl.classList.toggle('bd-hide-addr', !on);
    drawAddrIcon();
    try { localStorage.setItem(ADDR_KEY, on ? '1' : '0'); } catch { /* private mode */ }
  }

  /* FLIP: measure every day card, and every row against its own card (so a
     card that moves does not move its rows twice); make the change;
     measure again; put each item that moved back where it was with a
     transform, then let it ease to its new place. A row that starts lower
     than where the row above now ends stretches its own line up over the
     gap until it lands, so the line never breaks. */
  const GLIDE_MS = 180, FADE_DELAY_MS = 20, GLIDE_MIN_PX = 0.5;
  let glideTimer = 0, fadeTimer = 0;
  function glideRows(change) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); return; }
    const measure = () => [...daysEl.querySelectorAll('.bd-day')].map(cardEl => {
      const top = cardEl.getBoundingClientRect().top;
      return { node: cardEl, top,
               rows: [...cardEl.querySelectorAll('.bd-row')].map(row => ({ node: row, top: row.getBoundingClientRect().top - top })) };
    });
    /* clicked again mid-way: start over from wherever things are */
    daysEl.querySelectorAll('.bd-glide-run, .bd-gliding').forEach(n => {
      n.classList.remove('bd-glide-run', 'bd-gliding');
      n.style.removeProperty('--bd-glide-gap');
    });
    const before = measure();
    change();
    const after = measure();
    let moved = [];
    before.forEach((c, i) => {
      const now = after[i];
      if (!now || now.node !== c.node) return;
      moved.push({ node: c.node, dy: c.top - now.top });
      c.rows.forEach((row, r) => {
        const rowNow = now.rows[r];
        if (rowNow && rowNow.node === row.node) moved.push({ node: row.node, dy: row.top - rowNow.top, row: true });
      });
    });
    moved = moved.filter(m => Math.abs(m.dy) > GLIDE_MIN_PX);
    if (!moved.length) return;
    moved.forEach(m => {
      m.node.style.transform = `translateY(${m.dy}px)`;
      if (m.row && m.dy > 0) {
        m.node.style.setProperty('--bd-glide-gap', `${m.dy}px`);
        m.node.classList.add('bd-gliding');
      }
    });
    daysEl.getBoundingClientRect();              /* commit the start position */
    moved.forEach(m => { m.node.classList.add('bd-glide-run'); m.node.style.transform = ''; });
    clearTimeout(glideTimer);
    glideTimer = setTimeout(() => moved.forEach(m => {
      m.node.classList.remove('bd-glide-run', 'bd-gliding');
      m.node.style.removeProperty('--bd-glide-gap');
    }), GLIDE_MS);
  }

  /* On: the address is laid out transparent, the rows glide down, and it
     fades in. Off: it goes at once and the rows glide up into its place. */
  function stageAddress(on) {
    clearTimeout(fadeTimer);
    if (on) {
      glideRows(() => {
        daysEl.classList.add('bd-addr-fading');
        daysEl.classList.remove('bd-hide-addr');
      });
      fadeTimer = setTimeout(() => daysEl.classList.remove('bd-addr-fading'), FADE_DELAY_MS);
      return;
    }
    glideRows(() => {
      daysEl.classList.remove('bd-addr-fading');
      daysEl.classList.add('bd-hide-addr');
    });
  }

  addrLink.addEventListener('click', () =>
    setShowAddress(daysEl.classList.contains('bd-hide-addr'), true));
  /* Icon only, so it names itself in the shared tooltip */
  addrLink.addEventListener('mouseover', onTruncOver);
  addrLink.addEventListener('mouseout', onTruncOut);
  addrLink.addEventListener('focus', onTruncOver);
  addrLink.addEventListener('blur', hideTruncTip);
  let addrSaved = '1';
  try { addrSaved = localStorage.getItem(ADDR_KEY) ?? '1'; } catch { /* private mode */ }
  setShowAddress(addrSaved !== '0');

  /* ── Reschedule · Transfer · Cancel (from the visit's ⋯ menu) ──── */
  /* Each dialog opens its fields in order — a field waits, greyed, until the
     one above it is answered — and confirms by changing the beat itself:
     a visit rescheduled within this beat moves day and time, one sent to
     another beat or rep leaves this one, and a cancelled one stays in its
     day marked Cancelled. Beats and reps are sample data. */
  const THIS_REP = 'Cameron Williamson';
  const MONTH_DAYS = { May: 31, Jun: 30 };
  const beat = (id, month, start, days) => ({ id, month, start, days });
  const beatLabel = b => t('visitForm.option.beat',
    { beat: b.id, start: `${b.start} ${b.month}`, end: dayOfBeat(b, b.days - 1).date });
  const dayOption = day => t('visitForm.option.day', { day: day.label, date: day.date });
  function dayOfBeat(b, i) {
    let day = b.start + i, month = b.month;
    if (day > MONTH_DAYS[month]) { day -= MONTH_DAYS[month]; month = 'Jun'; }
    return { label: t('beatDetail.day.label', { n: i + 1 }), date: `${day} ${month}` };
  }

  /* This rep's active beats — BP-003 is the one on screen */
  const OWN_BEATS = [beat('BP-003', 'May', 4, 3), beat('BP-005', 'May', 28, 4), beat('BP-008', 'Jun', 8, 3)];
  const REP_BEATS = {
    'Cody Fisher':    [beat('BP-005', 'May', 28, 4), beat('BP-011', 'Jun', 2, 3)],
    'Olivia Bennett': [beat('BP-006', 'May', 12, 5)],
    'Ethan Brooks':   [beat('BP-009', 'May', 19, 3), beat('BP-012', 'Jun', 9, 2)],
  };
  const VISIT_TYPES = ['Order Delivery', 'Gate Approval', 'Shop Delivery', 'Order Approval',
                       'Stock Check', 'Relationship Check-in'];

  const fill = (sel, options, placeholder, value = '') => {
    sel.innerHTML = `<option value="" ${value ? '' : 'selected'} disabled>${escape(placeholder)}</option>` +
      options.map(([val, text]) => `<option value="${escape(val)}"${String(val) === String(value) ? ' selected' : ''}>${escape(text)}</option>`).join('');
  };
  /* Selects and time pickers both: a picker locks blank and opens filled */
  const lock = sel => {
    if (sel.setDisabled) { sel.setDisabled(true); sel.clear(); setMsg(sel.input, ''); return; }
    sel.innerHTML = '<option value="" selected disabled></option>'; sel.disabled = true; setMsg(sel, '');
  };
  const unlock = sel => { if (sel.setDisabled) sel.setDisabled(false); else sel.disabled = false; };

  let vaTarget = null;   /* { d, v } the dialog acts on */
  const vaVisit = () => DAYS[vaTarget.d].visits[vaTarget.v];

  const VA_OVERLAYS = ['va-force-overlay', 'bu-reason-overlay', 'bu-complete-overlay', 'bu-limit-overlay', 'bu-discard-overlay',
                       'va-resched-overlay', 'va-reassign-overlay', 'va-cancel-overlay',
                       'revisewiz-overlay', 'va-edit-overlay'];
  function openOverlay(id) { $(id).hidden = false; }
  function closeOverlays() {
    VA_OVERLAYS.forEach(id => { $(id).hidden = true; });
    vaTarget = null;
  }
  document.querySelectorAll('[data-va-close]').forEach(b => b.addEventListener('click', closeOverlays));
  VA_OVERLAYS.forEach(id =>
    $(id).addEventListener('click', e => { if (e.target.id === id) closeOverlays(); }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && vaTarget) closeOverlays();
  });

  /* Beat → its days; day → a start time, and the visit type (kept from the
     visit) where the dialog asks for one. Reschedule does not — the visit
     keeps its type. */
  /* `timeSel` is a time picker: locked blank until a day is chosen, then
     it opens on the visit's own start time */
  function wireChain(beatSel, dateSel, typeSel, beatsFor, onDate) {
    beatSel.addEventListener('change', () => {
      setMsg(beatSel, '');
      const b = beatsFor().find(x => x.id === beatSel.value);
      fill(dateSel, Array.from({ length: b.days }, (_, i) => {
        const day = dayOfBeat(b, i);
        return [i, dayOption(day)];
      }), t('visitForm.placeholder.selectDate'));
      /* On this beat, a day already closed cannot take a visit */
      if (b.id === 'BP-003') {
        [...dateSel.options].slice(1).forEach((o, i) => { o.disabled = isClosed(DAYS[i]); });
      }
      unlock(dateSel);
      if (typeSel) lock(typeSel);
      if (onDate) onDate();
    });
    dateSel.addEventListener('change', () => {
      setMsg(dateSel, '');
      if (typeSel) fill(typeSel, VISIT_TYPES.map(v => [v, v]), t('visitForm.placeholder.selectVisitType'), vaVisit().type);
      if (typeSel) unlock(typeSel);
      if (onDate) onDate();
    });
    if (typeSel) typeSel.addEventListener('change', () => setMsg(typeSel, ''));
  }

  const need = (el, text) => { if (el.value.trim()) return true; setMsg(el.input || el, text); return false; };
  const timeRange = (start, mins = VISIT_MINUTES) => `${start} to ${minutesToClock(clockToMinutes(start) + mins)}`;

  /* Take a visit, and its pin, out of its day */
  function liftVisit(d, v) {
    const day = DAYS[d];
    const [visit] = day.visits.splice(v, 1);
    const [pin] = v < day.pins.length ? day.pins.splice(v, 1) : [];
    return { visit, pin };
  }

  /* Put a visit into a day in time order. Every visit keeps a pin of its
     own, so the map's numbers stay in step with the list. */
  function placeVisit(dayIndex, visit, pin) {
    const day = DAYS[dayIndex];
    const last = day.pins[day.pins.length - 1] || BEAT_HOME;
    const pairs = day.visits.map((vv, i) => ({ v: vv, p: day.pins[i] || { x: last.x + 30, y: last.y + 20 } }));
    pairs.push({ v: visit, p: pin || { x: last.x + 40, y: last.y + 30 } });
    const at = x => (/^\d/.test(x.v.time) ? clockToMinutes(x.v.time) : Infinity);
    pairs.sort((a, b) => at(a) - at(b));
    day.visits.splice(0, day.visits.length, ...pairs.map(x => x.v));
    day.pins.splice(0, day.pins.length, ...pairs.map(x => x.p));
  }

  /* The visit in hand handing the day on, when it is the one taken away */
  function handOn(d, wasActive) {
    if (!wasActive) return;
    const next = DAYS[d].visits.find(x => x.status === 'pending');
    if (next) next.status = 'active';
  }

  function afterChange() {
    focused = null;
    popPinned = false;
    render();
  }

  /* Reschedule — one of this rep's beats, a day, then the visit's type and
     how long it runs. No time: the visit keeps its start time. The day it
     is on now cannot be picked again; it shows greyed out and says why. */
  const rs = { beat: $('va-resched-beat'),
               date: SelectMenu.create($('va-resched-date-host'), {
                 placeholder: t('visitForm.placeholder.selectDate'), mandatory: true, fieldId: 'va-resched-date',
                 onChange: () => setMsg(rs.date.field, ''),
               }),
               type: $('va-resched-type'), dur: $('va-resched-dur'),
               reason: $('va-resched-reason') };
  const SAME_DAY_TIP = t('rescheduleVisit.sameDayTip');
  rs.beat.addEventListener('change', () => {
    setMsg(rs.beat, '');
    const b = OWN_BEATS.find(x => x.id === rs.beat.value);
    rs.date.setOptions(Array.from({ length: b.days }, (_, i) => {
      const day = dayOfBeat(b, i);
      const here = b.id === 'BP-003';
      const same = here && i === vaTarget.d;
      const closed = here && !same && isClosed(DAYS[i]);
      return { value: i, label: dayOption(day), disabled: same || closed,
               tip: same ? SAME_DAY_TIP : closed ? t('rescheduleVisit.closedDayTip') : '' };
    }));
    rs.date.setDisabled(false);
    setMsg(rs.date.field, '');
  });
  rs.type.addEventListener('change', () => setMsg(rs.type, ''));
  wireDuration(rs.dur);
  rs.reason.addEventListener('input', () => setMsg(rs.reason, ''));

  function openReschedule(d, v) {
    vaTarget = { d, v };
    const visit = vaVisit();
    $('va-resched-title').textContent = t('rescheduleVisit.title');
    fill(rs.beat, OWN_BEATS.map(b => [b.id, beatLabel(b)]), t('visitForm.placeholder.selectBeat'));
    setMsg(rs.beat, '');
    rs.date.setOptions([]);
    rs.date.setDisabled(true);
    setMsg(rs.date.field, '');
    /* Type and length start as the visit has them */
    fill(rs.type, VISIT_TYPES.map(v => [v, v]), t('visitForm.placeholder.selectVisitType'), visit.type);
    setMsg(rs.type, '');
    rs.dur.value = String(spanMinutes(visit.time)); setMsg(rs.dur, '');
    rs.reason.value = ''; setMsg(rs.reason, '');
    openOverlay('va-resched-overlay');
    rs.beat.focus();
  }

  $('va-resched-go').addEventListener('click', () => {
    const ok = [need(rs.beat, t('visitForm.error.selectBeat')),
                need({ value: rs.date.value, input: rs.date.field }, t('visitForm.error.selectDate')),
                need(rs.type, t('visitForm.error.selectType')), need(rs.reason, t('visitForm.error.enterReason'))].every(Boolean);
    const durMsg = durationProblem(rs.dur);
    if (durMsg) setMsg(rs.dur, durMsg);
    if (!ok || durMsg) return;
    const { d, v } = vaTarget;
    const b = OWN_BEATS.find(x => x.id === rs.beat.value);
    const dayIdx = Number(rs.date.value), target = dayOfBeat(b, dayIdx);
    const wasActive = vaVisit().status === 'active';
    const { visit, pin } = liftVisit(d, v);
    /* Same start time; the new type and length */
    const start = visit.time.split(' to ')[0];
    Object.assign(visit, { time: /^\d/.test(start) ? timeRange(start, Number(rs.dur.value)) : visit.time,
                           type: rs.type.value, status: 'pending',
                           rescheduleReason: rs.reason.value.trim() });
    delete visit.actual;
    handOn(d, wasActive);
    if (b.id === 'BP-003') {
      placeVisit(dayIdx, visit, pin);
      toast(t('beatDetail.toast.visitRescheduled', { day: target.label, date: target.date }));
    } else {
      toast(t('beatDetail.toast.visitRescheduledOtherBeat',
        { name: visit.name, beat: b.id, day: target.label, date: target.date }));
    }
    closeOverlays();
    afterChange();
  });

  /* Transfer — another rep, one of their beats, a day, a type and a
     length. No time: the visit is slotted into that day's route by
     location — between its nearest stops, the others keeping their order —
     and the visits after it move on by its length and the drive. */
  const ra = { rep: $('va-reassign-rep'), beat: $('va-reassign-beat'), date: $('va-reassign-date'),
               type: $('va-reassign-type'), reason: $('va-reassign-reason') };
  const raDur = $('va-reassign-dur');
  const raPlace = $('va-reassign-place');
  wireChain(ra.beat, ra.date, ra.type, () => REP_BEATS[ra.rep.value] || [], () => showPlacement());
  wireDuration(raDur);
  raDur.addEventListener('input', () => showPlacement());

  /* Another rep's day, as the prototype stands it in: a steady number of
     30-minute visits from 9:00 AM, 15 minutes' drive apart, and the spot
     the location gives this visit among them */
  const seedOf = str => [...str].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  function placement() {
    const b = (REP_BEATS[ra.rep.value] || []).find(x => x.id === ra.beat.value);
    const i = ra.date.value === '' ? -1 : Number(ra.date.value);
    const mins = Number(raDur.value);
    if (!b || i < 0 || !mins) return null;
    const day = dayOfBeat(b, i);
    const seed = seedOf(`${b.id}${i}${vaVisit().name}`);
    const count = 2 + seed % 5;                    /* 2–6 visits already */
    const at = seed % (count + 1);                 /* its place among them */
    const start = BUSINESS.start + at * (30 + TRAVEL_MINUTES);
    const shift = at < count ? mins + TRAVEL_MINUTES : 0;
    const end = Math.max(start + mins, BUSINESS.start + (count - 1) * (30 + TRAVEL_MINUTES) + 30 + shift);
    return { day, pos: at + 1, total: count + 1, start, shift, end };
  }
  function showPlacement() {
    const p = placement();
    raPlace.hidden = !p;
    if (!p) return;
    const where = t('transferVisit.placement', { pos: p.pos, total: p.total, day: p.day.label, date: p.day.date, time: minutesToClock(p.start) });
    raPlace.textContent = p.shift ? `${where} ${t('transferVisit.placement.shift', { mins: p.shift })}` : where;
  }
  /* The same soft limits as adding a visit: visits per day, business hours */
  function placementIssues(p) {
    const issues = [];
    if (p.total > MAX_VISITS_PER_DAY) {
      issues.push(t('bottomUp.limit.visits', { day: p.day.label, date: p.day.date, count: p.total, max: MAX_VISITS_PER_DAY }));
    }
    if (p.end > BUSINESS.end) {
      issues.push(t('bottomUp.limit.hours', { day: p.day.label, date: p.day.date,
        end: minutesToClock(p.end), close: minutesToClock(BUSINESS.end) }));
    }
    return issues;
  }
  ra.rep.addEventListener('change', () => {
    setMsg(ra.rep, '');
    fill(ra.beat, REP_BEATS[ra.rep.value].map(b => [b.id, beatLabel(b)]), t('visitForm.placeholder.selectBeat'));
    unlock(ra.beat);
    [ra.date, ra.type].forEach(lock);
    showPlacement();
  });

  function openReassign(d, v) {
    vaTarget = { d, v };
    $('va-reassign-title').textContent = t('transferVisit.title');
    fill(ra.rep, Object.keys(REP_BEATS).filter(r => r !== THIS_REP).map(r => [r, r]), t('visitForm.placeholder.selectRep'));
    setMsg(ra.rep, '');
    [ra.beat, ra.date, ra.type].forEach(lock);
    raPlace.hidden = true;
    ra.beat.innerHTML = `<option value="" selected disabled>${escape(t('visitForm.placeholder.selectBeat'))}</option>`;
    ra.reason.value = '';
    raDur.value = String(spanMinutes(vaVisit().time)); setMsg(raDur, '');
    openOverlay('va-reassign-overlay');
    ra.rep.focus();
  }

  $('va-reassign-go').addEventListener('click', () => {
    const ok = [need(ra.rep, t('visitForm.error.selectRep')), need(ra.beat, t('visitForm.error.selectBeat')),
                need(ra.date, t('visitForm.error.selectDate'))].every(Boolean);
    const durMsg = durationProblem(raDur);
    if (durMsg) setMsg(raDur, durMsg);
    if (!ok || durMsg) return;
    const p = placement();
    $('va-reassign-overlay').hidden = true;      /* the limit check opens over it */
    confirmLimits(placementIssues(p), () => transferNow(p), () => { $('va-reassign-overlay').hidden = false; });
  });

  function transferNow(p) {
    const { d, v } = vaTarget;
    const b = { id: ra.beat.value };
    const target = p.day;
    const wasActive = vaVisit().status === 'active';
    const { visit } = liftVisit(d, v);
    handOn(d, wasActive);
    toast(t('beatDetail.toast.visitTransferred',
      { name: visit.name, rep: ra.rep.value, beat: b.id, day: target.label, date: target.date }));
    closeOverlays();
    afterChange();
  }

  /* Cancel — a reason, then the visit stays in its day marked Cancelled */
  const cancelReason = $('va-cancel-reason');
  cancelReason.addEventListener('input', () => setMsg(cancelReason, ''));

  function openCancel(d, v) {
    vaTarget = { d, v };
    $('va-cancel-title').textContent = t('cancelVisit.title', { name: vaVisit().name });
    cancelReason.value = ''; setMsg(cancelReason, '');
    openOverlay('va-cancel-overlay');
    cancelReason.focus();
  }

  $('va-cancel-go').addEventListener('click', () => {
    if (!need(cancelReason, t('visitForm.error.enterReason'))) return;
    const { d } = vaTarget;
    const visit = vaVisit();
    const wasActive = visit.status === 'active';
    visit.status = 'cancelled';
    visit.cancelReason = cancelReason.value.trim();
    handOn(d, wasActive);
    toast(t('beatDetail.toast.visitCancelled', { name: visit.name }));
    closeOverlays();
    afterChange();
  });

  /* ── Revise a day: what the wizard below shares ──── */
  /* A missed visit the rep did make becomes Completed: check-in and
     check-out (the shared time picker, never later than now) and a
     reason, always mandatory, plus whatever its visit type asks for
     (Image Upload, File Upload, Comments: Visible = optional, Mandatory =
     required, Hide = not shown; set per type in Visit Types). All on the
     page, as in the CRM build until its server action lands. */

  /* What each demo visit type asks for at check-out (Visit Types'
     Visible / Mandatory / Hide). Types not listed show all three as
     optional. */
  const VISIT_TYPE_FIELDS = {
    'Order Delivery': { image: 'mandatory', file: 'hide',      notes: 'mandatory' },
    'Gate Approval':  { image: 'hide',      file: 'visible',   notes: 'visible' },
    'Shop Delivery':  { image: 'mandatory', file: 'mandatory', notes: 'visible' },
    'Order Approval': { image: 'hide',      file: 'hide',      notes: 'hide' },
  };
  const typeFields = type => VISIT_TYPE_FIELDS[type] || { image: 'visible', file: 'visible', notes: 'visible' };
  const UPLOAD_MAX_FILES = 5, UPLOAD_MAX_MB = 10;

  const nowMin = () => SIM.minutes;
  const rdBlank = () => ({ vi: -1, in: '', out: '', reason: '', notes: '', image: [], file: [] });

  /* Check-in and check-out use the shared time picker (src/time-picker.js,
     the Crux time component as Beat Engine's "Run scheduler at" has it).
     A row keeps minutes of the day as text ('' while blank); the list
     greys out every time later than now, which can't be picked */
  const tpMin = display => { const p = TimePicker.parse(display); return p ? ((p.h % 12) + (p.a === 'PM' ? 12 : 0)) * 60 + p.m : null; };
  const tpShow = min => (min === '' ? '' : minutesToClock(Number(min)));
  function rdLaterThanNow() {
    const out = [];
    for (let m = 0; m < 1440; m += 30) if (m > nowMin()) out.push(minutesToClock(m));
    return out;
  }

  /* One visit's problems, field by field ({} when it is fine) */
  function rdErrors(row, dayIdx) {
    const err = {};
    if (row.vi === -1) { err.vi = t('reviseDay.error.visit'); return err; }
    const f = typeFields(DAYS[dayIdx].visits[row.vi].type);
    if (row.in === '') err.in = t('visitForm.error.selectTime');
    if (row.out === '') err.out = t('visitForm.error.selectTime');
    if (!err.in && !err.out) {
      if (Number(row.out) < Number(row.in)) err.out = t('reviseDay.error.order');
      else if (Math.max(Number(row.in), Number(row.out)) > nowMin()) err.out = t('reviseDay.error.future');
    }
    if (!row.reason.trim()) err.reason = t('reviseDay.error.reason');
    if (f.image === 'mandatory' && !row.image.length) err.image = t('reviseDay.error.image');
    if (f.file === 'mandatory' && !row.file.length) err.file = t('reviseDay.error.file');
    if (f.notes === 'mandatory' && !row.notes.trim()) err.notes = t('reviseDay.error.comments');
    return err;
  }

  const fileSize = b => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);

  /* Each entry's visit becomes Completed at its
     times, and the day is marked revised so Revise does not come back */
  function applyRevise(dayIdx, entries) {
    const day = DAYS[dayIdx];
    entries.forEach(d => {
      const visit = day.visits[d.vi];
      Object.assign(visit, {
        status: 'done',
        actual: `${minutesToClock(Number(d.in))} to ${minutesToClock(Number(d.out))}`,
        reviseReason: d.reason.trim(),
        comments: d.notes.trim() || visit.comments,
        images: d.image.slice(),
        files: d.file.slice(),
        revised: true,
      });
    });
    day.revisedAt = clock();
    closeOverlays();
    afterChange();
    toast(t('beatDetail.toast.dayRevised', { day: day.label }));
  }

  const openRevise = (i, vi) => openReviseWizard(i, vi);

  /* ── Revise, the wizard ─────────────────────────────── */
  /* Step 1: tick the missed visits that did happen.
     Step 2: each ticked visit in turn — check-in and check-out (the shared
     time picker) and a reason, always mandatory, plus whatever its visit
     type asks for (the rules above). A rail lists the ticked
     visits so the rep can jump between them. Revise checks every visit,
     lands on the first with a problem, else revises them at once. */
  const rw = { list: $('rw-list'), banner: $('rw-banner'),
               nextStep: $('rw-next-step'), rail: $('rw-rail'), form: $('rw-form'),
               next: $('rw-next'), go: $('rw-go') };
  const RW_STEPS = { select: ['rw-select-step', 'rw-select-foot'], form: ['rw-form-step', 'rw-form-foot'] };
  let rwDay = -1;        // the day being revised
  let rwSel = [];        // ticked visit indexes, in day order
  let rwCur = 0;         // position in rwSel shown in step 2
  let rwData = {};       // visit index → { vi, in, out, reason, notes, image: [], file: [] }
  let rwTried = new Set(); // visits checked by Next or Revise: their problems now show
  let rwSingle = false;  // opened from one visit's ⋯ → Revise Visit: its form only

  function showRwStep(step) {
    Object.entries(RW_STEPS).forEach(([k, ids]) => ids.forEach(id => { $(id).hidden = k !== step; }));
    rw.form.closest('.bd-revise-wiz').classList.toggle('rw-on-form', step === 'form');
  }

  /* The footer's shadow shows only while more of the form is below */
  function syncRwShadow() {
    const f = rw.form;
    $('rw-form-foot').classList.toggle('has-more', f.scrollTop + f.clientHeight < f.scrollHeight - 1);
  }
  rw.form.addEventListener('scroll', syncRwShadow);
  window.addEventListener('resize', syncRwShadow);
  /* Errors and file chips change the form's length */
  new ResizeObserver(syncRwShadow).observe(rw.form);
  new MutationObserver(() => requestAnimationFrame(syncRwShadow)).observe(rw.form, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

  /* From the day's strip nothing is ticked; from a visit's ⋯ → Revise
     Visit, that visit is */
  function openReviseWizard(i, vi) {
    rwDay = i;
    rwSel = [];
    rwData = {};
    rwTried = new Set();
    const day = DAYS[i];
    $('rw-title').textContent = t('reviseDay.titleWithDate', { day: day.label, date: day.date });
    const problem = dayNum(i) !== SIM.day ? t('reviseDay.error.notToday')
      : day.revisedAt || !day.visits.some(v => v.status === 'missed') ? t('reviseDay.error.alreadyRevised') : '';
    rw.banner.textContent = problem;
    rw.banner.hidden = !problem;
    rw.list.innerHTML = `
      <div class="rw-row rw-head" role="row">
        <span role="columnheader"><input type="checkbox" class="rw-all" aria-label="${escape(t('reviseDay.selectAll'))}" /></span>
        <span role="columnheader">${escape(t('reviseDay.col.visit'))}</span>
        <span role="columnheader">${escape(t('visitForm.type.label'))}</span>
      </div>` + day.visits.map((v, k) => v.status !== 'missed' ? '' : `
      <div class="rw-row rw-card" role="row" data-visit="${k}">
        <span role="cell"><input type="checkbox" class="rw-check" id="rw-pick-${k}" ${k === vi ? 'checked' : ''} /></span>
        <label role="cell" class="rw-name" for="rw-pick-${k}" title="${escape(v.name)}">${escape(v.name)}</label>
        <span role="cell" class="rw-type">${escape(v.type || '')}</span>
      </div>`).join('');
    /* From one visit's ⋯ → Revise Visit there is nothing to choose: its
       form opens straight away, with Cancel in place of Back */
    rwSingle = vi !== undefined;
    if (rwSingle) {
      rwSel = [vi];
      rwData[vi] = Object.assign(rdBlank(), { vi });
      rwCur = 0;
      showRwStep('form');
      renderRwForm();
      openOverlay('revisewiz-overlay');
      ($('rw-in') || rw.go).focus();
      return;
    }
    showRwStep('select');
    syncRwSelect();
    openOverlay('revisewiz-overlay');
    (rw.list.querySelector('.rw-check') || rw.nextStep).focus();
  }

  const rwCards = () => [...rw.list.querySelectorAll('.rw-card')];
  const rwTicked = () => rwCards().filter(c => c.querySelector('.rw-check').checked).map(c => Number(c.dataset.visit));

  function syncRwSelect() {
    const n = rwTicked().length, total = rwCards().length;
    rw.nextStep.disabled = n === 0 || !rw.banner.hidden;
    const all = rw.list.querySelector('.rw-all');
    all.checked = n > 0 && n === total;
    all.indeterminate = n > 0 && n < total;
    rwCards().forEach(c => c.classList.toggle('ticked', c.querySelector('.rw-check').checked));
  }

  rw.list.addEventListener('change', e => {
    if (e.target.classList.contains('rw-all')) rwCards().forEach(c => { c.querySelector('.rw-check').checked = e.target.checked; });
    syncRwSelect();
  });

  rw.nextStep.addEventListener('click', () => {
    rwSel = rwTicked();
    /* Keep what was entered for visits still ticked; start the rest blank */
    rwSel.forEach(vi => { rwData[vi] = rwData[vi] || Object.assign(rdBlank(), { vi }); });
    rwCur = 0;
    showRwStep('form');
    renderRwForm();
  });
  $('rw-back-select').addEventListener('click', () => { showRwStep('select'); rw.nextStep.focus(); });

  /* Same checks as a table row */
  const rwValid = vi => !Object.keys(rdErrors(rwData[vi], rwDay)).length;
  /* Only a visit still wrong after Revise is pressed is marked */
  const rwHasError = vi => rwTried.has(vi) && !rwValid(vi);

  function renderRwRail() {
    rw.rail.hidden = rwSel.length < 2;
    rw.rail.innerHTML = rwSel.map((vi, k) => {
      const v = DAYS[rwDay].visits[vi], bad = rwHasError(vi);
      return `<button class="rw-rail-item${bad ? ' error' : ''}${k === rwCur ? ' current' : ''}" type="button" data-pos="${k}"
                      ${k === rwCur ? 'aria-current="step"' : ''}>
        <span class="rw-rail-name" title="${escape(v.name)}">${escape(v.name)}</span>
        ${bad ? `<i class="ti ti-alert-circle rw-rail-err" aria-hidden="true"></i><span class="bd-sr">${escape(t('reviseDay.rail.error'))}</span>` : ''}
      </button>`;
    }).join('');
  }

  function rwUploadHtml(kind, mode, files, err) {
    const label = t(kind === 'image' ? 'reviseDay.field.image' : 'reviseDay.field.file');
    const full = files.length >= UPLOAD_MAX_FILES;
    return `
      <div class="bd-field">
        <label>${escape(label)}</label>
        <div class="bd-control">
          <div class="rw-upload${mode === 'mandatory' ? ' mandatory' : ''}${err ? ' invalid' : ''}" data-key="${kind}">
            <label class="rw-upload-btn${full ? ' is-full' : ''}">
              <i class="ti ${kind === 'image' ? 'ti-photo-up' : 'ti-file-upload'}" aria-hidden="true"></i>
              <span>${escape(t(kind === 'image' ? 'reviseDay.upload.image' : 'reviseDay.upload.file'))}</span>
              <input type="file" class="rd-file" data-kind="${kind}" multiple ${kind === 'image' ? 'accept="image/*"' : ''}
                     ${full ? 'disabled' : ''} aria-label="${escape(label)}" />
            </label>
            <span class="rw-upload-hint">${escape(t('reviseDay.upload.hint', { max: UPLOAD_MAX_FILES, size: UPLOAD_MAX_MB }))}</span>
          </div>
          ${files.length ? `<ul class="rd-files">${files.map((f, k) => `
            <li class="rd-file-chip"><i class="ti ${kind === 'image' ? 'ti-photo' : 'ti-file'}" aria-hidden="true"></i>
              <span class="rd-file-name" title="${escape(f.name)}">${escape(f.name)}</span>
              <span class="rd-file-size">${escape(fileSize(f.size))}</span>
              <button type="button" class="rd-file-remove" data-kind="${kind}" data-k="${k}"
                      aria-label="${escape(t('reviseDay.upload.remove', { name: f.name }))}"><i class="ti ti-x" aria-hidden="true"></i></button>
            </li>`).join('')}</ul>` : ''}
          <p class="bd-msg rd-msg" data-for="${kind}" ${err ? '' : 'hidden'}>${escape(err || '')}</p>
        </div>
      </div>`;
  }

  function renderRwForm() {
    const vi = rwSel[rwCur], v = DAYS[rwDay].visits[vi], d = rwData[vi], f = typeFields(v.type);
    const err = rwTried.has(rwSel[rwCur]) ? rdErrors(d, rwDay) : {};
    const msg = key => `<p class="bd-msg rd-msg" data-for="${key}" ${err[key] ? '' : 'hidden'}>${escape(err[key] || '')}</p>`;
    rw.form.innerHTML = `
      <div class="rw-form-head">
        <p class="rw-form-name">${escape(v.name)}${v.type ? `<span class="rw-form-type"><span class="dot"> • </span>${escape(v.type)}</span>` : ''}</p>
      </div>
      <div class="bd-field">
        <label for="rw-in">${escape(t('reviseDay.checkIn.label'))}</label>
        <div class="bd-control"><div class="rd-tp rw-time${err.in ? ' invalid' : ''}" data-key="in"></div>${msg('in')}</div>
      </div>
      <div class="bd-field">
        <label for="rw-out">${escape(t('reviseDay.checkOut.label'))}</label>
        <div class="bd-control"><div class="rd-tp rw-time${err.out ? ' invalid' : ''}" data-key="out"></div>${msg('out')}</div>
      </div>
      <div class="bd-field">
        <label for="rw-reason">${escape(t('reviseDay.col.reason'))}</label>
        <div class="bd-control">
          <textarea class="bd-input bd-textarea mandatory${err.reason ? ' invalid' : ''}" id="rw-reason" data-key="reason" maxlength="2000"
                    placeholder="${escape(t('reviseDay.reason.placeholder'))}">${escape(d.reason)}</textarea>
          ${msg('reason')}
        </div>
      </div>
      ${f.image !== 'hide' ? rwUploadHtml('image', f.image, d.image, err.image) : ''}
      ${f.file !== 'hide' ? rwUploadHtml('file', f.file, d.file, err.file) : ''}
      ${f.notes !== 'hide' ? `
      <div class="bd-field">
        <label for="rw-notes">${escape(t('visitForm.comments.label'))}</label>
        <div class="bd-control">
          <textarea class="bd-input bd-textarea${f.notes === 'mandatory' ? ' mandatory' : ''}${err.notes ? ' invalid' : ''}" id="rw-notes" data-key="notes" maxlength="2000">${escape(d.notes)}</textarea>
          ${msg('notes')}
        </div>
      </div>` : ''}`;
    /* The shared time picker, mandatory strip and all: a form has no
       header to carry the mark */
    const later = rdLaterThanNow();
    rw.form.querySelectorAll('.rd-tp').forEach(host => {
      const key = host.dataset.key;
      const tp = TimePicker.create(host, {
        value: tpShow(d[key]),
        inputId: `rw-${key}`,
        mandatory: true,
        onChange(display) { d[key] = String(tpMin(display)); rwFieldChanged(key); },
      });
      tp.input.setAttribute('aria-required', 'true');
      tp.input.placeholder = t('reviseDay.time.placeholder');
      tp.setDisabledTimes(later);
    });
    renderRwRail();
    const last = rwCur === rwSel.length - 1;
    /* Next on every visit but the last, which has Revise */
    rw.next.hidden = last;
    rw.go.hidden = !last;
    $('rw-back-select').hidden = rwSingle;
    $('rw-cancel').hidden = !rwSingle;
    rw.form.scrollTop = 0;
    requestAnimationFrame(syncRwShadow);
  }

  /* Typing clears a field's own error once it is fixed; the rail follows */
  function rwFieldChanged(key) {
    if (rwTried.has(rwSel[rwCur])) {
      const err = rdErrors(rwData[rwSel[rwCur]], rwDay);
      const m = rw.form.querySelector(`.rd-msg[data-for="${key}"]`);
      const field = rw.form.querySelector(`[data-key="${key}"]`);
      if (m) { m.textContent = err[key] || ''; m.hidden = !err[key]; }
      if (field) field.classList.toggle('invalid', Boolean(err[key]));
      /* A check-in change can fix (or break) the check-out's order */
      if (key === 'in') rwFieldChanged('out');
    }
    renderRwRail();
  }

  rw.form.addEventListener('input', e => {
    const key = e.target.dataset.key;
    if (!key) return;
    rwData[rwSel[rwCur]][key] = e.target.value;
    rwFieldChanged(key);
  });
  rw.form.addEventListener('change', e => {
    if (!e.target.classList.contains('rd-file')) return;
    const kind = e.target.dataset.kind, list = rwData[rwSel[rwCur]][kind];
    let problem = '';
    [...e.target.files].forEach(file => {
      if (list.length >= UPLOAD_MAX_FILES) { problem = t('reviseDay.error.tooMany', { max: UPLOAD_MAX_FILES }); return; }
      if (file.size > UPLOAD_MAX_MB * 1048576) { problem = t('reviseDay.error.tooBig', { name: file.name, size: UPLOAD_MAX_MB }); return; }
      list.push({ name: file.name, size: file.size });
    });
    renderRwForm();
    if (problem) {
      const m = rw.form.querySelector(`.rd-msg[data-for="${kind}"]`);
      m.textContent = problem;
      m.hidden = false;
    }
  });
  rw.form.addEventListener('click', e => {
    const rm = e.target.closest('.rd-file-remove');
    if (!rm) return;
    rwData[rwSel[rwCur]][rm.dataset.kind].splice(Number(rm.dataset.k), 1);
    renderRwForm();
  });

  function rwGoTo(k) {
    rwCur = k;
    renderRwForm();
    (rw.form.querySelector('.tp-input, textarea') || rw.go).focus();
  }
  rw.rail.addEventListener('click', e => {
    const item = e.target.closest('.rw-rail-item');
    if (item) rwGoTo(Number(item.dataset.pos));
  });
  /* Show the current visit's problems and stay on it; true when it is fine */
  function rwCheckCurrent() {
    const vi = rwSel[rwCur];
    rwTried.add(vi);
    if (rwValid(vi)) return true;
    renderRwForm();
    const first = rw.form.querySelector('.invalid');
    if (first) { first.scrollIntoView({ block: 'nearest' }); (first.querySelector('input') || first).focus(); }
    return false;
  }
  /* Next checks the visit in hand before moving on */
  rw.next.addEventListener('click', () => { if (rwCheckCurrent()) rwGoTo(rwCur + 1); });

  /* Revise checks every visit; the first with a problem opens, else a
     confirmation comes up before anything is saved (was: no confirmation, as in
     the table) */
  rw.go.addEventListener('click', () => {
    if (!rwCheckCurrent()) return;
    /* A visit skipped via the rail is checked too; the first with a problem opens */
    rwSel.forEach(vi => rwTried.add(vi));
    const bad = rwSel.findIndex(vi => !rwValid(vi));
    if (bad !== -1) { rwCur = bad; rwCheckCurrent(); return; }
    /* All fine: a one-time action, so it is confirmed before it is done */
    rwConfirm.hidden = false;
    $('rw-confirm-go').focus();
  });

  const rwConfirm = $('rw-confirm-overlay');
  const closeRwConfirm = () => { rwConfirm.hidden = true; rw.go.focus(); };
  $('rw-confirm-cancel').addEventListener('click', closeRwConfirm);
  rwConfirm.addEventListener('click', e => { if (e.target === rwConfirm) closeRwConfirm(); });
  /* Escape closes only the confirmation, not the wizard under it */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !rwConfirm.hidden) { e.stopImmediatePropagation(); closeRwConfirm(); }
  }, true);
  $('rw-confirm-go').addEventListener('click', () => {
    rwConfirm.hidden = true;
    applyRevise(rwDay, rwSel.map(vi => rwData[vi]));
  });

  /* Edit — a visit not yet started can change its type and how long it
     runs; once it has run (or its chance has passed), only the comments
     stay open. No time: changing the duration re-plans the rest of the
     day around it, and the dialog says so before it is saved. */
  const ed = { type: $('va-edit-type'), dur: $('va-edit-dur'),
               comments: $('va-edit-comments'), note: $('va-edit-note') };
  let edMinutes = 0;   // the visit's length when the dialog opened
  let edOpen = false;  // whether type and duration can change
  wireDuration(ed.dur);
  ed.dur.addEventListener('input', () => {
    /* Emptied counts as changed, so the info stays; the error waits for
       Save */
    const empty = ed.dur.value === '';
    const changed = !ed.dur.disabled && (empty || Number(ed.dur.value) !== edMinutes);
    const day = DAYS[vaTarget.d];
    ed.note.textContent = t('editVisit.duration.replanInfo', { day: day.label, date: day.date });
    ed.note.hidden = !changed;
  });

  function openEdit(d, v) {
    vaTarget = { d, v };
    const visit = vaVisit();
    /* Type and length can change on a visit not yet started */
    const open = visit.status === 'pending';
    $('va-edit-title').textContent = t('editVisit.title', { name: visit.name });
    $('va-edit-go').textContent = t('editVisit.submit');
    fill(ed.type, VISIT_TYPES.map(v => [v, v]), t('visitForm.placeholder.selectVisitType'), visit.type);
    /* Its planned length, or how long it really ran once done */
    const when = visit.status === 'done' && visit.actual ? visit.actual : visit.time;
    edMinutes = spanMinutes(open ? visit.time : when);
    edOpen = open;
    ed.dur.value = String(edMinutes);
    setMsg(ed.dur, '');
    ed.note.hidden = true;
    ed.type.disabled = ed.dur.disabled = !open;
    ed.comments.value = visit.comments || '';
    openOverlay('va-edit-overlay');
    (open ? ed.type : ed.comments).focus();
  }

  /* Re-plan a day after one visit's length changes: the visits still to
     come after it move by the difference, keeping their own lengths, so
     nothing overlaps and no gap opens up */
  function reoptimizeDay(d, visit, delta) {
    if (!delta) return;
    const day = DAYS[d];
    const from = day.visits.indexOf(visit);
    day.visits.slice(from + 1).forEach(x => {
      const [a, b] = x.time.split(' to ');
      if (x.status !== 'pending' || !b || !/^\d/.test(a)) return;
      x.time = timeRange(minutesToClock(clockToMinutes(a) + delta), spanMinutes(x.time));
    });
  }

  $('va-edit-go').addEventListener('click', () => {
    const { d } = vaTarget;
    const visit = vaVisit();
    if (edOpen) {
      const durMsg = durationProblem(ed.dur);
      if (durMsg) { setMsg(ed.dur, durMsg); return; }
    }
    const mins = Number(ed.dur.value);
    /* Bottom-up: a change that runs the day past its limits still saves,
       once the user agrees */
    const issues = isBU() && edOpen && visit.status !== 'rejected'
      ? limitIssues(DAYS[d], { endShift: mins - edMinutes }) : [];
    confirmLimits(issues, () => saveEdit(d, visit, mins));
  });

  function saveEdit(d, visit, mins) {
    visit.comments = ed.comments.value.trim();
    let replanned = false;
    if (edOpen) {
      visit.type = ed.type.value;
      const start = visit.time.split(' to ')[0];
      if (mins !== edMinutes && /^\d/.test(start)) {
        visit.time = timeRange(start, mins);
        if (visit.status === 'pending') { reoptimizeDay(d, visit, mins - edMinutes); replanned = true; }
      }
    }
    const day = DAYS[d];
    if (isBU() && isManager()) {
      /* The manager's edit leaves the visit undecided and tells the rep */
      if (inReview()) delete visit.approval;
      notify('rep', t('bottomUp.note.edited', { manager: MANAGER, name: visit.name }));
      toast(t('bottomUp.toast.editedNotified', { name: visit.name, rep: THIS_REP }));
    } else {
      toast(replanned
        ? t('beatDetail.toast.visitUpdatedReplanned', { name: visit.name, day: day.label, date: day.date })
        : t('beatDetail.toast.visitUpdated', { name: visit.name }));
    }
    closeOverlays();
    afterChange();
  }

  /* ── Bottom-up approval ─────────────────────────────── */
  /* The rep submits the beat (Create Beat page); it opens here as Pending
     Approval. The manager starts a review, approves or rejects each visit
     (a reason each; reversible until done) or rejects the whole beat, then
     completes it: visits not reviewed are rejected, rejected ones leave
     the route, and the route is re-optimized. With none approved the beat
     is rejected instead. The rep then works the beat as in top-down.

     Before it starts, the rep can Resubmit: edit or add visits, then send
     just those for approval. The beat stays Approved; the manager reviews
     the sent visits in the same Start / Complete Approval flow. */

  /* The ⋯ menu, by phase and role. After approval the manager can only
     Transfer; everything else is the rep's. */
  function visitActions(visit) {
    if (!isBU()) return VISIT_ACTIONS[visit.status || 'pending'] || [];
    const mgr = isManager();
    if (BU.phase === 'rejected') return [];
    if (BU.phase === 'pending') return mgr ? [] : ['edit', 'remove'];
    /* During a review the rep is read-only and the manager only decides: a
       decided visit swaps its tick and cross for a ⋯ holding the opposite
       choice. No editing. */
    if (inReview()) {
      if (!mgr || !inScope(visit)) return [];
      return visit.approval === 'approved' ? ['reject'] : visit.approval === 'rejected' ? ['approve'] : [];
    }
    /* Earlier results, and visits waiting on the manager, are read-only */
    if (visit.status === 'rejected' || visit.status === 'awaiting') return [];
    if (mgr) return visit.status === 'pending' || visit.status === 'active' ? ['reassign'] : [];
    return (VISIT_ACTIONS[visit.status] || []).filter(a => a !== 'reassign');
  }

  /* Who can add visits when: the rep before the review starts; nobody
     during a review; the manager while the approved beat waits to start;
     the rep once the beat runs */
  function canAddVisit() {
    if (!isBU()) return true;
    const mgr = isManager();
    if (BU.phase === 'pending') return !mgr;
    if (BU.phase === 'rejected' || inReview()) return false;
    return beatStarted() ? !mgr : mgr;
  }

  /* Tick and cross (Figma 7002:574351), always shown during a review on a
     visit it covers and not yet decided. Once decided they go and the ⋯
     takes their place. Never outside a review. */
  const TICK_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 9L5 12L13 4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#12AA67"/></svg>';
  const CROSS_SVG = '<svg width="8" height="8" viewBox="-0.75 -0.75 9.5 9.5" fill="none" aria-hidden="true"><path d="M8 0L0 8M0 0L8 8" stroke-width="1.5" stroke-linecap="round" stroke="#FF5D5A"/></svg>';
  function approvalIconsHtml(visit) {
    if (!isManager() || !inReview() || !inScope(visit) || visit.approval) return '';
    const btn = (kind, icon) => `
          <button class="bu-icon bu-${kind}" type="button" data-bu="${kind}"
                  data-tip="${escape(t(`bottomUp.visit.${kind}.tip`))}"
                  aria-label="${escape(t(`bottomUp.visit.${kind}.ariaLabel`, { name: visit.name }))}">${icon}</button>`;
    return `<div class="bu-decide">${btn('approve', TICK_SVG)}${btn('reject', CROSS_SVG)}</div>`;
  }

  /* The reason follows the address, and stays when addresses are hidden */
  function reasonLineHtml(visit) {
    const rejected = visit.status === 'rejected' || (inReview() && inScope(visit) && visit.approval === 'rejected');
    if (!rejected || !visit.rejectReason) return '';
    return `<p class="bd-visit-reason"><b>${escape(t('bottomUp.visit.reasonLabel'))}</b> ${escape(visit.rejectReason)}</p>`;
  }

  /* Reviewed so far: decided visits out of those the review covers */
  function reviewCounts() {
    const all = DAYS.flatMap(d => d.visits).filter(inScope);
    const approved = all.filter(v => v.approval === 'approved').length;
    const rejected = all.filter(v => v.approval === 'rejected').length;
    return { all, total: all.length, approved, rejected, unreviewed: all.length - approved - rejected };
  }

  /* The model switch; the manager's approval button in the record header
     (Start Approval with Reject Beat on its arrow, then Complete Approval);
     who the beat is waiting on, right of the tabs; Optimize Route; the bell */

  function renderApproval() {
    document.querySelectorAll('.bd-model-btn').forEach(b => {
      const on = b.dataset.model === model;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });

    /* Header */
    const head = $('bu-head');
    let headHtml = '';
    if (isBU() && isManager() && BU.phase === 'pending') {
      headHtml = `
        <div class="bu-split">
          <button class="bu-split-main" type="button" data-bu-act="start">${escape(t('bottomUp.action.startApproval'))}</button>
          <button class="bu-split-more" type="button" id="bu-split-more" aria-haspopup="menu" aria-expanded="false"
                  aria-controls="bu-split-menu" aria-label="${escape(t('bottomUp.action.moreAriaLabel'))}"><span class="bu-split-caret" aria-hidden="true"></span></button>
          <div class="bd-vmenu bu-split-menu" id="bu-split-menu" role="menu" hidden>
            <button class="bd-vmenu-item" type="button" role="menuitem" data-bu-act="reject-beat">${escape(t('bottomUp.action.rejectBeat'))}</button>
          </div>
        </div>`;
    } else if (isBU() && isManager() && BU.review === 'waiting') {
      /* A resubmission: the beat is approved already, so no Reject Beat */
      headHtml = `<button class="bp-btn primary bd-btn-primary" type="button" data-bu-act="start">${escape(t('bottomUp.action.startApproval'))}</button>`;
    } else if (isBU() && isManager() && inReview()) {
      headHtml = `<button class="bp-btn primary bd-btn-primary" type="button" data-bu-act="complete">${escape(t('bottomUp.action.completeApproval'))}</button>`;
    }
    head.innerHTML = headHtml;
    head.hidden = !headHtml;

    /* Right of the tabs: who it is waiting on, and when it last changed */
    const acts = $('bu-actions');
    let html = '';
    const lastUpdate = `
        <span class="bd-cancel-rule" aria-hidden="true"></span>
        <span class="bu-wait">${CLOCK_ICON}<span>${escape(t('bottomUp.waiting.lastUpdate', { time: BU.updatedAt }))}</span></span>`;
    if (isBU() && (BU.phase === 'pending' || BU.phase === 'approving')) {
      const c = BU.phase === 'approving' ? reviewCounts()
        : { approved: 0, rejected: 0, total: DAYS.reduce((n, d) => n + d.visits.filter(v => v.status === 'pending').length, 0) };
      const waiting = isManager()
        ? `${escape(t('bottomUp.waiting.manager'))} <span class="bu-wait-count">${escape(t('bottomUp.waiting.count', { done: c.approved + c.rejected, total: c.total }))}</span>`
        : escape(t('bottomUp.waiting.rep'));
      html = `<span class="bu-wait">${APPROVAL_ICON}<span>${waiting}</span></span>${lastUpdate}`;
    } else if (isBU() && BU.review) {
      /* A resubmission: how many sent visits are still undecided */
      const left = DAYS.reduce((n, d) => n + d.visits.filter(v => v.status === 'awaiting' && !(BU.review === 'reviewing' && v.approval)).length, 0);
      const waiting = isManager()
        ? `${escape(t('bottomUp.waiting.manager'))} <span class="bu-wait-count">${left}</span>`
        : escape(t('bottomUp.waiting.rep'));
      html = `<span class="bu-wait">${APPROVAL_ICON}<span>${waiting}</span></span>${lastUpdate}`;
    }
    acts.innerHTML = html;
    acts.hidden = !html;

    /* Optimize Route is the rep's, and only while the beat is theirs to change */
    $('bd-optimize').hidden = isBU() && (isManager() || BU.phase !== 'approved' || BU.review === 'reviewing');
    /* No editing the beat while a review runs */
    $('bd-edit').hidden = inReview();
    renderBell();
  }

  /* The split button's arrow opens the Reject Beat menu */
  function setSplitMenu(open) {
    const menu = $('bu-split-menu'), more = $('bu-split-more');
    if (!menu) return;
    menu.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('.bd-vmenu-item').focus();
  }
  $('bu-head').addEventListener('click', e => {
    if (e.target.closest('#bu-split-more')) { e.stopPropagation(); setSplitMenu($('bu-split-menu').hidden); return; }
    const btn = e.target.closest('[data-bu-act]');
    if (!btn) return;
    setSplitMenu(false);
    runApprovalAct(btn.dataset.buAct);
  });
  document.addEventListener('click', e => { if (!e.target.closest('.bu-split')) setSplitMenu(false); });
  document.addEventListener('keydown', e => {
    const menu = $('bu-split-menu');
    if (e.key === 'Escape' && menu && !menu.hidden) { setSplitMenu(false); $('bu-split-more').focus(); }
  });

  function resetApproval() {
    BU.phase = 'pending';
    BU.review = '';
    BU.rejectReason = BU.rejectedAt = BU.approvedAt = '';
    BU.notes = [];
    BU.updatedAt = SUBMITTED_AT;
    DAYS.forEach(d => d.visits.forEach(v => { delete v.approval; delete v.rejectReason; }));
  }

  /* Re-optimizing after approval: the approved visits keep their order on
     the route and the rejected ones move below them, pins alongside */
  function reorderDay(day) {
    const pairs = day.visits.map((v, i) => ({ v, p: day.pins[i] }));
    const kept = pairs.filter(x => !offRoute(x.v)), off = pairs.filter(x => offRoute(x.v));
    const all = kept.concat(off);
    day.visits.splice(0, day.visits.length, ...all.map(x => x.v));
    day.pins.splice(0, day.pins.length, ...all.map(x => x.p || { x: BEAT_HOME.x + 40, y: BEAT_HOME.y + 30 }));
  }

  /* ── Notifications (the bell) ──────────────────────── */
  /* What one side did reaches the other: a toast for the one acting, the
     bell for the one it concerns. The prototype's bell starts at 5. */
  const bell = $('bd-bell'), bellPop = $('bd-bell-pop');
  function notify(to, text) {
    BU.notes.unshift({ to, text, time: clock() });
    renderBell();
  }
  function renderBell() {
    const mine = BU.notes.filter(n => n.to === role());
    $('bd-bell-count').textContent = String(5 + mine.length);
    $('bd-bell-list').innerHTML = mine.length
      ? mine.map(n => `<li class="bd-bell-item"><span>${escape(n.text)}</span><small>${escape(n.time)}</small></li>`).join('')
      : `<li class="bd-bell-empty">${escape(t('bottomUp.bell.empty'))}</li>`;
  }
  function setBell(open) {
    bellPop.hidden = !open;
    bell.setAttribute('aria-expanded', String(open));
  }
  bell.addEventListener('click', e => { e.stopPropagation(); setBell(bellPop.hidden); });
  document.addEventListener('click', e => {
    if (!bellPop.hidden && !bellPop.contains(e.target)) setBell(false);
  });

  /* ── Soft limits ───────────────────────────────────── */
  /* Company settings and the Beat Engine set a day's bounds; going past
     them is allowed, after a confirmation that says what is exceeded */
  function dayEnd(day) {
    const ends = onRoute(day).map(v => v.time.split(' to ')[1]).filter(x => x && /^\d/.test(x)).map(clockToMinutes);
    return ends.length ? Math.max(...ends) : null;
  }
  function limitIssues(day, { addVisits = 0, endShift = 0, newEnd = null }) {
    const issues = [];
    const count = onRoute(day).length + addVisits;
    if (count > MAX_VISITS_PER_DAY) {
      issues.push(t('bottomUp.limit.visits', { day: day.label, date: day.date, count, max: MAX_VISITS_PER_DAY }));
    }
    let end = dayEnd(day);
    if (end != null) end += endShift;
    if (newEnd != null) end = Math.max(end ?? 0, newEnd);
    if (end != null && end > BUSINESS.end) {
      issues.push(t('bottomUp.limit.hours', { day: day.label, date: day.date,
        end: minutesToClock(end), close: minutesToClock(BUSINESS.end) }));
    }
    return issues;
  }
  let limitProceed = null, limitBack = null;
  /* back: what Go Back returns to, when the check opened over a dialog */
  function confirmLimits(issues, proceed, back = null) {
    if (!issues.length) { proceed(); return; }
    limitProceed = proceed;
    limitBack = back;
    $('bu-limit-list').innerHTML = issues.map(x => `<li>${escape(x)}</li>`).join('');
    $('bu-limit-overlay').hidden = false;
    $('bu-limit-go').focus();
  }
  $('bu-limit-back').addEventListener('click', () => {
    $('bu-limit-overlay').hidden = true;
    limitProceed = null;
    if (limitBack) limitBack();
    limitBack = null;
  });
  $('bu-limit-go').addEventListener('click', () => {
    $('bu-limit-overlay').hidden = true;
    const go = limitProceed;
    limitProceed = null;
    limitBack = null;
    if (go) go();
  });

  /* ── Rejection reason (a visit, or the beat) ───────── */
  const reasonText = $('bu-reason-text');
  let reasonFor = null;   // { kind: 'visit', d, v } | { kind: 'beat' }
  reasonText.addEventListener('input', () => setMsg(reasonText, ''));
  function openReason(target) {
    reasonFor = target;
    const beat = target.kind === 'beat';
    vaTarget = beat ? { d: selectedDay, v: -1 } : { d: target.d, v: target.v };
    const name = beat ? '' : DAYS[target.d].visits[target.v].name;
    $('bu-reason-title').textContent = beat ? t('bottomUp.rejectBeat.title') : t('bottomUp.reject.title', { name });
    $('bu-reason-sub').textContent = beat
      ? t(target.noneApproved ? 'bottomUp.rejectBeat.noneApproved' : 'bottomUp.rejectBeat.sub')
      : t('bottomUp.reject.sub');
    $('bu-reason-go').textContent = beat ? t('bottomUp.action.rejectBeat') : t('bottomUp.reject.confirm');
    reasonText.value = ''; setMsg(reasonText, '');
    openOverlay('bu-reason-overlay');
    reasonText.focus();
  }
  $('bu-reason-go').addEventListener('click', () => {
    const reason = reasonText.value.trim();
    if (!reason) { setMsg(reasonText, t('bottomUp.reject.error.reason')); return; }
    const target = reasonFor;
    closeOverlays();
    if (target.kind === 'beat') {
      /* Every visit it held counts as rejected */
      DAYS.forEach(d => d.visits.forEach(v => { delete v.approval; }));
      BU.phase = 'rejected';
      BU.rejectReason = reason;
      BU.rejectedAt = clock();
      notify('rep', t('bottomUp.note.beatRejected', { manager: MANAGER }));
      toast(t('bottomUp.toast.beatRejected'));
    } else {
      const visit = DAYS[target.d].visits[target.v];
      visit.approval = 'rejected';
      visit.rejectReason = reason;
      BU.updatedAt = clock();
      toast(t('bottomUp.toast.visitRejected', { name: visit.name }));
      nextReviewDay(target.d);
    }
    afterChange();
  });

  /* ── Approve / reject one visit ────────────────────── */
  /* The last visit of a day decided: on to the next day still waiting,
     which is brought into view; the day just finished stays open */
  function nextReviewDay(d) {
    if (!inReview()) return;
    const open = v => inScope(v) && !v.approval;
    if (DAYS[d].visits.some(open)) return;
    const next = DAYS.findIndex((day, i) => i > d && day.visits.some(open));
    if (next === -1) return;
    selectedDay = next;
    reviewFolded.delete(next);
    requestAnimationFrame(() => {
      const el = daysEl.querySelector(`.bd-day[data-day="${next}"]`);
      if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }

  function approveVisit(d, v) {
    const visit = DAYS[d].visits[v];
    if (!inReview()) return;
    visit.approval = 'approved';
    delete visit.rejectReason;
    BU.updatedAt = clock();
    afterChange();
    nextReviewDay(d);
    if (selectedDay !== d) render();
  }

  function rejectVisit(d, v) {
    openReason({ kind: 'visit', d, v });
  }

  /* The icons on the visit row */
  daysEl.addEventListener('click', e => {
    const area = e.target.closest('.bu-decide');
    if (!area) return;
    /* The icons' area answers only to approve and reject: a click beside
       the two circles does not select the visit either */
    e.stopPropagation();
    const btn = e.target.closest('.bu-icon');
    if (!btn) return;
    hideTruncTip();
    const row = btn.closest('.bd-visit');
    const d = Number(row.closest('.bd-day').dataset.day), v = Number(row.dataset.visit);
    if (btn.dataset.bu === 'approve') approveVisit(d, v); else rejectVisit(d, v);
  }, true);

  /* Remove (the rep, before the review): the visit and its pin go */
  function removeVisit(d, v) {
    const { visit } = liftVisit(d, v);
    toast(t('bottomUp.toast.visitRemoved', { name: visit.name, day: DAYS[d].label }));
    afterChange();
  }

  /* ── Start approval / Reject beat / Complete approval ── */
  function runApprovalAct(act) {
    if (act === 'start') {
      if (BU.review === 'waiting') {
        /* The resubmitted visits only; earlier results stay as they are */
        BU.review = 'reviewing';
        DAYS.forEach(d => d.visits.forEach(v => { if (v.status === 'awaiting') { delete v.approval; delete v.rejectReason; } }));
      } else {
        BU.phase = 'approving';
        DAYS.forEach(d => d.visits.forEach(v => { if (v.approval !== 'approved') delete v.approval; delete v.rejectReason; }));
      }
      BU.updatedAt = clock();
      toast(t('bottomUp.toast.approvalStarted'));
      afterChange();
    } else if (act === 'reject-beat') {
      openReason({ kind: 'beat' });
    } else if (act === 'complete') {
      openComplete();
    }
  }

  /* Complete Beat Approval (Figma 2936:107703). With visits still
     unreviewed the manager picks: approve them, or go ahead with the
     approved ones only — the rest are rejected with one reason the rep sees
     on each, so Complete waits for it. With nothing approved, and nothing
     left to approve, the first review rejects the beat instead: the Reject
     Beat flow, a reason only. The Beat Details line reads what the beat
     comes to under the choice. */
  const unreviewedChoice = () => document.querySelector('input[name="bu-unreviewed"]:checked').value;
  const rejectingRest = () => reviewCounts().unreviewed > 0 && unreviewedChoice() === 'reject';
  function syncComplete() {
    $('bu-complete-reason').hidden = !rejectingRest();
    $('bu-complete-go').disabled = rejectingRest() && !$('bu-complete-reason-box').value.trim();
    $('bu-complete-details').textContent = beatDetailsLine();
  }
  document.querySelectorAll('input[name="bu-unreviewed"]').forEach(r => r.addEventListener('change', () => {
    syncComplete();
    if (unreviewedChoice() === 'reject') $('bu-complete-reason-box').focus();
  }));
  $('bu-complete-reason-box').addEventListener('input', syncComplete);

  /* Days, visits and distance of the beat the approval would leave */
  function beatDetailsLine() {
    const keepRest = !rejectingRest();
    const kept = v => (inScope(v) ? v.approval === 'approved' || (keepRest && !v.approval)
      : !offRoute(v) && v.status !== 'cancelled');
    const days = DAYS.filter(d => d.visits.some(kept));
    const visits = DAYS.reduce((n, d) => n + d.visits.filter(kept).length, 0);
    const kmTotal = days.reduce((n, d) => n + kmIn(HOME.drive) + d.visits.filter(kept).reduce((m, v) => m + kmIn(v.drive), 0), 0);
    if (!days.length) return t('bottomUp.complete.beatDetailsNone');
    /* "1 day · 1 visit", "3 days · 9 visits"; one date when it is one day */
    const vars = {
      from: days[0].date, to: days[days.length - 1].date, date: days[0].date,
      days: t(days.length === 1 ? 'bottomUp.complete.days.one' : 'bottomUp.complete.days.other', { n: days.length }),
      visits: t(visits === 1 ? 'bottomUp.complete.visits.one' : 'bottomUp.complete.visits.other', { n: visits }),
      km: kmTotal.toFixed(1),
    };
    return t(days.length === 1 ? 'bottomUp.complete.beatDetailsOneDay' : 'bottomUp.complete.beatDetails', vars);
  }

  function openComplete() {
    const c = reviewCounts();
    if (BU.phase === 'approving' && c.approved === 0 && c.unreviewed === 0) {
      openReason({ kind: 'beat', noneApproved: true });
      return;
    }
    vaTarget = { d: selectedDay, v: -1 };
    const some = c.unreviewed > 0;
    /* "3 visits are still pending approval. Select an option to proceed." */
    $('bu-complete-desc').textContent = some
      ? `${t(c.unreviewed === 1 ? 'bottomUp.complete.desc.one' : 'bottomUp.complete.desc.other', { n: c.unreviewed })} ${t('bottomUp.complete.descSelect')}`
      : t('bottomUp.complete.allReviewed', { total: c.total });
    $('bu-complete-choice').hidden = !some;
    document.querySelector('input[name="bu-unreviewed"][value="approve"]').checked = true;
    $('bu-complete-all-hint').textContent = t('bottomUp.complete.approveRemainingHint', { total: c.total - c.rejected });
    $('bu-complete-selected-hint').textContent = t(c.approved === 1 ? 'bottomUp.complete.selectedOnlyHint.one' : 'bottomUp.complete.selectedOnlyHint', { count: c.approved });
    $('bu-complete-reason-box').value = '';
    syncComplete();
    openOverlay('bu-complete-overlay');
    $('bu-complete-go').focus();
  }

  $('bu-complete-go').addEventListener('click', () => {
    const c = reviewCounts();
    const reject = rejectingRest();
    const reason = $('bu-complete-reason-box').value.trim();
    if (reject && !reason) return;
    const first = BU.phase === 'approving';
    /* A resubmission turned down in full reads Rejected */
    if (!first) BU.resubmitRejected = reject ? c.approved === 0 : false;
    /* Nothing approved after all: the first review rejects the beat */
    if (first && reject && c.approved === 0) {
      closeOverlays();
      openReason({ kind: 'beat', noneApproved: true });
      return;
    }
    c.all.filter(v => !v.approval).forEach(v => {
      v.approval = reject ? 'rejected' : 'approved';
      if (reject) v.rejectReason = reason;
    });
    DAYS.forEach(day => {
      day.visits.filter(inScope).forEach(v => {
        if (v.approval === 'rejected') v.status = 'rejected';
        /* A resubmitted visit already sits on the route: approving it
           just clears its Pending Approval */
        else if (!first) v.status = 'pending';
      });
      /* Rejected visits leave the route; the route is re-optimized */
      reorderDay(day);
    });
    DAYS.forEach(d => d.visits.forEach(v => { delete v.approval; }));
    BU.phase = 'approved';
    BU.review = '';
    BU.updatedAt = clock();
    /* A day whose time has already gone is missed as soon as it is the rep's */
    applyClock();
    BU.approvedAt = t('bottomUp.info.approvedAt', { date: dayName(SIM.day), time: clock() });
    notify('rep', t('bottomUp.note.approvalCompleted', { manager: MANAGER }));
    closeOverlays();
    afterChange();
    toast(t('bottomUp.toast.approvalCompleted', { rep: THIS_REP }));
  });

  /* ── The model switch ──────────────────────────────── */
  /* Switching resets everything — visits added, removed or edited, the
     simulator, any cancellation — by reloading in the other model;
     bottom-up opens as Pending Approval */
  $('bd-model').addEventListener('click', e => {
    const btn = e.target.closest('.bd-model-btn');
    if (!btn || btn.dataset.model === model) return;
    try { localStorage.setItem(MODEL_KEY, btn.dataset.model); } catch { /* private mode */ }
    location.reload();
  });

  /* Edit: the beat opens in Create Beat's edit mode, in the same model.
     Bottom-up shows the Approved / Rejected tags (and Save and Submit)
     only once the manager has completed the approval; until then it edits
     like top-down. The decisions travel by visit name. */
  $('bd-edit').addEventListener('click', () => {
    const q = new URLSearchParams({ edit: 'bd003', model });
    if (isBU() && (BU.phase === 'approved' || BU.phase === 'rejected')) {
      const visits = DAYS.flatMap(d => d.visits);
      const names = test => visits.filter(test).map(v => v.name).join('|');
      q.set('approval', 'done');
      /* A rejected beat: every visit it held counts as rejected */
      q.set('rejected', names(v => BU.phase === 'rejected' || v.status === 'rejected'));
      /* Sent again and not decided yet */
      q.set('awaiting', names(v => BU.phase !== 'rejected' && v.status === 'awaiting'));
    }
    location.href = `create-beat.html?${q}`;
  });

  /* ── Back, mid-approval (Figma 2936:107696) ───────── */
  /* Decisions only count once the approval is completed, so leaving
     during one asks first; proceeding drops them and the beat is back to
     Pending Approval when the manager returns */
  $('bd-back').addEventListener('click', () => {
    if (isBU() && isManager() && inReview()) {
      vaTarget = { d: selectedDay, v: -1 };
      openOverlay('bu-discard-overlay');
      $('bu-discard-go').focus();
      return;
    }
    location.href = 'beat-list.html';
  });
  $('bu-discard-go').addEventListener('click', () => {
    if (BU.review === 'reviewing') {
      /* A resubmission's review: its visits wait again, undecided */
      BU.review = 'waiting';
      DAYS.forEach(d => d.visits.forEach(v => { if (v.status === 'awaiting') { delete v.approval; delete v.rejectReason; } }));
    } else {
      BU.phase = 'pending';
      BU.updatedAt = SUBMITTED_AT;
      DAYS.forEach(d => d.visits.forEach(v => {
        if (v.approval !== 'approved' || !v.addedByManager) delete v.approval;
        delete v.rejectReason;
      }));
    }
    closeOverlays();
    location.href = 'beat-list.html';
  });

  /* Force Checkout: the product's way to close the visit in hand, so the
     day moves on. Clicking the visit does the same in the prototype, for
     demos; both stay. */
  function openForceCheckout(d, v) {
    vaTarget = { d, v };
    const name = DAYS[d].visits[v].name;
    $('va-force-title').textContent = t('forceCheckout.title', { name });
    $('va-force-ask').textContent = t('forceCheckout.ask', { name });
    openOverlay('va-force-overlay');
    $('va-force-go').focus();
  }
  $('va-force-go').addEventListener('click', () => {
    const { d, v } = vaTarget;
    const visit = DAYS[d].visits[v];
    closeOverlays();
    completeVisit(DAYS[d], visit);
    toast(t('forceCheckout.toast', { name: visit.name }));
  });

  const VISIT_ACTION_OPEN = { forceCheckout: openForceCheckout, reschedule: openReschedule, reassign: openReassign, cancel: openCancel,
                              edit: openEdit, revise: (d, v) => openRevise(d, v),
                              approve: approveVisit, reject: rejectVisit, remove: removeVisit };

  /* ── Optimize Route ────────────────────────────────── */
  /* In the product this re-orders the visits for the shortest route. With
     no routing behind the prototype's map, it confirms and leaves the order
     as it is. */
  /* It acts on one day: the one running, else the one selected */
  $('bd-optimize').addEventListener('click', () => {
    const running = activeIndex();
    const day = DAYS[running !== -1 ? running : selectedDay];
    toast(t('beatDetail.toast.routeOptimized', { day: day.label, date: day.date }));
  });

  /* ── Beat ⋯ menu ───────────────────────────────────── */
  const beatMore = $('bd-more'), beatMenu = $('bd-beat-menu');
  const beatItems = [...beatMenu.querySelectorAll('.bd-vmenu-item')];
  function setBeatMenu(open, focusFirst) {
    beatMenu.hidden = !open;
    beatMore.setAttribute('aria-expanded', String(open));
    if (open && focusFirst) beatItems[0].focus();
  }
  beatMore.addEventListener('click', e => {
    e.stopPropagation();
    setBeatMenu(beatMenu.hidden, e.detail === 0);
  });
  beatMenu.addEventListener('click', e => {
    const item = e.target.closest('.bd-vmenu-item');
    if (!item) return;
    setBeatMenu(false);
    /* By its action, not its text: the text is the PM's to change */
    if (item.dataset.action === 'cancel-beat') { openCancelBeat(); return; }
    toast(t('beatDetail.toast.notInPrototype', { action: item.textContent }));
  });
  beatMenu.addEventListener('keydown', e => {
    const at = beatItems.indexOf(document.activeElement);
    if (e.key === 'Escape') { setBeatMenu(false); beatMore.focus(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      beatItems[(at + step + beatItems.length) % beatItems.length].focus();
    }
  });
  document.addEventListener('click', e => {
    if (!beatMenu.hidden && !e.target.closest('.bd-beat-menu-wrap')) setBeatMenu(false);
  });

  /* ── Cancel Beat ───────────────────────────────────── */
  /* Everything not yet done is called off: open visits are cancelled, a
     running day closes where it stands, and days still ahead are cancelled
     whole. Completed visits, and days already closed, stay as they are. */
  const cancelBeatOverlay = $('bd-cancel-beat-overlay');
  const closeCancelBeat = () => { cancelBeatOverlay.hidden = true; };

  const cancelBeatReason = $('bd-cancel-beat-reason');
  cancelBeatReason.addEventListener('input', () => setMsg(cancelBeatReason, ''));

  function openCancelBeat() {
    if (beatCancelled) { toast(t('beatDetail.toast.beatAlreadyCancelled', { beat: 'BP-003' })); return; }
    cancelBeatReason.value = ''; setMsg(cancelBeatReason, '');
    cancelBeatOverlay.hidden = false;
    cancelBeatReason.focus();
  }

  $('bd-cancel-beat-keep').addEventListener('click', closeCancelBeat);
  cancelBeatOverlay.addEventListener('click', e => { if (e.target === cancelBeatOverlay) closeCancelBeat(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !cancelBeatOverlay.hidden) closeCancelBeat();
  });

  $('bd-cancel-beat-go').addEventListener('click', () => {
    if (!cancelBeatReason.value.trim()) { setMsg(cancelBeatReason, t('visitForm.error.enterReason')); return; }
    beatCancelReason = cancelBeatReason.value.trim();
    DAYS.forEach(day => {
      if (day.status === 'done' || day.status === 'missed') return;
      day.visits.forEach(v => { if (v.status === 'pending' || v.status === 'active') v.status = 'cancelled'; });
      if (day.status === 'active') {
        day.status = 'done';
        day.endedAt = clock();
        day.endedMin = SIM.minutes;
      } else {
        day.status = 'cancelled';
      }
    });
    beatCancelled = true;
    beatCancelledAt = clock();
    closeCancelBeat();
    afterChange();
    toast(t('beatDetail.toast.beatCancelled', { beat: 'BP-003' }));
  });

  /* Record links in the related lists point nowhere in the prototype */
  content.addEventListener('click', e => {
    if (e.target.closest('.bd-rl-link')) e.preventDefault();
  });

  content.addEventListener('scroll', markRail);
  /* setLayout() is defined above this point and has to reach it */
  window.bdMarkRail = markRail;
  markRail();

  /* ── Map controls ──────────────────────────────────── */
  /* Zoom, back-to-the-day and terrain, riding on the card's own map. There
     is no separate full view: the map is large enough to work in where it
     stands, so the controls come to it. */
  const terrainBtn  = $('bd-terrain');

  /* The day the map answers for: the one running, else the one selected */
  const dayInView = () => (activeIndex() !== -1 ? activeIndex() : selectedDay);

  const dayPoints = i =>
    [BEAT_HOME, ...(DAYS[i] ? DAYS[i].pins : []), BEAT_OFFICE];


  /* Zoom from the middle of the canvas, which is what the buttons imply */
  const ZOOM_STEP = 1.3;
  function zoomMap(factor) {
    fieldMap.zoomSmooth(factor, fieldMap.viewW / 2, fieldMap.viewH / 2);
  }
  $('bd-map-zoom-in').addEventListener('click', () => zoomMap(ZOOM_STEP));
  $('bd-map-zoom-out').addEventListener('click', () => zoomMap(1 / ZOOM_STEP));

  /* "Current location" is the day in hand for now — where the rep actually
     is is not something this prototype knows */
  $('bd-map-locate').addEventListener('click', () => {
    const day = dayInView();
    fieldMap._activeBeatDay = day;
    fieldMap.fitBounds(dayPoints(day), undefined, true);
  });

  /* The way back: once the selected day's route (its stops, Home and
     Office) is wholly off the map, a round button rides the map's edge on
     the side the route lies, its arrow pointing at it. A click fits the
     whole route back in view; it goes as soon as any of it shows again. */
  const returnBtn = $('bd-map-return');
  const RETURN_PAD = 34;               /* the button's centre, in from the edge */
  function placeReturn() {
    const map = fieldMap, day = map._activeBeatDay;
    const pts = DAYS[day] ? dayPoints(day) : [];
    if (!pts.length || !map.viewW) { returnBtn.hidden = true; return; }
    const scr = pts.map(p => map.worldToScreen(p.x, p.y));
    const inView = scr.some(([x, y]) => x >= 0 && x <= map.viewW && y >= 0 && y <= map.viewH);
    returnBtn.hidden = inView;
    if (inView) return;
    /* Towards the route's middle, from the map's centre, stopped at the edge */
    const cx = map.viewW / 2, cy = map.viewH / 2;
    const mx = scr.reduce((n, [x]) => n + x, 0) / scr.length - cx;
    const my = scr.reduce((n, [, y]) => n + y, 0) / scr.length - cy;
    const k = Math.min((cx - RETURN_PAD) / Math.max(Math.abs(mx), 1e-6), (cy - RETURN_PAD) / Math.max(Math.abs(my), 1e-6));
    returnBtn.style.left = `${cx + mx * k}px`;
    returnBtn.style.top = `${cy + my * k}px`;
    returnBtn.querySelector('i').style.transform = `rotate(${Math.atan2(mx, -my)}rad)`;
    const label = t('beatDetail.map.returnToRoute', { day: DAYS[day].label });
    returnBtn.setAttribute('aria-label', label);
    returnBtn.title = label;
  }
  returnBtn.addEventListener('click', () => {
    fieldMap.fitBounds(dayPoints(fieldMap._activeBeatDay), undefined, true);
  });
  const drawBeforeReturn = fieldMap.draw;
  fieldMap.draw = function () { drawBeforeReturn.call(this); placeReturn(); };
  placeReturn();

  /* Layers: Default ⇄ Satellite (src/map-layers.js). The satellite
     picture is fetched the first time it is picked. */
  const layers = MapLayers.attach({
    button: terrainBtn, view: fieldMap._view,
    labels: { map: t('beatDetail.map.terrain.default'), satellite: t('beatDetail.map.terrain.satellite') },
    onPick(next) {
      fieldMap.setView(next, ok => { if (!ok) layers.set('map'); });
    },
  });

  document.querySelectorAll('.bp-tabs .bp-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.bp-tabs .bp-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  /* ── Simulate today (prototype only) ───────────────── */
  const simBtn = $('bd-sim-btn'), simPanel = $('bd-sim-panel');
  const simDate = $('bd-sim-date'), simTime = $('bd-sim-time');
  const simViewer = $('bd-sim-viewer');

  /* The day before the beat, its three days, and the day after */
  for (let n = 3; n <= 7; n++) {
    const i = DAYS.findIndex((d, k) => dayNum(k) === n);
    const date = dayName(n);
    simDate.add(new Option(i !== -1 ? t('beatDetail.sim.dateOption.inBeat', { date, day: DAYS[i].label })
      : t(n < 4 ? 'beatDetail.sim.dateOption.before' : 'beatDetail.sim.dateOption.after', { date }), n));
  }
  for (let m = 7 * 60; m <= 22 * 60; m += 30) simTime.add(new Option(minutesToClock(m), m));

  function syncSim() {
    simDate.value = SIM.day;
    simTime.value = SIM.minutes;
    simViewer.value = SIM.viewer;
    $('bd-sim-label').textContent = t('beatDetail.sim.button', { date: dayName(SIM.day), time: clock() });
  }

  /* Time only moves forward on a beat: stepping the clock back would
     un-happen what already closed, so going back asks for a reset */
  function setSim(patch) {
    const before = SIM.day * 1440 + SIM.minutes;
    /* A new date opens at the start of business hours */
    if (patch.day !== undefined && patch.day !== SIM.day) patch.minutes = BUSINESS.start;
    Object.assign(SIM, patch);
    const wentBack = SIM.day * 1440 + SIM.minutes < before;
    if (wentBack) resetBeat(false);
    applyClock();
    syncSim();
    hideTruncTip();
    render();
    if (wentBack) toast(t('beatDetail.toast.clockBack'));
  }

  function resetBeat(announce = true) {
    DAYS.forEach(day => {
      day.status = 'pending';
      day.startedAt = day.endedAt = null;
      day.startedMin = day.endedMin = null;
      day.visits.forEach(v => { v.status = 'pending'; });
    });
    selectedDay = 0; openDays.clear(); openDays.add(0); focused = null;
    beatCancelled = false;
    resetApproval();
    if (announce) { applyClock(); render(); toast(t('beatDetail.toast.beatReset')); }
  }

  simDate.addEventListener('change', () => setSim({ day: Number(simDate.value) }));
  simTime.addEventListener('change', () => setSim({ minutes: Number(simTime.value) }));
  simViewer.addEventListener('change', () => setSim({ viewer: simViewer.value }));
  /* Which Revise iteration opens next; nothing on the page changes */
  $('bd-sim-reset').addEventListener('click', () => resetBeat());

  simBtn.addEventListener('click', () => {
    const open = simPanel.hidden;
    simPanel.hidden = !open;
    simBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => {
    if (!simPanel.hidden && !e.target.closest('#bd-sim')) {
      simPanel.hidden = true;
      simBtn.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !simPanel.hidden) { simPanel.hidden = true; simBtn.focus(); }
  });

  /* ── Show content keys (prototype only) ────────────── */
  /* For the PM: hovering any text names its content key in the page's
     tooltip, so the row to change in the sheet can be found without a
     developer. The nearest element whose text, or tooltip, hint or
     placeholder, comes from a key wins. Remembered for this viewer. */
  const KEYS_KEY = 'bd-show-keys';
  const simKeys = $('bd-sim-keys');

  /* A hint or screen reader name counts on the element under the pointer
     and on a control around it, not on a section that merely contains it */
  const CONTROL = 'button, a, input, textarea, select, canvas, [data-tip], [title]';
  function keyTarget(el) {
    for (const start = el; el && el !== document.body; el = el.parentElement) {
      const keys = Strings.keysFor(el, el === start || el.matches(CONTROL));
      if (keys.length) return { el, keys };
    }
    return null;
  }

  document.addEventListener('mouseover', e => {
    if (!showKeys) return;
    const hit = keyTarget(e.target);
    if (!hit) { hideTruncTip(); return; }
    clearTimeout(truncTimer);
    truncTip.textContent = hit.keys.join('\n');
    placeTruncTip(hit.el);
  });

  function setShowKeys(on) {
    showKeys = on;
    simKeys.checked = on;
    truncTip.classList.toggle('bd-key-tip', on);
    hideTruncTip();
    try { localStorage.setItem(KEYS_KEY, on ? '1' : '0'); } catch { /* private mode */ }
  }
  simKeys.addEventListener('change', () => setShowKeys(simKeys.checked));

  /* ── Start day callout (prototype switch) ──────────── */
  /* A coachmark under the day's Start, shown only while the simulator's
     "Show Start day callout" is on — off by default, so it does not come
     back on every reload. Got it puts it away and turns the switch off. */
  const COACH_KEY = 'bd-start-callout';
  const coach = $('bd-coach'), simCallout = $('bd-sim-callout');
  let coachOn = false;
  try { coachOn = localStorage.getItem(COACH_KEY) === '1'; } catch { /* private mode */ }
  simCallout.checked = coachOn;
  function placeCoach() {
    const btn = coachOn && daysEl.querySelector('.bd-day-act-start:not(.is-blocked)');
    const r = btn && btn.getBoundingClientRect();
    if (!r || !r.width || r.bottom < 0 || r.top > window.innerHeight) { coach.hidden = true; return; }
    coach.hidden = false;
    const w = coach.offsetWidth;
    /* Under the button, its arrow on the button's middle */
    const left = Math.min(Math.max(8, r.right - w + 16), window.innerWidth - w - 8);
    coach.style.left = `${left}px`;
    coach.style.top = `${r.bottom + 12}px`;
    coach.style.setProperty('--arrow-x', `${r.left + r.width / 2 - left}px`);
  }
  function setCoach(on) {
    coachOn = on;
    simCallout.checked = on;
    try { localStorage.setItem(COACH_KEY, on ? '1' : '0'); } catch { /* private mode */ }
    placeCoach();
  }
  simCallout.addEventListener('change', () => setCoach(simCallout.checked));
  $('bd-coach-ok').addEventListener('click', () => setCoach(false));
  window.addEventListener('resize', placeCoach);
  document.addEventListener('scroll', placeCoach, true);
  const renderBeforeCoach = render;
  render = function () { renderBeforeCoach(); placeCoach(); };
  placeCoach();
  let keysSaved = '0';
  try { keysSaved = localStorage.getItem(KEYS_KEY) || '0'; } catch { /* private mode */ }
  setShowKeys(keysSaved === '1');

  /* ── Back from Edit Beat (bottom-up, approved beat) ── */
  /* Edit Beat's Save and Submit leaves what it sent in sessionStorage.
     Read once and dropped, so a refresh shows the beat as it was: the
     prototype's normal bottom-up start. Here the beat is Approved with
     those visits back at Pending Approval (edited ones keep their place,
     new ones join the day), the earlier rejections standing, and the
     manager looking at it, ready to review. */
  (function applyResubmission() {
    let sub = null;
    try { sub = JSON.parse(sessionStorage.getItem('bd-resubmitted') || 'null'); sessionStorage.removeItem('bd-resubmitted'); } catch { /* private mode */ }
    if (!sub || !isBU()) return;
    const byName = new Map(DAYS.flatMap(d => d.visits.map(v => [v.name, v])));
    (sub.rejected || []).forEach(n => { const v = byName.get(n); if (v) v.status = 'rejected'; });
    (sub.sent || []).forEach(s => {
      const v = byName.get(s.name);
      if (v) { v.status = 'awaiting'; return; }
      const day = DAYS[s.day];
      if (!day) return;
      /* A new visit joins the end of the day's route, after the last stop */
      const route = onRoute(day), n = route.length;
      const ends = route.map(x => (x.time || '').split(' to ')[1]).filter(x => x && /^\d/.test(x)).map(clockToMinutes);
      const start = ends.length ? minutesToClock(Math.max(...ends) + TRAVEL_MINUTES) : '9:00 AM';
      const last = day.pins[n - 1] || { x: BEAT_HOME.x, y: BEAT_HOME.y };
      day.visits.splice(n, 0, { name: s.name, module: s.module, type: s.type, address: s.address,
                                time: timeRange(start), drive: `${TRAVEL_MINUTES} min (1.8 km)`, status: 'awaiting' });
      day.pins.splice(n, 0, { x: last.x + 46, y: last.y - 34 });
    });
    if (!(sub.sent || []).length) return;
    BU.phase = 'approved';
    BU.review = 'waiting';
    BU.approvedAt = t('bottomUp.info.approvedAt', { date: dayName(SIM.day), time: SUBMITTED_AT });
    BU.updatedAt = SUBMITTED_AT;
    /* Straight to the manager, who has the next move */
    SIM.viewer = 'manager';
  })();

  applyClock();
  syncSim();
  render();
});
