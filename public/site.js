// Externe Datei statt Inline-Script: hält script-src 'self' ohne Hash-Pflege gültig.
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  // Mobile Navigation
  var menuButton = document.querySelector('.menu-button');
  var navlinks = document.getElementById('navlinks');
  if (menuButton && navlinks) {
    menuButton.addEventListener('click', function () {
      var open = navlinks.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
    Array.prototype.forEach.call(navlinks.querySelectorAll('a'), function (link) {
      link.addEventListener('click', function () {
        navlinks.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Lastgang: Zeiger zeigt Tag, Stunde und Leistung unter dem Finger oder der Maus.
  // Die Werte stammen aus dem Build (data-werte) und werden nur als Zahl gelesen.
  Array.prototype.forEach.call(document.querySelectorAll('[data-lastgang]'), function (lastgang) {
    var feld = lastgang.querySelector('[data-lg-feld]');
    var zeit = lastgang.querySelector('[data-lg-zeit]');
    var wert = lastgang.querySelector('[data-lg-wert]');
    var zeiger = lastgang.querySelector('[data-lg-zeiger]');
    var punkt = lastgang.querySelector('[data-lg-punkt]');
    var werte = String(lastgang.dataset.werte || '').split(',').map(Number).filter(Number.isFinite);
    var skalaMax = Number(lastgang.dataset.max);
    var tage = String(lastgang.dataset.tage || '').split(',');
    if (!feld || !zeit || !wert || !zeiger || !punkt || !werte.length || !(skalaMax > 0)) return;

    var einheit = document.createElement('small');
    einheit.textContent = 'kW';
    var anzeigen = function (text, zahl) {
      zeit.textContent = text;
      wert.textContent = zahl;
      wert.appendChild(einheit);
    };

    feld.addEventListener('pointermove', function (e) {
      var box = feld.getBoundingClientRect();
      if (!box.width) return;
      var anteil = Math.min(0.9999, Math.max(0, (e.clientX - box.left) / box.width));
      var index = Math.floor(anteil * werte.length);
      var kw = werte[index];
      zeiger.style.left = (((index + 0.5) / werte.length) * 100).toFixed(2) + '%';
      punkt.style.left = zeiger.style.left;
      punkt.style.top = ((1 - kw / skalaMax) * 100).toFixed(2) + '%';
      lastgang.classList.add('ist-aktiv');
      anzeigen((tage[Math.floor(index / 24)] || '') + ', ' + (index % 24) + ' Uhr', kw.toLocaleString('de-DE'));
    });
    feld.addEventListener('pointerleave', function () {
      lastgang.classList.remove('ist-aktiv');
      anzeigen(zeit.dataset.ruhe || '', wert.dataset.ruhe || '');
    });
  });

  // Fristen: Tage bis zum Stichtag. Der Build schreibt einen Stand, das Skript hält ihn aktuell.
  Array.prototype.forEach.call(document.querySelectorAll('[data-frist]'), function (el) {
    var stichtag = Date.parse(el.dataset.frist + 'T23:59:59+02:00');
    if (!Number.isFinite(stichtag)) return;
    var tageBisFrist = Math.ceil((stichtag - Date.now()) / 86400000);
    el.textContent = tageBisFrist > 0 ? tageBisFrist.toLocaleString('de-DE') : '0';
  });

  // Terminkalender: laedt erst nach ausdruecklicher Zustimmung (Zwei-Klick).
  // Vorher geht keine Anfrage an den Anbieter.
  var buchungsLaden = document.getElementById('booking-laden');
  var buchungsRahmen = document.getElementById('booking-frame');
  var buchungsHinweis = document.getElementById('booking-consent');

  if (buchungsLaden && buchungsRahmen && buchungsHinweis) {
    buchungsLaden.addEventListener('click', function () {
      var rahmen = document.createElement('iframe');
      rahmen.src =
        'https://calendly.com/w-brauer-bess-consulting/30min' +
        '?primary_color=1d7f95&text_color=12262c&hide_landing_page_details=1';
      rahmen.title = 'Terminkalender von Waldemar Brauer, BESS Consulting';
      rahmen.loading = 'lazy';
      rahmen.referrerPolicy = 'no-referrer-when-downgrade';
      buchungsHinweis.remove();
      buchungsRahmen.appendChild(rahmen);
    });
  }

  // Scroll-Reveal und Parallax, nur wenn der Nutzer Bewegung zulässt
  var wantsMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tiefenebenen: mehrere Schichten wandern unterschiedlich schnell.
  // Schreibt nur CSS-Variablen für transform — kein Layout, kein Repaint.
  if (wantsMotion) {
    var hero = document.querySelector('.hero');
    var dutyCard = document.querySelector('.duty-card');
    var anchorBand = document.querySelector('.anchor-band');
    var anchorPhoto = document.querySelector('.anchor-photo');
    var laeuft = false;

    // Neigung entsteht aus zwei Quellen: Scrollposition und Mauszeiger.
    // Beide werden addiert, damit die Karte beim Aufrichten weiter reagiert.
    var scrollNeigungY = -7;
    var scrollNeigungX = 2.5;
    var mausNeigungY = 0;
    var mausNeigungX = 0;

    var neigungSetzen = function () {
      if (!dutyCard) return;
      dutyCard.style.setProperty('--tilt-y', (scrollNeigungY + mausNeigungY).toFixed(2) + 'deg');
      dutyCard.style.setProperty('--tilt-x', (scrollNeigungX + mausNeigungX).toFixed(2) + 'deg');
    };

    if (dutyCard && window.matchMedia('(hover: hover)').matches) {
      dutyCard.addEventListener('pointermove', function (e) {
        // Direkt rechnen statt über requestAnimationFrame: die Karte soll
        // auch dann reagieren, wenn der Frame-Takt aussetzt.
        var box = dutyCard.getBoundingClientRect();
        var relX = (e.clientX - box.left) / box.width - 0.5;
        var relY = (e.clientY - box.top) / box.height - 0.5;
        mausNeigungY = relX * 9;
        mausNeigungX = -relY * 6;
        neigungSetzen();
      });

      dutyCard.addEventListener('pointerleave', function () {
        mausNeigungY = 0;
        mausNeigungX = 0;
        neigungSetzen();
      });
    }

    // Weitere Karten mit data-tilt folgen der Maus, schwächer als die Pflicht-Karte
    if (window.matchMedia('(hover: hover)').matches) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-tilt]'), function (karte) {
        karte.addEventListener('pointermove', function (e) {
          var box = karte.getBoundingClientRect();
          var relX = (e.clientX - box.left) / box.width - 0.5;
          var relY = (e.clientY - box.top) / box.height - 0.5;
          karte.style.setProperty('--tilt-y', (relX * 5).toFixed(2) + 'deg');
          karte.style.setProperty('--tilt-x', (-relY * 4).toFixed(2) + 'deg');
        });
        karte.addEventListener('pointerleave', function () {
          karte.style.setProperty('--tilt-y', '0deg');
          karte.style.setProperty('--tilt-x', '0deg');
        });
      });
    }

    var parallax = function () {
      laeuft = false;
      var y = window.scrollY;

      if (hero && y < window.innerHeight * 1.5) {
        hero.style.setProperty('--parallax-slow', (y * 0.16).toFixed(1) + 'px');
        hero.style.setProperty('--parallax-grid', (y * -0.1).toFixed(1) + 'px');
      }

      if (dutyCard) {
        // Karte richtet sich beim Scrollen auf: aus der Neigung in die Frontalansicht
        var fortschritt = Math.min(1, Math.max(0, y / (window.innerHeight * 0.75)));
        scrollNeigungY = -7 + fortschritt * 7;
        scrollNeigungX = 2.5 - fortschritt * 2.5;
        neigungSetzen();
        dutyCard.style.setProperty('--parallax-card', (y * -0.05).toFixed(1) + 'px');
      }

      if (anchorPhoto && anchorBand) {
        var box = anchorBand.getBoundingClientRect();
        if (box.bottom > 0 && box.top < window.innerHeight) {
          var mitte = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
          anchorPhoto.style.setProperty('--parallax-photo', (mitte * -46).toFixed(1) + 'px');
        }
      }
    };

    window.addEventListener(
      'scroll',
      function () {
        if (laeuft) return;
        laeuft = true;
        window.requestAnimationFrame(parallax);
      },
      { passive: true },
    );
    parallax();
  }

  var revealables = document.querySelectorAll('.reveal');
  if (wantsMotion && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    );
    Array.prototype.forEach.call(revealables, function (el) {
      observer.observe(el);
    });
  } else {
    Array.prototype.forEach.call(revealables, function (el) {
      el.classList.add('is-in');
    });
  }
})();
