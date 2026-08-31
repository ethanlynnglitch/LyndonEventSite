/** My tickets: registrations held in localStorage, with cancellation. */

import { emptyState, sectionHead } from "../components.js";
import { qrPlaceholder } from "../images.js";
import { closeModal, openModal } from "../modal.js";
import { cancelTicket, getEventById, getTickets } from "../storage.js";
import { escapeHtml, formatDate, formatPrice, formatTime, render, toast } from "../utils.js";

function ticketMarkup(ticket) {
  const event = getEventById(ticket.eventId);
  const when = event ? `${formatDate(event.date)} at ${formatTime(event.time)}` : "Event no longer listed";
  const where = event ? `${event.venue}, ${event.city}` : "";

  return `
    <article class="ticket">
      <img class="ticket__qr" src="${qrPlaceholder(ticket.code)}"
        alt="Decorative ticket code pattern for ${escapeHtml(ticket.code)}" />
      <div>
        <div class="flex-between">
          <h3 class="mb-0">
            ${event ? `<a href="#/events/${encodeURIComponent(event.id)}">${escapeHtml(ticket.eventTitle)}</a>` : escapeHtml(ticket.eventTitle)}
          </h3>
          <span class="badge">${escapeHtml(ticket.ticketTypeLabel)}</span>
        </div>
        <p class="muted mb-0">${escapeHtml(when)}${where ? ` &middot; ${escapeHtml(where)}` : ""}</p>
        <p class="muted mb-0">
          ${ticket.quantity} ticket${ticket.quantity === 1 ? "" : "s"} for ${escapeHtml(ticket.name)} &middot;
          ${formatPrice(ticket.total, event?.currency ?? "USD")}
        </p>
        <p class="ticket__code mb-0"><strong>${escapeHtml(ticket.code)}</strong></p>
        <div class="ticket__actions mt-4">
          <button class="btn btn--danger btn--sm" type="button" data-cancel-ticket="${escapeHtml(ticket.code)}">
            Cancel registration
          </button>
        </div>
      </div>
    </article>`;
}

function confirmCancel(code, onConfirm) {
  const dialog = openModal({
    title: "Cancel this registration?",
    body: `
      <p class="muted">Ticket <strong>${escapeHtml(code)}</strong> will be removed from this browser. This cannot be undone.</p>
      <div class="form-actions">
        <button class="btn btn--danger" type="button" data-confirm>Yes, cancel it</button>
        <button class="btn btn--ghost" type="button" data-dismiss>Keep my ticket</button>
      </div>`,
  });

  dialog.querySelector("[data-dismiss]").addEventListener("click", closeModal);
  dialog.querySelector("[data-confirm]").addEventListener("click", () => {
    closeModal();
    onConfirm();
  });
}

export function renderTickets(main) {
  const tickets = getTickets();

  render(
    main,
    `<div class="container">
      ${sectionHead({
        title: "My tickets",
        subtitle: "Registrations saved in this browser. Clearing site data removes them.",
        action: '<a class="btn btn--ghost btn--sm" href="#/events">Find more events</a>',
      })}
      <div class="stack" data-ticket-list>
        ${
          tickets.length
            ? tickets.map(ticketMarkup).join("")
            : emptyState({
                title: "No tickets yet",
                message: "Once you register for an event, your ticket appears here with its confirmation code.",
                actionLabel: "Browse events",
                actionHref: "#/events",
              })
        }
      </div>
    </div>`,
  );

  main.querySelectorAll("[data-cancel-ticket]").forEach((button) => {
    const code = button.dataset.cancelTicket;
    button.addEventListener("click", () => {
      confirmCancel(code, () => {
        cancelTicket(code);
        toast("Registration cancelled.");
        renderTickets(main);
        document.dispatchEvent(new CustomEvent("tickets:changed"));
      });
    });
  });
}
