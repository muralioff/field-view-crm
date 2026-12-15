/* ============================================================
   Notifications — the wizard's step 5
   Beat_Planner_UXD build (crm-beat-notifications) and the user's mockup.

   Two groups, Beat Management and Visit Management. Each event has a
   recipient and two channels, Push (Mobile App & In-App) and Email,
   each a checkbox the admin turns on or off; a channel the event does
   not have shows a dash. The approval events show only for a Bottom-Up
   planner that requires approval. Every change is written to the wizard
   state, so it survives leaving the step.

   Nothing here can be invalid. Finish validates every step in order and
   opens the first that fails (src/planner-wizard.js).
   ============================================================ */
(function () {
  const S = Planner.state;
  const { NOTIFICATION_EVENTS, escape } = Planner;
  const $ = id => document.getElementById(id);

  const approvalLive = S.model === 'bottom-up' && S.approval;

  const GROUPS = [
    { key: 'beat', label: 'Beat Management' },
    { key: 'visit', label: 'Visit Management' },
  ];

  const LABEL = { push: 'Push notification', email: 'Email notification' };

  function cell(event, channel) {
    if (event[channel] === 'na') return '<span class="nt-na" aria-label="Not available">–</span>';
    const on = Boolean(S.notifications[event.name]?.[channel]);
    return `<input type="checkbox" class="nt-box" data-event="${escape(event.name)}" data-channel="${channel}"
                   ${on ? 'checked' : ''} aria-label="${LABEL[channel]} for ${escape(event.name)}" />`;
  }

  function row(event, i) {
    const tipId = `nt-tip-${i}`;
    const info = event.info ? `
      <button class="pw-info nt-info" type="button" aria-label="About ${escape(event.name)}" aria-describedby="${tipId}">
        <img src="src/info-circle-outline.svg" alt="" />
        <span class="pw-tip" role="tooltip" id="${tipId}">${escape(event.info)}</span>
      </button>` : '';
    return `
      <tr>
        <th scope="row" class="nt-event"><span class="nt-event-name">${escape(event.name)}${info}</span></th>
        <td class="nt-recipient">${escape(event.recipient)}</td>
        <td class="nt-channel">${cell(event, 'push')}</td>
        <td class="nt-channel nt-email">${cell(event, 'email')}</td>
      </tr>`;
  }

  let n = 0;
  $('nt-rows').innerHTML = GROUPS.map(g => `
    <tr class="nt-group"><th colspan="4" scope="colgroup">${g.label}</th></tr>
    ${NOTIFICATION_EVENTS
      .filter(e => e.group === g.key && (approvalLive || !e.approval))
      .map(e => row(e, n++)).join('')}`).join('');

  $('nt-rows').addEventListener('change', e => {
    const box = e.target.closest('.nt-box');
    if (!box) return;
    const name = box.dataset.event;
    S.notifications[name] = { ...S.notifications[name], [box.dataset.channel]: box.checked };
    Planner.save();
  });

  Planner.initPage({ index: 4, validate: () => true });
})();
