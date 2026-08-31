/** Home page: hero, featured events, how it works. */

import { eventCard, sectionHead, skeletonGrid, emptyState } from "../components.js";
import { heroArt } from "../images.js";
import { getAllEvents } from "../storage.js";
import { render } from "../utils.js";

const STEPS = [
  { title: "Browse what's on", text: "Filter by category, city or date to find something worth leaving the house for." },
  { title: "Reserve your spot", text: "Register in a few seconds. Your ticket is stored locally and always available offline." },
  { title: "Host your own", text: "Publish an event with a schedule and capacity, and it appears alongside the rest." },
];

function shell(body) {
  return `
    <div class="container">
      <section class="hero">
        <div>
          <span class="badge">Frontend-only demo</span>
          <h1>Every event in your city, in one calm place.</h1>
          <p class="lead">
            Lyndon Events helps you discover conferences, workshops, concerts, meetups and
            races &mdash; then book a seat or publish your own. No account, no server: everything
            you do stays in this browser.
          </p>
          <div class="hero-actions">
            <a class="btn" href="#/events">Browse events</a>
            <a class="btn btn--ghost" href="#/create">Host an event</a>
          </div>
          <div class="hero-stats" data-hero-stats></div>
        </div>
        <div class="hero-art">
          <img src="${heroArt()}" alt="" />
        </div>
      </section>

      <section class="section" aria-labelledby="featured-heading">
        ${sectionHead({
          id: "featured-heading",
          title: "Happening soon",
          subtitle: "The next events on the calendar.",
          action: '<a class="btn btn--ghost btn--sm" href="#/events">See all events</a>',
        })}
        <div data-featured>${skeletonGrid(3)}</div>
      </section>

      <section class="section" aria-labelledby="how-heading">
        ${sectionHead({ id: "how-heading", title: "How it works" })}
        <div class="steps">
          ${STEPS.map(
            (step, index) => `
              <div class="step">
                <div class="step__num">${index + 1}</div>
                <h3>${step.title}</h3>
                <p class="muted mb-0">${step.text}</p>
              </div>`,
          ).join("")}
        </div>
      </section>
      ${body}
    </div>`;
}

export function renderHome(main) {
  render(main, shell(""));

  // Simulated read delay so the skeleton state is visible on first paint.
  setTimeout(() => {
    const events = getAllEvents();
    const upcoming = events
      .filter((event) => new Date(`${event.date}T${event.time}`) >= new Date())
      .sort((a, b) => a.date.localeCompare(b.date));

    const stats = main.querySelector("[data-hero-stats]");
    if (stats) {
      stats.innerHTML = `
        <div><strong>${events.length}</strong><span>events listed</span></div>
        <div><strong>${new Set(events.map((e) => e.city)).size}</strong><span>cities</span></div>
        <div><strong>${new Set(events.map((e) => e.category)).size}</strong><span>categories</span></div>`;
    }

    const featured = main.querySelector("[data-featured]");
    if (!featured) return;
    featured.innerHTML = upcoming.length
      ? `<div class="card-grid">${upcoming.slice(0, 3).map(eventCard).join("")}</div>`
      : emptyState({
          title: "No upcoming events",
          message: "Every listed event has already taken place. Publish a new one to get things moving.",
          actionLabel: "Create an event",
          actionHref: "#/create",
        });
  }, 320);
}
