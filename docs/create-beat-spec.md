# Create Beat — Visual, Interaction & Behaviour Specification

Implementation spec for the **Create Beat** page: choosing the rep and the beat's dates, building
each day's visits from the map, the selection panel, the Add / Edit Visit dialog, reordering visits
by drag and by keyboard, the rep's unassigned visits, and Save / Cancel. It covers every state and
every case the prototype handles, with the exact visual values a build needs.

The **map toolbar** (module menu, Filter, pagination, Records per Page) is specified separately in
`record-filter-pagination-spec.md` and is not repeated here.

Anything marked **▸ Assumed** is a decision taken to keep the spec complete; anything marked
**▸ Open** is not decided yet. Both are listed again in §20.

Reference build: `create-beat.html`; logic in `src/create-beat-visits.js`; styles in
`src/style-create-beat.css` (the "Visits" section); the day chevron in `src/day-chevron.css`;
shared components `src/cb-menu.js` (dropdown menu), `src/record-picker.js` (Module & Record
lookup) and `src/time-picker.js` (time component). All copy is in content keys (§19).

---

## 1. At a glance

| Area | Behaviour |
|---|---|
| Page | Header (title · Cancel · Save) over a 440px left panel and the map |
| First state | Only **Assign Rep** works. Beat Duration is locked. The map is dimmed, shows no pins and its controls are off |
| Dates | Browser date pickers. No past start; at most **30 days** counting the start. A first start date fills the end with the same date |
| Days | One card per calendar date. One day is always **selected**; any number can be **open** |
| Adding visits | Click a pin, lasso pins, or **Add Visits**. Picks go to a selection panel first, then to the selected day |
| A visit row | Number · name • module · visit type • minutes box · edit · remove. Drag handle on hover |
| Reordering | Drag (within a day or across days) or ↑ / ↓ on the handle. A moved visit lands with a yellow fade |
| Order flag | **Maintain Visit order** checkbox on days with 2+ visits. Ticked = the route isn't optimized on save |
| Date changes later | Days stay on their calendar dates. A change that would drop a day with visits is refused |
| Rep change | Instant, no dialog; every visit stays. The rep's availability is checked on save (server) |
| Save | Refused while any day is empty. Otherwise "Beat saved successfully" and the page resets |
| Cancel | Leave-page dialog when there is anything to lose |

---

## 2. Page layout and base tokens

### 2.1 Colour and type tokens used throughout

| Token | Value | Use |
|---|---|---|
| Base text | `#313949` | Body text, names, values |
| Label | `#616e88` | Field labels, secondary text, dates, module names |
| Heading | `#202123` | Panel and dialog titles |
| Paragraph | `#434d5e` | Meta lines, tooltip lines |
| Link / focus blue | `#5464f2` | Links, focus borders, selected day border, checkbox fill |
| Primary button | gradient `#124dc3` (bottom) → `#5767f6` (top) | Primary buttons |
| Disabled primary | `#adb3ee` | Save while it can't be used |
| Input outline | `#c0c8e2` | Every input and small dropdown at rest |
| Placeholder | `#8c91ab` | Placeholders |
| Card border | `#dcdbee` | Day cards, sheet header rules, list rules |
| Bullet | `#9c9ca6` (headers), `#8b9bb8` (visit rows) | The "•" between parts of a line |
| Menu outline / hover | `#ced0e1` / `#f2f5fe` | Dropdown menus |
| Font | Zoho Puvi (fallback Puvi, system sans) | Everything |

### 2.1a Inside the Beats page

Create Beat (and Distribute Beat) open **inside the Beats page**, not as a full page of their own:
the app's left navigation stays (with **Beats** active) and the top bar stays (title "Beats",
search and icons). The page fills the content area under the top bar; its own header row
(§2.2) sits at the top of that area. Cancel (§17.2) returns to the beat list.

### 2.2 Header

| Part | Spec |
|---|---|
| Bar | White, `padding 8px 15px`, bottom border `1px #d7e2ed` |
| Title "Create Beat" | 18px / 600, base text |
| Cancel | Default button (§2.4) |
| Save | Primary button; disabled look (`#adb3ee`, not-allowed cursor) until enabled (§17.1) |
| Gap between buttons | 10px |

### 2.3 Left panel

- Width **440px**, white, shadow `0 2px 8px rgba(0,0,0,0.15)`, scrolls vertically.
- Holds **three views**, one at a time (§4): Beats Information · Records selected · Unassigned visits.
- Beats Information view padding: `15px 15px 70px`. The other two views fill the panel edge to edge.

### 2.4 Buttons

| Button | Height | Padding | Look |
|---|---|---|---|
| Default (Cancel, Stay Here…) | 32px | `7px 11px 7px 13px` | Gradient `#ffffff` (1.4%) → `#f1f0f7`, border `1px #d5d8e9`, radius 6, 14px / 500 base text |
| Primary (Add Visits, Add, Done) | 32px | `8px 12px 8px 14px` | Primary gradient, radius 6, 14px / 500 white |
| Danger (Yes, Leave Page) | 32px | `8px 12px 8px 14px` | Gradient `#f0003a` (bottom) → `#ff3a60` (top), white |
| Outline blue (Assign) | 32px | `7px 11px 7px 13px` | `#f0f1ff` fill, border `1px #5464f2`, 14px / 500 blue; hover fill `#e4e7ff` |
| Blue ghost (Preview) | 32px | `8px 12px 8px 14px` | No fill, 14px / 500 blue; hover fill `#f0f1ff` |
| Small blue ghost (Apply to all) | 27px | `6px 10px 6px 12px` | 13px / 500 blue + 10×5 blue caret; hover/open fill `#f0f1ff`, radius 4 |

Hover on default / primary / danger: brightness 0.98. Disabled primary: `#adb3ee`, no shadow, not-allowed cursor.

---

## 3. Order of setup (first state)

The page opens in this state and unlocks step by step:

| Step | Assign Rep | Beat Duration | Visits Information | Map |
|---|---|---|---|---|
| Nothing chosen | Enabled, "Select" | **Disabled** (§5.2) | Hidden | Dimmed, pill message, no pins, controls off |
| Rep chosen | Shows the rep | **Enabled** | Hidden | Same as above |
| Rep + both dates valid | — | — | Shown with day cards | Pins shown, controls on, pill gone |

**Map empty state** (until the rep and both dates are valid):

- An overlay over the whole map: `rgba(244,245,250,0.55)`. It blocks panning and wheel zoom.
- Centred pill: white, border `1px #e2e4ee`, radius 100px, `padding 7px 16px`, 13px / 18px, label
  colour, text "Choose a rep and dates to see records".
- Map pins are **not drawn**.
- Map controls — Lasso, locate, zoom in, zoom out, Layers — are
  **disabled**: opacity 0.45, not-allowed cursor, no clicks.
- Clicking the locked map shows a warning message: "Choose a rep and the beat dates before adding
  visits." 
- The toolbar (module, Filter, pagination) stays usable.

---

## 4. Left-panel views

| View | When it shows | Header | Footer |
|---|---|---|---|
| Beats Information | Default | — | — |
| Records selected | After a pin click or a lasso adds records (§9) | "4 records to [Day ▾]" · Apply to all | Cancel · Add Visits |
| Unassigned visits | "View & Assign" in the yellow note (§13) | ← back · "Unassigned visits" | — |

Sheet header (both sheet views): height 50px, `padding 10px 10px 10px 15px`, bottom border
`1px #dcdbee`, title 15px / 600 heading colour. Sheet footer: `padding 11px 15px 11px 10px`,
top border `1px #d7e2ed`, buttons right-aligned, 12px apart. The list between them scrolls.

---

## 5. Beats Information: rep and dates

### 5.1 Assign Rep

- Field row: label column 90px, right-aligned, 14px label colour; 9px gap; control fills the rest.
- Control: 34px high, border `1px #c0c8e2`, radius 6, `padding 0 10px 0 13px`, 14px text,
  10×5 caret (rotates 180° while open; border turns blue while open).
- Placeholder "Select" in placeholder colour until a rep is picked.
- Menu: the shared dropdown menu, full field width, a tick on the current rep.
- Changing the rep: §16.

### 5.2 Beat Duration

- Two joined boxes (start · end), each `flex: 1`, 34px high, `padding 0 8px 0 13px`; the left
  box has radius `6px 0 0 6px`, the right `0 6px 6px 0`, overlapping by 1px.
- Each box holds the **browser's own date input**. Its calendar icon is hidden; **a click anywhere
  in the box opens the calendar**, and the date can still be typed while it is open.
- Empty: the browser's dd/mm/yyyy prompt in `#7c8bae`.
- Disabled (no rep yet): fill `#f5f6f8`, border `#d2d9f1`, text `#a4abc7`, not-allowed cursor.
- Focus: border blue. Invalid: border `#ff5d5a`.

### 5.3 Date rules

| Rule | Behaviour |
|---|---|
| Start in the past | Blocked by the picker's minimum (today). If typed: message "The start date can't be in the past" |
| End before start | Picker minimum is the start. If typed: "The end date can't be before the start date" |
| More than 30 days | Picker maximum is start + 29 days. If typed: "A beat can run for up to 30 days" |
| First start date, end empty | The end fills with **the same date** (a one-day beat) |
| Message style | 11px / 13px `#ff5d5a`, 4px under the boxes; the offending box gets a red border |
| Holidays, weekends | Included — one day card per calendar date |

**While the dates are invalid or half-filled** and day cards already exist, the cards stay on
screen at **50% opacity**, locked (no pointer events), until both dates are valid again.

Changing the dates once visits exist: §15.

### 5.4 Unassigned visits note

- Shows only when the rep and dates are valid **and** the rep has unassigned visits.
- Yellow note: fill `#ffffea`, border `1px #e5dec5`, radius 6, `padding 7px 14px`, 20px under the
  dates. Warning icon 16px at 70% opacity; text 13px / 18px `#56564d`
  ("3 unassigned visits for this rep" / "1 unassigned visit for this rep"); link "View & Assign"
  14px / 500 blue, underline on hover.

---

## 6. Day cards

### 6.1 Structure and states

One card per date, 15px apart, under the heading "Visits Information" (14px / 600 heading colour,
10px above the cards).

| State | Look |
|---|---|
| Card at rest | White, border `1px #dcdbee`, radius 15, padding `10px 15px 12px` |
| Selected | Border `2px #5464f2`; padding `9px 14px 11px` so the card keeps its size |
| Folded | Only the header row; pointer cursor over the whole card |
| Open | Header + body (§6.3) |
| Waiting for a drop | Border `#5464f2`, fill `#f7f8ff` (§11.4) |

### 6.2 Header row

`Chevron · Day 1 • 4 May · 4 visits`, min-height 32px, items 10px apart.

| Part | Spec |
|---|---|
| Chevron | Shared day chevron: 12×6 triangle, 24×24 hit area (6px padding, −6px margin), radius 4. Points right when folded, down when open; rotates in 0.18s. Hover fill `rgba(97,110,136,0.12)`. Focus ring `2px #5464f2` |
| Alignment | The chevron's centre sits on the **timeline rail** (§6.4): 14px into the card's content. The title starts 16px after that centre |
| Title | "Day 1" 14px / 700 base · " • " `#9c9ca6` 14px / 600 · "4 May" label colour 14px / 600 |
| Count | Right edge, 14px / 400 base: "1 visit" / "4 visits"; nothing when the day is empty |

### 6.3 Open / fold / select rules

| Click | Folded day | Open day, not selected | Open day, selected |
|---|---|---|---|
| Anywhere on the card | Opens **and** selects it | Selects it (stays open) | Nothing |
| The chevron | Opens and selects it | Folds it | Folds it; **it stays selected** |
| A control inside (dropdown, minutes, edit, remove, time) | — | Does only that control's action; does not select | Same |
| Add Visits | — | Selects the day, then opens the records list | Opens the records list |

- A day is **always** selected (Day 1 at first). Folding never removes the selection.
- Several days may be open at once (no accordion).
- On an open card only the chevron shows the pointer cursor.

### 6.4 Open body: the route

```
◉  [Home ▾]  at  [9:00 AM ▾]                 ← start
   789 Pine Road, Hillcrest, CA 92040
①  Vikram Reddy Visit • Contacts             ← visits (§7)
   Order Delivery • [ 10 ]
②  …
⊕  Add Visits
◉  [Office ▾]                      Preview   ← end
   123 Maple Street, Springfield, IL 62…
☑  Maintain Visit order ⓘ                    ← order strip (§8), 2+ visits only
```

- **Timeline rail**: 1px `#d6d6e3`, 13.5px from the content's left edge, from the start icon's
  centre to the end icon's centre. Icons, numbers and the Add Visits circle sit **above** it.
- **Start / end icons**: 28px circles, white, border `1px #edf0f4`, 16px location icon
  (green start, red end). Icon to text: 14px.
- **Start row**: `padding-top 8px`; address dropdown (93px) · "at" (14px label colour) · start
  time; address line under it, 14px / 20px label colour, 6px gap, 6px bottom padding.
- **End row**: `padding 14px 0 6px`; address dropdown (93px); address line on one line with
  ellipsis; Preview at the right, bottom-aligned, 81px wide (§6.7).
- **Add Visits row**: `padding 8px 0`; 28px circle, dashed `1px #abb3ff`, 12px blue plus; 16px gap;
  "Add Visits" 14px / 500 blue, underline on hover. Opens the Records selected panel (§9.5) for that
  day, nothing ticked.
- **Empty open day** (no visits): 72px high, centred, 14px label colour:
  "Pick records on the map or" + link "Add Visits". The link opens the **Records selected panel**
  (§9.5) for that day with nothing ticked — the map page's records listed unticked, as if a pin had
  been clicked. The "Add Visits" row under a day's visits does the same.

### 6.5 Address dropdowns (start / end)

- Small dropdown: 110px wide, 25px high, border `1px #c0c8e2`, radius 5, 3px marker slot, 13px
  value (ellipsis), 10×5 caret 8px from the right. Open: blue border, caret rotated. Under it, the
  chosen place's line.
- Menu (min-width 290px), top to bottom:
  - **Search** (the record picker's search box: 32px, border `#c0c8e2`, blue when focused),
    focused and empty each time the menu opens. It narrows every group by name or address; a group
    with nothing left hides, and nothing at all shows "No matching locations". Enter takes the
    first place still shown.
  - Three groups, each under an 11px semibold label-colour heading, in this order:
    1. **Visits** — the start menu offers **First visit**, the end menu **Last visit**; in the menu it
       shows the name alone (no line). Once picked, the visit's address is fetched and shows under
       the dropdown. It follows the day's order, so it changes as visits are moved.
    2. **Company address** — one entry: the organisation's single company address from Setup →
       Company Details, shown as the company name (Zylker Corp) over the address. CRM keeps only one;
       branch or regional offices belong in the Address Book.
    3. **Address book** — the rep's own: Home, Office, Event Location, Warehouse.
  - The groups scroll (max 300px) under the search. Each option shows the name (13px, base;
    **semibold when selected**, with a tick) over its address (11px label colour, ellipsis).
- **▸ Open:** with First visit as the start, does that visit stay visit 1 (the day simply starts
  there) — assumed yes — or does it become the start only? And when the company address lacks a
  country or city, is the group hidden or shown disabled with a note to add it in Setup?
- Defaults: start **Home**, end **Office**.

### 6.6 Start time

- Beat Detail's time component **without its box**: 96px wide, 27px high, no border, 13px text,
  caret 8px from the right. Hover / focus: fill `#f5f6fb` only.
- Behaviour is the shared time component's: segments (hour · minute · AM/PM), typed or picked
  from a list of half-hour times. Default **9:00 AM**.
- Each day keeps its own time; it survives re-renders and date changes.

### 6.7 Preview

- Not built yet. Shown greyed (`#a4abc7`), default cursor, no hover fill.
- Hover or focus shows a dark hint above it (`#313949`, white 12px, radius 4, `padding 6px 10px`):
  "Coming soon". Screen readers hear "Preview, Coming soon"; `aria-disabled="true"`.

---

## 7. A visit row

### 7.1 Layout and typography

```
[⋮⋮] (1)  Vikram Reddy Visit • Contacts           [✎] [✕]
          Order Delivery • [ 10 ]
```

| Part | Spec |
|---|---|
| Row | `padding 10px 0` (first row `2px` top), items centred, 5px gap, grab cursor |
| Number | 28px circle, white, border `1px #c3c9d6`, 13px / 500 base text; fits two digits |
| Details | `padding 4px 11px`; two lines 4px apart |
| Line 1 | Name **15px / 600** base (ellipsis when long) · " • " 14px `#8b9bb8` · module 14px / 400 label colour (never truncated) |
| Line 2 | Visit type 14px label colour (ellipsis if needed) · " • " `#8b9bb8` (6px each side) · visit time field (§7.3) |
| Edit / remove | 24px round buttons, 12px pencil / 9.5px close; hover fill `#f1f0f7`. Hidden until the row is hovered or has focus |
| Visit name | "{record} Visit" (content key) |

### 7.2 Hover

- A tint `#f7f8fb` across the card's full inner width behind the row.
- The drag handle (§10.1) and edit / remove appear.
- **No hover tint while a landing highlight is showing** (§10.5).

### 7.3 Visit time field

The Crux number field (`crux-number-component`), boxed — the same field as **Visit Time** in the
Edit Visit popup (§12).

**Look**
- 100 × 25px, white, border `1px #c0c8e2`, radius 5. The number is **left-aligned**, 13px, 8px in.
- **"min"** sits inside the box on the right, in label grey, 8px of padding on each side, after a
  **1px divider, 60% of the box's height**, colour `--br_D2D9E0` (`#D2D9E0`).
- Empty: placeholder **"Minutes"**.
- Hover: border `#a6b0d6`, glow `0 0 6px rgba(84,100,242,0.12)`. Focus: border `#5464f2`, glow
  `0 0 6px rgba(84,100,242,0.25)`. Transitions 0.2s.
- On an Edit Beat with an approval tag, a tag that doesn't fit after the field drops to its own
  line under it, so the visit type isn't cut short.

**What it accepts**
- Whole numbers only — no decimals, no minus sign (anything else is stripped as typed); at most
  3 digits. Valid: **1 to 480** minutes.

**Starting value**
- A new visit takes its visit type's default minutes; **10** if the type has none.

**When it checks**
- Typing commits nothing. The value is checked and saved when the field loses focus (Enter also
  leaves it).

| Value | Result |
|---|---|
| 1–480 | Saved |
| Empty | Error state + "Enter the visit time in minutes" |
| 0 | Error state + "Visit time must be at least 1 min" |
| Over 480 | Error state + "Visit time can't be more than 480 mins" |

- Error state: red border `#ff5d5a`; the message is a red line under the visit row (11px / 13px
  `#ff5d5a`).
- The wrong value **stays in the box, with its message, through any re-render** (opening or
  folding days, other edits) until it's fixed; the visit keeps its last valid minutes meanwhile.
- **Save is blocked** while any visit time is invalid: Save (and Save and Submit) opens the day,
  scrolls to the first wrong field and focuses it.

**Other states**
- Disabled on a read-only beat (grey box, grey text).
- Pressing on the field never starts a drag of the visit row.

### 7.4 Edit and remove

- **Edit** opens the Edit Visit dialog (§12).
- **Remove** takes the visit off at once and shows a success message "{name} removed" with
  **Undo**, which puts it back in the same position (unless the same record was re-added to that
  day meanwhile).

---

## 8. Maintain Visit order

### 8.1 What it means

Each day has an **order flag**. Visits are numbered in the order they are added. Route
optimization happens **only on save**, and skips days whose flag is on: those keep the order shown.

| Event | Flag |
|---|---|
| Visits added (map, dialog, unassigned) | Unchanged; new visits always join the **end** |
| Ticking the checkbox | On — the order shown is kept, no dragging needed |
| Unticking | Off — the order on screen stays; save will optimize it |
| Drag within the day that changes the order | On (ticks the box) |
| Keyboard ↑ / ↓ | On |
| Drop into another day between its visits | On for that day |
| Drop at the end of another day (or onto a folded / empty day) | Unchanged for that day |
| The day it was dragged from | Unchanged |
| Remove a visit | Unchanged |
| Day falls below 2 visits | **Cleared** (and the checkbox disappears) |
| Dragging back to the original order | Stays on |

### 8.2 The strip

- Shown on **open days with 2 or more visits**. Not shown on empty days, folded days, or days with
  one visit.
- A strip across the card's foot, edge to edge inside the border: fill `#f3f5ff`, top border
  `1px #d9defc`, radius `0 0 13px 13px`, 12px above it; `padding 8px 15px 8px (pad + 6.5px)`.
- The **whole strip is the click target** (a label); hover fill `#e9ecfe` (0.15s).
- Checkbox 15px, **centred on the timeline rail**: unticked white with `2px #c0c8e2` border,
  radius 3; ticked blue fill with white tick. Focus ring `2px #5464f2`, offset 2px.
- Label "Maintain Visit order", **14px / 500** base text, 10px from the box.
- Info icon 15px, **label grey**, 6px after the label. Hover / focus shows the dark hint
  "Route won't be optimized if enabled for this day" above it. **Clicking the icon does not toggle** the box.

---

## 9. Picking records from the map

### 9.1 Pins

- Placement (prototype): pins sit on streets across the **whole map**. Each page of 50 records is
  spread out on its own — every next pin takes the farthest of 16 random street points from the
  pins already placed — so pins don't overlap. Street points come from `src/street-points.js`
  (made by `tools/street_points.py`). In the product, pins sit at each record's real location.

- Pins appear only once the rep and dates are valid (§3). One colour for every module.
- Which records have pins: the toolbar's module, Filter and page decide (toolbar spec), **plus
  every visit of the selected day**, whatever its module, Filter match or page. Selecting another
  day swaps those extra pins for that day's visits. Visits of other days show only where the
  toolbar would show them anyway. The pagination count stays the toolbar's own (the extra pins are
  not counted). Example: Day 1 has 3 Deals and 2 Leads visits; with Deals in the module menu the map
  shows the Deals records plus Day 1's 2 Leads pins; selecting Day 2 hides those 2.
- Hover cards, clicks and the lasso work on exactly the pins drawn.
- **Two sizes**, the same at every zoom level; the tip marks the location. A plain record (Unselected)
  is **22px** across the body; every chosen pin — ticked in Records selected, planned on the selected
  day or on another day — is **28px**, so the chosen ones scan at a glance. The bigger pins draw over
  the small ones and win the hover and click where they overlap. Hit area 28px wide.
- **Pin motion:** hovering a pin grows it to **105%** around its point (120ms) and back on leaving.
  Hovering a row on the left — a visit in a day card or a record in the Records selected panel —
  after the pointer **rests on the row for 600ms** (so scrolling the list doesn't set pins off),
  makes that row's pin **hop** like a dropped ball — a **22px** jump, then bounces of **9px** and
  **3.5px**, each a gravity arc (fast off the ground, slow at the top); **600ms** in all. With it, two
  **ripples** spread over the ground round the pin's point — one at take-off, one as it lands from
  the big jump — each an indigo ring (`#5464f2`, 2px, light fill) growing to 34 × 15px and fading
  out over 650ms (about 950ms for the whole effect). So the eye, busy on the list, is pulled across
  to the map. The same hop is used in Beat Detail; nothing if the pin isn't on the map. No motion with reduced motion turned on.

| State | When | Look |
|---|---|---|
| Unselected | Not on any day, not picked | White pin, `#5464F2` outline, 12px `#5464f2` dot |
| Selected | Ticked in the Records selected panel (only while it is open) | `#C35BF4` pin, 14px white ring (2px) |
| Selected, current day | On the **selected** day | `#C35BF4` pin, 18px white ring (1.5px), the **day's number** in white 14px / 600 (11px when 10+) — every Day 1 pin reads 1, every Day 2 pin 2 |
| Selected, other day | On another day only | White pin, indigo edge (as Unselected), that day's number in indigo 700 instead of the dot — a record on several days shows its first day |

Pins don't show the visit order; the order lives in the day card's list.

Priority when several apply: Selected (panel) → current day → other day → unselected.

### 9.2 Hover card on a pin

- Appears only after the pointer **rests on a pin for 350ms**, so sweeping across pins doesn't
  flash it; eases in over 120ms (fade + 3px rise). Once a card is up, moving straight onto another
  visit pin swaps it with no wait. Leaving the pin hides it at once.
- Only for pins that are already visits. Shows the selected day's visit if the record is there,
  otherwise the first day that has it.
- White, border `1px #cacaca`, radius 6, padding 15px, shadow `0 2px 4px rgba(0,0,0,0.3)`,
  lines 8px apart:
  - "Day 1 “Jordan Smith Visit”" 14px / 600 `#313949`
  - "Gate Approval • 10 mins" 14px / 20px `#434d5e` (bullet `#9c9ca6`, 6px each side)
  - "Contacts"
- Placed above the pin: left edge 39px left of the pin's tip, bottom 10px above the pin's top; a
  12px arrow at 32px from the left points down at the pin.
- Hidden when the pointer leaves the map, when a mouse button is pressed, while dragging the map,
  while a drawing tool is on, and on any re-render. Pointer cursor over a pin.

### 9.3 Clicking a pin

Picks go to the **target day**: the selected day (Day 1 when none). Picking does nothing on a
read-only beat or when the selected day has ended.

| Pin | Result |
|---|---|
| Already a visit on the target day | Skipped, warning message "Alex Newman Visit is already planned on Day 1." |
| Not ticked | Ticked; the panel opens if closed; the row joins the **bottom of the ticked group** |
| Ticked | Unticked; the row drops back among the unticked rows |
| Dragging the map | A click after a pan is ignored |

A record **can** be on several days, but **never twice on the same day**.

### 9.4 Lasso

- **One button** at the map's right edge, above locate and zoom (32px control button), the same
  as on Distribute Beat. **Off**, it shows the **lasso** icon ("Lasso select"); **on**, its icon
  turns to the **pointer** ("Back to cursor") — clicking it goes back to the normal cursor.
  **Esc** does the same.
- On: active fill `#eef0fe`, blue icon, crosshair cursor, a press on the map **draws** instead of
  panning, and a dark pill at the bottom centre says "Draw around pins to select them"
  (`rgba(32,33,35,0.86)`, 12.5px white, radius 100px, `padding 7px 14px`).
- The shape (as on Distribute): **dashed** stroke `1.5px #5464f2` (4px dash, 4px gap), fill
  `#5464f2` at 8%, shown **only while drawing**. On
  release, every visible pin inside is **ticked** (a shape only adds, never unticks) and the
  shape goes. The lasso **stays on**, so several shapes can be drawn in a row. There is no
  Delete shape.
- Pins already on the target day are skipped and named in one warning message: "{names} are
  already planned on Day 1."
- The lasso turns off when the map locks (§3).

#### Lasso callout (shown once)

- **When:** the first time the map opens up — the rep and valid dates are chosen and the pins
  appear. Not before (the map is locked then). It hides again if the map locks.
- **Where:** a card to the **left of the Lasso button**, 14px from it; its arrow (on the card's
  right edge, on the white part beside the title) points at the button. The card stays inside the
  map, 12px from its edges.
- **Card:** 320px, white, radius 16, a firm shadow and hairline edge so it lifts off the map;
  fades and slides in (220ms).
  - **Picture:** a **drawn map illustration** (not the map image) edge to edge across the top
    (178px tall, no frame): soft green ground `#D7EFDF`, white roads (7px main, 4px minor), a
    park patch with a few trees and some lighter blocks — so it reads apart from the real map
    behind the card. Pins are drawn small (about 19px across) with the real pins' soft shadow,
    and keep their real colours, as does the lasso. It **loops every 5.6s**: a pointer draws the
    **dashed** lasso (the dashes grow behind the pointer), the shape fills, the four pins turn
    **Selected** one after another, it holds, then clears. Three pins outside stay plain. With
    reduced motion it's the finished picture, still.
  - **Title** "Select many records at once" 16px / 600; **text** "Turn on the Lasso and draw
    around pins on the map to select all of them together." 14px label colour.
  - **Got it**: the Primary Button (blue gradient, as Create Beat Plan on the beat list), right.
    No close icon, no step counter.
- **Dismissed for good** (remembered in the browser) by **Got it** — focus goes to the Lasso
  button — or by **using the Lasso**. Prototype only: `create-beat.html?lassoTip=1` shows it
  again.

### 9.5 Records selected panel

- **Opening and closing** (also Unassigned visits): like a page turn. Going forward, the panel
  slides in **from the right** (24px) and fades up in 280ms; going back to Beats Information
  (Cancel, Add Visits), Beats Information slides in **from the left**. No motion with reduced
  motion.
- Header: **"4 records to [Day 1 • 15 Nov ▾]"** — the count of **ticked** rows (15px / 600,
  ellipsis) reads into a day dropdown (small, 128px), 8px apart; **Apply to all ▾** on the right.
  "1 record to" for one.
- **Rows, two groups:**
  1. **Ticked rows**, in the order they were ticked.
  2. **Unticked rows**: every other record on the map's current page (module, Filter and page as
     the toolbar shows them) that isn't already a visit on the target day.
- Row: `padding 10px 12px 10px 10px`, rule `0.5px #dcdbee`: checkbox (unticked: white,
  `2px #c0c8e2`, radius 3; ticked: blue), name "{record} Visit" 14px (500 unticked, 600 ticked) +
  module 13px label colour, both ellipsis. The **visit type** small dropdown (160px, first visit
  type by default) shows **only on ticked rows**.
- Clicking **anywhere on a row** (except the visit type dropdown) ticks or unticks it; the pin
  follows. Space / Enter on the checkbox does the same.
- **Unticking doesn't rearrange the list**: the row stays where it is, unticked (its visit type
  dropdown hides), and ticking it again ticks it in that same place. Only ticking a row from the
  unticked group moves it (to the bottom of the ticked group). Rows unticked in place give up
  their place on a new page, module or filter.
- **Reorder animation**: when ticking moves rows, each row slides from its old place to its new
  one in **300ms** (ease); the clicked row slides **above** the others (raised, light shadow).
  No animation with reduced motion.
- A new page, module or filter: ticked rows stay on top; the unticked rows are rebuilt from the
  records now on the map.
- The **day dropdown** starts on the target day. Changing it makes that day the selected day (and
  opens it), and **drops ticked rows already planned on that day**.
- **Apply to all** sets the visit type on every ticked row.
- **Add Visits** (disabled with no ticks): ticked rows become visits at the end of the target day,
  each with its visit type's default minutes (10 when it has none). The day opens, the panel
  closes, the pins show their numbers. In a new beat, visits past the beat limit (750) are left
  out with a warning message: "3 visits were not added. A beat can hold up to 750 visits."
- **Cancel**: drops every tick and returns to Beats Information.

---

## 10. Reordering visits

### 10.1 Drag handle

- A ⋮⋮ grip (5 × 10px icon) in the card's left padding, vertically centred on the row: a 16 × 24px
  hit area at −13px, shown on row hover or keyboard focus, grab cursor, focus ring `2px #5464f2`.
- The handle is a real button (Tab-focusable) with the label
  "Reorder {name}. Use the up and down arrow keys to move it."

### 10.2 Starting a drag

- Press on the row (or the handle) and move **4px** — then the drag starts. Presses on inputs,
  buttons (other than the handle) and the time picker never start a drag.
- Open menus close.
- The **floating chip** follows the pointer: white, border `1px #dcdbee`, radius 7,
  `padding 7px 8px 7px 3px`, shadow `0 4px 9px rgba(49,57,73,0.6)`, holding the ⋮⋮ icon and the
  row's line 1 (name • module). The point grabbed keeps its place under the pointer.
- The row stays behind as an **empty slot**: its number stays; its details area becomes an empty
  box (`#f3f5ff`, radius 6, inset `1px #b9c3fa`); edit / remove and the handle hide.
- Everything shows the grabbing cursor; text selection is off; row hover effects are off.

### 10.3 Moving

- The slot moves live to where the visit would land (before the first row whose middle is below
  the pointer).
- **Numbers are positions**: while the slot moves they stay 1, 2, 3… down each list; they don't
  travel with the dragged visit.
- Near the panel's top or bottom edge (within 40px) the panel scrolls 12px per move.
- **Blocked target**: a day that already has this record refuses it — the chip fades to 55% and a
  drop does nothing.

### 10.4 Over a folded day

| Action | Result |
|---|---|
| Passing over quickly | Nothing opens |
| Over it | The card shows the drop look (blue border, `#f7f8ff`) |
| Released quickly | The visit is added as that day's **last visit**; the day opens |
| Held **600 ms** | The day opens and the slot moves into its list, so the visit can be placed anywhere |
| Over an empty open day | Drop look; a drop adds the visit to it |

### 10.5 Dropping

- The visit moves; the target day opens; flags follow §8.1.
- **Landing highlight**: the moved row shows `rgba(239,202,9,0.2)` (`#EFCA09` at 20%) across the
  card's full inner width. It **appears at once, holds for the first 20% of 1.6s, then fades out**
  (ease-out, 1.6s total). No blinking.
- **While the highlight shows, the row's hover tint is suppressed**; it returns after the fade.
- The click that follows a drop is ignored (it never folds or selects a day).
- **Esc** during a drag cancels it; the visit returns to where it was.
- Releasing outside any day cancels the drag.

### 10.6 Keyboard

- Focus the handle (Tab), then **↑ / ↓** moves the visit one place within its day (no wrap at the
  ends). Sets the day's flag. Focus stays on the handle in the new place.
- Screen readers hear "{name} moved to position {n} of {total}" (polite live region).
- The landing highlight shows after each move.

---

## 11. Map picks vs. day targets — summary

| Source | Goes to | Order |
|---|---|---|
| Pin click / lasso → Add Visits | The selected day (or the day chosen in the panel's dropdown) | End |
| Add Visits (day card) → records list | That day | End |
| Unassigned → Assign | The day chosen on the card (default: selected day) | End |
| Drag | Wherever it is dropped | Chosen |

---

## 12. Add Visit and Edit Visit dialog

> The day card no longer opens this dialog in Add mode — Add Visits opens the records list
> (§9.5). Edit mode (a visit's Edit) still uses it; Add mode is kept for reference.

### 12.1 Shell

- Overlay `rgba(32,33,35,0.45)`, fades in 0.16s. The dialog **drops from the top edge**
  (translateY −16px → 0, 0.2s), 582px wide, radius `0 0 15px 15px`, shadow
  `0 4px 18px rgba(49,57,73,0.6)`.
- Header `padding 25px 30px 15px`; title 20px / 600 heading (the "•" in the title 18px / 400).
- Body `padding 0 30px`, rows 20px apart. Each row: label 112px, right-aligned, 14px label colour,
  9px top padding; 20px gap; control 390px.
- Footer `padding 30px`: Cancel (default) · Add / Done (primary), 10px apart.
- Esc or a click on the overlay closes it without saving.

### 12.2 Fields

| Field | Add | Edit | Spec |
|---|---|---|---|
| Title | "Add Visit for “Day 2 • 5 May”" | "Edit “{name}”" | |
| Module & Record | ✓ mandatory | hidden | The shared record lookup: module switcher + search, searches **across modules**. Records **already on this day are left out**. Red mandatory strip |
| Visit Type | ✓ mandatory | ✓ | Select, 34px, the visit type list; placeholder "Select Visit Type". Red strip in Add |
| Visit Time | ✓ | ✓ | The visit time field (§7.3) at **150** × 34px, 14px: number left, divider 60% high, "min" in label grey, placeholder "Minutes". Checked when the popup is confirmed. **Disabled until a type is chosen**, then fills with the type's default minutes; changing the type resets it to the new default. Digits only, 3 max |
| Description | ✓ | ✓ | Textarea 76px high, resizable vertically |
| Visit Location Pic | ✓ | ✓ | Read-only box "Upload your file" + 32px icon cell `#f4f4f6`. **Dummy** — does nothing yet |
| Location Status | ✓ | ✓ | Select "Select Status". **Dummy** — no options yet |

### 12.3 Validation (on Add / Done)

| Case | Message (11px `#ff5d5a` under the field; field border red) |
|---|---|
| No record (Add) | "Select a record" |
| No visit type | "Select a visit type" |
| Visit Time empty | "Enter the visit time in minutes" |
| Visit Time 0 | "Visit time must be at least 1 min" |
| Visit Time > 480 | "Visit time can't be more than 480 mins" |

A message clears as soon as its field is changed. On success: Add appends the visit to the end of
the day; Done updates the visit in place.

---

## 13. Unassigned visits

- Opened from the yellow note's **View & Assign**. Header: back arrow (16px) + "Unassigned visits".
- Each card: `padding 16px 4px 20px`, 16px side margins, rule `1px #dcdbee` under it, 15px gaps:
  - name 14px / 600 heading + due date at the right 13px / 500 label colour
  - "{type} • {frequency}" 13px / 18px label colour (e.g. "Product Sales • Weekly")
  - "Assign" label (14px label colour) · day dropdown (34px, fills the row, shows
    "Day 1  •  4 May") · **Assign** outline-blue button, 20px apart
- The day dropdown **defaults to the selected day**.
- **Assign**: the visit joins the end of that day with its own visit type and that type's default
  minutes; the card leaves the list; the note's count drops (the note disappears at 0); success
  message "{name} assigned to Day 1 • 4 May" with **Undo** (puts the card back in its place and
  removes the visit).
- Empty list: "No Unassigned visit records", centred, 14px placeholder colour.
- No capacity or distance warnings.

---

## 14. Messages (toasts)

- Top centre, 60px from the top, above everything; slides down 8px and fades in (0.18s).
- `padding 9px 14px`, radius 6, shadow `0 2px 3px rgba(0,0,0,0.3)`, 14px / 500 text, close ✕
  (16px hit area) at the right. Stays **8 seconds** or until closed; a new message replaces the
  current one.

| Kind | Fill / border | Icon | Text colour | Used for |
|---|---|---|---|---|
| Success | `#f5faf5` / `#a9d3ab` | Green tick 22px | `#132c14` | Saved, assigned, removed |
| Warning | `#fffbeb` / `#f1d48b` | Amber triangle 16px | `#56430b` | A refused date change, picking on the locked map, already planned, visits not added |
| Error | `#fff4f4` / `#f5b3b3` | Red triangle 18px | `#8a1c1c` | Save with empty days, a day over 48 visits |

- **Undo** (where offered): 14px / 500 blue, 20px after the text, underline on hover. The close
  button sits 48px after it.
- Warning and error text may wrap; success text stays on one line.
- Error messages are announced as alerts; the others as status.

---

## 15. Changing the dates after visits exist

Days are bound to their **calendar date**: a visit stays on its date whatever the range becomes.
Day numbers follow the dates.

| Change | Result |
|---|---|
| Earlier start | Empty days are added at the front; later days renumber (21 Nov stays 21 Nov, now "Day 4") |
| Later end | Empty days are added at the end |
| Later start / earlier end that drops **empty** days | Those days are removed |
| …that would drop a day **with visits** | **Refused.** The old date goes straight back into the box, and a **warning** message says "Some of these days have visits. Move the visits to other days, then change the dates." No inline error |
| The selected day is dropped | The **nearest** remaining day becomes selected (and opens) |
| Open / folded state, start times, order flags | Kept for every day that remains |

The browser picker cannot grey out single days, so blocked dates can still be clicked; they just
never apply.

---

## 16. Changing the rep

- **No dialog.** Records and modules are shared by every rep, so the beat stays exactly as planned:
  days, visits, minutes, order, flags, start / end and start times.
- The Unassigned visits list switches to the new rep's own list.
- Picking the same rep again does nothing.
- **▸ Server-side, not in the prototype:** on Save, if the new rep can't take some of the beat's
  dates (leave, another beat), Save is refused with an error naming those dates.

---

## 17. Save and Cancel

### 17.1 Save

| State | Save |
|---|---|
| No rep, invalid dates, or no visit on any day | Disabled |
| At least one day has a visit | Enabled |
| Clicked while **any day is empty** | Nothing is saved; **error** message "Some days have no visits. Add visits to every day, or change the dates to leave the empty days out." |
| Clicked with every day filled | **Success** message "Beat saved successfully"; the page resets to its first state (§3) — rep cleared, dates cleared and locked, days, picks and unassigned list reset, panel scrolled to the top |

On save the server optimizes the route of every day whose Maintain Visit order is off.

### 17.2 Cancel

- Nothing planned (no visits, no picked records): goes straight to the beat list.
- Otherwise a dialog (same shell as §12.1, 480px wide):
  - title "You have not saved your changes."
  - text "Are you sure you want to move away from this page?"
  - **Stay Here** (default button, gets focus) · **Yes, Leave Page** (danger button → beat list)
- Esc or a click outside = Stay Here.

---

## 18. Accessibility

- Every icon-only control has a label: chevron ("Show / Hide Day 1 visits"), edit / remove
  ("Edit / Remove {name}"), drag handle, lasso ("Lasso select" / "Back to cursor"), date boxes
  ("Start date" / "End date"), minutes box ("Visit time for {name}: 10 mins"), picked-row
  checkbox ("Include {name}") and type ("Visit type for {name}: {type}"), panel day dropdown
  ("Add to: {day}"), unassigned day ("Day for {name}: {day}"), back arrow, toast close.
- The chevron, menus and checkboxes expose `aria-expanded` / `aria-checked`.
- Keyboard reorder announces its result (§10.6).
- Focus rings: `2px #5464f2` on the chevron, handle and checkboxes; blue borders on inputs.
- `prefers-reduced-motion`: no chevron rotation, no dialog or toast motion.

---

## 19. Content keys

All copy is a content key in `content/strings.json`, edited by the PM in the Create Beat page of
the strings sheet (`content/create_beat_strings.csv`). Placeholders in `{braces}` are filled by the
page and must be kept. Plural pairs use `.one` / `.other`. Keys are prefixed `createBeat.`:

| Area | Keys |
|---|---|
| Header | `header.title`, `header.cancel`, `header.save` |
| Rep and dates | `info.title`, `info.rep.label`, `info.rep.placeholder`, `info.duration.label`, `info.startDate.ariaLabel`, `info.endDate.ariaLabel`, `info.error.pastStart`, `info.error.endBeforeStart`, `info.error.tooLong` |
| Unassigned note | `unassigned.banner.one/.other`, `unassigned.banner.link` |
| Day card | `visits.title`, `day.title`, `day.count.one/.other`, `day.expandAriaLabel`, `day.collapseAriaLabel`, `day.empty`, `day.addVisit`, `day.at`, `day.start.ariaLabel`, `day.startTime.ariaLabel`, `day.end.ariaLabel`, `day.preview`, `day.previewSoon`, `day.maintainOrder`, `day.maintainOrderTip`, `address.search.*`, `address.group.*`, `address.visit.first/.last` |
| Visit row | `visit.name`, `visit.duration.mins`, `visit.duration.ariaLabel`, `visit.edit.ariaLabel`, `visit.remove.ariaLabel`, `visit.move.ariaLabel`, `visit.moved` |
| Records selected | `picked.countTo.one/.other`, `picked.day.ariaLabel`, `picked.applyAll`, `picked.check.ariaLabel`, `picked.type.ariaLabel`, `picked.cancel`, `picked.add` |
| Unassigned visits | `unassigned.title`, `unassigned.back.ariaLabel`, `unassigned.repeat`, `unassigned.assign.label`, `unassigned.day.ariaLabel`, `unassigned.assign.button`, `unassigned.empty` |
| Map | `map.empty`, `tooltip.title`, `lasso.ariaLabel`, `lasso.offAriaLabel`, `lasso.hint` |
| Dialog | `modal.add.title`, `modal.edit.title`, `modal.record.label/.placeholder`, `modal.type.label/.placeholder`, `modal.time.label`, `modal.time.unit`, `modal.desc.label`, `modal.pic.label/.placeholder`, `modal.status.label/.placeholder`, `modal.error.record`, `modal.error.type`, `modal.error.time`, `modal.error.timeMin`, `modal.error.timeMax`, `modal.cancel`, `modal.add.submit`, `modal.edit.submit` |
| Leave dialog | `confirm.leave.title`, `confirm.leave.body`, `confirm.leave.stay`, `confirm.leave.submit` |
| Messages | `toast.saved`, `toast.assigned`, `toast.visitRemoved`, `toast.visitsOnDays`, `toast.emptyDays`, `toast.undo`, `toast.dismiss.ariaLabel` |

---

## 20. Data sources, limits and open items

### 20.1 Prototype data to replace

| Data | Prototype | Real source |
|---|---|---|
| Reps | Five hard-coded names | Users who can take beats |
| Modules | Leads, Contacts, Deals, Vendors | Modules chosen in Planner Configuration |
| Visit types + default minutes | Order Delivery 10, Gate Approval 10, Shop Delivery 10, Order Approval 15, Quality Check 30, Client Meeting 30, Product Sales 30, Product Demo 45 | Planner Configuration (one list for every module) |
| Addresses | Home, Office, Event Location, Warehouse | The rep's Address Book |
| Company address | Zylker Corp — 500 Market Street, San Francisco, CA 94105 (one only) | Setup → Company Details |
| Unassigned visits | Three examples per rep | The rep's visits not on any beat |
| Records / pins | Generated per module | Module records with a location |

### 20.2 Limits

| Limit | Value |
|---|---|
| Beat length | 30 days, counting the start |
| Visit time | 1–480 minutes, whole numbers |
| Visits per day | 48 — Save refuses a day with more (red message) |
| Visits per beat | 750 in a new beat — Add Visits leaves the rest out |
| Row reorder animation | 300 ms |
| Records per map page | 50 (toolbar spec) |
| Fold-open delay while dragging | 600 ms |
| Drag start distance | 4px |
| Landing highlight | 1.6s |
| Message display | 8s |

### 20.3 Not built yet

- **Preview** (the day's route on the map).
- **Visit Location Pic** and **Location Status** in the dialog (dummy fields).
- **Rep availability check on Save** (server, §16).
- **Route optimization on Save** (server, §17.1).

### 20.4 Open questions

- **▸ Open** Days a rep can't take: what makes a day unavailable (leave, another beat, holiday,
  weekly off), what reason each shows, and whether a beat may span such a day. Showing the reason
  needs a custom calendar in place of the browser's picker.
- **▸ Open** The rep-availability error on Save: name the dates only, or offer a way to them?
- **▸ Open** Visits assigned from the old rep's unassigned list stay on the beat after a rep
  change. Should they go back to that rep's list instead?
- **▸ Open** Location Status options.
- **▸ Assumed** The first visit type in the list is each picked row's default type.
- **▸ Assumed** Start Home → End Office at 9:00 AM is the default for every new day.

---

## 21. Edit Beat

Edit Beat is the same screen as Create Beat, opened on a saved beat
(`create-beat.html?edit=<beat>`). The prototype has two: `bd003`, opened from
the **Edit** button on Beat Detail (the beat list's BP-003), and `bp003`, from
the standalone BP-003 page. Beat Detail passes its Top-down / Bottom-up switch
as `&model=top|bottom`, which decides whether the approval parts below apply. Everything in sections 1–20 works the same, except
what is listed here.

### 21.1 What changes on the screen

| Part | Create Beat | Edit Beat |
|---|---|---|
| Header title | Create Beat | Edit Beat - {beat code} |
| Assign Rep | Picked from the list | Shows the beat owner, locked (grey, no menu) |
| Beat Duration | Empty | The beat's dates; can be changed under the usual rules (section 15) |
| Days and visits | Empty | The beat's days and visits |
| Edit / remove icons on a visit | On hover | Always shown |
| Primary button | Save | **Save and Submit** (bottom-up) · Save (top-down) |
| Primary button turns on | A day has a visit | Something has changed since the page opened |
| Cancel / after saving | Goes to the beat list | Goes back to the beat |

"Changed" means anything Save would send differs from what was loaded: dates,
start/end location, start time, visit order, the Maintain Visit order box, or a
visit added, removed, edited or moved. Undoing a change by hand (putting a
value back) turns the button off again. Cancel asks for confirmation only when
something has changed.

### 21.2 Approval tags (bottom-up only)

Tags show only once the manager has **completed the approval** (the beat is
Approved, or Rejected as a whole). While a bottom-up beat is still Pending
Approval, Edit Beat works exactly like top-down: no tags, plain Save, no
confirmation. Beat Detail tells the editor which visits were rejected (all of
them for a rejected beat) and which were resubmitted and not yet decided
(those open as Pending Approval).

Each visit shows a tag on its own line under the type • minutes line, flush with the text above:

| Tag | Colour (bg / text) | When |
|---|---|---|
| Approved | #d1fae5 / #059669 | The manager approved it, and it is unchanged |
| Rejected | #fee2e2 / #dc2626 | The manager rejected it, and it is unchanged |
| Pending Approval | #fff3e0 / #e65100 | Added in this edit, or changed since the decision |

A visit counts as changed when its visit type, minutes or description differ
from the approved ones, or when it is on a different date (dragged to another
day). Reordering within the same day keeps the tag. The tag is worked out from
the current values, so putting a visit back the way it was (or dragging it back
to its day) brings its Approved / Rejected tag back. Removing a visit needs no
approval. Top-down beats show no tags.

### 21.3 Save and Submit (bottom-up, approval completed)

1. Empty days block saving, as in Create Beat (section 17.1).
2. A confirmation opens: **Submit for approval?** — "Visits added and updated
   will be held for manager's approval." — Cancel / **Submit**.
3. Submit shows "Changes submitted for approval" and returns to the beat.
   Only the Pending Approval visits go to the manager; the others keep their
   decision (see the bottom-up approval flow on Beat Detail).

Top-down: Save shows "Beat updated successfully" and returns to the beat, with
no confirmation.

### 21.4 Open items

- **▸ Decided** The beat owner can't be changed while editing.
- **▸ Assumed** A rejected visit dragged to another day also becomes Pending
  Approval (the same rule as an approved one).
- **▸ Prototype** BP-003's edit data has two days (the detail page shows one),
  so cross-day dragging and the Rejected tag can be shown. Its dates start
  three days from today so the beat is always upcoming.
