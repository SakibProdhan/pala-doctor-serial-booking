# পালা · Pala

A serial booking design prototype for a district-town doctor's chamber. A patient or family member books a serial, checks how many people are still waiting ahead and can release the place. The assistant manages the same queue.

## Explore the design

[Design iteration 02](https://www.figma.com/design/liClQ3gKyrjsaExR1GtXIc/Pala?node-id=33-192) · [Original user flow](https://www.figma.com/design/liClQ3gKyrjsaExR1GtXIc/Pala?node-id=2-84)

[Patient prototype](https://www.figma.com/proto/liClQ3gKyrjsaExR1GtXIc/Pala?page-id=28-116&node-id=33-158&scaling=scale-down&content-scaling=fixed) ·  · [Assistant prototype](https://www.figma.com/proto/liClQ3gKyrjsaExR1GtXIc/Pala?page-id=28-116&node-id=33-183&scaling=scale-down&content-scaling=fixed)

The second Figma iteration uses a sample week of 18–24 December 2026. The exported screens below show the original design for comparison.

## Run the working demo

Use Node.js 20 or newer. Download and extract the source or clone this repository. Open a terminal in the folder containing `server.js`. Run `node server.js` and leave it running.

- [Patient view](http://127.0.0.1:3000/)
- [Assistant queue](http://127.0.0.1:3000/#desk)

In Codespaces, open forwarded port 3000 and use the same preview address in a second tab with `#desk` at the end. Choose the same doctor and day in both views.

Use fictional information only. The mock API stores bookings in memory and resets when the server restarts. Run `node --test` to check the project.

[User flows](figma/export/svg/00-flow.svg) · [Design system](figma/export/svg/01-kit.svg) · [Design source and screens](figma/) · [Research assumptions](docs/brief.md)

| Book for a parent | Track a delay | Handle a full session |
| --- | --- | --- |
| ![Family booking](figma/export/svg/P03-family.svg) | ![Updated ticket](figma/export/svg/P06-late.svg) | ![Alternative date](figma/export/svg/P08-full.svg) |

![Assistant queue](figma/export/svg/A01-desk.svg)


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
