/**
 * Accessible modal dialog: focus is moved into the dialog, trapped while open,
 * and restored to the trigger on close. Escape and backdrop clicks dismiss.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let active = null;

function focusables(container) {
  return [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
}

function onKeydown(event) {
  if (!active) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeModal();
    return;
  }
  if (event.key !== "Tab") return;

  const items = focusables(active.dialog);
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Open a dialog.
 * @param {{title: string, body: string, labelledBy?: string}} options
 * @returns {HTMLElement} the dialog element, so callers can wire up their form
 */
export function openModal({ title, body }) {
  closeModal();

  const root = document.getElementById("modal-root");
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal__head">
        <h2 id="modal-title" class="mb-0">${title}</h2>
        <button class="modal__close" type="button" aria-label="Close dialog">&times;</button>
      </div>
      <div class="modal__body">${body}</div>
    </div>`;

  root.append(backdrop);
  document.body.style.overflow = "hidden";

  const dialog = backdrop.querySelector(".modal");
  active = { backdrop, dialog, trigger: document.activeElement };

  backdrop.addEventListener("mousedown", (event) => {
    if (event.target === backdrop) closeModal();
  });
  backdrop.querySelector(".modal__close").addEventListener("click", closeModal);
  document.addEventListener("keydown", onKeydown);

  const target = focusables(dialog).find((el) => !el.classList.contains("modal__close")) ?? dialog;
  target.focus();

  return dialog;
}

/** Replace the dialog contents in place (used for the confirmation step). */
export function setModalContent({ title, body }) {
  if (!active) return null;
  active.dialog.querySelector("#modal-title").textContent = title;
  active.dialog.querySelector(".modal__body").innerHTML = body;
  const target = focusables(active.dialog).find((el) => !el.classList.contains("modal__close"));
  if (target) target.focus();
  return active.dialog;
}

export function closeModal() {
  if (!active) return;
  document.removeEventListener("keydown", onKeydown);
  active.backdrop.remove();
  document.body.style.overflow = "";
  // The trigger can be replaced while the dialog is open (the view re-renders
  // after a successful registration), so fall back to the main landmark.
  const restoreTo =
    active.trigger instanceof HTMLElement && active.trigger.isConnected ? active.trigger : document.getElementById("main");
  restoreTo?.focus();
  active = null;
}
