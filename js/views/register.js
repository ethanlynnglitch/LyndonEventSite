/**
 * Registration flow: a modal form that validates inline, saves the ticket to
 * localStorage and swaps itself for a confirmation panel.
 */

import { field } from "../components.js";
import { TICKET_TYPES } from "../data.js";
import { qrPlaceholder } from "../images.js";
import { closeModal, openModal, setModalContent } from "../modal.js";
import { saveTicket, ticketsForEvent } from "../storage.js";
import { escapeHtml, formatDate, formatPrice, formatTime, generateId, toast } from "../utils.js";
import { attachLiveValidation, clearErrors, rules, validateForm } from "../validation.js";

/** Price for a tier and quantity. */
function totalFor(event, ticketTypeId, quantity) {
  const tier = TICKET_TYPES.find((type) => type.id === ticketTypeId) ?? TICKET_TYPES[0];
  return Math.round(event.price * tier.multiplier * Number(quantity || 0) * 100) / 100;
}

function formMarkup(event) {
  const seatsLeft = Math.max(0, event.capacity - event.attending - ticketsForEvent(event.id));
  const maxPerOrder = Math.max(1, Math.min(6, seatsLeft));

  return `
    <p class="muted">
      ${escapeHtml(event.title)} &middot; ${formatDate(event.date)} at ${formatTime(event.time)}
    </p>
    <form novalidate data-register-form>
      <div class="form-grid">
        ${field({
          id: "reg-name",
          label: "Full name",
          control: '<input id="reg-name" name="name" type="text" autocomplete="name" placeholder="Ada Lovelace" />',
        })}
        ${field({
          id: "reg-email",
          label: "Email address",
          control: '<input id="reg-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" />',
          hint: "Your ticket is stored in this browser; the email is only shown on the ticket.",
        })}
        ${field({
          id: "reg-type",
          label: "Ticket type",
          control: `<select id="reg-type" name="ticketType">
            ${TICKET_TYPES.map(
              (type) =>
                `<option value="${type.id}">${escapeHtml(type.label)} — ${formatPrice(
                  Math.round(event.price * type.multiplier * 100) / 100,
                  event.currency,
                )}</option>`,
            ).join("")}
          </select>`,
        })}
        ${field({
          id: "reg-qty",
          label: "Quantity",
          control: `<input id="reg-qty" name="quantity" type="number" min="1" max="${maxPerOrder}" step="1" value="1" />`,
          hint: `${seatsLeft} seat${seatsLeft === 1 ? "" : "s"} remaining`,
        })}
      </div>

      <div class="summary-row">
        <span>Total</span>
        <strong data-total>${formatPrice(event.price, event.currency)}</strong>
      </div>

      <div class="form-actions">
        <button class="btn" type="submit">Confirm registration</button>
        <button class="btn btn--ghost" type="button" data-cancel>Cancel</button>
      </div>
    </form>`;
}

function confirmationMarkup(event, ticket) {
  return `
    <div class="confirmation">
      <img class="ticket__qr" src="${qrPlaceholder(ticket.code)}"
        alt="Decorative ticket code pattern for ${escapeHtml(ticket.code)}" />
      <p class="badge badge--success">Registration confirmed</p>
      <h3>${escapeHtml(event.title)}</h3>
      <p class="muted">${formatDate(event.date)} at ${formatTime(event.time)} &middot; ${escapeHtml(event.venue)}</p>
      <p class="ticket__code"><strong>${escapeHtml(ticket.code)}</strong></p>
      <p class="muted">
        ${ticket.quantity} &times; ${escapeHtml(ticket.ticketTypeLabel)} &middot;
        ${formatPrice(ticket.total, event.currency)}
      </p>
      <div class="form-actions" style="justify-content:center">
        <a class="btn" href="#/tickets" data-close-on-click>View my tickets</a>
        <button class="btn btn--ghost" type="button" data-cancel>Done</button>
      </div>
    </div>`;
}

const schema = {
  name: [rules.required("Enter the name on the ticket."), rules.minLength(2)],
  email: [rules.required("An email address is required."), rules.email()],
  quantity: [rules.required("Choose how many tickets you need."), rules.min(1), rules.max(6, "Maximum 6 tickets per order.")],
};

/** Open the registration dialog for an event. */
export function openRegistration(event, onComplete) {
  const seatsLeft = Math.max(0, event.capacity - event.attending - ticketsForEvent(event.id));

  if (seatsLeft === 0) {
    openModal({
      title: "This event is sold out",
      body: `<p class="muted">Every seat for ${escapeHtml(event.title)} has been taken. Check back later in case a
        registration is cancelled.</p>
        <div class="form-actions"><button class="btn" type="button" data-cancel>Close</button></div>`,
    });
    document.querySelector("[data-cancel]")?.addEventListener("click", closeModal);
    return;
  }

  const dialog = openModal({ title: "Register", body: formMarkup(event) });
  const form = dialog.querySelector("[data-register-form]");
  const totalEl = dialog.querySelector("[data-total]");

  attachLiveValidation(form, schema);

  const updateTotal = () => {
    const data = new FormData(form);
    totalEl.textContent = formatPrice(totalFor(event, data.get("ticketType"), data.get("quantity")), event.currency);
  };
  form.addEventListener("input", updateTotal);
  form.addEventListener("change", updateTotal);

  dialog.querySelector("[data-cancel]").addEventListener("click", closeModal);

  form.addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault();
    clearErrors(form);

    const { valid, data } = validateForm(form, {
      ...schema,
      quantity: [...schema.quantity, rules.max(seatsLeft, `Only ${seatsLeft} seat${seatsLeft === 1 ? "" : "s"} left.`)],
    });
    if (!valid) return;

    const tier = TICKET_TYPES.find((type) => type.id === data.ticketType) ?? TICKET_TYPES[0];
    const ticket = {
      code: generateId(),
      eventId: event.id,
      eventTitle: event.title,
      name: data.name.trim(),
      email: data.email.trim(),
      ticketType: tier.id,
      ticketTypeLabel: tier.label,
      quantity: Number(data.quantity),
      total: totalFor(event, tier.id, data.quantity),
      purchasedAt: new Date().toISOString(),
    };

    saveTicket(ticket);
    document.dispatchEvent(new CustomEvent("tickets:changed"));
    toast(`Ticket ${ticket.code} saved to this browser.`);

    const confirmation = setModalContent({ title: "You're going", body: confirmationMarkup(event, ticket) });
    confirmation.querySelector("[data-cancel]").addEventListener("click", closeModal);
    confirmation.querySelector("[data-close-on-click]").addEventListener("click", closeModal);

    onComplete?.(ticket);
  });
}
