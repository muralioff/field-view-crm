# Revise Day — use case

**Feature:** Beat Detail · Revise the missed visits of an ended day
**Prototype:**
- Markup: `beat-detail.html`. The wizard is `#revisewiz-overlay` and the confirmation is `#rw-confirm-overlay`.
- Logic: `src/beat-detail.js`, § "Revise a day" (shared rules) and § "Revise, the wizard".
- Styles: `src/style-beat-detail.css`, the `.rw-*` and `.bd-revise-info` classes.
- Time fields: the shared time picker in `src/time-picker.js` and `src/time-picker.css`.

**Status:** Prototype built and checked. This doc is the hand-off for the CRM build.
**Supersedes:** §9 "Revise Visit" in `docs/beat-detail-view-spec.md`. Revise used to sit on each visit while the day was running. It now happens after the day ends: for the whole day, or for one missed visit from its ⋯ menu.

---

## 1. Why it exists

Sometimes a rep makes a visit but cannot check in on time. The known reasons are:
- a **network problem**
- a **geolocation issue**
- a **dead battery**

When the rep ends the day, every visit without a check-in is marked **Missed**. Revise lets the rep say "I did make these" and record three things for each visit:
- when the visit happened
- why it wasn't checked in
- whatever the visit type normally collects at check-out (photos, files, comments)

End Day draws the route the rep actually travelled. Revising redraws that route so it includes the revised visits. Route IQ supports this as **one API call**, made within **3 hours of End Day**. That single call carries everything the rep entered for every revised visit.

Revise is a **one-time correction**, so it cannot become a way to fake visits later. It can be done:
- only once per day
- only on the day itself
- only within the 3-hour Route IQ window

## 2. Actors

| Actor | Can do |
|---|---|
| **Beat owner (rep)** | Sees the Revise offer and revises |
| Manager / anyone else viewing the beat | Sees the result (visits now Completed). No Revise offer |

## 3. When Revise is offered (preconditions)

All of these must hold (`canRevise()`):

1. The viewer is the beat owner.
2. The day has **ended**: End Day ran, so the day's status is Completed. A running or cancelled day does not qualify.
3. The day's date is **today**.
4. It is **within 3 hours of End Day** (the Route IQ window). The server enforces this; the prototype does not check it (see §11).
5. The day has **not been revised** before.
6. The day has **at least one Missed visit**.
7. Bottom-up only: the beat is approved, not being edited, and not under review.

If any of these fails, no Revise appears, either on the day or in a visit's ⋯ menu.

The rules can also change while the dialog is open, for example when the date rolls over. Then the dialog shows a red banner and **Next** is disabled. The two messages are:
- `reviseDay.error.notToday`: "A day can be revised only on its own date."
- `reviseDay.error.alreadyRevised`: "This day has already been revised."

**Prototype only:** End Day moves the simulated clock to **10:00 PM** when the day has missed visits. Otherwise every time after the simulated "now" (10:00 AM by default) would be blocked in the time pickers. This applies to the prototype only.

## 4. Entry points

### 4a. The day: Revise all missed visits

The Revise offer appears directly under the header of the opened day, above the Travel / Visit Time summary. It is a **status bar across the day card**, not a card inside it:

```
┌─ Day 1 · 4 May  [Completed] ─────────────────────── 0 / 4 visits ─┐
│▓▓ ⚠ 4 visits were missed ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ [Revise] ▓▓│  ← full-width bar
│  ┌ Total Travel ───────────┬ Total Visit Time ─────────────┐     │
```

- **Width:** it runs edge to edge inside the day card, with square corners. It has a light red background (`#fff6f6`) and a border only at the top and bottom (`#fbd5d5`).
- **Selected day:** the bar stops 1px short of each edge, so the day's 2px blue selection ring stays unbroken. On a day that is not selected, the bar meets the 1px grey border.
- **Text:** a red ⚠ icon (`ti-alert-triangle`), then `beatDetail.day.revise.missed.one` / `.other` ("1 visit was missed" / "{count} visits were missed"). It is 14px, medium weight.
- **Button:** **Revise** is a primary (blue) button.
- **Visibility:** the bar shows only when the day is opened.

This opens the wizard at **step 1** (§5).

### 4b. One visit: Revise Visit

Each missed visit's **⋯** menu has **Revise Visit** (`beatDetail.visit.action.revise`) as its first item. It appears under the same preconditions as §3.

This skips the selection step and opens **straight to that visit's form**. That form has:
- no visit list on the left
- **Cancel** and **Revise** in the footer, instead of Back
- the cursor already in Check-in time

## 5. Main flow

### Step 1: Select visits (day entry only)

```
Revise Day 1 • 4 May
Select the missed visits you did make.
┌──────────────────────────────────────────────────────┐
│ ☐ Visit                     Visit Type               │  ← grey header
│ ☑ Alex Newman Visit         Order Delivery           │  ← light blue when ticked
│ ☐ Jordan Smith Visit        Gate Approval            │
│ ☑ Taylor Smith Visit        Shop Delivery            │
│ ☐ Morgan Kite Visit         Order Approval           │
└──────────────────────────────────────────────────────┘
 Note: A day can be revised only once, on its own date;
       visits you leave unticked stay missed.
                                               [Close] [Next]
```

- **Rows:** only the day's **Missed** visits are listed. Visit Type is shown so the rep can tell in advance which visits will ask for more.
- **Select all:** the header checkbox selects all. It shows a half-ticked state when only some rows are ticked.
- **Colours:** the header row is neutral grey (`#f4f5f8`) and ticked rows are light blue (`#eef1ff`), so the two never look alike.
- **Next** is disabled until at least one visit is ticked.
- **Note:** it uses the shared Note component (pale yellow, bold "Note:"), the same one as the End Day and Start Day dialogs.

### Step 2: Fill each visit

```
Revise Day 1 • 4 May
┌───────────────────────┬─────────────────────────────────────────┐
│ Alex Newman Visit  ⓘ  │ Taylor Smith Visit • Shop Delivery       │
│ Taylor Smith Visit    │ Check-in time      [Select time ▾]       │
│                       │ Check-out time     [Select time ▾]       │
│                       │ Reason             [                 ]   │
│                       │ Image Upload       [⇪ Upload image]      │
│                       │ File Upload        [⇪ Upload file]       │
│                       │ Comments           [                 ]   │
└───────────────────────┴─────────────────────────────────────────┘
 [Back]                                                    [Next]
```

**Left: the visit list**
- It shows the ticked visits as plain names.
- After **Next** or **Revise** has checked a visit and found a problem, a **red alert icon** (`ti-alert-circle`) follows that visit's name. The name keeps its normal colour.
- Visits that are fine, or not yet checked, carry no mark.
- Clicking a name jumps to that visit, so the rep is never forced to go in order.
- With only **one** visit ticked, the list is hidden and the form takes the full width.

**Right: the form**
- At the top is the visit's name, followed on the same line by " • " and its visit type in grey.
- The fields follow (§6).

**Footer**
- **Back** sits on the left. It returns to step 1 and keeps everything entered for visits that are still ticked.
- **Next** (primary) shows on every visit except the last. It **checks the current visit first** (§7): if anything is wrong, it stays on that visit; otherwise it moves to the next one.
- **Revise** (primary) replaces Next on the last visit.
- From a visit's ⋯ menu (§4b), the footer is **Cancel · Revise** instead.

**Layout**
- Step 2 has a **fixed height**: 680px, or the screen height minus 40px on a smaller screen. The buttons stay in the same place as the rep moves between visits.
- A long form scrolls inside the dialog. The visit list scrolls separately.
- While more of the form is below, the footer shows a soft shadow and a thin top line. These go away at the bottom of the form, or when the form fits.
- Step 1 keeps its natural height.

### Confirm

When **Revise** finds every visit valid (§7), a confirmation opens over the wizard:

> ⚠ **Are you sure you want to revise the visits ?**
> This is an one time action and can not be done again. Once confirmed, the visits will be updated as completed.
> [Cancel] [Confirm]

- **Cancel**, Escape or a click outside closes only the confirmation. The wizard and everything entered stay.
- **Confirm** saves the result (§8).
- Single-visit Revise (§4b) asks for the same confirmation.

## 6. Fields per visit

| Field | Shown when | Required | Control | Rules |
|---|---|---|---|---|
| Check-in time | Always | Yes | Shared time picker, placeholder "Select time" | List in **30-minute steps** (any minute can be typed). Times later than now are greyed out and cannot be picked |
| Check-out time | Always | Yes | Same | Same; must not be before check-in |
| Reason | Always | Yes | Textarea | Max 2,000 characters. Placeholder: "Why was this visit not checked in on time?" |
| Image Upload | Visit type has it **Visible** or **Mandatory** | Only if Mandatory | Dashed upload button (images only) | Up to **5 files**, **10 MB** each. Files show as chips below the button, each with a remove button |
| File Upload | Visit type has it **Visible** or **Mandatory** | Only if Mandatory | Dashed upload button (any file) | Same |
| Comments | Visit type has it **Visible** or **Mandatory** | Only if Mandatory | Textarea | Max 2,000 characters |

- **Reason and Comments are different fields.** Reason explains the missed check-in and exists only in Revise. Comments is the visit's normal check-out comment, set up in Visit Types.
- **Visit Types setting:** Image Upload, File Upload and Comments follow `visit-types.html`, where each type sets them to Visible, Mandatory or Hide. **Hide** means the field is not shown at all.
- **Mandatory marks:** mandatory fields have the red 3px strip on their left edge, as on every other form.
- **Time picker:** it is the same component as Beat Engine's "Run scheduler at" field. Its list opens over the dialog, so it is not clipped by the scrolling form.

Demo settings used in the prototype (Day 1 covers every combination):

| Visit type | Image | File | Comments |
|---|---|---|---|
| Order Delivery | Mandatory | Hide | Mandatory |
| Gate Approval | Hide | Visible | Visible |
| Shop Delivery | Mandatory | Mandatory | Visible |
| Order Approval | Hide | Hide | Hide |
| Any other | Visible | Visible | Visible |

## 7. Validation

A visit is checked when the rep presses **Next** on it or **Revise**. Before that, errors do not show while the rep is filling the form in.

| Problem | Message (key) | Where |
|---|---|---|
| Check-in or check-out empty | "Select a time." (`visitForm.error.selectTime`) | Under the field |
| Check-out before check-in | "The check-out time cannot be before the check-in time." (`reviseDay.error.order`) | Under check-out |
| A time later than now | "The time cannot be later than now." (`reviseDay.error.future`) | Under check-out |
| Reason empty | "Enter a reason." (`reviseDay.error.reason`) | Under the field |
| Mandatory image missing | "Upload an image." (`reviseDay.error.image`) | Under the upload |
| Mandatory file missing | "Upload a file." (`reviseDay.error.file`) | Under the upload |
| Mandatory comments empty | "Enter comments." (`reviseDay.error.comments`) | Under the field |
| A 6th file added | "You can add up to 5 files." (`reviseDay.error.tooMany`) | Under the upload, shown immediately |
| A file over 10 MB | "{name} is larger than 10 MB." (`reviseDay.error.tooBig`) | Under the upload, shown immediately. The file is not added |

How it behaves:
- **Next:** checks the current visit. If it fails, the dialog stays on that visit, shows the errors, focuses the first invalid field and puts the red icon after its name in the list.
- **Revise:** checks the current visit, then every other ticked visit, including any the rep skipped by clicking in the list. If one fails, it opens that visit with its errors. If all pass, the confirmation opens.
- **Fixing errors:** once a visit has been checked, its errors clear as the rep fixes them, and the red icon goes when the visit is complete.
- **Check-in changes:** changing check-in re-checks the check-out order.

## 8. Result (postconditions)

On Confirm, each revised visit is updated:
- Its status changes from **Missed** to **Completed**.
- Its actual time is set to "check-in to check-out".
- These are saved with it: `reviseReason`, `comments`, `images[]`, `files[]` and `revised: true`.

The day is then updated:
- `revisedAt` is set to the current time, so Revise never appears again for this day, either on the day or in any visit's ⋯ menu.
- Visits that weren't revised stay **Missed**.
- The day's tally updates (for example 2 / 4 visits), along with the summary card and the map pins.
- In the CRM build, the travelled route is redrawn through the Route IQ call (§11).

Finally, a toast shows "{day}: missed visits revised." (`beatDetail.toast.dayRevised`).

**Close**, **Cancel** or Escape on the wizard, at any point, discards everything entered. Nothing is saved until Confirm.

## 9. Edge cases

| Case | Behaviour |
|---|---|
| Only one missed visit | From the day, step 1 still shows, with one row, and step 2 has no visit list. From the ⋯ menu, it goes straight to the form |
| Rep unticks a visit in step 1 after filling it | Its data is dropped when they press Next. Visits still ticked keep theirs |
| Rep jumps ahead in the list without pressing Next | Allowed. Revise still checks the skipped visits and opens the first with a problem |
| Uploading a 6th file | The button is disabled once 5 files are added. If a picker hands over more, the extra files are refused with the tooMany error |
| Times in the future | Greyed out in the time list. Also checked on Next and Revise in case the clock moves |
| More than 3 hours after End Day | No Revise offer. The server rejects a late call (prototype: not simulated) |
| Day ended, but it is now the next date | No Revise offer. If the dialog is already open, it shows the notToday banner |
| All visits revised | The day reads Completed with N / N, with no status bar |

## 10. Content keys

Everything is in `content/strings.json`. Rows not yet in the sheet are in `content/beat_detail_strings_new.csv`.

**In use**
- **Entry:**
  - `beatDetail.day.revise.missed.one` and `.other`
  - `beatDetail.day.action.revise` and `beatDetail.day.action.reviseAriaLabel`
  - `beatDetail.visit.action.revise`
- **Dialog:**
  - title and step 1: `reviseDay.titleWithDate`, `reviseDay.select.intro`, `reviseDay.listLabel`, `reviseDay.selectAll`, `reviseDay.col.visit`, `reviseDay.note`
  - buttons: `reviseDay.close`, `reviseDay.next`, `reviseDay.back`, `reviseDay.submit`
- **Step 2:**
  - list and form: `reviseDay.rail.label`, `reviseDay.rail.error` (the screen-reader text for the red icon), `reviseDay.checkIn.label`, `reviseDay.checkOut.label`, `reviseDay.time.placeholder`, `reviseDay.reason.placeholder`, `reviseDay.col.reason`
  - uploads: `reviseDay.field.image` and `.file`, `reviseDay.upload.image`, `.file`, `.hint` and `.remove`
- **Errors:** `reviseDay.error.*` (see §7)
- **Confirm:** `reviseDay.confirm.title`, `.body`, `.cancel` and `.go`, plus `beatDetail.toast.dayRevised`
- **Reused:** `visitForm.type.label`, `visitForm.comments.label`, `visitForm.error.selectTime`, `common.note.label`, `common.button.cancel`

**No longer used** (can be deleted from the sheet)
- `reviseDay.title`, `reviseDay.intro`
- `reviseDay.error.incomplete`
- `reviseDay.step`, `reviseDay.count`
- `reviseDay.form.position`, `reviseDay.form.planned`
- `reviseDay.previous`
- `reviseDay.rail.done`, `reviseDay.rail.todo`

## 11. Building it in the CRM codebase

### Components to use (from the Lyte UI and Crux docs)

| Piece | Suggested component | Note |
|---|---|---|
| Dialog | `lyte-modal` | Two bodies (select, form) swapped inside one modal, as in the prototype; fixed height on the form step |
| Confirmation | `crux-alert`, or a second `lyte-modal` over the first | Must close on its own without closing the wizard |
| Step 1 table | Plain table with `lyte-checkbox` | Small, so no list view is needed |
| Visit list (step 2) | Plain buttons, or `lyte-step` as a vertical list | There is **no Crux wizard component** |
| Time fields | The CRM time picker used for Beat Engine's "Run scheduler at" | `crux-time-component` is documented for criteria mode only |
| Reason, Comments | `crux-text-area-component` with `cx-prop-from="create"` and `cx-prop-mandatory` | Gives `validate()`, `getValue()` and the custom error message for free |
| Image / File Upload | `lyte-fileupload` | Supports multiple files, limits, and AJAX/chunked upload; set accept to images for Image Upload |
| Toast | `crux-messagebox` / `_cruxUtils.showCustomMessage` | |
| Note | The shared Note style (same as End Day) | |

### Server side (to agree with the backend)

- **Route IQ:**
  - Revising is **one Route IQ API call**, carrying every revised visit with its times, reason, comments and attachments.
  - Route IQ redraws the day's route from it.
  - It is accepted only **within 3 hours of End Day**.
- **Transaction:** all visits are saved in one transaction. `revisedAt` is stamped on the server; the client value must not be trusted.
- **Uploads:** upload each file first, then send the attachment IDs in the revise call. Otherwise one large request carries every file.
- **Checks:** the server must re-check every precondition in §3, including the 3-hour window. The date check must use the **rep's time zone**.
- **Audit:** record who revised, when, and the old and new status of each visit.

## 12. Similar cases to take inspiration from

### In this prototype

| Where | What to borrow |
|---|---|
| **Planner wizard** (`src/planner-wizard.js`, Create/Edit Planner) | Its step validation, footer and dialog focus handling |
| **Visit Types** (`visit-types.html`, `docs/visit-types-spec.md`) | The source of the Visible / Mandatory / Hide rules Revise reads |
| **End Day / Start Day dialogs** (`beat-detail.html`) | The shared Note component and the one-time confirmation tone |
| **Discard approval progress** (`#bu-discard-overlay`) | The alert layout the Revise confirmation uses (warning icon, title, text, two buttons) |
| **Beat Engine "Run scheduler at"** | The time picker used for check-in and check-out |

### In Zoho CRM (check the codebase for these)

These are product features with the same shape: a guided, required-field step before a record changes state. I could not open the CRM code from here, so treat them as places to look:

| CRM feature | Why it is close |
|---|---|
| **Blueprint, "During" transition** | The closest match. Moving a record to the next state opens a form with **mandatory fields, attachments and notes** set by the admin for that transition, then saves. Revise is the same idea: Missed → Completed, with mandatory fields set per visit type. Its validation, attachment handling and permission check are worth reusing |
| **Meetings / Field visits check-in** | Check-in and check-out times plus location, for one record. A source for time-capture rules and for what a "Completed" visit stores |
| **Approval Process: reject with reason** | A one-time action with a mandatory reason and a confirmation. Copy its wording and audit pattern |
| **Mass Update** | Selecting several records and applying a change in one go. Reference for step 1 selection and partial-failure handling |
| **Convert Lead** | A multi-section modal that collects different fields depending on choices made earlier in it. Reference for conditional fields |

## 13. Open questions

1. Should a revised visit show a mark in the list (for example "Revised" next to Completed, with the reason on hover) so managers can tell it apart from a normal check-in?
2. Should the manager be notified when a rep revises a day?
3. Must check-in and check-out stay inside the day's Start and End Day? And should revised visits be blocked from overlapping each other? Today two revised visits can both claim 10:00–10:30, which would give Route IQ a wrong route.
4. No GPS is captured on revise. Is "location not verified" acceptable, or should the visit be flagged?
5. Mobile: does the same wizard apply in the app, with the camera for Image Upload, or is revise web-only?
6. Should Reason be a picklist of the known causes (network problem, geolocation issue, dead battery, plus "Other")? That would give clean data for Route IQ and for reports.
7. Should the rep see the 3-hour deadline anywhere? The prototype shows none, so the offer simply disappears once the window closes.
8. Is there a cost per revised visit, for example one free visit a day with credits for more? The rep should be told before Confirm if so.
