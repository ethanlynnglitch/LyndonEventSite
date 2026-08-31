/**
 * Reusable HTML fragments shared by the views.
 * Every function returns a string; views compose them and set innerHTML.
 */

import { escapeHtml, formatDate, formatPrice, formatTime, relativeDay } from "./utils.js";

/** Card used in the home page grid and the events list. */
export function eventCard(event) {
  return `
    <article class="event-card">
      <div class="event-card__media">
        <img src="${event.image}" alt="" loading="lazy" />
        <span class="badge badge--floating">${escapeHtml(event.category)}</span>
      </div>
      <div class="event-card__body">
        <h3 class="event-card__title">
          <a href="#/events/${encodeURIComponent(event.id)}">${escapeHtml(event.title)}</a>
        </h3>
        <div class="event-card__meta">
          <span>${formatDate(event.date)} &middot; ${formatTime(event.time)}</span>
          <span>${escapeHtml(event.venue)}, ${escapeHtml(event.city)}</span>
        </div>
        <p class="muted mb-0">${escapeHtml(event.summary)}</p>
        <div class="event-card__footer">
          <span class="price">${formatPrice(event.price, event.currency)}</span>
          <span class="badge badge--muted">${relativeDay(event.date)}</span>
        </div>
      </div>
    </article>`;
}

/** Loading placeholder grid shown while events are being read. */
export function skeletonGrid(count = 6) {
  const card = `
    <div class="card skeleton-card" aria-hidden="true">
      <div class="skeleton skeleton--media"></div>
      <div class="skeleton-lines">
        <div class="skeleton skeleton-line w-80"></div>
        <div class="skeleton skeleton-line w-60"></div>
        <div class="skeleton skeleton-line w-40"></div>
      </div>
    </div>`;
  return `<div class="card-grid">${card.repeat(count)}</div>`;
}

/** Consistent empty state with an optional call to action. */
export function emptyState({ title, message, actionLabel, actionHref }) {
  const action = actionLabel && actionHref ? `<a class="btn mt-4" href="${actionHref}">${escapeHtml(actionLabel)}</a>` : "";
  return `
    <div class="empty-state">
      <h3>${escapeHtml(title)}</h3>
      <p class="mb-0">${escapeHtml(message)}</p>
      ${action}
    </div>`;
}

/**
 * Labelled form control with a slot for the inline validation message.
 * @param {{id: string, label: string, control: string, hint?: string, className?: string}} options
 */
export function field({ id, label, control, hint = "", className = "" }) {
  return `
    <div class="field ${className}" data-field="${id}">
      <label for="${id}">${escapeHtml(label)}</label>
      ${control}
      ${hint ? `<span class="muted" style="font-size:.82rem">${escapeHtml(hint)}</span>` : ""}
      <span class="error-text" id="${id}-error" role="alert"></span>
    </div>`;
}

/** Section heading with optional supporting copy and trailing action. */
export function sectionHead({ title, subtitle = "", action = "", id = "" }) {
  return `
    <div class="section-head">
      <div>
        <h2 class="mb-0"${id ? ` id="${id}"` : ""}>${escapeHtml(title)}</h2>
        ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}
      </div>
      ${action}
    </div>`;
}
