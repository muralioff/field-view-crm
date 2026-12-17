/* ============================================================
   Install flow — Beat Planner from the CRM's app switcher
   Figma BP-Internal 2:39130: Install (2:39140), Installing (2:39196)
   and Installed (2:39268), drawn over the CRM's own Home
   (home.html?app=crm). The switcher (src/sidebar.js) lists Beat Planner
   under Ready to install and raises 'bp-app' when it is picked.

   Runs on the page itself rather than around it in a frame: hosts that
   send X-Frame-Options: DENY refuse to show any page in a frame.

   ?fresh=1 starts a new run (Beat Planner not installed, not set up).
   ?stage=install|loading|success opens straight on that dialog.
   Go to Setup opens the onboarding type picked on index.html
   (src/onboarding-type.js): full-screen Quick Setup or the popups.
   ============================================================ */
(function () {
  const params = new URLSearchParams(location.search);
  if (params.get('app') !== 'crm') return;

  const INSTALL_MS = 3500;          // how long the route loader plays
  const store = {
    get: k => { try { return sessionStorage.getItem(k) === '1'; } catch { return false; } },
    set: (k, on) => { try { if (on) sessionStorage.setItem(k, '1'); else sessionStorage.removeItem(k); } catch { /* private mode */ } },
  };

  if (params.get('fresh') === '1') {
    store.set('bp-installed', false);
    store.set('bp-quick-setup', false);
  }
  /* Keep the address clean: the stage and fresh flags are one-off */
  if (params.has('fresh') || params.has('stage')) {
    params.delete('fresh');
    const stageParam = params.get('stage');
    params.delete('stage');
    history.replaceState(null, '', `${location.pathname}?${params}${location.hash}`);
    params.set('stage', stageParam || '');
  }

  /* ── Markup: the three dialogs on a 1440 × 900 layer ── */
  const root = document.createElement('div');
  root.className = 'ob-install-root';
  root.innerHTML = `
<div class="ob-dim" id="ob-dim" hidden></div>
<div class="ob-frame" id="ob-frame">

  <!-- Install (2:39140) -->
  <section class="ob-install" id="ob-install" role="dialog" aria-modal="true" aria-labelledby="ob-install-title" hidden>
    <div class="ob-install-bg" aria-hidden="true"><img src="src/onboarding/install-bg.png" alt="" /></div>
    <button class="ob-close ob-install-close" type="button" data-close aria-label="Close">
      <img src="src/onboarding/close.svg" alt="" />
    </button>

    <div class="ob-logo">
      <img class="ob-logo-pin" src="src/onboarding/logo-pin.svg" alt="" />
      <h2 class="ob-logo-name" id="ob-install-title">Beat Planner</h2>
      <img class="ob-logo-for" src="src/onboarding/logo-for-zoho-crm.svg" alt="for Zoho CRM" />
    </div>

    <div class="ob-install-copy">
      <p class="ob-install-head">Dive into the <span>Beat Planner</span> and discover a smarter way to plan<br />your field visits!</p>
      <ul class="ob-bullets">
        <li><img src="src/onboarding/bullet.svg" alt="" />Plan daily beats for your reps with visits, routes and timings.</li>
        <li><img src="src/onboarding/bullet.svg" alt="" />See every customer on a map and build routes in a few clicks.</li>
        <li><img src="src/onboarding/bullet.svg" alt="" />Distribute beat plans across reps and modules in one go.</li>
        <li><img src="src/onboarding/bullet.svg" alt="" />Track each day live, from Start Day to the last visit completed.</li>
        <li><img src="src/onboarding/bullet.svg" alt="" />Set visit types and field rules that fit the way your team works.</li>
      </ul>
    </div>

    <button class="ob-install-btn" type="button" id="ob-install-btn">
      <img src="src/onboarding/install-icon.svg" alt="" />Install Beat Planner
    </button>

    <div class="ob-install-art" aria-hidden="true"><img src="src/onboarding/illustration.png" alt="" /></div>
  </section>

  <!-- Installing (2:39196) -->
  <section class="ob-card ob-loading" id="ob-loading" role="dialog" aria-modal="true" aria-labelledby="ob-loading-title" hidden>
    <div class="ob-card-bg" aria-hidden="true"></div>
    <img class="ob-route" src="src/onboarding/route-loader.gif" alt="" />
    <h2 class="ob-card-title ob-loading-title" id="ob-loading-title">Installing Beat Planner App...</h2>
    <p class="ob-loading-text" role="status">This might take a few minutes. We will notify once installed.</p>
    <div class="ob-loading-links">
      <button class="ob-ulink" type="button" id="ob-minimize">Minimize</button>
      <span class="ob-sep" aria-hidden="true"></span>
      <button class="ob-ulink" type="button" id="ob-cancel-install">Cancel</button>
    </div>
  </section>

  <!-- Installed (2:39268) -->
  <section class="ob-card ob-success" id="ob-success" role="dialog" aria-modal="true" aria-labelledby="ob-success-title" hidden>
    <div class="ob-card-bg" aria-hidden="true"></div>
    <div class="ob-success-glow" aria-hidden="true"></div>
    <img class="ob-spark s1" src="src/onboarding/spark-1.svg" alt="" />
    <img class="ob-spark s2" src="src/onboarding/spark-2.svg" alt="" />
    <img class="ob-spark s3" src="src/onboarding/spark-3.svg" alt="" />
    <img class="ob-spark s4" src="src/onboarding/spark-4.svg" alt="" />
    <img class="ob-tick" src="src/onboarding/success-tick.svg" alt="" />
    <button class="ob-close ob-success-close" type="button" data-close aria-label="Close">
      <img src="src/onboarding/close.svg" alt="" />
    </button>
    <h2 class="ob-card-title ob-success-title" id="ob-success-title">Beat Planner Installed Successfully</h2>
    <div class="ob-success-links">
      <button class="ob-link" type="button" id="ob-go-setup">
        <span class="ob-ic16 ob-ic-settings" aria-hidden="true">
          <img class="o" src="src/onboarding/icon-settings-outer.svg" alt="" />
          <img class="i" src="src/onboarding/icon-settings-inner.svg" alt="" />
        </span>Go to Setup
      </button>
      <span class="ob-sep" aria-hidden="true"></span>
      <button class="ob-link" type="button" id="ob-invite">
        <span class="ob-ic16 ob-ic-users" aria-hidden="true"><img src="src/onboarding/icon-users.svg" alt="" /></span>Invite Users
      </button>
    </div>
  </section>
</div>`;
  document.body.appendChild(root);
  const $ = id => document.getElementById(id);

  /* The cards' hex texture: Figma tiles one crop of the pattern on a
     174.5 × 216 grid, screened over the wash; nine tiles cover a card */
  root.querySelectorAll('.ob-card-bg').forEach(bg => {
    bg.innerHTML = '<div class="ob-hex">'
      + '<span><img src="src/onboarding/hex-tile.png" alt="" /></span>'.repeat(9) + '</div>';
  });

  /* ── Stages ────────────────────────────────────────── */
  let stage = 'crm';
  let installTimer = null;
  let opener = null;

  function setStage(next, { focus = true } = {}) {
    if (stage === 'crm' && next !== 'crm') opener = document.activeElement;
    stage = next;
    const open = next !== 'crm';
    $('ob-dim').hidden = !open;
    $('ob-install').hidden = next !== 'install';
    $('ob-loading').hidden = next !== 'loading';
    $('ob-success').hidden = next !== 'success';
    /* The page behind is out of reach while a dialog is open */
    [...document.body.children].forEach(el => { if (el !== root && el.tagName !== 'SCRIPT') el.inert = open; });
    if (open) fit();
    if (!focus) return;
    const target = { install: $('ob-install-btn'), loading: $('ob-minimize'), success: $('ob-go-setup') }[next];
    if (target) requestAnimationFrame(() => target.focus());
    else if (opener && document.contains(opener)) opener.focus();
  }

  /* The dialogs keep Figma's 1440 × 900 placement, so their layer scales
     to the window as one */
  function fit() {
    const s = Math.min(window.innerWidth / 1440, window.innerHeight / 900);
    $('ob-frame').style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  window.addEventListener('resize', () => { if (stage !== 'crm') fit(); });

  function startInstall() {
    setStage('loading');
    /* Restart the GIF so the route draws from its first stop */
    const route = root.querySelector('.ob-route');
    route.src = route.src.split('?')[0] + '?t=' + Date.now();
    clearTimeout(installTimer);
    installTimer = setTimeout(() => {
      store.set('bp-installed', true);
      setStage('success');
    }, INSTALL_MS);
  }

  /* The switcher: Beat Planner from Ready to install, or once installed */
  window.addEventListener('bp-app', e => {
    e.preventDefault();
    if (e.detail.action === 'install' && !store.get('bp-installed')) setStage('install');
    else location.href = store.get('bp-quick-setup') ? 'home.html' : 'onboarding.html#home';
  });

  $('ob-install-btn').addEventListener('click', startInstall);

  /* Minimize: the install carries on behind the CRM and the Installed
     dialog appears when it is done */
  $('ob-minimize').addEventListener('click', () => {
    setStage('crm');
    toast('We will notify once installed.');
  });
  $('ob-cancel-install').addEventListener('click', () => {
    clearTimeout(installTimer);
    setStage('crm');
    toast('Installation cancelled.');
  });
  root.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', () => setStage('crm')));

  /* Go to Setup opens the onboarding type picked on index.html */
  $('ob-go-setup').addEventListener('click', () => { location.href = BPOnboarding.setupUrl(); });
  /* Invite Users: no action yet */

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (stage === 'install' || stage === 'success') setStage('crm');
  });

  /* ── Toast (the CRM Home's) ────────────────────────── */
  function toast(message) {
    const el = document.getElementById('bd-toast');
    if (!el) return;
    el.innerHTML = '<img class="bd-toast-icon" src="src/toast-tick.svg" alt="" aria-hidden="true" /><span class="bd-toast-text"></span>';
    el.querySelector('.bd-toast-text').textContent = message;
    el.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ── Open ──────────────────────────────────────────── */
  const start = params.get('stage');
  if (start === 'loading') startInstall();
  else if (start === 'install' || start === 'success') {
    if (start === 'success') store.set('bp-installed', true);
    setStage(start, { focus: false });
  }
})();
