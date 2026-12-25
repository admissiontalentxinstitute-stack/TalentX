(function () {
  'use strict';

  const WHATSAPP_NUMBER = '917231051234';

  // --- Auto-open Popup Timing Configuration ---
  const POPUP_CONFIG = {
    initialDelayMs: 2000,          // 1st auto-open after 2s on load
    reopenDelaysMs: [5000, 15000], // 2nd auto-open: 5s after close; 3rd: 15s after close
    maxAutoOpens: 3,               // Max 3 auto-opens per session
    countKey: 'talentx_modal_auto_count',
    submittedKey: 'talentx_inquiry_submitted'
  };

  // --- Live Countdown Timer (starts from 03d : 12h : 45m : 28s) ---
  function initCountdown() {
    const daysEl = document.getElementById('count-days');
    const hoursEl = document.getElementById('count-hours');
    const minsEl = document.getElementById('count-mins');
    const secsEl = document.getElementById('count-secs');
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const initialDurationSeconds = 3 * 86400 + 12 * 3600 + 45 * 60 + 28;
    const storageKey = 'talentx_crash_course_deadline';
    let deadline = Number(sessionStorage.getItem(storageKey));

    if (!deadline || deadline <= Date.now()) {
      deadline = Date.now() + initialDurationSeconds * 1000;
      sessionStorage.setItem(storageKey, String(deadline));
    }

    const pad = (n) => String(n).padStart(2, '0');

    function render() {
      const remaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      daysEl.textContent = pad(Math.floor(remaining / 86400));
      hoursEl.textContent = pad(Math.floor((remaining % 86400) / 3600));
      minsEl.textContent = pad(Math.floor((remaining % 3600) / 60));
      secsEl.textContent = pad(remaining % 60);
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

  // --- Reusable Custom Branded Dropdown ---
  function initCustomSelects() {
    const selects = Array.from(document.querySelectorAll('[data-custom-select]'));
    if (!selects.length) return;

    function closeAll(except) {
      selects.forEach((el) => {
        if (el !== except) {
          el.classList.remove('open');
          const btn = el.querySelector('.custom-select-trigger');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    function resetSelect(el) {
      const hidden = el.querySelector('input[type="hidden"]');
      const valueEl = el.querySelector('.custom-select-value');
      if (hidden) hidden.value = '';
      if (valueEl) {
        valueEl.textContent = 'Select class or stream';
        valueEl.classList.add('placeholder');
      }
      el.querySelectorAll('[role="option"]').forEach((opt) => {
        opt.setAttribute('aria-selected', 'false');
        opt.classList.remove('selected');
      });
    }

    selects.forEach((el) => {
      const trigger = el.querySelector('.custom-select-trigger');
      const hidden = el.querySelector('input[type="hidden"]');
      const valueEl = el.querySelector('.custom-select-value');
      const options = Array.from(el.querySelectorAll('[role="option"]'));
      if (!trigger || !hidden || !valueEl) return;

      el._resetCustomSelect = () => resetSelect(el);

      function choose(opt) {
        const val = opt.getAttribute('data-value') || '';
        hidden.value = val;
        valueEl.textContent = val;
        valueEl.classList.remove('placeholder');
        options.forEach((o) => {
          const selected = o === opt;
          o.setAttribute('aria-selected', String(selected));
          o.classList.toggle('selected', selected);
        });
        el.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      }

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !el.classList.contains('open');
        closeAll(el);
        el.classList.toggle('open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) {
          const current = el.querySelector('[role="option"].selected') || options[0];
          if (current) current.focus();
        }
      });

      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          closeAll(el);
          el.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
          const target = e.key === 'ArrowDown' ? options[0] : options[options.length - 1];
          if (target) target.focus();
        } else if (e.key === 'Escape') {
          el.classList.remove('open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });

      options.forEach((opt, idx) => {
        opt.addEventListener('click', (e) => {
          e.stopPropagation();
          choose(opt);
        });

        opt.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            choose(opt);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const next = options[(idx + 1) % options.length];
            if (next) next.focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = options[(idx - 1 + options.length) % options.length];
            if (prev) prev.focus();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            el.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
            trigger.focus();
          }
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-custom-select]')) {
        closeAll(null);
      }
    });
  }

  // --- Shared WhatsApp Form Submission Helper ---
  function bindWhatsAppForm(formId, feedbackId, onSubmitted) {
    const form = document.getElementById(formId);
    const feedback = document.getElementById(feedbackId);
    if (!form || !feedback) return;

    function setFeedback(type, message) {
      feedback.className = 'form-feedback ' + type;
      feedback.textContent = message;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.name.value.trim();
      const rawPhone = form.phone.value.trim();
      const digitsOnly = rawPhone.replace(/\D/g, '');
      const course = form.course.value.trim();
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
        const trigger = form.querySelector('.custom-select-trigger');
        if (trigger) trigger.focus();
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
      sessionStorage.setItem(POPUP_CONFIG.submittedKey, '1');
      setFeedback('success', 'Opening WhatsApp with your inquiry ready to send.');
      form.reset();
      form.querySelectorAll('[data-custom-select]').forEach((el) => {
        if (typeof el._resetCustomSelect === 'function') el._resetCustomSelect();
      });

      if (typeof onSubmitted === 'function') {
        onSubmitted();
      }
    });
  }

  // --- Enrollment Modal Popup with Escalating Auto-Open (2s -> 5s -> 15s, max 3 times) ---
  function initEnrollModal() {
    const modal = document.getElementById('enroll-modal');
    if (!modal) return;

    const closeButtons = modal.querySelectorAll('[data-close-enroll-modal]');
    const openButtons = document.querySelectorAll('[data-open-enroll-modal]');
    const nameInput = modal.querySelector('#modal-name');
    const inlineForm = document.getElementById('whatsapp-contact-form');
    let autoTimer = null;
    let lastFocused = null;

    function getAutoCount() {
      return Number(sessionStorage.getItem(POPUP_CONFIG.countKey) || '0');
    }

    function setAutoCount(n) {
      sessionStorage.setItem(POPUP_CONFIG.countKey, String(n));
    }

    function isSubmitted() {
      return sessionStorage.getItem(POPUP_CONFIG.submittedKey) === '1';
    }

    function isOpen() {
      return !modal.hidden;
    }

    function clearAutoTimer() {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function scheduleAutoOpen(delayMs) {
      clearAutoTimer();
      if (isSubmitted() || getAutoCount() >= POPUP_CONFIG.maxAutoOpens) return;

      autoTimer = setTimeout(() => {
        if (isSubmitted() || getAutoCount() >= POPUP_CONFIG.maxAutoOpens || isOpen()) return;
        // If user is actively typing in the inline contact form, wait 5s and retry
        if (inlineForm && inlineForm.contains(document.activeElement)) {
          scheduleAutoOpen(5000);
          return;
        }
        setAutoCount(getAutoCount() + 1);
        openModal(true);
      }, delayMs);
    }

    function openModal(isAuto) {
      clearAutoTimer();
      if (isOpen()) return;
      lastFocused = document.activeElement;
      modal.hidden = false;
      requestAnimationFrame(() => modal.classList.add('is-visible'));
      document.body.classList.add('modal-open');
      if (!isAuto && nameInput) {
        setTimeout(() => nameInput.focus(), 120);
      }
    }

    function closeModal() {
      if (!isOpen()) return;
      // Close any open dropdown inside the modal
      modal.querySelectorAll('[data-custom-select].open').forEach((s) => {
        s.classList.remove('open');
        const b = s.querySelector('.custom-select-trigger');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      modal.classList.remove('is-visible');
      document.body.classList.remove('modal-open');
      setTimeout(() => {
        modal.hidden = true;
      }, 220);

      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }

      // Schedule next escalating auto-open if under max limit and not submitted
      const count = getAutoCount();
      if (!isSubmitted() && count > 0 && count < POPUP_CONFIG.maxAutoOpens) {
        const nextDelay = POPUP_CONFIG.reopenDelaysMs[count - 1] || 15000;
        scheduleAutoOpen(nextDelay);
      }
    }

    openButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(false);
      });
    });

    closeButtons.forEach((btn) => btn.addEventListener('click', closeModal));

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        // Let open custom dropdown handle Escape first
        if (modal.querySelector('[data-custom-select].open')) return;
        closeModal();
      }
    });

    // Expose submit hook for both forms
    window._talentxStopModalAuto = () => {
      clearAutoTimer();
    };

    bindWhatsAppForm('enroll-modal-form', 'modal-form-feedback', () => {
      clearAutoTimer();
      setTimeout(closeModal, 1200);
    });

    // Start 1st auto-open timer
    if (!isSubmitted() && getAutoCount() < POPUP_CONFIG.maxAutoOpens) {
      scheduleAutoOpen(POPUP_CONFIG.initialDelayMs);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initMobileNav();
    initScrollBehavior();
    initCustomSelects();
    bindWhatsAppForm('whatsapp-contact-form', 'form-feedback', () => {
      if (typeof window._talentxStopModalAuto === 'function') {
        window._talentxStopModalAuto();
      }
    });
    initEnrollModal();
  });
})();
