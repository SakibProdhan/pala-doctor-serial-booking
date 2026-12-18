# পালা · Pala

A Bangla-first serial booking prototype for a district-town doctor's chamber. A patient or family member books a serial, checks how many people are still waiting ahead and can release the place. The assistant manages the same queue.

[Open the Figma design](https://www.figma.com/design/liClQ3gKyrjsaExR1GtXIc/Pala?node-id=2-84) · [Patient prototype](https://www.figma.com/proto/liClQ3gKyrjsaExR1GtXIc/Pala?page-id=0-1&node-id=2-86&scaling=scale-down&content-scaling=fixed) · [Assistant prototype](https://www.figma.com/proto/liClQ3gKyrjsaExR1GtXIc/Pala?page-id=0-1&node-id=2-102&scaling=scale-down&content-scaling=fixed)

Select the patient frame P01 or the assistant frame A01 and choose Present to walk through the design. The user-flow board links directly to the main scenarios.

[User flows](figma/export/svg/00-flow.svg) · [Design system](figma/export/svg/01-kit.svg) · [Design source and screens](figma/) · [Research assumptions](docs/brief.md)

| Book for a parent | Track a delay | Handle a full session |
| --- | --- | --- |
| ![Family booking](figma/export/svg/P03-family.svg) | ![Updated ticket](figma/export/svg/P06-late.svg) | ![Alternative date](figma/export/svg/P08-full.svg) |

![Assistant queue](figma/export/svg/A01-desk.svg)

## Run

Use fictional information only. Both roles are accessible in this demonstration.

- **Instant demo** — Open `web/index.html` in a recent browser. The local adapter uses browser storage. Use the same tab for both roles. The illustrated UI and Bangla fonts work offline.
- **HTTP mock** — With Node.js 20 or newer, run `node server.js` at the repository root and open [127.0.0.1:3000](http://127.0.0.1:3000). No dependency installation is needed. Open another tab at [the assistant desk](http://127.0.0.1:3000/#desk) to see both roles. Sessions reset when the server restarts.
- **Tests** — Run `node --test`. The tests exercise the queue, mock request handler and Figma plan. The drawing test uses a test double.
- **Reset** — Choose ডেমো রিসেট in the footer and confirm. This resets the shared demo and the current browser's saved ticket list.

## Walk through a booking

1. In today's list, choose ডা. নুসরাত জাহান. Select অন্যের জন্য. Enter মায়া বেগম and the sample number `01700000000`. Bangla digits work too.
2. Submit. The seeded queue issues serial ১১. Serial ৬ is in the chamber, four people are waiting ahead and the estimate is ৫:১০–৫:২৫. Choose হ্যাঁ, আসব.
3. Open সহকারী প্যানেল. The assistant sees আসবেন for serial ১১. Choose দেরি জানাবেন and ৩০ মিনিট.
4. Open আমার সিরিয়াল and select the ticket. The new estimate is ৫:৪০–৫:৫৫. The number is unchanged. Cancel, confirm, then check remaining capacity.
5. On the doctor list, try ডা. সাদিয়া হক. Today's list is full. Choose tomorrow. At the assistant desk, try a walk-in without a phone, finish the current visit, call an arrived patient or restore a missed turn.

## Decisions

**Users and scope.** The design assumes a single clinic in Kushtia, Bangladesh. It prioritises the patient who knows the doctor, a child booking on a parent's behalf and a busy assistant switching from paper. A searchable list shows fee, opening time and capacity before asking for any details. The prototype leaves out medical records, payments, chat and prescriptions.

**Language and readability.** The brief uses the familiar term “serial”. The interface keeps সিরিয়াল, uses Bangla labels with supporting icons and accepts both Bangla and Latin digits. The browser uses 17 px base text, prominent ticket numbers, 52 px primary actions, visible focus indicators and text labels for every status. The main flow has no password, date picker or calendar grid. The assistant queue uses a table on wide screens and stacks actions below each patient on phones. The design still needs usability sessions with people of different ages and reading preferences.

**Caregiver booking.** The patient name and the contact number may belong to different people. A caregiver can hold multiple tickets. Duplicate checking is deliberately limited to the same name, number and session. The desk accepts walk-ins without a phone.

**No-shows.** The client's estimate of about 30% is a starting point. A booked patient can say they plan to come or explicitly cancel. The assistant sees a separate সাড়া বাকি list for manual follow-up. No response never cancels a place. Only the assistant marks physical arrival. Missed turns can be restored. One explicit cancellation frees one place. New bookings join the end, which avoids changing a number someone may have written down. The hypothesis is that making cancellation visible and follow-up easier will reduce wasted capacity. This has not been measured. SMS reminders are a future experiment.

**Timing.** The two dates and clock are fixed demo scenarios for 18–19 December 2026. Today's example starts at 4:30 pm or the session opening time, whichever is later. Each completed consultation after that point advances the simulated clock by eight minutes. Each waiting person ahead and the current consultation add eight minutes. The page adds the assistant's delay and displays a 15-minute window. It suggests arriving 15 minutes early. These are test assumptions. In practice, use actual consultation durations and verify the estimate against patient arrival times.

**Shared state.** The UI refreshes ticket and desk views every ten seconds while visible, on focus, and on local storage changes. An assistant can finish the current visit and call an arrived patient. The queue prevents two simultaneous consultations in a session. The frontend and HTTP adapter both use the rules in `web/queue.js`. The frontend covers more actions than the fixed design prototype.

## API

All routes use JSON. A session key is doctor ID plus day index. For example `n0` is Nusrat today and `n1` is tomorrow.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/doctors` | List fictional doctors |
| GET | `/api/availability` | Capacity, next number, current number and delay |
| GET | `/api/sessions/n0` | Assistant queue |
| POST | `/api/bookings/n0` | Create with `name`, `phone` and `who` set to `self`, `family` or `desk` |
| GET | `/api/tickets/n0-11` | Ticket, people ahead and estimate in minutes after midnight |
| PATCH | `/api/tickets/n0-11` | Change `status` to an allowed next state |
| PATCH | `/api/sessions/n0` | Set `delay` to 0, 15, 30 or 60 minutes |
| POST | `/api/reset` | Restore the fictional queue |

Invalid input returns 400. Unknown resources return 404. Duplicate bookings, exhausted capacity and invalid transitions return 409.

## Limits and authorship

This is an assessment prototype. It has no authentication, real notifications, database, role isolation, secure ticket recovery or production privacy controls. The HTTP mock binds to loopback. The static version shares data within one browser origin and does not synchronise across devices. The assistant panel is intentionally visible to reviewers. Never use the prototype for real patient information.

AI assistance was used for the design exploration, interface, code, design generator, documentation and testing. The commit history records that assistance. The product assumptions have not been field-tested. Noto Sans Bengali is bundled under the [included font licence](web/FONT-LICENSE.txt).
