/* ============================================================
   Onboarding — install to a configured planner
   Figma BP-Internal 2:39130: the CRM app switcher (2:39131), Install
   (2:39140), Installing (2:39196), Installed (2:39268) and Beat
   Planner's Home before it is configured (2:39354). Go to Setup opens
   the full-screen Quick Setup (quick-setup.html). The configuration
   lives in Beat Planner's own navigation (Planner Settings), not in
   CRM Setup.

   Home's Configure Beat Planner opens Quick Setup too. Invite Users
   has no action yet.

   Each stage has a hash so a review can open straight on it:
   #install #loading #success #home
   ============================================================ */
(function () {
  const $ = id => document.getElementById(id);
  const { toast } = Planner;
  const S = Planner.state;

  const INSTALL_MS = 3500;          // how long the route loader plays

  /* ── Stages ────────────────────────────────────────── */
  const CRM_STAGES = ['crm', 'install', 'loading', 'success'];
  const STAGES = [...CRM_STAGES, 'home'];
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
    history.replaceState(null, '', next === 'crm' ? location.pathname : '#' + next);
    if (crm) fit();
    if (focus) {
      const target = {
        install: $('ob-install-btn'), loading: $('ob-minimize'),
        success: $('ob-go-setup'), home: $('ob-configure'),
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
    if (e.data.action === 'install') setStage(installed ? 'home' : 'install');
    else if (e.data.action === 'open') { if (isConfigured()) location.href = 'home.html'; else setStage('home'); }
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

  /* Go to Setup lands straight on Quick Setup's first question */
  $('ob-go-setup').addEventListener('click', () => { location.href = 'quick-setup.html#model'; });
  /* Invite Users: no action yet */

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (stage === 'install' || stage === 'success') setStage('crm');
  });

  /* ── Home: Configure Beat Planner → Quick Setup ────── */
  $('ob-configure').addEventListener('click', () => { location.href = 'quick-setup.html'; });

  /* ── Open ──────────────────────────────────────────── */
  const start = ['app', 'setup', 'welcome', 'quick', 'perms'].includes(location.hash.slice(1)) ? 'home' : location.hash.slice(1);
  if (STAGES.includes(start)) {
    if (!CRM_STAGES.includes(start) || start === 'success') { installed = true; markInstalled(true); }
    if (start === 'loading') startInstall(); else setStage(start, { focus: false });
  } else {
    /* A fresh run: Beat Planner is not installed yet */
    markInstalled(false);
    markConfigured(false);
    setStage('crm', { focus: false });
  }
})();
