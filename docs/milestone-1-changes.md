# Milestone 1 changes

The major changes in Milestone 1, grouped by flow, for review.

## Top-down

_Manager plans the beat: Create Beat, Edit Beat and Distribute Beat_

### Create Beat

- Add Visits now opens the Records selected panel for that day instead of the Add Visit dialog. It lists the records on the current map page; you tick them there. The dialog is now used only to edit a visit.
- Picking a record already planned on that day now shows a warning instead of being skipped silently.
- New limits: 48 visits per day (Save is blocked) and 750 visits per new beat (extra visits are left out with a warning).
- The start and end location menu now has a search box and three groups: Visits (First visit / Last visit), Company address (from Setup → Company Details) and Address book. "New Address" is removed.
- Map pins now show the day number instead of the visit order. Chosen pins are larger than plain records.
- The lasso is now one toggle button, the same as on Distribute Beat. A one-time tip explains it the first time the map unlocks.

### Edit Beat (new)

- Edit on Beat Detail now opens Create Beat in edit mode, titled "Edit Beat - BP - 003", with the field rep locked and the beat's days and visits loaded.
- Save turns on only after something changes, and Cancel asks for confirmation only when something has changed. Both return to the beat.
- Saving shows "Beat updated successfully".

### Distribute Beat: new Distribution dialog

- Continue opens a dialog with Distribution Method (Equal Split, By Distance or By Shift Hours).
- Its other fields are Max Distance per Beat (By Distance only), Fallback Start and End Location, Reps (required) and a Distribute Overflow switch.
- After Distribute, the beat list shows "{name} submitted. Beats are being generated…".

## Bottom-up

_Rep plans the beat, manager approves_

- Resubmit and Send for Approval are removed from Beat Detail. The rep now resubmits through Edit Beat.
- Before the manager decides, Edit Beat works the same as top-down.
- Once the beat is Approved or Rejected, each visit in Edit Beat is tagged Approved, Rejected or Pending Approval.
- Visits added, changed or moved to another day become Pending Approval, and putting one back restores its old tag.
- The button is now "Save and Submit", with a "Submit for approval?" confirmation. Only the Pending Approval visits go to the manager.
- After submitting, Beat Detail shows the beat as Pending Approval until the manager decides. Resubmitted visits stay in their place on the route.
- Rejected visits are listed under a new "Rejected visits (n)" heading and left off the map. Show Details shows a Rejection Reason.

## Beat Detail (both models)

_Changes you will see in both top-down and bottom-up beats_

- Show Details is regrouped into Beat Information, Additional Information, Planned Information and Actual Information. Total Planned Days is new, and Description is removed.
- Label renames: Beat Owner → Field Rep, Reschedule Reason and Transfer Reason → Notes, and Cancel Beat → Cancel.
- Map: a new "Show {day}'s route" button brings the day's route back when it has moved out of view. Layers now switches between Default and Satellite.

## Field View

_non-map.html_

- Uses the Beat Detail street map, with the rep's current location as a blue dot.
- New Filter, the same as on Distribute Beat, plus pagination and Records per Page.
- A new view switch offers Cluster, Heatmap and Pins.
- Layers now switches between Default and Satellite.
