/**
 * Locally generated artwork.
 *
 * The site makes no network requests, so every image (event covers, speaker
 * avatars, venue maps and ticket QR codes) is an inline SVG data URI produced
 * here. Colours are derived deterministically from a seed string so the same
 * event always gets the same artwork.
 */

const PALETTES = [
  ["#5b5bd6", "#8b5cf6"],
  ["#0ea5e9", "#22d3ee"],
  ["#f97316", "#f43f5e"],
  ["#10b981", "#84cc16"],
  ["#6366f1", "#ec4899"],
  ["#0f766e", "#14b8a6"],
  ["#a855f7", "#3b82f6"],
  ["#eab308", "#f97316"],
];

/** Stable 32-bit hash of a string. */
function hash(seed) {
  let h = 2166136261;
  for (let i = 0; i < String(seed).length; i += 1) {
    h ^= String(seed).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function paletteFor(seed) {
  return PALETTES[hash(seed) % PALETTES.length];
}

function toDataUri(svg) {
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s{2,}/g, " ").trim())}`;
}

/** Wide gradient cover with abstract shapes and the category name. */
export function coverImage(seed, label = "", width = 800, height = 450) {
  const [from, to] = paletteFor(seed);
  const h = hash(seed);
  const cx = 120 + (h % 400);
  const cy = 80 + (h % 180);
  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}"/>
          <stop offset="100%" stop-color="${to}"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#g)"/>
      <circle cx="${cx}" cy="${cy}" r="${140 + (h % 90)}" fill="#ffffff" opacity="0.12"/>
      <circle cx="${width - cx / 2}" cy="${height - cy / 2}" r="${90 + (h % 70)}" fill="#ffffff" opacity="0.10"/>
      <path d="M0 ${height} L${width * 0.45} ${height * 0.55} L${width} ${height}Z" fill="#000000" opacity="0.10"/>
      <text x="32" y="${height - 34}" font-family="Segoe UI, system-ui, sans-serif" font-size="26"
        font-weight="700" fill="#ffffff" opacity="0.92">${label}</text>
    </svg>
  `);
}

/** Circular avatar with the person's initials. */
export function avatarImage(name) {
  const [from, to] = paletteFor(name);
  const initials = String(name)
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" role="img">
      <defs>
        <linearGradient id="a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}"/>
          <stop offset="100%" stop-color="${to}"/>
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="48" fill="url(#a)"/>
      <text x="48" y="60" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif"
        font-size="34" font-weight="700" fill="#ffffff">${initials}</text>
    </svg>
  `);
}

/** Stylised static "map" of the venue neighbourhood (decorative only). */
export function mapImage(seed, venue = "") {
  const h = hash(seed);
  const roads = Array.from({ length: 5 }, (_, i) => {
    const y = 40 + i * 46 + (h % 17);
    return `<path d="M0 ${y} H400" stroke="#cfd5e6" stroke-width="${i % 2 ? 4 : 8}"/>`;
  }).join("");
  const verticals = Array.from({ length: 4 }, (_, i) => {
    const x = 60 + i * 92 + (h % 23);
    return `<path d="M${x} 0 V240" stroke="#cfd5e6" stroke-width="${i % 2 ? 4 : 7}"/>`;
  }).join("");
  const px = 80 + (h % 240);
  const py = 60 + (h % 120);
  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240" role="img">
      <rect width="400" height="240" fill="#eef1f8"/>
      <rect x="20" y="130" width="120" height="90" fill="#dfe6d8"/>
      <rect x="250" y="20" width="130" height="70" fill="#dbe7f3"/>
      ${roads}${verticals}
      <g transform="translate(${px} ${py})">
        <path d="M0 0c-9 0-16 7-16 16 0 12 16 28 16 28s16-16 16-28c0-9-7-16-16-16z" fill="#5b5bd6"/>
        <circle cy="16" r="6" fill="#ffffff"/>
      </g>
      <text x="12" y="230" font-family="Segoe UI, system-ui, sans-serif" font-size="12" fill="#6b7280">${venue}</text>
    </svg>
  `);
}

/**
 * Decorative QR-style block rendered from a hashed code. It is a placeholder,
 * not a scannable QR code.
 */
export function qrPlaceholder(code, size = 21) {
  const cells = [];
  let h = hash(code);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      h = Math.imul(h ^ (x * 31 + y * 17), 16777619);
      if ((h >>> 8) % 2 === 0) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
    }
  }
  // Three finder squares, like a real QR code.
  const finder = (x, y) => `
    <rect x="${x}" y="${y}" width="7" height="7" fill="#000"/>
    <rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/>
    <rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#000"/>`;
  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="240" height="240"
      shape-rendering="crispEdges" role="img">
      <rect width="${size}" height="${size}" fill="#fff"/>
      <g fill="#111">${cells.join("")}</g>
      <rect x="0" y="0" width="9" height="9" fill="#fff"/>
      <rect x="${size - 9}" y="0" width="9" height="9" fill="#fff"/>
      <rect x="0" y="${size - 9}" width="9" height="9" fill="#fff"/>
      ${finder(0, 0)}${finder(size - 7, 0)}${finder(0, size - 7)}
    </svg>
  `);
}

/** Illustration used on the home page hero. */
export function heroArt() {
  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="720" height="520" viewBox="0 0 720 520" role="img">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5b5bd6"/>
          <stop offset="100%" stop-color="#ec4899"/>
        </linearGradient>
      </defs>
      <rect width="720" height="520" fill="url(#hg)"/>
      <circle cx="150" cy="120" r="90" fill="#fff" opacity="0.14"/>
      <circle cx="620" cy="420" r="130" fill="#fff" opacity="0.10"/>
      <g fill="#ffffff" opacity="0.95">
        <rect x="120" y="180" width="480" height="230" rx="22" opacity="0.16"/>
        <rect x="156" y="216" width="180" height="14" rx="7"/>
        <rect x="156" y="248" width="300" height="10" rx="5" opacity="0.7"/>
        <rect x="156" y="272" width="240" height="10" rx="5" opacity="0.7"/>
        <rect x="156" y="320" width="130" height="38" rx="19"/>
        <rect x="430" y="216" width="140" height="142" rx="14" opacity="0.35"/>
      </g>
    </svg>
  `);
}
