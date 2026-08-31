# Lyndon Events

A static, frontend-only event management website. No backend, no database, no build step —
just HTML, CSS and vanilla JavaScript modules. Sample events ship with the app and everything
the visitor creates (registrations, published events, theme preference) is kept in
`localStorage`.

## Running it

The app uses native ES modules, so it must be served over HTTP (opening `index.html` from the
filesystem will be blocked by the browser's module CORS rules).

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works — `npx serve`, `php -S localhost:8000`, nginx, GitHub Pages, Netlify.

## Features

| View | Route | What it does |
| --- | --- | --- |
| Home | `#/` | Hero, live stats, "happening soon" grid, how-it-works steps |
| Events | `#/events` | Search, category/city/date filters, sorting; filter state is kept in the URL |
| Event detail | `#/events/:id` | Banner, description, agenda timeline, host cards, venue map, capacity bar |
| Registration | modal | Inline-validated form, live total, confirmation with ticket code and QR-style graphic |
| My tickets | `#/tickets` | Tickets saved in this browser, with cancellation confirmation |
| Create event | `#/create` | Organizer form; published events appear alongside the sample catalogue |

Also included: light/dark theme toggle (persisted), responsive mobile-first layout,
keyboard-navigable modals with focus trapping, loading skeletons, empty states and toasts.

## Project layout

```
index.html            App shell: header, nav, main landmark, footer, modal/toast hosts
css/styles.css        Design tokens, themes, components and view styles
js/app.js             Entry point: theme, nav, route registration
js/router.js          Hash router with :param patterns and query parsing
js/data.js            Seed catalogue (11 events) and category/ticket-tier constants
js/storage.js         localStorage layer for events, tickets and theme
js/images.js          Inline SVG artwork: covers, avatars, maps, QR placeholders
js/components.js      Shared HTML fragments (cards, skeletons, empty states, fields)
js/validation.js      Reusable validation rules and inline error rendering
js/modal.js           Accessible dialog with focus trap
js/views/             home, events, detail, register, tickets, create
```

## Notes

- No network requests are made. Every image is a generated inline SVG data URI.
- The QR graphic on tickets is decorative, not a scannable code.
- Clearing site data resets the app to the seed catalogue.
