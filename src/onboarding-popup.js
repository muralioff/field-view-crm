/* ============================================================
   Onboarding, Type 2 — the setup in a popup over Beat Planner Home
   The full-screen Quick Setup fitted inside a popup: the same markup
   and script as quick-setup.html, loaded into #ob-qs-box. Here its
   column opens on a welcome (what a Visit and a Beat are), and Get
   started scrolls on to the questions. It ends, like Type 1, on Beat
   Planner Home.

   Type 1 is quick-setup.html on its own page. The type is picked from
   the Onboarding link on index.html (src/onboarding-type.js).

   onboarding.html#setup opens straight on the popup.
   ============================================================ */
(function () {
  const $ = id => document.getElementById(id);
  let stage = 'home';
  let loaded = null;     // the setup's markup and script, loaded once

  function setStage(next, { focus = true } = {}) {
    stage = next;
    $('ob-pop-setup').hidden = next !== 'setup';
    /* Home sits behind the popups, out of reach */
    $('ob-app').inert = next !== 'home';
    history.replaceState(null, '', '#' + next);
    if (next === 'setup') loadSetup();
    if (!focus) return;
    const target = { home: $('ob-configure') }[next];
    if (target) requestAnimationFrame(() => target.focus());
  }

  /* Takes Quick Setup's screens from quick-setup.html, so the popup and
     the full-screen page stay one design, then runs its script here */
  function loadSetup() {
    if (loaded) return loaded;
    window.QS_EMBED = { onExit: () => setStage('home') };
    loaded = fetch('quick-setup.html')
      .then(r => r.text())
      .then(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const box = $('ob-qs-box');
        ['qs-shell', 'qs-build', 'qs-toast'].forEach(id => box.appendChild(document.adoptNode(doc.getElementById(id))));
        return new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'src/quick-setup.js';
          s.onload = resolve;
          s.onerror = reject;
          document.body.appendChild(s);
        });
      })
      .then(() => { const h = $('ob-qs-box').querySelector('.qs-h1:not([hidden])'); if (h) h.focus({ preventScroll: true }); })
      .catch(() => {
        loaded = null;
        $('ob-qs-box').innerHTML = '<p class="ob-qs-error">Quick Setup could not load. Close this and try again.</p>';
      });
    return loaded;
  }


  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (stage === 'setup') setStage('home');
  });

  window.BPOnboardingPopup = { open: () => setStage('setup') };

  /* ── Open ──────────────────────────────────────────── */
  const start = location.hash.slice(1);
  /* #welcome is the old address of the Welcome popup: the setup now opens on its own welcome */
  if (['welcome', 'setup', 'quick', 'perms'].includes(start)) setStage('setup', { focus: false });
})();
