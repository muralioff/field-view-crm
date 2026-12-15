/* ============================================================
   Beat Expenses — the prototype's records, shared by the list
   (beat-expenses.js) and the detail page (expense-detail.js)

   Each record carries its two subforms. The totals are worked out from
   them, as the CRM's formula fields would: Travelled distance is the sum
   of the Fuel rows' distances, and Overall Expense is Total Fuel Expense
   plus Total Other Expenses.

   The first record is the one in the detail-page screenshots.
   ============================================================ */
window.BeatExpenses = (function () {
  const fuel = (day, km, amount, comment = '') => ({ day, km, amount, comment });
  const other = (type, amount, receipt = null, comment = '') => ({ type, amount, receipt, comment });

  /* The types reps can pick in Other Expenses (Field Rules › Beat Expense
     Tracking sets these) */
  const OTHER_TYPES = ['Toll Fee', 'Permit', 'Parking', 'Food', 'Lodging'];

  const RECORDS = [
    { id: 'e1', name: 'Prabhakar BP 002 - expense', owner: 'Prabhakar Arya', beat: 'BP - 002', days: 3,
      visits: 31, plannedKm: 75, travelHrs: 22, visitHrs: 14, updated: '04:29 PM',
      fuel: [fuel(1, 25, 200), fuel(2, 20, 150), fuel(3, 24, 200)],
      other: [other('Toll Fee', 100, { name: 'Expense configuration.png', size: '389 KB' }), other('Permit', 150)] },
    { id: 'e2', name: 'Savannah BP 001 - expense', owner: 'Savannah Nguyen', beat: 'BP - 001', days: 4,
      visits: 6, plannedKm: 42.1, travelHrs: 9, visitHrs: 6, updated: '11:12 AM',
      fuel: [fuel(1, 12.4, 90), fuel(2, 10.2, 75), fuel(3, 11.8, 80), fuel(4, 10.2, 75)],
      other: [other('Parking', 40), other('Toll Fee', 60, { name: 'toll-receipt.jpg', size: '146 KB' })] },
    { id: 'e3', name: 'Cameron BP 003 - expense', owner: 'Cameron Williamson', beat: 'BP - 003', days: 3,
      visits: 9, plannedKm: 26.1, travelHrs: 7, visitHrs: 8, updated: '09:45 AM',
      fuel: [fuel(1, 8.6, 75), fuel(2, 7.9, 65), fuel(3, 8.3, 70)],
      other: [] },
    { id: 'e4', name: 'Cody BP 004 - expense', owner: 'Cody Fisher', beat: 'BP - 004', days: 3,
      visits: 4, plannedKm: 25.5, travelHrs: 6, visitHrs: 4, updated: '02:05 PM',
      fuel: [fuel(1, 9.5, 80), fuel(2, 8.7, 70), fuel(3, 9, 80)],
      other: [other('Food', 150, { name: 'lunch-receipt.jpg', size: '212 KB' })] },
    { id: 'e5', name: 'Cameron BP 005 - expense', owner: 'Cameron Williamson', beat: 'BP - 005', days: 4,
      visits: 8, plannedKm: 31.4, travelHrs: 8, visitHrs: 7, updated: '05:50 PM',
      fuel: [fuel(1, 8.2, 70), fuel(2, 8.4, 70), fuel(3, 8.1, 70), fuel(4, 8.3, 70)],
      other: [other('Parking', 75)] },
    { id: 'e6', name: 'Devon BP 006 - expense', owner: 'Devon Lane', beat: 'BP - 006', days: 1,
      visits: 3, plannedKm: 51.9, travelHrs: 3, visitHrs: 2, updated: '10:20 AM',
      fuel: [fuel(1, 18.4, 160)],
      other: [] },
    { id: 'e7', name: 'Jenny BP 007 - expense', owner: 'Jenny Wilson', beat: 'BP - 007', days: 3,
      visits: 3, plannedKm: 9.3, travelHrs: 2, visitHrs: 3, updated: '03:15 PM',
      fuel: [fuel(1, 3.4, 30), fuel(2, 3.5, 30), fuel(3, 3.2, 30)],
      other: [other('Toll Fee', 40)] },
    { id: 'e8', name: 'Annette BP 008 - expense', owner: 'Annette Black', beat: 'BP - 008', days: 2,
      visits: 2, plannedKm: 68.2, travelHrs: 5, visitHrs: 2, updated: '12:40 PM',
      fuel: [fuel(1, 15.3, 130), fuel(2, 15.2, 130)],
      other: [other('Permit', 120, { name: 'permit.pdf', size: '88 KB' })] },
  ];

  const sum = (rows, key) => Math.round(rows.reduce((n, r) => n + (Number(r[key]) || 0), 0) * 100) / 100;
  const totals = r => {
    const fuelTotal = sum(r.fuel, 'amount');
    const otherTotal = sum(r.other, 'amount');
    return { travelledKm: sum(r.fuel, 'km'), fuel: fuelTotal, other: otherTotal, overall: fuelTotal + otherTotal };
  };

  /* Edits and deletes last for the browser session, so the list shows
     what the detail page changed. A fresh tab starts from the records
     above. */
  const KEY = 'beat-expenses.records';
  let records = RECORDS;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    if (Array.isArray(saved)) records = saved;
  } catch { /* private mode */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(records)); } catch { /* private mode */ } };
  const remove = ids => { records = records.filter(r => !ids.includes(r.id)); save(); };

  return { get records() { return records; }, OTHER_TYPES, totals, save, remove, find: id => records.find(r => r.id === id) };
})();
