/**
 * Small shared helpers: formatting, escaping and DOM utilities.
 * No dependencies, no network access.
 */

/** Escape a value so it can be safely interpolated into an HTML template. */
export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Combine an ISO date (YYYY-MM-DD) and a time (HH:MM) into a Date. */
export function toDate(date, time = "00:00") {
  return new Date(`${date}T${time}`);
}

/** "Sat, 14 Mar 2026" */
export function formatDate(date, options = {}) {
  return toDate(date).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
}

/** "19:30" rendered in the user's locale, e.g. "7:30 PM". */
export function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

/** Money formatting; free events read as "Free". */
export function formatPrice(price, currency = "USD") {
  if (!price) return "Free";
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(price);
}

/** Relative label such as "in 3 days" / "today" / "past event". */
export function relativeDay(date) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const target = toDate(date);
  target.setHours(0, 0, 0, 0);
  const days = Math.round((target - startOfToday) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 0) return "Past event";
  if (days < 30) return `In ${days} days`;
  return formatDate(date, { weekday: undefined });
}

/** Random-ish, human readable identifier, e.g. "LYN-8F3K2Q". */
export function generateId(prefix = "LYN") {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `${prefix}-${out}`;
}

/** Slug used for event ids created by the organizer form. */
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

/** Debounce for search inputs. */
export function debounce(fn, delay = 220) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/** Render an HTML string into a container element. */
export function render(container, html) {
  container.innerHTML = html;
  return container;
}

/** Transient bottom-right confirmation message. */
export function toast(message) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  root.append(node);
  setTimeout(() => node.remove(), 3200);
}
