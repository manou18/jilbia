// ===== جيل بيا — السلوك =====

// رقم واتساب بالصيغة الدولية بلا + ولا مسافات (غيّره إلى رقمك)
const WHATSAPP_NUMBER = '213779892839';
const LANGS = { ar: { dir: 'rtl' }, fr: { dir: 'ltr' }, en: { dir: 'ltr' } };

// ----- اللغات -----
// احفظ النص العربي الأصلي من الصفحة ليرجع عند اختيار العربية
const arText = {};
document.querySelectorAll('[data-i18n]').forEach((el) => {
  arText[el.dataset.i18n] = el.innerHTML;
});
I18N.ar = Object.assign({}, arText, I18N.ar);

let currentLang = 'ar';

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ar[key] || '';
}

function setLang(lang) {
  if (!LANGS[lang]) lang = 'ar';
  currentLang = lang;
  const html = document.documentElement;
  html.lang = lang;
  html.dir = LANGS[lang].dir;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = t(el.dataset.i18n);
    if (value) el.innerHTML = value;
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => { el.alt = t(el.dataset.i18nAlt); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });

  document.title = t('_title');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', t('_desc'));

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });

  // أعد كتابة رسائل الاستمارة بلغة جديدة
  statusEl.textContent = '';
  form.querySelectorAll('.error').forEach((e) => { e.textContent = ''; });
  form.querySelectorAll('input').forEach((i) => i.setAttribute('aria-invalid', 'false'));

  document.getElementById('waFloat').href =
    'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(t('wa_hello'));

  try { localStorage.setItem('jilbia-lang', lang); } catch (e) { /* التخزين غير متاح */ }
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => setLang(btn.dataset.lang));
});

// ----- قائمة الهاتف -----
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  mainNav.classList.toggle('open', open);
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});
mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

// ----- استمارة التسجيل -----
const form = document.getElementById('regForm');
const statusEl = document.getElementById('formStatus');

function showError(id, message) {
  const input = document.getElementById(id);
  const error = form.querySelector('.error[data-for="' + id + '"]');
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  error.textContent = message || '';
}

// يقبل أرقامًا جزائرية مثل 0779892839 أو +213779892839
function isValidPhone(value) {
  const digits = value.replace(/[\s.\-()]/g, '');
  return /^(\+213|00213|0)[567]\d{8}$/.test(digits);
}

function validate() {
  const name = form.elements.name.value.trim();
  const phone = form.elements.phone.value.trim();
  let ok = true;

  if (name.length < 3) { showError('f-name', t('err_name')); ok = false; }
  else { showError('f-name', ''); }

  if (!isValidPhone(phone)) { showError('f-phone', t('err_phone')); ok = false; }
  else { showError('f-phone', ''); }
  return ok;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  statusEl.textContent = '';
  if (!validate()) return;

  const data = new FormData(form);
  const type = data.get('type');
  const lines = [
    t('msg_title'),
    t('msg_type') + ': ' + t('type_' + type),
    t('msg_name') + ': ' + data.get('name').trim(),
    t('msg_phone') + ': ' + data.get('phone').trim(),
  ];
  if (type === 'child') lines.push(t('msg_age') + ': ' + t('age_' + data.get('age')));
  const note = (data.get('note') || '').trim();
  if (note) lines.push(t('msg_note') + ': ' + note);

  const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
  window.open(url, '_blank', 'noopener');
  statusEl.textContent = t('ok_status');
  form.reset();
  document.getElementById('ageField').hidden = false;
});

// أظهر فئة العمر للأطفال فقط
const typeSelect = document.getElementById('f-type');
const ageField = document.getElementById('ageField');
typeSelect.addEventListener('change', () => {
  ageField.hidden = typeSelect.value !== 'child';
});

['f-name', 'f-phone'].forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    if (document.getElementById(id).getAttribute('aria-invalid') === 'true') validate();
  });
});

// ----- ابدأ باللغة المحفوظة أو لغة المتصفح -----
(function init() {
  let lang = 'ar';
  try { lang = localStorage.getItem('jilbia-lang') || ''; } catch (e) { lang = ''; }
  if (!LANGS[lang]) lang = 'ar'; // العربية هي الافتراضية دائماً
  setLang(lang);
})();

// ----- يفتح الموقع دائماً من الأعلى -----
(function startAtTop() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  try { localStorage.removeItem('jilbia-pos'); } catch (e) { /* تجاهل */ }
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  window.addEventListener('load', () => window.scrollTo(0, 0));
})();
