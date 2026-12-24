# Space-Rooms

A front-end room booking prototype built with React. Browse available rooms, reserve time slots, and manage bookings — all with client-side persistence, validation, and a clean, responsive UI.

**Live demo:** [https://tjdev7.github.io/Space-Rooms/](https://tjdev7.github.io/Space-Rooms/)

## Features

- **Room listing** – each room card shows a name, capacity, and a representative image.
- **Book a room** – open a modal, pick a date, choose a time slot, and enter your name.
- **Available-slot filtering** – the time slot dropdown only shows slots that are free for the selected room and date.
- **Past-date blocking** – dates before today are disabled in the picker and rejected in validation.
- **Inline validation** – errors appear under the relevant field instead of browser alerts; the submit button is disabled until the form is valid.
- **Booking persistence** – bookings and the user's name are saved to `localStorage` and survive page refreshes.
- **Sorted bookings table** – bookings are ordered by date, then time slot.
- **Inline cancel confirmation** – cancelling a booking uses a two-step confirm right in the row (no modal).
- **Reset demo data** – a "Reset Demo Data" button clears stored bookings and restores the example data, with a confirmation modal.
- **Designed empty state** – a friendly empty state guides new users when there are no bookings.
- **Accessible modals** – Escape key and backdrop clicks dismiss modals; dialogs use `role="dialog"`, `aria-modal`, and `aria-labelledby`; form fields use `aria-invalid` and `aria-describedby`.

---


## Tech Stack

**Frontend**
- React (functional components + Hooks)
- `useState`, `useEffect`, lazy state initialization
- JavaScript (ES6+)

**State & Persistence**
- `localStorage` for bookings and the remembered user name
- Derived state for available time slots, validation errors, and sorted bookings

**Styling**
- Plain CSS (no UI libraries)
- Responsive card grid, modal overlay, hover/focus states

**Tooling & Deployment**
- Create React App
- GitHub Pages (`gh-pages` branch)
- `gh-pages` npm package for build-and-deploy

---

## Getting Started

### Prerequisites

- Node.js 16+ and npm

1. **Clone or download** this repository.
2. Navigate to the project directory and install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Build for production

```
npm run build
```

### Deploy to GitHub Pages

```
npm run deploy
```

This builds the app and pushes the contents of build/ to the gh-pages branch.


## Project Structure

```
src/
├── App.js        – main component (state, logic, UI)
├── App.css       – all styles
└── index.js      – entry point (create‑react‑app default)
```

## Data Model

- **Rooms** – array of objects: `{ id, name, capacity, image }`
- **Bookings** – array of objects: `{ id, roomId, date, timeSlot, bookedBy }`
- **Time slots** – predefined list of strings (e.g. `"10:00-11:00"`)

All data is stored in React state. To persist, replace state with an API call or `localStorage`.

### How It Works

- Available slots are computed by filtering the full slot list against existing bookings for the selected room and date.
- Validation runs as derived state: each field has an error message only when invalid, and errors are shown after the user leaves the field or attempts to submit.
- Persistence uses two useEffect hooks: one writes bookings to localStorage whenever it changes, and the name is saved on successful submission and pre-filled next time.
- Cancel vs. Reset use two different confirmation patterns on purpose: cancelling a single row is an inline two-step confirm (fast, contextual), while resetting all data is a blocking modal (deliberate, page-level).

### Roadmap

- [] React Router with multiple views (Home, My Bookings, Room Detail)
- []Calendar / week view of bookings
- [] Edit an existing booking
- [] Recurring bookings
- [] Room filters (capacity, search, available today)
- [] Dark mode
- [] Backend + authentication (Firebase or Supabase)
- [] TypeScript migration
- [] Unit tests (Vitest + React Testing Library)
- [] Accessibility audit and keyboard-only pass


## License

MIT – free to use and modify.