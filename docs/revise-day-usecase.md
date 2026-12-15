# Revise Day — use case

**Feature:** Beat Detail · Revise the missed visits of an ended day
**Prototype:** `beat-detail.html` (`#reviseday-overlay`), logic in `src/beat-detail.js` (§ "Revise a day"), styles in `src/style-beat-detail.css` (`.rd-*`, `.bd-revise-info`)
**Status:** Prototype built and checked. This doc is the hand-off for the CRM build.
**Supersedes:** §9 "Revise Visit" in `docs/beat-detail-view-spec.md`. Revise used to sit on each visit while the day was running; it is now one action on the whole day, after the day ends.

---

## 1. Why it exists

A rep sometimes makes a visit but does not check in on time, for example because the phone died, there was no signal, or they forgot. When the rep ends the day, every visit without a check-in is marked **Missed**. Revise lets the rep say "I did make these" and record when each visit happened, why it wasn't checked in, and whatever the visit type normally collects at check-out (photos, files, comments).

It is a **one-time correction, on the same date**. Two rules keep it from becoming a way to fake visits later: it can be done only once, and only on the day itself.

## 2. Actors

| Actor | Can do |
|---|---|
| **Beat owner (rep)** | Sees the Revise offer and revises |
| Manager / anyone else viewing the beat | Sees the result (visits now Completed). No Revise offer |

## 3. When Revise is offered (preconditions)

All of these must hold (`canRevise()`):

1. The viewer is the beat owner.
2. The day has **ended** (End Day ran, so the day status is Completed). Not running, not cancelled.
3. The day's date is **today**.
4. The day has **not been revised** before.
5. The day has **at least one Missed visit**.
6. Bottom-up only: the beat is approved, not being edited, and not under review.

If any of these fails, no Revise appears. If the rules change while the dialog is open (for example the date rolls over), the dialog shows a red banner and **Next** is disabled:
- `reviseDay.error.notToday`: "A day can be revised only on its own date."
- `reviseDay.error.alreadyRevised`: "This day has already been revised."

## 4. Entry point

The Revise offer appears at the **top of the opened day**, above the Travel / Visit Time summary. It does **not** go in the day header, where translated or long text would truncate.

```
▾ Day 1 · 4 May  [Completed]                         0 / 4 visits
┌──────────────────────────────────────────────────────────────┐
│ 4 visits were missed                               [Revise]  │  ← soft red strip
└──────────────────────────────────────────────────────────────┘
┌ Total Travel ──────────────┬ Total Visit Time ───────────────┐
```

- The strip is a soft red (`#fff6f6` background, `#fbd5d5` border), the same family as the Missed tags, so it does not look like a second summary card.
- The text is `beatDetail.day.revise.missed.one` / `.other`: "1 visit was missed" / "{count} visits were missed". There is no icon.
- The strip shows only when the day is opened.

## 5. Main flow

### Step 1 of 2: Select visits

```
Revise Day 1 • 4 May                                      Step 1 of 2
Select the missed visits you did make.
 ☐ Visit                          Visit Type
 ☑ Alex Newman Visit              Order Delivery
 ☐ Jordan Smith Visit             Gate Approval
 ☑ Taylor Smith Visit             Shop Delivery
 ☐ Morgan Kite Visit              Order Approval
 Note: A day can be revised only once, on its own date;
       visits you leave unticked stay missed.
 2 of 4 missed visits selected                     [Close] [Next]
```

- Only the day's **Missed** visits are listed.
- The header checkbox selects all. It shows a half-ticked state when only some rows are ticked.
- **Next** is disabled until at least one visit is ticked.
- The Note uses the shared Note component (pale yellow, bold "Note:"), the same one as the End Day and Start Day dialogs.
- Visit Type is shown so the rep can tell in advance which visits will ask for more.

### Step 2 of 2: Fill each visit

```
Revise Day 1 • 4 May                                      Step 2 of 2
┌────────────────────────┬────────────────────────────────────────────┐
│ ✓ Alex Newman Visit    │ Taylor Smith Visit                          │
│ ● Taylor Smith Visit   │ Shop Delivery • Planned 11:57 AM to 12:07 PM│
│                        │ Check-in time *    [--:-- ▾]                │
│                        │ Check-out time *   [--:-- ▾]                │
│                        │ Reason *           [                    ]   │
│                        │ Image Upload *     [⇪ Upload image] Up to 5 │
│                        │ File Upload *      [⇪ Upload file]          │
│                        │ Comments           [                    ]   │
└────────────────────────┴────────────────────────────────────────────┘
 Visit 2 of 2                              [Back] [Previous] [Revise]
```

- **Rail (left):** lists the ticked visits. Each one's mark is ○ not filled yet, ✓ filled (green), or ! needs attention (red, shown only after Revise has been pressed once). Clicking any item jumps to it, so the rep is never forced to go in order.
  - With only **one** visit ticked, the rail is hidden and the form takes the full width.
- **Form (right):** the visit's name, then its type and planned time, then the fields (§6).
- **Footer:**
  - "Visit n of N" (hidden when only one visit is ticked).
  - **Back** returns to step 1. Everything entered is kept for visits that are still ticked.
  - **Previous** is hidden on the first visit.
  - **Next** shows on every visit except the last, where it becomes **Revise**.

### Confirm

Revise validates **every** ticked visit (§7). If all pass:

> **Are you sure you want to revise the visits ?**
> This is an one time action and can not be done again. Once confirmed, the visits will be updated as completed.
> [Cancel] [Confirm]

**Cancel** returns to step 2. **Confirm** saves the result (§8).

## 6. Fields per visit

| Field | Shown when | Required | Control | Rules |
|---|---|---|---|---|
| Check-in time | Always | Yes | Time dropdown | 15-minute steps, from 00:00 up to **now** |
| Check-out time | Always | Yes | Time dropdown | Same; must not be before check-in |
| Reason | Always | Yes | Textarea | Max 2,000 characters. Placeholder: "Why was this visit not checked in on time?" |
| Image Upload | Visit type has it **Visible** or **Mandatory** | Only if Mandatory | Upload button (images only) | Up to **5 files**, **10 MB** each |
| File Upload | Visit type has it **Visible** or **Mandatory** | Only if Mandatory | Upload button (any file) | Up to **5 files**, **10 MB** each |
| Comments | Visit type has it **Visible** or **Mandatory** | Only if Mandatory | Textarea | Max 2,000 characters |

- **Reason and Comments are different fields.** Reason explains the missed check-in and is specific to Revise. Comments is the visit's normal check-out comment, set up in Visit Types.
- Image Upload, File Upload and Comments follow the **Visit Types** setting (`visit-types.html`, Visible / Mandatory / Hide for each type). **Hide** means the field is not shown at all.
- Mandatory fields carry the red 3px strip on their left edge, as on every other form.

Demo settings used in the prototype (Day 1 covers every combination):

| Visit type | Image | File | Comments |
|---|---|---|---|
| Order Delivery | Mandatory | Hide | Mandatory |
| Gate Approval | Hide | Visible | Visible |
| Shop Delivery | Mandatory | Mandatory | Visible |
| Order Approval | Hide | Hide | Hide |
| Any other | Visible | Visible | Visible |

## 7. Validation

Validation runs only when **Revise** is pressed. Errors do not show while the rep is still filling the form in.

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

How validation behaves:
- If any visit fails, the dialog **opens the first failing visit**, marks the rail items with ! and focuses the first invalid field.
- Once Revise has been pressed, errors clear **as the rep fixes them**, and the rail mark changes from ! to ✓ when the visit is complete.
- A check-in change re-checks the check-out order.

## 8. Result (postconditions)

On Confirm, for each ticked visit:
- The status changes from **Missed** to **Completed**.
- The actual time is set to "check-in to check-out".
- Saved alongside it: `reviseReason`, `comments`, `images[]`, `files[]`, `revised: true`.

Then, for the day:
- `revisedAt` is set to the current time, so **Revise never appears again** for this day.
- Visits left unticked stay **Missed**.
- The day's tally updates (for example 2 / 4 visits), and so do the summary card and the map pins.
- Toast: "{day}: missed visits revised." (`beatDetail.toast.dayRevised`)

**Close** at any point, or Escape, discards everything entered. Nothing is saved until Confirm.

## 9. Edge cases

| Case | Behaviour |
|---|---|
| Only one missed visit | Step 1 still shows, with one row. Step 2 has no rail |
| Rep unticks a visit in step 1 after filling it | Its data is dropped when they press Next. Visits still ticked keep theirs |
| Uploading a 6th file | The button is disabled once 5 files are added. If a picker hands over more, the extra files are refused with the tooMany error |
| Times in the future | Not offered in the dropdown (options stop at now). Also checked on Revise in case the clock moves |
| Day ended, but it is now the next date | No Revise offer. If the dialog is already open, it shows the notToday banner |
| All visits revised | The day reads Completed with N / N. No strip |

## 10. Content keys

Everything is in `content/strings.json`, and the new rows are in `content/beat_detail_strings_new.csv`.

- **Entry:** `beatDetail.day.revise.missed.one|other`, `beatDetail.day.action.revise`, `beatDetail.day.action.reviseAriaLabel`
- **Dialog:** `reviseDay.titleWithDate`, `reviseDay.step`, `reviseDay.select.intro`, `reviseDay.listLabel`, `reviseDay.selectAll`, `reviseDay.col.visit`, `reviseDay.col.reason`, `reviseDay.note`, `reviseDay.count`, `reviseDay.close`, `reviseDay.next`, `reviseDay.back`, `reviseDay.previous`, `reviseDay.submit`
- **Step 2:** `reviseDay.rail.label|done|todo|error`, `reviseDay.form.position`, `reviseDay.form.planned`, `reviseDay.checkIn.label`, `reviseDay.checkOut.label`, `reviseDay.reason.placeholder`, `reviseDay.field.image|file`, `reviseDay.upload.image|file|hint|remove`
- **Errors:** `reviseDay.error.*` (see §7)
- **Confirm:** `reviseDay.confirm.title|body|cancel|go`, `beatDetail.toast.dayRevised`
- **Reused:** `visitForm.type.label`, `visitForm.comments.label`, `visitForm.error.selectTime`, `common.note.label`
- **No longer used:** `reviseDay.intro`, `reviseDay.error.incomplete`, `reviseDay.title`

## 11. Building it in the CRM codebase

### Components to use (from the Lyte UI and Crux docs)

| Piece | Suggested component | Note |
|---|---|---|
| Dialog | `lyte-modal` | Three bodies (select, form, confirm) swapped inside one modal, as in the prototype |
| Step 1 table | Plain table with `lyte-checkbox` | Small, so no list view is needed |
| "Step 1 of 2" | `lyte-step` | There is **no Crux wizard component**. `lyte-step` is the Lyte UI step indicator for wizards, and it could also render the rail as a vertical bullet list |
| Time fields | The CRM time picker used elsewhere on Beat Detail (TimePicker) | `crux-time-component` is documented for criteria mode only |
| Reason, Comments | `crux-text-area-component` with `cx-prop-from="create"` and `cx-prop-mandatory` | Gives `validate()`, `getValue()` and the custom error message for free |
| Image / File Upload | `lyte-fileupload` | Supports multiple files, limits, and AJAX/chunked upload; set accept to images for Image Upload |
| Confirm | `crux-alert` or the modal's own confirm body | The prototype uses the same modal |
| Toast | `crux-messagebox` / `_cruxUtils.showCustomMessage` | |
| Note | The shared Note style (same as End Day) | |

### Server side (to agree with the backend)

- One call to revise the day, with all visits in a single transaction. `revisedAt` is stamped on the server; the client value must not be trusted.
- Uploads: upload each file first, then send the attachment IDs with the revise call. Otherwise one large request carries every file.
- The server must re-check every precondition in §3. The date check must use the **rep's time zone**.
- Audit: record who revised, when, and the old and new status for each visit.

## 12. Similar cases to take inspiration from

### In this prototype

| Where | What to borrow |
|---|---|
| **Planner wizard** (`src/planner-wizard.js`, Create/Edit Planner) | The same "validate every step on Finish, then open the first failing step with its error showing" behaviour that Revise uses. Also its Previous / Next / Finish footer and dialog focus handling |
| **Visit Types** (`visit-types.html`, `docs/visit-types-spec.md`) | The source of the Visible / Mandatory / Hide rules Revise reads |
| **End Day / Start Day dialogs** (`beat-detail.html`) | The shared Note component and the one-time confirmation tone |
| **Edit Visit** (`beat-detail.html`) | The field layout (label column + 390px control) and the Message Info note |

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
3. Must check-in and check-out stay inside business hours, or not overlap with the visit before or after?
4. No GPS is captured on revise. Is "location not verified" acceptable, or should the visit be flagged?
5. Mobile: does the same wizard apply in the app, with the camera for Image Upload, or is revise web-only?
