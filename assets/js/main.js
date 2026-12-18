/* Ink & Gold – hovedskript. Siden fungerer uten dette; skriptet legger på bevegelse, 3D og skjema. */
(() => {
  'use strict';

  // E-postadressen som brukes hvis Formspree-ID mangler. Bytt ut plassholderen.
  const FALLBACK_EMAIL = '[E-POST]';

  const scriptUrl = document.currentScript && document.currentScript.src;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;

  /* ---------- Header ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Bevegelse (Lenis + GSAP) ---------- */
  function initMotion() {
    if (reduceMotion.matches || !window.gsap || !window.ScrollTrigger) return;
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    root.classList.add('motion');

    if (window.Lenis) {
      const lenis = new window.Lenis({ lerp: 0.11, anchors: { offset: -64 } });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Toppen: pionen «tatoveres» frem som en nålestrek
    const paths = document.querySelectorAll('.hero-art .draw path');
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    tl.from('.hero-text > *', { opacity: 0, y: 24, duration: 0.9, stagger: 0.08, ease: 'power3.out' })
      .to(paths, { strokeDashoffset: 0, duration: 2.2, stagger: 0.07 }, 0.2)
      .from('.hero-art .dots circle', { opacity: 0, duration: 0.6, stagger: 0.05 }, '-=0.8')
      .from('.hero-facts', { opacity: 0, duration: 0.8 }, '-=1.2');

    // Pionen glir rolig oppover når man scroller
    gsap.to('.hero-art', {
      yPercent: -8, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    // Prosesslinjen trekkes i takt med scrollingen
    const line = document.querySelector('.process-line path');
    if (line) {
      gsap.fromTo(line, { strokeDasharray: 1000, strokeDashoffset: 1000 }, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: '.process-body', start: 'top 70%', end: 'bottom 70%', scrub: 0.6 }
      });
    }

    // Overskrifter og hovedblokker kommer mykt inn, én gang
    const targets = document.querySelectorAll('.section-head, .tryon-intro, .service-list li, .steps li, .about-text, .review, .price-table, .contact-info, .booking-form');
    targets.forEach((el) => el.classList.add('reveal'));
    ScrollTrigger.batch('.reveal', {
      start: 'top 88%', once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: true })
    });
  }

  /* ---------- 3D-prøving (lastes først når seksjonen nærmer seg) ---------- */
  function initTryon() {
    const stage = document.querySelector('.tryon-stage');
    if (!stage || !scriptUrl) return;
    const load = () => {
      import(new URL('./tryon.js', scriptUrl).href)
        .then((m) => m.init({ reduceMotion: reduceMotion.matches }))
        .catch((err) => {
          console.warn('3D-visningen kunne ikke lastes', err);
          stage.querySelector('.tryon-error').hidden = false;
        });
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
      }, { rootMargin: '600px 0px' });
      io.observe(stage);
    } else {
      load();
    }
  }

  /* ---------- Fast knapp på mobil: skjules når skjemaet er synlig ---------- */
  function initMobileCta() {
    const cta = document.querySelector('.mobile-cta');
    const contact = document.getElementById('kontakt');
    if (!cta || !contact || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([e]) => cta.classList.toggle('is-hidden', e.isIntersecting), { threshold: 0.15 }).observe(contact);
  }

  /* ---------- Skjema ---------- */
  function initForm() {
    const form = document.querySelector('.booking-form');
    if (!form) return;
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');

    const messages = {
      navn: 'Skriv inn navnet ditt.',
      epost: 'Skriv inn en e-postadresse vi kan svare på, for eksempel navn@epost.no.',
      ide: 'Fortell kort om idéen din, så vi vet hva vi skal tegne.',
      over18: 'Vi tatoverer bare personer over 18 år. Kryss av for å bekrefte.'
    };

    function setError(input, msg) {
      const field = input.closest('.field');
      let err = field.querySelector('.field-error');
      if (msg) {
        if (!err) {
          err = document.createElement('p');
          err.className = 'field-error';
          err.id = input.id + '-feil';
          field.appendChild(err);
        }
        err.textContent = msg;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', err.id);
      } else if (err) {
        err.remove();
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    }

    function validate() {
      let first = null;
      form.querySelectorAll('[required]').forEach((input) => {
        const ok = input.type === 'checkbox' ? input.checked : input.checkValidity() && input.value.trim() !== '';
        setError(input, ok ? '' : messages[input.name]);
        if (!ok && !first) first = input;
      });
      if (first) first.focus();
      return !first;
    }

    form.addEventListener('input', (e) => {
      if (e.target.getAttribute('aria-invalid') === 'true') {
        const t = e.target;
        const ok = t.type === 'checkbox' ? t.checked : t.checkValidity() && t.value.trim() !== '';
        if (ok) setError(t, '');
      }
    });

    function setStatus(text, kind) {
      status.textContent = text;
      status.className = 'form-status' + (kind ? ' is-' + kind : '');
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setStatus('');
      if (!validate()) return;

      const data = new FormData(form);
      if (data.get('_gotcha')) return; // spam: gjør ingenting
      const firstName = String(data.get('navn')).trim().split(/\s+/)[0];
      const id = (form.dataset.formspree || '').trim();
      const hasFormspree = id && !id.startsWith('[');

      if (!hasFormspree) {
        // Uten Formspree-ID: åpne e-postprogrammet med ferdig utfylt melding
        const lines = [
          'Hei, Ink & Gold!',
          '',
          'Jeg vil gjerne bestille time.',
          '',
          'Idé: ' + data.get('ide'),
          'Plassering: ' + (data.get('plassering') || 'ikke valgt'),
          'Størrelse: ' + (data.get('storrelse') || 'ikke valgt'),
          '',
          'Navn: ' + data.get('navn'),
          'E-post: ' + data.get('epost'),
          'Telefon: ' + (data.get('telefon') || 'ikke oppgitt'),
          'Jeg bekrefter at jeg er over 18 år.'
        ];
        const href = 'mailto:' + FALLBACK_EMAIL +
          '?subject=' + encodeURIComponent('Timebestilling fra ' + data.get('navn')) +
          '&body=' + encodeURIComponent(lines.join('\n'));
        window.location.href = href;
        setStatus('E-postprogrammet ditt åpnes med meldingen ferdig utfylt. Trykk send der, ' + firstName + '.', 'success');
        return;
      }

      button.disabled = true;
      const label = button.textContent;
      button.textContent = 'Sender …';
      setStatus('Sender …');
      try {
        const res = await fetch('https://formspree.io/f/' + encodeURIComponent(id), {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.reset();
        setStatus('Takk, ' + firstName + '! Vi har fått forespørselen og svarer innen to virkedager.', 'success');
      } catch (err) {
        setStatus('Forespørselen ble ikke sendt. Sjekk nettforbindelsen og prøv igjen, eller ring oss på [TELEFON].', 'error');
      } finally {
        button.disabled = false;
        button.textContent = label;
      }
    });

    // Knappen i 3D-seksjonen fyller inn valgt motiv i forespørselen
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-use-motif]');
      if (!link) return;
      const name = link.dataset.motifName || 'svale';
      const ta = form.querySelector('#f-ide');
      if (ta && !ta.value.trim()) ta.value = 'Jeg prøvde motivet «' + name + '» på siden deres og vil gjerne snakke om en variant av det. ';
      const place = form.querySelector('#f-plassering');
      if (place && !place.value) place.value = 'Underarm';
    });
  }

  initMotion();
  initTryon();
  initMobileCta();
  initForm();
})();
