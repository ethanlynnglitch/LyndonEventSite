/**
 * Persistence layer.
 *
 * Everything lives in localStorage under the `lyndon:` namespace:
 *   lyndon:events   — events created through the organizer form
 *   lyndon:tickets  — registrations made by the visitor
 *   lyndon:theme    — "light" | "dark"
 *   lyndon:cancelled— ids of seed events the visitor deleted (not used by UI yet)
 *
 * All reads are defensive: a corrupt or unavailable store degrades to defaults
 * rather than breaking the page.
 */

import { getSeedEvents } from "./data.js";

const KEYS = {
  events: "lyndon:events",
  tickets: "lyndon:tickets",
  theme: "lyndon:theme",
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/* --- Events --------------------------------------------------------------- */

/** Events added by the visitor via the organizer form. */
export function getCustomEvents() {
  const list = read(KEYS.events, []);
  return Array.isArray(list) ? list : [];
}

/** Seed catalogue plus visitor-created events, newest custom events first. */
export function getAllEvents() {
  return [...getCustomEvents(), ...getSeedEvents()];
}

export function getEventById(id) {
  return getAllEvents().find((event) => event.id === id) ?? null;
}

export function saveCustomEvent(event) {
  const events = getCustomEvents();
  events.unshift(event);
  write(KEYS.events, events);
  return event;
}

export function deleteCustomEvent(id) {
  write(
    KEYS.events,
    getCustomEvents().filter((event) => event.id !== id),
  );
}

/* --- Tickets -------------------------------------------------------------- */

export function getTickets() {
  const list = read(KEYS.tickets, []);
  return Array.isArray(list) ? list : [];
}

export function saveTicket(ticket) {
  const tickets = getTickets();
  tickets.unshift(ticket);
  write(KEYS.tickets, tickets);
  return ticket;
}

export function cancelTicket(code) {
  write(
    KEYS.tickets,
    getTickets().filter((ticket) => ticket.code !== code),
  );
}

/** Number of tickets held for a given event (used for capacity display). */
export function ticketsForEvent(eventId) {
  return getTickets()
    .filter((ticket) => ticket.eventId === eventId)
    .reduce((total, ticket) => total + Number(ticket.quantity || 0), 0);
}

/* --- Theme ---------------------------------------------------------------- */

export function getStoredTheme() {
  const theme = read(KEYS.theme, null);
  return theme === "light" || theme === "dark" ? theme : null;
}

export function setStoredTheme(theme) {
  write(KEYS.theme, theme);
}
