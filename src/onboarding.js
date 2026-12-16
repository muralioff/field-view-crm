/* ============================================================
   Onboarding — the start of the flow, and Beat Planner's first Home
   Figma BP-Internal 2:39130. The install dialogs (Install, Installing,
   Installed) run on the CRM's own Home, home.html?app=crm, from
   src/install-flow.js; Go to Setup opens the full-screen Quick Setup
   (quick-setup.html), which ends on the Beats list.

   onboarding.html            a new run: CRM Home, Beat Planner not installed
   onboarding.html#install    CRM Home with that dialog open
             (#loading, #success likewise)
   onboarding.html#home       Beat Planner's Home before it is configured
                              (2:39354); Configure Beat Planner opens
                              Quick Setup
   ============================================================ */
(function () {
  const hash = location.hash.slice(1);

  /* Older links to the popups and wizard land on Home */
  const HOME = ['home', 'app', 'setup', 'welcome', 'quick', 'perms'];
  if (!HOME.includes(hash)) {
    const stage = ['install', 'loading', 'success'].includes(hash) ? `&stage=${hash}` : '&fresh=1';
    location.replace(`home.html?app=crm${stage}`);
    return;
  }

  /* Beat Planner is installed by the time its Home shows */
  try { sessionStorage.setItem('bp-installed', '1'); } catch { /* private mode */ }
  history.replaceState(null, '', '#home');

  const configure = document.getElementById('ob-configure');
  configure.addEventListener('click', () => { location.href = 'quick-setup.html'; });
  configure.focus({ preventScroll: true });
})();
