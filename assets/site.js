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
  location.assign(path + location.search);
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

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = contactForm.querySelector('button');
  button.disabled = true;
  message.textContent = '';

  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      body: new URLSearchParams(new FormData(contactForm)),
    });
    if (!response.ok || (await response.json()).sent !== true) throw new Error('Contact request failed');
    contactForm.reset();
    message.textContent = contactForm.dataset.success;
  } catch {
    message.textContent = contactForm.dataset.error;
  } finally {
    button.disabled = false;
  }
});

const modelSwitch = document.querySelector('.model-switch');
if(modelSwitch){const models=document.querySelector('.layer-models');const buttons=[...modelSwitch.querySelectorAll('button')];const panels=[...models.querySelectorAll('.layer-panel')];function selectModel(model){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modelSelect===model)));panels.forEach(p=>p.classList.toggle('is-active',p.dataset.model===model));}buttons.forEach(b=>b.addEventListener('click',()=>selectModel(b.dataset.modelSelect)));selectModel('industry');models.classList.add('is-interactive');modelSwitch.hidden=false;}
