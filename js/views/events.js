/**
 * Events list: client-side search, filtering and sorting.
 * Filter state is mirrored into the URL query so views can be linked/bookmarked.
 */

import { emptyState, eventCard, skeletonGrid } from "../components.js";
import { CATEGORIES } from "../data.js";
import { getAllEvents } from "../storage.js";
import { debounce, escapeHtml, render, toDate } from "../utils.js";

const SORTS = [
  { id: "date-asc", label: "Date: soonest first" },
  { id: "date-desc", label: "Date: latest first" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "title-asc", label: "Title: A to Z" },
];

/** Read filter state out of the URLSearchParams. */
function readFilters(query) {
  return {
    q: query.get("q") ?? "",
    category: query.get("category") ?? "",
    city: query.get("city") ?? "",
    from: query.get("from") ?? "",
    to: query.get("to") ?? "",
    sort: query.get("sort") ?? "date-asc",
    includePast: query.get("past") === "1",
  };
}

/** Write filter state back into the hash without adding history noise. */
function writeFilters(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.city) params.set("city", filters.city);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.sort && filters.sort !== "date-asc") params.set("sort", filters.sort);
  if (filters.includePast) params.set("past", "1");
  const search = params.toString();
  history.replaceState(null, "", `#/events${search ? `?${search}` : ""}`);
}

function applyFilters(events, filters) {
  const needle = filters.q.trim().toLowerCase();
  const now = new Date();

  const filtered = events.filter((event) => {
    if (needle) {
      const haystack = `${event.title} ${event.summary} ${event.venue} ${event.city} ${event.organizer}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    if (filters.category && event.category !== filters.category) return false;
    if (filters.city && event.city !== filters.city) return false;
    if (filters.from && event.date < filters.from) return false;
    if (filters.to && event.date > filters.to) return false;
    if (!filters.includePast && toDate(event.date, event.time) < now) return false;
    return true;
  });

  const sorters = {
    "date-asc": (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    "date-desc": (a, b) => b.date.localeCompare(a.date),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "title-asc": (a, b) => a.title.localeCompare(b.title),
  };
  return filtered.sort(sorters[filters.sort] ?? sorters["date-asc"]);
}

function filterBar(filters, cities) {
  const option = (value, label, selected) =>
    `<option value="${escapeHtml(value)}"${selected === value ? " selected" : ""}>${escapeHtml(label)}</option>`;

  return `
    <form class="filters" role="search" aria-label="Filter events">
      <div class="filters__row">
        <div class="field">
          <label for="filter-q">Search</label>
          <input id="filter-q" name="q" type="search" placeholder="Title, venue or organizer"
            value="${escapeHtml(filters.q)}" autocomplete="off" />
        </div>
        <div class="field">
          <label for="filter-category">Category</label>
          <select id="filter-category" name="category">
            ${option("", "All categories", filters.category)}
            ${CATEGORIES.map((c) => option(c, c[0].toUpperCase() + c.slice(1), filters.category)).join("")}
          </select>
        </div>
        <div class="field">
          <label for="filter-city">City</label>
          <select id="filter-city" name="city">
            ${option("", "Anywhere", filters.city)}
            ${cities.map((c) => option(c, c, filters.city)).join("")}
          </select>
        </div>
        <div class="field">
          <label for="filter-sort">Sort by</label>
          <select id="filter-sort" name="sort">
            ${SORTS.map((s) => option(s.id, s.label, filters.sort)).join("")}
          </select>
        </div>
        <div class="field">
          <label for="filter-from">From date</label>
          <input id="filter-from" name="from" type="date" value="${escapeHtml(filters.from)}" />
        </div>
        <div class="field">
          <label for="filter-to">To date</label>
          <input id="filter-to" name="to" type="date" value="${escapeHtml(filters.to)}" />
        </div>
      </div>
      <div class="filters__actions">
        <label class="muted" style="display:flex;align-items:center;gap:.5rem">
          <input type="checkbox" name="past" ${filters.includePast ? "checked" : ""} />
          Include past events
        </label>
        <div class="chips">
          <button class="btn btn--ghost btn--sm" type="reset">Clear filters</button>
        </div>
      </div>
    </form>`;
}

export function renderEvents(main, { query }) {
  const filters = readFilters(query);
  const events = getAllEvents();
  const cities = [...new Set(events.map((event) => event.city))].sort();

  render(
    main,
    `<div class="container">
      <h1>Events</h1>
      <p class="muted">Browse everything on the calendar and narrow it down to what you care about.</p>
      ${filterBar(filters, cities)}
      <p class="result-count" data-result-count aria-live="polite"></p>
      <div data-results>${skeletonGrid(6)}</div>
    </div>`,
  );

  const form = main.querySelector(".filters");
  const results = main.querySelector("[data-results]");
  const count = main.querySelector("[data-result-count]");

  function paint() {
    const list = applyFilters(events, filters);
    count.textContent = `${list.length} ${list.length === 1 ? "event" : "events"} found`;
    results.innerHTML = list.length
      ? `<div class="card-grid">${list.map(eventCard).join("")}</div>`
      : emptyState({
          title: "Nothing matches those filters",
          message: "Try a different search term, widen the date range, or clear the filters to start again.",
          actionLabel: "Create an event",
          actionHref: "#/create",
        });
    writeFilters(filters);
  }

  function syncFromForm() {
    const data = new FormData(form);
    filters.q = data.get("q") ?? "";
    filters.category = data.get("category") ?? "";
    filters.city = data.get("city") ?? "";
    filters.from = data.get("from") ?? "";
    filters.to = data.get("to") ?? "";
    filters.sort = data.get("sort") ?? "date-asc";
    filters.includePast = data.get("past") === "on";
    paint();
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("change", syncFromForm);
  form.addEventListener("input", debounce(syncFromForm, 200));
  form.addEventListener("reset", (resetEvent) => {
    // The controls are rendered with the current filters as their defaults, so a
    // native reset would restore them. Clear the fields explicitly instead.
    resetEvent.preventDefault();
    form.elements.q.value = "";
    form.elements.category.value = "";
    form.elements.city.value = "";
    form.elements.from.value = "";
    form.elements.to.value = "";
    form.elements.sort.value = "date-asc";
    form.elements.past.checked = false;
    syncFromForm();
  });

  setTimeout(paint, 260);
}
