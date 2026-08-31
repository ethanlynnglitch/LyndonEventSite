/**
 * Application entry point: theme, navigation chrome and route registration.
 */

import { emptyState } from "./components.js";
import { route, setNotFound, startRouter } from "./router.js";
import { getStoredTheme, getTickets, setStoredTheme } from "./storage.js";
import { render } from "./utils.js";
import { renderCreate } from "./views/create.js";
import { renderDetail } from "./views/detail.js";
import { renderEvents } from "./views/events.js";
import { renderHome } from "./views/home.js";
import { renderTickets } from "./views/tickets.js";

const main = document.querySelector("#main");

/* --- Theme ---------------------------------------------------------------- */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const toggle = document.querySelector(".theme-toggle");
  toggle?.setAttribute("aria-pressed", String(theme === "dark"));
}

function initTheme() {
  const stored = getStoredTheme();
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  applyTheme(stored ?? (prefersDark ? "dark" : "light"));

  document.querySelector(".theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setStoredTheme(next);
  });
}

/* --- Navigation chrome ---------------------------------------------------- */

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".primary-nav");

  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  // Close the mobile menu after following a link.
  nav?.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    }
  });
}

/** Ticket counter badge in the header. */
function refreshTicketBadge() {
  const badge = document.querySelector("[data-ticket-count]");
  if (!badge) return;
  const count = getTickets().length;
  badge.textContent = String(count);
  badge.hidden = count === 0;
}

/* --- Routes --------------------------------------------------------------- */

route("/", () => renderHome(main));
route("/events", (context) => renderEvents(main, context));
route("/events/:id", (context) => renderDetail(main, context));
route("/tickets", () => renderTickets(main));
route("/create", () => renderCreate(main));

setNotFound(() => {
  render(
    main,
    `<div class="container">${emptyState({
      title: "Page not found",
      message: "That link does not lead anywhere. Try the events list instead.",
      actionLabel: "Browse events",
      actionHref: "#/events",
    })}</div>`,
  );
});

/* --- Boot ----------------------------------------------------------------- */

initTheme();
initNav();
refreshTicketBadge();
startRouter();

// Keep the header badge in sync with registrations and cancellations.
document.addEventListener("tickets:changed", refreshTicketBadge);
window.addEventListener("hashchange", refreshTicketBadge);
window.addEventListener("storage", refreshTicketBadge);
