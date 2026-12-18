import en from '../locales/en.js';
import cs from '../locales/cs.js';

const DICTIONARIES = { en, cs };
const STORAGE_KEY = 'esl.lang.v1';

export class I18n {
  constructor() {
    this.lang = 'en';
    this.listeners = new Set();
  }

  init() {
    let stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    this.lang = stored === 'cs' || stored === 'en' ? stored : 'en';
    this.apply();
    return this.lang;
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  setLang(lang) {
    if (!DICTIONARIES[lang] || lang === this.lang) return;
    this.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage may be unavailable; switching still works for this session */
    }
    this.apply();
    this.listeners.forEach((listener) => listener(lang));
  }

  t(key, vars = null) {
    const dictionary = DICTIONARIES[this.lang] ?? DICTIONARIES.en;
    let text = dictionary[key] ?? DICTIONARIES.en[key] ?? key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  }

  has(key) {
    return Boolean((DICTIONARIES[this.lang] ?? {})[key] ?? DICTIONARIES.en[key]);
  }

  localize(value) {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[this.lang] ?? value.en ?? '';
  }

  apply(root = document) {
    const attributes = [
      ['data-i18n', 'textContent', false],
      ['data-i18n-html', 'innerHTML', false],
      ['data-i18n-placeholder', 'placeholder', true],
      ['data-i18n-title', 'title', true],
      ['data-i18n-aria-label', 'aria-label', true],
    ];
    for (const [selector, property, isAttribute] of attributes) {
      root.querySelectorAll(`[${selector}]`).forEach((element) => {
        const key = element.getAttribute(selector);
        if (!key) return;
        const value = this.t(key);
        if (isAttribute) element.setAttribute(property, value);
        else element[property] = value;
      });
    }
    document.documentElement.lang = this.lang === 'cs' ? 'cs' : 'en';
    document.querySelectorAll('[data-lang-option]').forEach((element) => {
      const active = element.getAttribute('data-lang-option') === this.lang;
      element.classList.toggle('is-active', active);
      element.setAttribute('aria-pressed', String(active));
    });
    const switchButton = document.getElementById('lang-switch');
    if (switchButton) {
      switchButton.setAttribute('aria-label', this.lang === 'cs' ? 'Přepnout jazyk' : 'Switch language');
      switchButton.title = this.lang === 'cs' ? 'Přepnout jazyk' : 'Switch language';
    }
  }
}

export const i18n = new I18n();
