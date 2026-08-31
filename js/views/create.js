/** Organizer view: publish an event into localStorage. */

import { field, sectionHead } from "../components.js";
import { CATEGORIES } from "../data.js";
import { coverImage } from "../images.js";
import { navigate } from "../router.js";
import { getEventById, saveCustomEvent } from "../storage.js";
import { generateId, render, slugify, toast } from "../utils.js";
import { attachLiveValidation, clearErrors, rules, validateForm } from "../validation.js";

const schema = {
  title: [rules.required("Give your event a title."), rules.minLength(4)],
  summary: [rules.required("Write a one-line summary."), rules.minLength(12)],
  description: [rules.required("Describe what attendees can expect."), rules.minLength(40)],
  date: [rules.required("Pick a date."), rules.futureDate()],
  time: [rules.required("Pick a start time.")],
  venue: [rules.required("Where is it happening?")],
  city: [rules.required("Which city?")],
  category: [rules.required("Choose a category.")],
  capacity: [rules.required("Set a capacity."), rules.min(1), rules.max(100000, "That is a very large venue — keep it under 100,000.")],
  price: [rules.min(0, "Price cannot be negative.")],
  organizer: [rules.required("Who is hosting?")],
};

export function renderCreate(main) {
  const today = new Date().toISOString().slice(0, 10);

  render(
    main,
    `<div class="container" style="max-width:840px">
      ${sectionHead({
        title: "Create an event",
        subtitle: "Published events are saved in this browser and appear alongside the sample catalogue.",
      })}

      <form class="form-card" novalidate data-create-form>
        <div class="form-grid">
          ${field({
            id: "title",
            label: "Event title",
            className: "span-all",
            control: '<input id="title" name="title" type="text" placeholder="Frontend Horizons 2026" />',
          })}
          ${field({
            id: "summary",
            label: "Short summary",
            className: "span-all",
            control: '<input id="summary" name="summary" type="text" placeholder="One line that appears on the event card" />',
          })}
          ${field({
            id: "description",
            label: "Full description",
            className: "span-all",
            control: '<textarea id="description" name="description" placeholder="What will attendees do, see and learn?"></textarea>',
          })}
          ${field({
            id: "date",
            label: "Date",
            control: `<input id="date" name="date" type="date" min="${today}" />`,
          })}
          ${field({ id: "time", label: "Start time", control: '<input id="time" name="time" type="time" value="18:00" />' })}
          ${field({ id: "endTime", label: "End time (optional)", control: '<input id="endTime" name="endTime" type="time" />' })}
          ${field({
            id: "category",
            label: "Category",
            control: `<select id="category" name="category">
              ${CATEGORIES.map((c) => `<option value="${c}">${c[0].toUpperCase() + c.slice(1)}</option>`).join("")}
            </select>`,
          })}
          ${field({ id: "venue", label: "Venue", control: '<input id="venue" name="venue" type="text" placeholder="Serena Conference Centre" />' })}
          ${field({ id: "city", label: "City", control: '<input id="city" name="city" type="text" placeholder="Kampala" />' })}
          ${field({ id: "capacity", label: "Capacity", control: '<input id="capacity" name="capacity" type="number" min="1" step="1" value="100" />' })}
          ${field({
            id: "price",
            label: "Ticket price (USD)",
            control: '<input id="price" name="price" type="number" min="0" step="1" value="0" />',
            hint: "Leave at 0 for a free event.",
          })}
          ${field({ id: "organizer", label: "Organizer name", control: '<input id="organizer" name="organizer" type="text" placeholder="Lyndon Collective" />' })}
          ${field({
            id: "image",
            label: "Cover image URL (optional)",
            className: "span-all",
            control: '<input id="image" name="image" type="url" placeholder="https://example.com/cover.jpg" />',
            hint: "Leave blank to use a generated cover.",
          })}
        </div>

        <div class="form-actions">
          <button class="btn" type="submit">Publish event</button>
          <button class="btn btn--ghost" type="reset">Reset form</button>
        </div>
      </form>
    </div>`,
  );

  const form = main.querySelector("[data-create-form]");
  attachLiveValidation(form, schema);

  form.addEventListener("reset", () => clearErrors(form));

  form.addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault();
    clearErrors(form);

    const { valid, data } = validateForm(form, schema);
    if (!valid) return;

    // Keep ids unique even if two events share a title.
    let id = slugify(data.title);
    if (!id || getEventById(id)) id = `${id || "event"}-${generateId("x").toLowerCase().slice(2)}`;

    const event = {
      id,
      title: data.title.trim(),
      category: data.category,
      date: data.date,
      time: data.time,
      endTime: data.endTime || "",
      city: data.city.trim(),
      venue: data.venue.trim(),
      price: Number(data.price) || 0,
      currency: "USD",
      capacity: Number(data.capacity),
      attending: 0,
      organizer: data.organizer.trim(),
      summary: data.summary.trim(),
      description: data.description.trim(),
      image: data.image?.trim() || coverImage(id, data.category),
      agenda: [{ time: data.time, title: "Doors open", detail: `Welcome to ${data.title.trim()}.` }],
      speakers: [{ name: data.organizer.trim(), role: "Organizer" }],
      source: "custom",
      createdAt: new Date().toISOString(),
    };

    saveCustomEvent(event);
    toast(`"${event.title}" published.`);
    navigate(`/events/${encodeURIComponent(event.id)}`);
  });
}
