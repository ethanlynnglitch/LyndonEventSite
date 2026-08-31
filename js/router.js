/**
 * Minimal hash router.
 *
 * Routes are registered as patterns like "/events/:id". The matching handler
 * receives ({ params, query }) and is responsible for rendering into #main.
 */

const routes = [];
let notFoundHandler = () => {};

/** Register a route pattern. */
export function route(pattern, handler) {
  const segments = pattern.split("/").filter(Boolean);
  routes.push({ segments, handler });
}

export function setNotFound(handler) {
  notFoundHandler = handler;
}

/** Current path + query parsed out of location.hash. */
function currentLocation() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [path, search = ""] = raw.split("?");
  return { path, query: new URLSearchParams(search) };
}

function match(path) {
  const parts = path.split("/").filter(Boolean);
  for (const entry of routes) {
    if (entry.segments.length !== parts.length) continue;
    const params = {};
    const ok = entry.segments.every((segment, i) => {
      if (segment.startsWith(":")) {
        params[segment.slice(1)] = decodeURIComponent(parts[i]);
        return true;
      }
      return segment === parts[i];
    });
    if (ok) return { handler: entry.handler, params };
  }
  return null;
}

/** Resolve the current hash and invoke the matching handler. */
export function resolve() {
  const { path, query } = currentLocation();
  const found = match(path);
  const context = { params: found?.params ?? {}, query, path };

  document.querySelectorAll("[data-nav]").forEach((link) => {
    const isActive = link.dataset.nav === path || (link.dataset.nav !== "/" && path.startsWith(link.dataset.nav));
    link.toggleAttribute("aria-current", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  if (found) found.handler(context);
  else notFoundHandler(context);
}

/** Programmatic navigation. */
export function navigate(path) {
  window.location.hash = path.startsWith("#") ? path : `#${path}`;
}

/** Start listening for hash changes. */
export function startRouter() {
  window.addEventListener("hashchange", () => {
    resolve();
    window.scrollTo({ top: 0, behavior: "auto" });
  });
  if (!window.location.hash) window.location.hash = "#/";
  resolve();
}
