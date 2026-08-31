/**
 * Seed catalogue of sample events.
 *
 * Dates are expressed as an offset in days from "today" so the demo always
 * shows a realistic mix of upcoming events (plus one past event, to exercise
 * the filters and empty states).
 */

import { coverImage } from "./images.js";

/** Categories used by badges, filters and the organizer form. */
export const CATEGORIES = ["conference", "workshop", "concert", "meetup", "sports"];

/** Ticket tiers offered at registration; multiplier applies to the base price. */
export const TICKET_TYPES = [
  { id: "standard", label: "Standard", multiplier: 1 },
  { id: "vip", label: "VIP (front row + lounge)", multiplier: 1.8 },
  { id: "student", label: "Student (ID required)", multiplier: 0.5 },
];

/** Convert a day offset into an ISO YYYY-MM-DD string. */
function isoDate(offsetDays) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

const SEED = [
  {
    id: "frontend-horizons-2026",
    title: "Frontend Horizons 2026",
    category: "conference",
    dayOffset: 12,
    time: "09:00",
    endTime: "17:30",
    city: "Kampala",
    venue: "Serena Conference Centre",
    price: 149,
    capacity: 600,
    attending: 412,
    organizer: "Lyndon Collective",
    summary: "A full day on modern web architecture, performance budgets and design systems.",
    description:
      "Frontend Horizons brings together engineers and designers building for the web at scale. Expect deep dives into rendering strategies, accessibility as a product requirement, and the tooling that keeps large codebases fast. Every talk is followed by an open Q&A, and the hallway track is deliberately long.",
    agenda: [
      { time: "09:00", title: "Doors, coffee and badge pickup", detail: "Grab a seat and meet the crew." },
      { time: "10:00", title: "Keynote: The web after the framework wars", detail: "Where rendering is heading next." },
      { time: "11:30", title: "Performance budgets that survive contact with product", detail: "Practical measurement." },
      { time: "13:00", title: "Lunch and lightning talks", detail: "Five minutes each, no slides allowed." },
      { time: "15:00", title: "Design systems at 40 teams", detail: "Governance without gatekeeping." },
      { time: "16:45", title: "Closing panel", detail: "All speakers answer your questions." },
    ],
    speakers: [
      { name: "Amara Nkusi", role: "Principal Engineer, Northwind" },
      { name: "Tobias Vega", role: "Design Systems Lead, Cobalt" },
      { name: "Priya Raman", role: "Web Performance Consultant" },
    ],
  },
  {
    id: "accessible-ui-workshop",
    title: "Hands-on Accessible UI Workshop",
    category: "workshop",
    dayOffset: 5,
    time: "13:00",
    endTime: "17:00",
    city: "Entebbe",
    venue: "Lakeside Innovation Hub",
    price: 60,
    capacity: 40,
    attending: 33,
    organizer: "A11y Guild",
    summary: "Rebuild a broken interface into a keyboard and screen-reader friendly one.",
    description:
      "A small-group, laptop-open workshop. You will start with a deliberately inaccessible dashboard and fix it step by step: semantics, focus management, colour contrast, live regions and testing with a screen reader. Bring a machine with a modern browser; everything else is provided.",
    agenda: [
      { time: "13:00", title: "Audit the broken dashboard", detail: "Automated checks and manual passes." },
      { time: "14:15", title: "Semantics and focus order", detail: "Rewriting the markup." },
      { time: "15:30", title: "Modals, menus and live regions", detail: "The hard parts." },
      { time: "16:30", title: "Screen reader test drive", detail: "Hear your own interface." },
    ],
    speakers: [
      { name: "Ruth Okello", role: "Accessibility Engineer" },
      { name: "Daniel Mwesigwa", role: "Frontend Consultant" },
    ],
  },
  {
    id: "riverside-jazz-night",
    title: "Riverside Jazz Night",
    category: "concert",
    dayOffset: 3,
    time: "19:30",
    endTime: "23:00",
    city: "Jinja",
    venue: "The Boathouse Amphitheatre",
    price: 35,
    capacity: 900,
    attending: 764,
    organizer: "Nile Sound Society",
    summary: "Three bands, one open-air stage and a very good view of the water.",
    description:
      "An evening of contemporary and classic jazz on the riverbank. Doors open at 19:30 with a resident trio, followed by two headline sets. Food stalls run all night and the amphitheatre is covered in case the weather turns.",
    agenda: [
      { time: "19:30", title: "Doors and resident trio", detail: "Warm-up set." },
      { time: "20:30", title: "Kemi Sax Quartet", detail: "Afro-jazz originals." },
      { time: "22:00", title: "The Riverside Collective", detail: "Headline set." },
    ],
    speakers: [
      { name: "Kemi Adeyemi", role: "Bandleader, Kemi Sax Quartet" },
      { name: "Joe Nsubuga", role: "Resident pianist" },
    ],
  },
  {
    id: "product-people-meetup",
    title: "Product People Monthly Meetup",
    category: "meetup",
    dayOffset: 8,
    time: "18:00",
    endTime: "20:30",
    city: "Kampala",
    venue: "Design District Loft",
    price: 0,
    capacity: 120,
    attending: 87,
    organizer: "Product People UG",
    summary: "Two short talks, one messy case study and plenty of time to actually talk.",
    description:
      "Our monthly gathering for product managers, designers and founders. The format is intentionally light: two 15-minute talks, one 'what went wrong' case study from a local team, and an hour of unstructured conversation. Free to attend, drinks provided.",
    agenda: [
      { time: "18:00", title: "Arrivals and drinks", detail: "Say hello." },
      { time: "18:30", title: "Talk: Pricing experiments that failed", detail: "And what they taught us." },
      { time: "19:00", title: "Case study: shipping to 10k users in a week", detail: "Told honestly." },
      { time: "19:30", title: "Open floor", detail: "Bring your problem." },
    ],
    speakers: [
      { name: "Sarah Kentaro", role: "Head of Product, Zima" },
      { name: "Ibrahim Sesay", role: "Founder, Waza Labs" },
    ],
  },
  {
    id: "city-half-marathon",
    title: "Lyndon City Half Marathon",
    category: "sports",
    dayOffset: 21,
    time: "06:30",
    endTime: "12:00",
    city: "Kampala",
    venue: "Independence Park",
    price: 25,
    capacity: 3000,
    attending: 2140,
    organizer: "City Runners Association",
    summary: "A fast, flat 21km loop through the old town, with a 5km family route.",
    description:
      "Now in its ninth year. The half marathon starts at 06:30 to beat the heat, with water stations every 3km and pacers for 1:45, 2:00 and 2:15 finishes. A 5km family route starts at 08:00. Chip timing, medals for all finishers, and bag storage at the park.",
    agenda: [
      { time: "05:45", title: "Bib collection opens", detail: "At the park entrance." },
      { time: "06:30", title: "Half marathon start", detail: "Wave starts by pace group." },
      { time: "08:00", title: "5km family route start", detail: "Strollers welcome." },
      { time: "10:30", title: "Awards ceremony", detail: "Main stage." },
    ],
    speakers: [
      { name: "Grace Atim", role: "Race Director" },
      { name: "Peter Wanyama", role: "Head Pacer" },
    ],
  },
  {
    id: "data-engineering-summit",
    title: "Data Engineering Summit",
    category: "conference",
    dayOffset: 34,
    time: "09:30",
    endTime: "18:00",
    city: "Nairobi",
    venue: "Sarit Expo Centre",
    price: 199,
    capacity: 800,
    attending: 305,
    organizer: "Pipeline Group",
    summary: "Warehouses, streaming and the unglamorous work of keeping data correct.",
    description:
      "Two tracks covering batch and streaming architectures, data contracts, cost control and the organisational side of data quality. Talks are 30 minutes with hard stops, and every speaker publishes their notes afterwards.",
    agenda: [
      { time: "09:30", title: "Registration", detail: "Coffee in the atrium." },
      { time: "10:15", title: "Keynote: Data contracts in practice", detail: "Beyond the blog posts." },
      { time: "12:00", title: "Track sessions", detail: "Batch and streaming in parallel." },
      { time: "16:00", title: "Cost control clinic", detail: "Bring your warehouse bill." },
    ],
    speakers: [
      { name: "Lina Chukwu", role: "Staff Data Engineer, Kite" },
      { name: "Marcus Oyelaran", role: "Analytics Architect" },
      { name: "Hana Kimura", role: "Streaming Lead, Torrent" },
    ],
  },
  {
    id: "ceramics-weekend-studio",
    title: "Ceramics Weekend Studio",
    category: "workshop",
    dayOffset: 16,
    time: "10:00",
    endTime: "16:00",
    city: "Entebbe",
    venue: "Clayworks Studio",
    price: 85,
    capacity: 16,
    attending: 16,
    organizer: "Clayworks",
    summary: "Throw, trim and glaze three pieces over one weekend. Beginners welcome.",
    description:
      "A relaxed introduction to the potter's wheel. You will throw on the first day, trim and decorate on the second, and your pieces are fired and ready for collection two weeks later. Aprons, clay and firing are included; wear clothes you do not mind ruining.",
    agenda: [
      { time: "10:00", title: "Centring and pulling walls", detail: "The fundamentals." },
      { time: "12:30", title: "Lunch in the courtyard", detail: "Included." },
      { time: "13:30", title: "Throwing your first bowl", detail: "Repetition is the lesson." },
      { time: "15:30", title: "Trimming and glaze selection", detail: "Choose your finish." },
    ],
    speakers: [
      { name: "Esther Namara", role: "Studio Potter" },
    ],
  },
  {
    id: "indie-film-open-air",
    title: "Indie Film Open-Air Screening",
    category: "concert",
    dayOffset: 1,
    time: "20:00",
    endTime: "23:30",
    city: "Kampala",
    venue: "Rooftop Gardens, Acacia Mall",
    price: 15,
    capacity: 200,
    attending: 178,
    organizer: "Night Reel",
    summary: "Two short films and a feature under the stars, with a live score.",
    description:
      "Bring a blanket. The evening opens with two locally made short films, followed by a feature accompanied by a live three-piece score. Blankets and deck chairs are available at the gate, and the bar stays open until the credits roll.",
    agenda: [
      { time: "20:00", title: "Gates open", detail: "Find your spot." },
      { time: "20:45", title: "Short films", detail: "Two local premieres." },
      { time: "21:30", title: "Feature with live score", detail: "Performed on the roof." },
    ],
    speakers: [
      { name: "Nadia Sow", role: "Curator, Night Reel" },
      { name: "Tomas Boateng", role: "Composer" },
    ],
  },
  {
    id: "startup-founders-breakfast",
    title: "Startup Founders Breakfast",
    category: "meetup",
    dayOffset: 6,
    time: "07:30",
    endTime: "09:30",
    city: "Kampala",
    venue: "The Alcove, Kololo",
    price: 10,
    capacity: 60,
    attending: 41,
    organizer: "Founders Table",
    summary: "Early-morning, no-pitch conversations between people running small companies.",
    description:
      "A deliberately small breakfast for founders. No pitching, no press, no slides. Each table takes one topic — hiring, runway, co-founder conflict, distribution — and the conversation runs until nine, when everyone leaves for work.",
    agenda: [
      { time: "07:30", title: "Breakfast served", detail: "Sit anywhere." },
      { time: "08:00", title: "Table topics begin", detail: "One question per table." },
      { time: "09:15", title: "Round-up", detail: "One takeaway from each table." },
    ],
    speakers: [
      { name: "Winnie Byaruhanga", role: "Founder, Tala Logistics" },
    ],
  },
  {
    id: "sunday-league-finals",
    title: "Sunday League Football Finals",
    category: "sports",
    dayOffset: 27,
    time: "15:00",
    endTime: "18:30",
    city: "Jinja",
    venue: "Municipal Stadium",
    price: 8,
    capacity: 4000,
    attending: 1520,
    organizer: "Sunday League Board",
    summary: "Two semifinals settled, one trophy left. Family stands and food trucks.",
    description:
      "The closing fixture of the amateur season. Third-place playoff at 15:00, final at 16:45, presentation immediately after the whistle. Family stands are unreserved, and a dozen food trucks line the north entrance.",
    agenda: [
      { time: "15:00", title: "Third-place playoff", detail: "Kick-off." },
      { time: "16:45", title: "Final", detail: "Kick-off." },
      { time: "18:15", title: "Trophy presentation", detail: "On the pitch." },
    ],
    speakers: [
      { name: "Robert Ochieng", role: "League Chairman" },
    ],
  },
  {
    id: "climate-tech-roundtable",
    title: "Climate Tech Roundtable",
    category: "conference",
    dayOffset: -9,
    time: "10:00",
    endTime: "15:00",
    city: "Nairobi",
    venue: "Green Hub Auditorium",
    price: 45,
    capacity: 150,
    attending: 150,
    organizer: "Green Hub",
    summary: "A past event, kept here so you can see how archived listings look.",
    description:
      "Practitioners from energy, agriculture and logistics discussed what actually reduced emissions in their operations last year. This event has already taken place; recordings are shared with attendees.",
    agenda: [
      { time: "10:00", title: "Opening remarks", detail: "Framing the day." },
      { time: "11:00", title: "Roundtable sessions", detail: "Three parallel groups." },
      { time: "14:00", title: "Shared findings", detail: "What we will try next." },
    ],
    speakers: [
      { name: "Achieng Odhiambo", role: "Programme Director" },
      { name: "Felix Kagwe", role: "Head of Operations, SolarLine" },
    ],
  },
];

/** Materialise the seed list: resolve dates and attach generated artwork. */
export function getSeedEvents() {
  return SEED.map((event) => ({
    ...event,
    date: isoDate(event.dayOffset),
    currency: "USD",
    image: coverImage(event.id, event.category),
    source: "seed",
  }));
}
