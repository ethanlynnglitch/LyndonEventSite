/** Single event page: banner, description, agenda, hosts, venue and booking. */

import { emptyState } from "../components.js";
import { avatarImage, mapImage } from "../images.js";
import { deleteCustomEvent, getEventById, ticketsForEvent } from "../storage.js";
import {
  escapeHtml,
  formatDate,
  formatPrice,
  formatTime,
  relativeDay,
  render,
  toDate,
  toast,
} from "../utils.js";
import { navigate } from "../router.js";
import { openRegistration } from "./register.js";

function agendaMarkup(agenda = []) {
  if (agenda.length === 0) return '<p class="muted">The organizer has not published a schedule yet.</p>';
  return `<ul class="agenda">
    ${agenda
      .map(
        (item) => `
        <li>
          <time>${formatTime(item.time)}</time>
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.detail ?? "")}</p>
        </li>`,
      )
      .join("")}
  </ul>`;
}

function speakersMarkup(speakers = []) {
  if (speakers.length === 0) return '<p class="muted">Hosts will be announced closer to the date.</p>';
  return `<div class="speakers">
    ${speakers
      .map(
        (person) => `
        <div class="speaker">
          <img src="${avatarImage(person.name)}" alt="" />
          <div>
            <strong>${escapeHtml(person.name)}</strong>
            <span>${escapeHtml(person.role)}</span>
          </div>
        </div>`,
      )
      .join("")}
  </div>`;
}

export function renderDetail(main, { params }) {
  const event = getEventById(params.id);

  if (!event) {
    render(
      main,
      `<div class="container">${emptyState({
        title: "Event not found",
        message: "This event may have been removed, or the link is out of date.",
        actionLabel: "Back to all events",
        actionHref: "#/events",
      })}</div>`,
    );
    return;
  }

  const booked = ticketsForEvent(event.id);
  const taken = Math.min(event.capacity, event.attending + booked);
  const seatsLeft = Math.max(0, event.capacity - taken);
  const isPast = toDate(event.date, event.time) < new Date();
  const fillPercent = Math.round((taken / event.capacity) * 100);

  const bookingButton = isPast
    ? '<button class="btn btn--block" type="button" disabled>Event has ended</button>'
    : seatsLeft === 0
      ? '<button class="btn btn--block" type="button" disabled>Sold out</button>'
      : '<button class="btn btn--block" type="button" data-register>Register now</button>';

  render(
    main,
    `<div class="container">
      <p class="breadcrumb"><a href="#/events">&larr; All events</a></p>

      <div class="detail-banner">
        <img src="${event.image}" alt="" />
      </div>

      <div class="detail-layout">
        <div>
          <div class="chips" style="margin-bottom:.75rem">
            <span class="badge">${escapeHtml(event.category)}</span>
            <span class="badge badge--muted">${relativeDay(event.date)}</span>
            ${event.source === "custom" ? '<span class="badge badge--success">Created by you</span>' : ""}
          </div>

          <h1>${escapeHtml(event.title)}</h1>
          <div class="detail-meta">
            <span>${formatDate(event.date)}</span>
            <span>${formatTime(event.time)}${event.endTime ? ` – ${formatTime(event.endTime)}` : ""}</span>
            <span>${escapeHtml(event.venue)}, ${escapeHtml(event.city)}</span>
            <span>Hosted by ${escapeHtml(event.organizer)}</span>
          </div>

          <p>${escapeHtml(event.description)}</p>

          <section class="section" aria-labelledby="agenda-heading">
            <h2 id="agenda-heading">Schedule</h2>
            ${agendaMarkup(event.agenda)}
          </section>

          <section class="section" aria-labelledby="hosts-heading">
            <h2 id="hosts-heading">Speakers and hosts</h2>
            ${speakersMarkup(event.speakers)}
          </section>
        </div>

        <aside class="sidebar-card" aria-label="Booking">
          <div class="map-thumb">
            <img src="${mapImage(event.id, `${event.venue}, ${event.city}`)}"
              alt="Stylised map showing the approximate location of ${escapeHtml(event.venue)}" />
          </div>

          <dl>
            <dt>Price</dt><dd>${formatPrice(event.price, event.currency)}</dd>
            <dt>Date</dt><dd>${formatDate(event.date, { weekday: undefined })}</dd>
            <dt>Doors</dt><dd>${formatTime(event.time)}</dd>
            <dt>Venue</dt><dd>${escapeHtml(event.venue)}</dd>
          </dl>

          <div class="capacity-bar" role="img"
            aria-label="${taken} of ${event.capacity} places taken">
            <span style="width:${fillPercent}%"></span>
          </div>
          <p class="muted" style="font-size:.86rem">
            ${taken} of ${event.capacity} places taken${seatsLeft ? ` &middot; ${seatsLeft} left` : ""}
          </p>

          ${bookingButton}

          ${
            event.source === "custom"
              ? '<button class="btn btn--danger btn--block mt-4" type="button" data-delete>Delete this event</button>'
              : ""
          }
        </aside>
      </div>
    </div>`,
  );

  main.querySelector("[data-register]")?.addEventListener("click", () => {
    openRegistration(event, () => renderDetail(main, { params }));
  });

  main.querySelector("[data-delete]")?.addEventListener("click", () => {
    deleteCustomEvent(event.id);
    toast("Event deleted.");
    navigate("/events");
  });
}
