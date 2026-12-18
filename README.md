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

**Language and readability.** Bangla is the default. Patients can switch to English without retyping a family booking. Staff open the queue separately at `#desk`. This keeps queue controls off the patient screen.

**Caregiver booking.** The patient name and the contact number may belong to different people. A caregiver can hold multiple tickets. Duplicate checking is deliberately limited to the same name, number and session. The desk accepts walk-ins without a phone.

**No-shows.** The client's estimate of about 30% is a starting point. A booked patient can say they plan to come or explicitly cancel. The assistant sees a separate সাড়া বাকি list for manual follow-up. No response never cancels a place. Only the assistant marks physical arrival. Missed turns can be restored. One explicit cancellation frees one place. New bookings join the end, which avoids changing a number someone may have written down. The hypothesis is that making cancellation visible and follow-up easier will reduce wasted capacity. This has not been measured. SMS reminders are a future experiment.

**Timing.** The web app offers today and the next six days in Bangladesh time. I chose a short list of weekdays to let families plan ahead without navigating a calendar grid. The extra tap is a trade-off. Today is selected by default. The Figma example uses a fixed week.

**Shared state.** The UI refreshes ticket and desk views every ten seconds while visible, on focus, and on local storage changes. An assistant can finish the current visit and call an arrived patient. The queue prevents two simultaneous consultations in a session. The frontend and HTTP adapter both use the rules in `web/queue.js`. The frontend covers more actions than the fixed design prototype.

## API

Requests and responses use JSON. Read the session key for the selected doctor and date from `GET /api/availability`. For example, `n20261218` means Dr. Nusrat Jahan on 18 December 2026. Use the actual key returned for a bookable date and the ticket ID returned by the booking.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/doctors` | List the fictional doctors |
| GET | `/api/availability` | Return dates, session keys, availability and delays |
| GET | `/api/sessions/{key}` | Load the queue for one doctor and date |
| POST | `/api/bookings/{key}` | Book with `name`, `phone` and `who` set to `self`, `family` or `desk` |
| GET | `/api/tickets/{id}` | Check a serial, position and estimated time |
| PATCH | `/api/tickets/{id}` | Change the ticket status |
| PATCH | `/api/sessions/{key}` | Set a delay of 0, 15, 30 or 60 minutes |
| POST | `/api/reset` | Reset the fictional queue |

## Scope and AI assistance

This prototype uses fictional data. The assistant URL is a separate entry point. It has no sign-in or access controls. A real clinic would need protected staff accounts and private patient data. The browser-only demo stores data locally. Running `node server.js` lets two tabs use one mock HTTP API.

AI helped with the initial design, interface code, mock API, tests and documentation. The seven-day window is a design assumption. The effect on missed appointments has not been measured.
