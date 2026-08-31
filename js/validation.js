/**
 * Inline form validation.
 *
 * `validateForm` runs a map of field-name -> validator functions against a
 * form, writes messages into the matching `.error-text` slot, marks the field
 * invalid for styling and screen readers, and focuses the first problem.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const rules = {
  required:
    (message = "This field is required.") =>
    (value) =>
      String(value).trim() ? "" : message,

  minLength:
    (min, message) =>
    (value) =>
      String(value).trim().length >= min ? "" : message ?? `Use at least ${min} characters.`,

  email:
    (message = "Enter a valid email address.") =>
    (value) =>
      EMAIL_RE.test(String(value).trim()) ? "" : message,

  min:
    (min, message) =>
    (value) =>
      Number(value) >= min ? "" : message ?? `Enter a number of ${min} or more.`,

  max:
    (max, message) =>
    (value) =>
      Number(value) <= max ? "" : message ?? `Enter a number of ${max} or less.`,

  futureDate:
    (message = "Choose a date in the future.") =>
    (value) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return new Date(`${value}T00:00`) >= today ? "" : message;
    },
};

function setFieldError(form, name, message) {
  const input = form.elements[name];
  if (!input) return;
  const wrapper = input.closest(".field");
  const slot = wrapper?.querySelector(".error-text");
  if (slot) slot.textContent = message;
  if (wrapper) wrapper.dataset.invalid = message ? "true" : "false";
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (slot?.id) input.setAttribute("aria-describedby", slot.id);
}

/** Clear every error message in the form. */
export function clearErrors(form) {
  form.querySelectorAll(".error-text").forEach((slot) => {
    slot.textContent = "";
  });
  form.querySelectorAll(".field").forEach((wrapper) => {
    wrapper.dataset.invalid = "false";
  });
}

/**
 * @param {HTMLFormElement} form
 * @param {Record<string, Array<(value: string, data: object) => string>>} schema
 * @returns {{valid: boolean, data: Record<string, string>}}
 */
export function validateForm(form, schema) {
  const data = Object.fromEntries(new FormData(form).entries());
  let firstInvalid = null;

  for (const [name, validators] of Object.entries(schema)) {
    const value = data[name] ?? "";
    let message = "";
    for (const validate of validators) {
      message = validate(value, data);
      if (message) break;
    }
    setFieldError(form, name, message);
    if (message && !firstInvalid) firstInvalid = form.elements[name];
  }

  if (firstInvalid) firstInvalid.focus();
  return { valid: !firstInvalid, data };
}

/** Re-validate a single field on blur/input once it has been touched. */
export function attachLiveValidation(form, schema) {
  form.addEventListener(
    "blur",
    (event) => {
      const name = event.target?.name;
      if (!name || !schema[name]) return;
      const data = Object.fromEntries(new FormData(form).entries());
      let message = "";
      for (const validate of schema[name]) {
        message = validate(data[name] ?? "", data);
        if (message) break;
      }
      setFieldError(form, name, message);
    },
    true,
  );
}
