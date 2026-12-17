/* ============================================================
   Which onboarding to run after install (sessionStorage
   bp-onboarding-type): 'fullscreen' (Type 1, quick-setup.html, the
   default) or 'popup' (Type 2, popups over Beat Planner Home,
   onboarding.html#setup). index.html's Onboarding link picks it.
   ============================================================ */
window.BPOnboarding = {
  type() {
    try { return sessionStorage.getItem('bp-onboarding-type') === 'popup' ? 'popup' : 'fullscreen'; } catch { return 'fullscreen'; }
  },
  setType(type) {
    try { sessionStorage.setItem('bp-onboarding-type', type === 'popup' ? 'popup' : 'fullscreen'); } catch { /* private mode */ }
  },
  /* Where Go to Setup and Configure Beat Planner lead */
  setupUrl() { return this.type() === 'popup' ? 'onboarding.html#setup' : 'quick-setup.html'; },
};
