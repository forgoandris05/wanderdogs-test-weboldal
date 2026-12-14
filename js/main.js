/* ============================================================
   WANDERDOGS – Közös JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── NAV AUTH STATE ───────────────────────────────────────
  try { wdNavAuth(); } catch(e) { console.error('wdNavAuth hiba:', e); }

  // ── CSÚSZÓ SESSION: token megújítás háttérben ────────────
  try { wdRefreshToken(); } catch(e) { console.error('wdRefreshToken hiba:', e); }

  // ── FLATTEN SUBMENU FOR MOBILE ───────────────────────────
  // A Szolgáltatások dropdown linkjeit beklónozzuk top-level li-ként,
  // hogy mobilon ne kelljen kibontani őket. Asztalon a clone-ok rejtve.
  try {
    const _navLinks = document.querySelector('.nav-links');
    const _dropdown = _navLinks && _navLinks.querySelector('.nav-dropdown');
    const _dropdownMenu = _dropdown && _dropdown.querySelector('.dropdown-menu');
    if (_dropdownMenu) {
      let _insertAfter = _dropdown;
      Array.from(_dropdownMenu.children).forEach(srcLi => {
        const srcA = srcLi.querySelector('a');
        if (!srcA) return;
        const cloneLi = document.createElement('li');
        cloneLi.className = 'nav-mobile-flat';
        const cloneA = document.createElement('a');
        cloneA.href = srcA.getAttribute('href');
        cloneA.textContent = srcA.textContent;
        cloneLi.appendChild(cloneA);
        _insertAfter.after(cloneLi);
        _insertAfter = cloneLi;
      });
    }
  } catch(e) { console.error('flattenNavForMobile hiba:', e); }

  // ── BURGER MENU ──────────────────────────────────────────
  const burger = document.querySelector('.nav-burger');
  const navLinks = document.querySelector('.nav-links');

  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      burger.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      // Defenzív: minden <li>-t explicit megjelenítünk megnyitáskor (CSS override védelem)
      navLinks.querySelectorAll(':scope > li').forEach(li => {
        li.style.display = isOpen ? 'list-item' : '';
      });
    });

    // Close on link click (mobile) — de nem dropdown toggle-nel
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function() {
        if (link.closest('.nav-dropdown') && link === link.closest('.nav-dropdown').querySelector(':scope > a')) return;
        navLinks.classList.remove('open');
        burger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Szolgáltatások dropdown toggle mobilon
    document.querySelectorAll('.nav-dropdown > a').forEach(function(link) {
      link.addEventListener('click', function(e) {
        if (window.innerWidth <= 1100) {
          e.preventDefault();
          link.parentElement.classList.toggle('open');
        }
      });
    });
  }

  // ── NAVBAR SCROLL SHADOW ─────────────────────────────────
  const nav = document.querySelector('nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ── ACTIVE NAV LINK ──────────────────────────────────────
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === currentPath || href === './' + currentPath)) {
      link.classList.add('active');
    }
  });

  // ── SCROLL REVEAL ────────────────────────────────────────
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  } else {
    // Fallback for older browsers
    revealEls.forEach(el => el.classList.add('visible'));
  }

  // ── SMOOTH ANCHOR SCROLL ─────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── COUNTER ANIMATION ────────────────────────────────────
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target || el.textContent);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = Math.round(target * eased);
      el.textContent = prefix + current + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('[data-target]').forEach(animateCounter);
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    statsObserver.observe(statsSection);
  }


});


// ============================================================
// WANDERDOGS – Regisztráció / Foglalás közös logika
// ============================================================

// GAS Web App URL (token_refresh + tiltolista_check ezt használja)
var WD_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbw8zaEjbwwIFybTIQBukirAEnVuUKT5KD-xi0Iq1LKw3o8xTs4e_X6MVVN8bPDUUQIf/exec';

function wdGetUser() {
  try {
    var u = JSON.parse(localStorage.getItem('wd_user') || 'null');
    if (!u) return null;
    // Régi (pre-auth_token) record vagy korrupt → kezelje úgy mintha nem lenne login,
    // különben a backend minden requestnél "Érvénytelen vagy lejárt munkamenet"-tel elutasítja.
    if (!u.auth_token) {
      localStorage.removeItem('wd_user');
      return null;
    }
    // Csúszó session: nincs fix frontend lejárat. Ha hiányzik a token_created
    // (régi rekord), 0-ra állítjuk, hogy a wdRefreshToken azonnal lefusson és
    // megújítsa a tokent (vagy tiszta login-átirányítást csináljon foglalás ELŐTT).
    if (!u.token_created) u.token_created = 0;
    return u;
  } catch(e) { return null; }
}

// Csúszó session megújítás: oldalbetöltéskor, ha a token > 12 óránál régebbi,
// csendben kér egy friss tokent a backendtől. Sikeres → localStorage frissül,
// lejárt → wdHandleSessionError tiszta login-átirányítást csinál (nem foglalás közben).
function wdRefreshToken() {
  var u = wdGetUser();
  if (!u || !u.email || !u.auth_token) return;
  if (Date.now() - (u.token_created || 0) < 12 * 3600 * 1000) return; // throttle
  fetch(WD_WEBAPP_URL, {
    method: 'POST',
    body: JSON.stringify({ action: 'token_refresh', email: u.email, auth_token: u.auth_token })
  })
    .then(function(r) { return r.json(); })
    .then(function(res) {
      if (res && res.ok && res.auth_token) {
        u.auth_token = res.auth_token;
        u.token_created = Date.now();
        localStorage.setItem('wd_user', JSON.stringify(u));
      } else {
        wdHandleSessionError(res);
      }
    })
    .catch(function() { /* hálózati hiba – hagyjuk, legközelebb újrapróbálja */ });
}

// Globális session-error handler: ha bármely GAS válasz "lejárt munkamenet"-et tartalmaz,
// töröljük a wd_user-t és átirányítunk login-ra. Hívd meg a fetch .then-jében.
function wdHandleSessionError(result) {
  if (result && result.error && /lejárt munkamenet|érvénytelen.*munkamenet/i.test(result.error)) {
    localStorage.removeItem('wd_user');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    alert('Lejárt a munkamenet. Kérlek jelentkezz be újra.');
    window.location.href = 'bejelentkezes.html?return=' + encodeURIComponent(currentPage);
    return true;
  }
  return false;
}

// ── SHA-256 jelszó hash (Web Crypto API) ─────────────────
async function hashJelszo(jelszo) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(jelszo));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ── Nav auth state injektálás ─────────────────────────────
function wdNavAuth() {
  const navRight = document.querySelector('.nav-right');
  if (!navRight) return;

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const user = wdGetUser();

  const el = document.createElement('div');
  el.className = 'nav-auth';

  if (user && user.registered) {
    const nev = (user.nev || '').split(' ').pop() || 'Szia!'; // keresztnév (utolsó szó)
    el.innerHTML =
      '<a href="profil.html" class="nav-auth-name">Szia, ' + nev + '!</a>' +
      '<button class="nav-auth-kilepes" onclick="wdKilepes()">Kilépés</button>';
  } else {
    el.innerHTML =
      '<a href="bejelentkezes.html?return=' + encodeURIComponent(currentPage) + '" class="nav-auth-belepes">Belépés</a>' +
      '<a href="regisztracio.html?return=' + encodeURIComponent(currentPage) + '" class="nav-auth-reg">Regisztráció</a>';
  }

  // Burger gomb elé szúrjuk be
  const burger = navRight.querySelector('.nav-burger');
  navRight.insertBefore(el, burger || null);

  // Mobilon: Kilépés gomb a burger menübe
  const navLinks = document.querySelector('.nav-links');
  if (navLinks) {
    const kilepesLi = document.createElement('li');
    kilepesLi.className = 'nav-mobile-kilepes';
    if (user && user.registered) {
      kilepesLi.innerHTML = '<a href="#" onclick="wdKilepes();return false;">Kilépés</a>';
    } else {
      kilepesLi.innerHTML =
        '<a href="bejelentkezes.html?return=' + encodeURIComponent(currentPage) + '">Belépés</a>' +
        ' &nbsp;·&nbsp; ' +
        '<a href="regisztracio.html?return=' + encodeURIComponent(currentPage) + '" style="color:var(--gold);font-weight:700;">Regisztráció</a>';
    }
    navLinks.appendChild(kilepesLi);
  }
}

// ── "Hamarosan" toast ────────────────────────────────────
function wdHamarosan(e) {
  if (e) e.preventDefault();
  var existing = document.getElementById('wd-toast');
  if (existing) existing.remove();
  var t = document.createElement('div');
  t.id = 'wd-toast';
  t.textContent = 'Hamarosan, dolgozunk rajta ;) 🐾';
  t.style.cssText = 'position:fixed;top:90px;left:50%;transform:translateX(-50%);background:var(--black-3);color:var(--gold);border:1px solid var(--border);padding:14px 32px;border-radius:12px;font-size:15px;font-weight:700;z-index:9999;animation:toastIn .3s ease;';
  document.body.appendChild(t);
  setTimeout(function(){ t.style.opacity='0'; t.style.transition='opacity .3s'; }, 3000);
  setTimeout(function(){ t.remove(); }, 3400);
}

// ── Kilépés ───────────────────────────────────────────────
function wdKilepes() {
  localStorage.removeItem('wd_user');
  window.location.reload();
}

// ── Kutyák listája (tömbként) ─────────────────────────────
function wdKutyak() {
  const u = wdGetUser();
  if (!u) return [];
  if (u.kutyak && u.kutyak.length) return u.kutyak;
  if (u.kutyaNev) return [{ nev: u.kutyaNev, fajta: '', kor: '' }];
  return [];
}

// ── Oltási könyv frontend ellenőrzés ──────────────────────
// Return: { valid: true/false, lejartKutyak: ["Pici (2026-01-15)"], hianyzik: ["Acai"] }
function wdOltasCheck() {
  const result = { valid: true, lejartKutyak: [], hianyzik: [] };
  const user = wdGetUser();
  if (!user || !user.registered) return result;
  const kutyak = wdKutyak();
  if (!kutyak.length) return result;

  const ma = new Date();
  ma.setHours(0, 0, 0, 0);
  kutyak.forEach(function(k) {
    // Kombinált oltás
    if (!k.oltasLejar) {
      result.valid = false;
      result.hianyzik.push(k.nev + ' (kombinált oltás hiányzik)');
    } else {
      var lejar = new Date(k.oltasLejar);
      if (isNaN(lejar.getTime()) || lejar < ma) {
        result.valid = false;
        result.lejartKutyak.push(k.nev + ' kombinált (' + (isNaN(lejar.getTime()) ? '?' : lejar.toLocaleDateString('hu-HU')) + ')');
      }
    }
    // Veszettség oltás
    if (!k.veszLejar) {
      result.valid = false;
      result.hianyzik.push(k.nev + ' (veszettség oltás hiányzik)');
    } else {
      var vLejar = new Date(k.veszLejar);
      if (isNaN(vLejar.getTime()) || vLejar < ma) {
        result.valid = false;
        result.lejartKutyak.push(k.nev + ' veszettség (' + (isNaN(vLejar.getTime()) ? '?' : vLejar.toLocaleDateString('hu-HU')) + ')');
      }
    }
  });
  return result;
}

// ── Oltási blokkoló UI megjelenítés ──────────────────────────
// Meghívás: wdOltasBlokk('booking-wrapper-id') – elrejti a booking UI-t és mutatja a hibát
function _wdShowBlokk(wrapperId, uzenetek, tiltott) {
  var wrapper = wrapperId ? document.getElementById(wrapperId) : null;
  if (wrapper) wrapper.style.display = 'none';

  var alertDiv = document.createElement('div');
  alertDiv.style.cssText = 'background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.3);border-radius:12px;padding:24px;text-align:center;max-width:500px;margin:24px auto;';

  if (tiltott) {
    alertDiv.innerHTML =
      '<div style="font-size:24px;margin-bottom:8px;">🚫</div>' +
      '<h3 style="font-size:16px;font-weight:700;margin-bottom:8px;color:#fca5a5;">A foglalás nem engedélyezett</h3>' +
      '<p style="font-size:13px;color:var(--text-dim);line-height:1.6;">Kérjük vedd fel velünk a kapcsolatot: <a href="mailto:info.wanderdogs@gmail.com" style="color:var(--gold);">info.wanderdogs@gmail.com</a></p>';
  } else {
    alertDiv.innerHTML =
      '<div style="font-size:24px;margin-bottom:8px;">&#9888;&#65039;</div>' +
      '<h3 style="font-size:16px;font-weight:700;margin-bottom:8px;color:#fca5a5;">Nincs érvényes oltási könyved!</h3>' +
      '<p style="font-size:13px;color:var(--text-dim);line-height:1.6;margin-bottom:16px;">' + uzenetek.join('<br>') + '</p>' +
      '<a href="profil.html" class="btn btn-gold" style="display:inline-block;padding:10px 24px;font-size:14px;text-decoration:none;">Oltási könyv frissítése a Profilban</a>';
  }

  if (wrapper && wrapper.parentNode) {
    wrapper.parentNode.insertBefore(alertDiv, wrapper);
  } else {
    var section = document.querySelector('.section-full') || document.querySelector('.section') || document.body;
    section.insertBefore(alertDiv, section.firstChild);
  }
}

function wdOltasBlokk(wrapperId) {
  var user = wdGetUser();
  if (!user || !user.registered) return false;

  // 1. Szinkron oltás check (localStorage alapján – azonnali)
  var check = wdOltasCheck();
  if (!check.valid) {
    var msgs = [];
    if (check.hianyzik.length) msgs.push('Hiányzó oltás: ' + check.hianyzik.join(', '));
    if (check.lejartKutyak.length) msgs.push('Lejárt oltás: ' + check.lejartKutyak.join(', '));
    _wdShowBlokk(wrapperId, msgs, false);
    return true;
  }

  // 2. Aszinkron tiltólista check (GAS-tól)
  fetch(WD_WEBAPP_URL, {
    method: 'POST',
    body: JSON.stringify({ action: 'tiltolista_check', email: user.email })
  }).then(function(r) { return r.json(); }).then(function(resp) {
    if (resp.tiltott) {
      _wdShowBlokk(wrapperId, [], true);
    }
  }).catch(function() { /* hálózati hiba – engedjük tovább */ });

  return false;
}

// Hope for Paws 2026 felugro. Az ajandek.js ELOTT fut le (async=false), hogy a ket felugro ne keruljon egymasra
(function () {
  var s = document.createElement("script");
  s.src = "js/hope.js?v=20261214b";
  s.async = false;
  document.body.appendChild(s);
})();

// Ajandek napkozi (2026. dec. 31.) - felugro es foglalas
(function () {
  var s = document.createElement("script");
  s.src = "js/ajandek.js?v=20261214";
  s.async = false;
  document.body.appendChild(s);
})();
