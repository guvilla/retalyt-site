const languagePicker = document.getElementById('language');
const currentLanguage = languagePicker.value;
const preferenceKey = 'retalyt-language';
const languagePaths = new Set(Array.from(languagePicker.options, option => option.value));

if (location.pathname === '/') {
  try {
    const preferredPath = localStorage.getItem(preferenceKey);
    if (languagePaths.has(preferredPath) && preferredPath !== '/') {
      location.replace(preferredPath + location.search + location.hash);
    }
  } catch {
    // Navigation still works if storage is unavailable.
  }
}

languagePicker.addEventListener('change', () => {
  const path = languagePicker.value;
  try {
    localStorage.setItem(preferenceKey, path);
  } catch {
    // The selected URL remains usable if storage is unavailable.
  }
  location.assign(path + location.search + location.hash);
});

window.addEventListener('pageshow', () => {
  languagePicker.value = currentLanguage;
});

const contactForm = document.getElementById('contact-form');
const message = document.getElementById('msg');
contactForm.querySelector('button').disabled = false;

contactForm.addEventListener('invalid', (event) => {
  const field = event.target;
  const { valueMissing, typeMismatch } = field.validity;
  if (valueMissing) field.setCustomValidity(contactForm.dataset.required);
  if (typeMismatch) field.setCustomValidity(contactForm.dataset.email);
}, true);

contactForm.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
  message.textContent = '';
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  message.textContent = contactForm.dataset.success;
});
