/**
 * DRA. CYNTHIA GONZÁLEZ — Medicina Estética
 * main.js — Navigation, Interactions & Animations
 */

'use strict';

// -----------------------------------------------------------
// 1. CONSTANTS
// -----------------------------------------------------------
const PAGES = ['inicio', 'servicios', 'sobre-mi', 'turnos', 'contacto'];
const NAV_LINKS_SELECTOR = '[data-page]';
const PAGE_SELECTOR = '.page';

// -----------------------------------------------------------
// 2. SPA NAVIGATION
// -----------------------------------------------------------
class Router {
  constructor() {
    this.currentPage = 'inicio';
    this.init();
  }

  init() {
    // Handle all nav links
    document.querySelectorAll(NAV_LINKS_SELECTOR).forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.dataset.page;
        if (target) this.navigate(target);
      });
    });

    // Handle browser back/forward
    window.addEventListener('popstate', (e) => {
      const page = e.state?.page || 'inicio';
      this.showPage(page, false);
    });

    // Initial load from URL hash or default
    const hash = window.location.hash.replace('#', '') || 'inicio';
    const page = PAGES.includes(hash) ? hash : 'inicio';
    this.showPage(page, false);

    // "Agendar Cita" CTA buttons
    document.querySelectorAll('[data-cta="turnos"]').forEach(btn => {
      btn.addEventListener('click', () => this.navigate('turnos'));
    });
  }

  navigate(page) {
    if (page === this.currentPage) return;
    this.showPage(page, true);
    window.history.pushState({ page }, '', `#${page}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showPage(page, pushState = true) {
    if (!PAGES.includes(page)) page = 'inicio';
    this.currentPage = page;

    // Show/hide pages
    document.querySelectorAll(PAGE_SELECTOR).forEach(el => {
      el.classList.toggle('active', el.dataset.pageId === page);
    });

    // Update nav link active states
    document.querySelectorAll(NAV_LINKS_SELECTOR).forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });

    // Close mobile menu
    mobileMenu.close();

    // Trigger scroll reveal on new page
    setTimeout(() => ScrollReveal.observe(), 100);
  }
}

// -----------------------------------------------------------
// 3. MOBILE MENU
// -----------------------------------------------------------
class MobileMenu {
  constructor() {
    this.hamburger = document.getElementById('hamburger');
    this.menu = document.getElementById('mobile-menu');
    this.isOpen = false;
    this.init();
  }

  init() {
    if (!this.hamburger || !this.menu) return;

    this.hamburger.addEventListener('click', () => {
      this.isOpen ? this.close() : this.open();
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (this.isOpen &&
          !this.menu.contains(e.target) &&
          !this.hamburger.contains(e.target)) {
        this.close();
      }
    });
  }

  open() {
    this.isOpen = true;
    this.hamburger.classList.add('open');
    this.menu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.isOpen = false;
    this.hamburger.classList.remove('open');
    this.menu.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// -----------------------------------------------------------
// 4. STICKY NAV SHADOW ON SCROLL
// -----------------------------------------------------------
class NavScroll {
  constructor() {
    this.nav = document.querySelector('.nav');
    this.init();
  }

  init() {
    if (!this.nav) return;
    window.addEventListener('scroll', () => {
      this.nav.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }
}

// -----------------------------------------------------------
// 5. SCROLL REVEAL ANIMATIONS
// -----------------------------------------------------------
class ScrollReveal {
  static observer = null;

  static init() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            this.observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    this.observe();
  }

  static observe() {
    document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
      this.observer.observe(el);
    });
  }
}

// -----------------------------------------------------------
// 6. FORM HANDLING
// -----------------------------------------------------------
class FormHandler {
  constructor(formId, successId) {
    this.form = document.getElementById(formId);
    this.successEl = document.getElementById(successId);
    if (this.form) this.init();
  }

  init() {
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.validate()) this.handleSubmit();
    });
  }

  validate() {
    let valid = true;
    const required = this.form.querySelectorAll('[required]');

    required.forEach(field => {
      const isBlank = !field.value.trim();
      field.style.borderBottomColor = isBlank
        ? 'var(--color-error)'
        : 'var(--color-outline-variant)';

      if (field.type === 'checkbox' && !field.checked) {
        field.style.outline = '1px solid var(--color-error)';
        valid = false;
      } else if (isBlank) {
        valid = false;
      }
    });

    // Email validation
    const emailField = this.form.querySelector('[type="email"]');
    if (emailField && emailField.value) {
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value);
      emailField.style.borderBottomColor = emailValid
        ? 'var(--color-outline-variant)'
        : 'var(--color-error)';
      if (!emailValid) valid = false;
    }

    return valid;
  }

  handleSubmit() {
    const btn = this.form.querySelector('button[type="submit"]');
    if (btn) {
      btn.textContent = 'Enviando...';
      btn.disabled = true;
    }

    // Simulate API call
    setTimeout(() => {
      this.form.style.display = 'none';
      if (this.successEl) this.successEl.classList.add('visible');
    }, 1200);
  }
}

// -----------------------------------------------------------
// 7. INPUT FIELD ANIMATIONS
// -----------------------------------------------------------
function initInputAnimations() {
  document.querySelectorAll('input, select, textarea').forEach(input => {
    input.addEventListener('focus', () => {
      const label = input.closest('.form-group')?.querySelector('label');
      if (label) label.style.color = 'var(--color-primary)';
    });

    input.addEventListener('blur', () => {
      const label = input.closest('.form-group')?.querySelector('label');
      if (label) label.style.color = '';
    });
  });
}

// -----------------------------------------------------------
// 8. HERO IMAGE PARALLAX (subtle)
// -----------------------------------------------------------
function initParallax() {
  const heroImg = document.querySelector('.hero__img-wrap img');
  if (!heroImg) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < 800) {
      heroImg.style.transform = `translateY(${scrolled * 0.06}px)`;
    }
  }, { passive: true });
}

// -----------------------------------------------------------
// 9. CARD HOVER TILT (services page)
// -----------------------------------------------------------
function initCardTilt() {
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 4;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
      card.style.transform = `perspective(800px) rotateX(${-y}deg) rotateY(${x}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });
  });
}

// -----------------------------------------------------------
// 10. CALENDAR WIDGET (Appointment page)
// -----------------------------------------------------------
class CalendarWidget {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.today = new Date();
    this.currentMonth = this.today.getMonth();
    this.currentYear = this.today.getFullYear();
    this.selectedDate = null;
    this.selectedTime = null;

    // Unavailable days (weekends + some random blocked)
    this.unavailable = new Set();
    this.generateUnavailable();
    this.render();
  }

  generateUnavailable() {
    // Mark weekends as unavailable
    const year = this.currentYear;
    const month = this.currentMonth;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const day = new Date(year, month, d).getDay();
      if (day === 0 || day === 6) this.unavailable.add(d);
    }
    // A few random unavailable days
    [3, 10, 17, 24].forEach(d => this.unavailable.add(d));
  }

  render() {
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                        'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const dayNames = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];

    let html = `
      <div class="calendar">
        <div class="calendar__header">
          <button class="calendar__nav" id="cal-prev">‹</button>
          <span class="calendar__month">${monthNames[this.currentMonth]} ${this.currentYear}</span>
          <button class="calendar__nav" id="cal-next">›</button>
        </div>
        <div class="calendar__grid">
          ${dayNames.map(d => `<div class="calendar__day-name">${d}</div>`).join('')}
          ${Array(firstDay).fill('<div></div>').join('')}
          ${Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const isUnavail = this.unavailable.has(day);
            const isPast = new Date(this.currentYear, this.currentMonth, day) < this.today && 
                          !(new Date(this.currentYear, this.currentMonth, day).toDateString() === this.today.toDateString());
            const isSelected = this.selectedDate === day;
            const isToday = new Date(this.currentYear, this.currentMonth, day).toDateString() === this.today.toDateString();

            let cls = 'calendar__day';
            if (isUnavail || isPast) cls += ' calendar__day--unavail';
            else if (isSelected) cls += ' calendar__day--selected';
            else cls += ' calendar__day--available';
            if (isToday) cls += ' calendar__day--today';

            return `<div class="${cls}" data-day="${day}">${day}</div>`;
          }).join('')}
        </div>
        ${this.selectedDate ? this.renderTimeSlots() : ''}
      </div>
    `;

    this.container.innerHTML = html;
    this.bindEvents();
  }

  renderTimeSlots() {
    const slots = ['09:00','09:30','10:00','10:30','11:00','11:30',
                   '14:00','14:30','15:00','15:30','16:00','16:30','17:00'];
    // Randomly mark some as taken
    const taken = new Set([0, 2, 5, 8, 11]);

    return `
      <div class="calendar__times">
        <p class="calendar__times-title">Horarios disponibles</p>
        <div class="calendar__times-grid">
          ${slots.map((slot, i) => {
            const isTaken = taken.has(i);
            const isSelected = this.selectedTime === slot;
            let cls = 'calendar__slot';
            if (isTaken) cls += ' calendar__slot--taken';
            else if (isSelected) cls += ' calendar__slot--selected';
            else cls += ' calendar__slot--free';
            return `<button class="${cls}" data-time="${slot}" ${isTaken ? 'disabled' : ''}>${slot}</button>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  bindEvents() {
    // Day selection
    this.container.querySelectorAll('.calendar__day--available').forEach(el => {
      el.addEventListener('click', () => {
        this.selectedDate = parseInt(el.dataset.day);
        this.selectedTime = null;
        this.render();

        // Update hidden form fields
        const dateInput = document.getElementById('appt-date');
        if (dateInput) {
          dateInput.value = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2,'0')}-${String(this.selectedDate).padStart(2,'0')}`;
        }
      });
    });

    // Time slot selection
    this.container.querySelectorAll('.calendar__slot--free').forEach(el => {
      el.addEventListener('click', () => {
        this.selectedTime = el.dataset.time;
        this.render();

        const timeInput = document.getElementById('appt-time');
        if (timeInput) timeInput.value = this.selectedTime;
      });
    });

    // Navigation
    document.getElementById('cal-prev')?.addEventListener('click', () => {
      if (this.currentMonth === 0) { this.currentMonth = 11; this.currentYear--; }
      else this.currentMonth--;
      this.unavailable.clear();
      this.generateUnavailable();
      this.selectedDate = null;
      this.selectedTime = null;
      this.render();
    });

    document.getElementById('cal-next')?.addEventListener('click', () => {
      if (this.currentMonth === 11) { this.currentMonth = 0; this.currentYear++; }
      else this.currentMonth++;
      this.unavailable.clear();
      this.generateUnavailable();
      this.selectedDate = null;
      this.selectedTime = null;
      this.render();
    });
  }
}

// -----------------------------------------------------------
// 11. INITIALIZE EVERYTHING
// -----------------------------------------------------------
let mobileMenu;
let router;

document.addEventListener('DOMContentLoaded', () => {
  // Core systems
  router = new Router();
  mobileMenu = new MobileMenu();
  new NavScroll();

  // Visual enhancements
  ScrollReveal.init();
  initParallax();
  initCardTilt();
  initInputAnimations();

  // Calendar widget
  new CalendarWidget('calendar-widget');

  // Form handlers
  new FormHandler('appointment-form', 'appointment-success');
  new FormHandler('contact-form', 'contact-success');

  // Add reveal class to key elements
  addRevealClasses();
});

function addRevealClasses() {
  const selectors = [
    '.featured__card',
    '.service-card',
    '.about-trayectoria__item',
    '.about-filosofia__pillar',
    '.philosophy__content',
    '.appointment-info-card',
    '.appointment-features__item',
    '.contact-info__item',
  ];

  selectors.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add('reveal');
      if (i === 1) el.classList.add('delay-1');
      if (i === 2) el.classList.add('delay-2');
      if (i === 3) el.classList.add('delay-3');
    });
  });
}
