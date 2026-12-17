/* ============================================================
   Onboarding — the start of the flow, and Beat Planner's first Home
   Figma BP-Internal 2:39130. The install dialogs (Install, Installing,
   Installed) run on the CRM's own Home, home.html?app=crm, from
   src/install-flow.js; Go to Setup opens the full-screen Quick Setup
   (quick-setup.html), which ends on the Beats list.

   onboarding.html            a new run, opened on the Installed dialog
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
    /* A bare link starts a new run on the Installed dialog: the app
       switcher, Install and the loader are still built (#install,
       #loading) but skipped, to keep the walkthrough short */
    const stage = ['install', 'loading', 'success'].includes(hash) ? `&stage=${hash}` : '&fresh=1&stage=success';
    location.replace(`home.html?app=crm${stage}`);
    return;
  }

  /* Beat Planner is installed by the time its Home shows */
  try { sessionStorage.setItem('bp-installed', '1'); } catch { /* private mode */ }
  /* #welcome #setup open Type 2's popups (src/onboarding-popup.js) */
  const popupStage = ['welcome', 'setup', 'quick', 'perms'].includes(hash);
  if (!popupStage) history.replaceState(null, '', '#home');

  /* Configure Beat Planner opens the onboarding type picked on index.html:
     Type 1 the full-screen setup, Type 2 the popups over this Home */
  const configure = document.getElementById('ob-configure');
  configure.addEventListener('click', () => {
    if (BPOnboarding.type() === 'popup') window.BPOnboardingPopup.open();
    else location.href = 'quick-setup.html';
  });
  if (!popupStage) configure.focus({ preventScroll: true });
})();
