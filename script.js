(function () {
  'use strict';

  // --- Live Countdown Timer (starts from 03d : 12h : 45m : 28s) ---
  function initCountdown() {
    const daysEl = document.getElementById('count-days');
    const hoursEl = document.getElementById('count-hours');
    const minsEl = document.getElementById('count-mins');
    const secsEl = document.getElementById('count-secs');
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const initialDurationSeconds =
      3 * 86400 + 12 * 3600 + 45 * 60 + 28;
    const storageKey = 'talentx_crash_course_deadline';
    let deadline = Number(sessionStorage.getItem(storageKey));

    if (!deadline || deadline <= Date.now()) {
      deadline = Date.now() + initialDurationSeconds * 1000;
      sessionStorage.setItem(storageKey, String(deadline));
    }

    const pad = (n) => String(n).padStart(2, '0');

    function render() {
      const remaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      const days = Math.floor(remaining / 86400);
      const hours = Math.floor((remaining % 86400) / 3600);
      const mins = Math.floor((remaining % 3600) / 60);
      const secs = remaining % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(mins);
      secsEl.textContent = pad(secs);
    }

    render();
    setInterval(render, 1000);
  }

  // --- Mobile Navigation Toggle ---
  function initMobileNav() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.getElementById('main-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      const icon = toggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
      }
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        const icon = toggle.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }

  // --- Header Scroll Elevation & Active Nav Link Highlight ---
  function initScrollBehavior() {
    const header = document.querySelector('.site-header');
    const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    function onScroll() {
      const scrollY = window.scrollY;
      if (header) {
        header.classList.toggle('scrolled', scrollY > 12);
      }

      const offset = (header ? header.offsetHeight : 76) + 80;
      let activeId = '';

      for (const section of sections) {
        if (scrollY + offset >= section.offsetTop) {
          activeId = '#' + section.id;
        }
      }

      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === activeId);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --- Quick Contact Us -> WhatsApp Message ---
  function initWhatsAppForm() {
    const form = document.getElementById('whatsapp-contact-form');
    const feedback = document.getElementById('form-feedback');
    if (!form || !feedback) return;

    const WHATSAPP_NUMBER = '917231051234';

    function setFeedback(type, message) {
      feedback.className = 'form-feedback ' + type;
      feedback.textContent = message;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.name.value.trim();
      const rawPhone = form.phone.value.trim();
      const digitsOnly = rawPhone.replace(/\D/g, '');
      const course = form.course.value;
      const message = form.message.value.trim();

      if (!name) {
        setFeedback('error', 'Please enter your full name.');
        form.name.focus();
        return;
      }

      if (digitsOnly.length < 10) {
        setFeedback('error', 'Please enter a valid 10-digit phone number.');
        form.phone.focus();
        return;
      }

      if (!course) {
        setFeedback('error', 'Please select a class or program.');
        form.course.focus();
        return;
      }

      const lines = [
        'Hello Shree TalentX Institute, I would like to inquire about admissions.',
        '',
        'Name: ' + name,
        'Phone: ' + rawPhone,
        'Program: ' + course
      ];

      if (message) {
        lines.push('Query: ' + message);
      }

      const url =
        'https://wa.me/' +
        WHATSAPP_NUMBER +
        '?text=' +
        encodeURIComponent(lines.join('\n'));

      window.open(url, '_blank', 'noopener,noreferrer');
      setFeedback('success', 'Opening WhatsApp with your inquiry ready to send.');
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initMobileNav();
    initScrollBehavior();
    initWhatsAppForm();
  });
})();
