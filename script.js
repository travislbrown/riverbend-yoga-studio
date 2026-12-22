"use strict";

// Class descriptions and form fields are organized in separate arrays.
const classes = [
  {
    name: "Gentle yoga",
    description: "A slower practice with simple poses and breathing. A welcoming option for beginners and anyone seeking a quieter pace."
  },
  {
    name: "Vinyasa yoga",
    description: "Flowing movement connected to breathing for students who enjoy a more active practice."
  },
  {
    name: "Restorative yoga",
    description: "Supported poses, a relaxed pace, and time to rest between movements."
  },
  {
    name: "Private session",
    description: "One-on-one instruction with time to ask questions and explore modifications."
  }
];
const formFieldIds = ["name", "email", "phone", "contact", "interest", "experience", "message"];
const storageKey = "riverbend.preferredClass";

function findClass(name) {
  return classes.find(item => item.name === name);
}

// Only the class preference is stored; contact details are never saved.
function loadPreference() {
  try {
    const value = localStorage.getItem(storageKey);
    return findClass(value) ? value : "";
  } catch (error) {
    return "";
  }
}

function savePreference(name) {
  try {
    localStorage.setItem(storageKey, name);
    return true;
  } catch (error) {
    return false;
  }
}

function clearPreference() {
  try {
    localStorage.removeItem(storageKey);
    return true;
  } catch (error) {
    return false;
  }
}

function initializePreference() {
  const panel = document.getElementById("class-preference");
  if (!panel) return;

  const select = document.getElementById("preferred-class");
  const save = document.getElementById("save-preference");
  const clear = document.getElementById("clear-preference");
  const title = document.getElementById("preference-title");
  const description = document.getElementById("preference-description");
  const link = document.getElementById("preference-link");
  const status = document.getElementById("preference-status");
  let savedClass = loadPreference();

  function updateClassDetails() {
    const selected = findClass(select.value);
    title.textContent = selected ? selected.name : "Find a class that fits you";
    description.textContent = selected ? selected.description :
      "Choose a class above to learn more about its pace and purpose.";
    save.disabled = !selected || select.value === savedClass;
    clear.disabled = !savedClass;
    link.hidden = !savedClass || select.value !== savedClass;
  }

  select.value = savedClass;
  updateClassDetails();
  if (savedClass) status.textContent = "Saved preference restored: " + savedClass + ".";
  panel.hidden = false;

  select.addEventListener("change", () => {
    updateClassDetails();
    status.textContent = select.value && select.value !== savedClass ?
      "Save your choice to use it on the Events page." :
      savedClass ? "Saved preference: " + savedClass + "." : "";
  });

  save.addEventListener("click", () => {
    if (!findClass(select.value)) return;
    if (savePreference(select.value)) {
      savedClass = select.value;
      status.textContent = "Preference saved: " + savedClass + ". Your choice is ready on the Events page.";
    } else {
      status.textContent = "Your browser could not save the preference. You can still choose a class on the Events page.";
    }
    updateClassDetails();
  });

  clear.addEventListener("click", () => {
    if (clearPreference()) {
      savedClass = "";
      select.value = "";
      status.textContent = "Saved preference cleared.";
      updateClassDetails();
    } else {
      status.textContent = "Your browser could not clear the saved preference.";
    }
  });
}

// Each validator returns a specific message, or an empty string if valid.
const validators = {
  name: field => field.value.trim().length < 2 ? "Enter your full name (at least 2 characters)." : "",
  email: field => !field.value.trim() ? "Enter your email address." :
    field.validity.typeMismatch ? "Enter a valid email address, such as name@example.com." : "",
  phone: (field, form) => {
    if (!field.value.trim()) {
      return form.elements.contact.value === "phone" ? "Enter a phone number for your preferred contact method." : "";
    }
    const digits = field.value.replace(/\D/g, "");
    return !/^[+\d()\s.-]+$/.test(field.value) || digits.length < 7 || digits.length > 15 ?
      "Enter a valid phone number with 7 to 15 digits." : "";
  },
  contact: field => !field.value ? "Choose your preferred contact method." : "",
  interest: field => !field.value ? "Choose a class or workshop." : "",
  experience: field => !field.value ? "Choose your experience level." : "",
  message: field => field.value.length > 500 ? "Keep your message to 500 characters or fewer." : ""
};

function setFieldError(field, message) {
  const errorId = field.id + "-error";
  let error = document.getElementById(errorId);
  if (!error) {
    error = document.createElement("span");
    error.id = errorId;
    error.className = "field-error";
    error.setAttribute("aria-live", "polite");
    field.insertAdjacentElement("afterend", error);
    const descriptions = field.getAttribute("aria-describedby");
    field.setAttribute("aria-describedby", descriptions ? descriptions + " " + errorId : errorId);
  }
  error.textContent = message ? "Error: " + message : "";
  error.hidden = !message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}

function validateField(field, form) {
  const message = validators[field.id](field, form);
  setFieldError(field, message);
  return !message;
}

function initializeForm() {
  const form = document.getElementById("interest-form");
  if (!form) return;

  const status = document.getElementById("form-status");
  const interest = form.elements.interest;
  const note = document.getElementById("saved-class-note");
  const savedClass = loadPreference();

  if (savedClass && Array.from(interest.options).some(option => option.value === savedClass)) {
    interest.value = savedClass;
    note.textContent = "Pre-filled from your saved class preference: " + savedClass + ". You may change this choice.";
    note.hidden = false;
  }

  // Keep HTML attributes for browser support; use custom near-field feedback
  // when JavaScript is available instead of the browser's validation popups.
  form.noValidate = true;
  const fields = formFieldIds.map(id => document.getElementById(id));
  let attempted = false;

  fields.forEach(field => {
    function checkEditedField() {
      if (attempted) {
        validateField(field, form);
        if (field.id === "contact") validateField(form.elements.phone, form);
      }
      if (field.id === "interest" && savedClass) note.hidden = interest.value !== savedClass;
      if (status.textContent) status.textContent = "";
    }
    field.addEventListener("input", checkEditedField);
    field.addEventListener("change", checkEditedField);
  });

  form.addEventListener("submit", event => {
    // This is a static prototype; no personal details are sent to a server.
    event.preventDefault();
    attempted = true;
    const invalidFields = fields.filter(field => !validateField(field, form));
    if (invalidFields.length) {
      status.textContent = "Please correct the highlighted fields and try again. Your entries have been kept.";
      invalidFields[0].focus();
      return;
    }
    status.textContent = "Your form is complete! You selected " + interest.value +
      ". This is a prototype: no request was sent and no reservation was confirmed.";
  });
}

initializePreference();
initializeForm();
