// ============================================================
// AJÁNDÉK NAPKÖZI - 2026. december 31.
// A jogosultságot MINDIG a szerver dönti el; ez a fájl csak megjeleníti.
// Régi (ajándékot nem ismerő) backend mellett semmit nem csinál.
// ============================================================
(function () {
  var HATARIDO = new Date('2026-12-30T17:00:00+01:00');
  var oldal = (window.location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  var napkozi = oldal === 'napkozi';
  var allapot = null; // ajandek_check válasza

  function api(body) {
    return fetch(WD_WEBAPP_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // A magyar locale a 4 jegyű számot nem tagolja, az oldalon viszont mindenhol "4 500 Ft" a forma
  function ft(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Ft'; }
  function $(id) { return document.getElementById(id); }

  function stilus() {
    if ($('aj-stilus')) return;
    var s = document.createElement('style');
    s.id = 'aj-stilus';
    s.textContent =
      '.aj-fedo{position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;}' +
      '.aj-ablak{position:relative;background:#141414;border:2px solid var(--gold,#FFD700);border-radius:20px;padding:36px 28px 28px;max-width:440px;width:100%;max-height:92vh;overflow:auto;text-align:center;color:#fff;}' +
      '.aj-x{position:absolute;top:8px;right:14px;background:none;border:0;color:#aaa;font-size:28px;cursor:pointer;line-height:1;}' +
      '.aj-ikon{font-size:56px;line-height:1;margin-bottom:12px;}' +
      '.aj-cim{font-size:24px;font-weight:900;line-height:1.25;color:var(--gold,#FFD700);margin:0 0 12px;}' +
      '.aj-szoveg{font-size:15px;line-height:1.6;color:#ddd;margin:0 0 20px;}' +
      '.aj-gomb{display:inline-block;background:var(--gold,#FFD700);color:#000;border:0;border-radius:10px;padding:14px 28px;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit;}' +
      '.aj-gomb:disabled{opacity:.5;cursor:wait;}' +
      '.aj-kesobb{display:block;margin:14px auto 0;background:none;border:0;color:#999;text-decoration:underline;cursor:pointer;font-size:13px;font-family:inherit;}' +
      '#ajandek-doboz{max-width:620px;margin:28px auto;padding:0 16px;}' +
      '.aj-kartya{border:2px solid var(--gold,#FFD700);border-radius:18px;background:rgba(255,215,0,.07);padding:26px 22px;text-align:center;}' +
      '.aj-urlap{text-align:left;margin-top:20px;}' +
      '.aj-blokk{margin-bottom:18px;}' +
      '.aj-felirat{display:block;font-size:13px;font-weight:800;color:var(--gold,#FFD700);margin-bottom:8px;}' +
      '.aj-opcio{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid rgba(255,255,255,.15);border-radius:10px;margin-bottom:6px;cursor:pointer;font-size:14px;color:#eee;}' +
      '.aj-opcio input{accent-color:#FFD700;width:17px;height:17px;flex-shrink:0;}' +
      '.aj-mezo{width:100%;box-sizing:border-box;padding:12px 14px;background:#0d0d0d;border:1px solid rgba(255,255,255,.2);border-radius:10px;color:#fff;font-size:15px;font-family:inherit;}' +
      '.aj-kis{font-size:13px;color:#bbb;line-height:1.55;margin:6px 0 0;}' +
      '.aj-hiba{display:none;color:#ff6b6b;font-weight:700;font-size:14px;margin:0 0 12px;text-align:center;}';
    document.head.appendChild(s);
  }

  function ablak(html) {
    stilus();
    var regi = $('aj-fedo');
    if (regi) regi.remove();
    var f = document.createElement('div');
    f.id = 'aj-fedo';
    f.className = 'aj-fedo';
    f.innerHTML = '<div class="aj-ablak" role="dialog" aria-modal="true" aria-labelledby="aj-ablak-cim">' +
      '<button type="button" class="aj-x" aria-label="Bezárás">&times;</button>' + html + '</div>';
    document.body.appendChild(f);
    f.addEventListener('click', function (e) {
      if (e.target === f || e.target.closest('.aj-x') || e.target.closest('[data-aj-bezar]')) f.remove();
    });
    return f;
  }

  // ── Felugró: gazdinként egyszer (böngészőnként) ────────────
  function felugro(user) {
    var kulcs = 'wd_ajandek_popup_2026_' + String(user.email).toLowerCase();
    var f = ablak(
      '<div class="aj-ikon">🎁</div>' +
      '<h2 class="aj-cim" id="aj-ablak-cim">AJÁNDÉK: INGYEN NAPKÖZI DECEMBER <span style="white-space:nowrap">31-ÉN</span></h2>' +
      '<p class="aj-szoveg">Szilveszteri napközi <strong>8:00-14:00</strong>. Minden kutyádnak jár 1 ingyen alkalom, a bérletedből nem vonunk le. A létszám korlátozott.</p>' +
      '<button type="button" class="aj-gomb" id="aj-popup-gomb">Lefoglalom</button>' +
      '<button type="button" class="aj-kesobb" data-aj-bezar>Később</button>');
    try { localStorage.setItem(kulcs, '1'); } catch (e) {}
    f.querySelector('#aj-popup-gomb').addEventListener('click', function () {
      if (napkozi) { f.remove(); dobozMegnyit(); }
      else window.location.href = 'napkozi.html#ajandek';
    });
  }
  function felugroVoltMar(user) {
    try { return !!localStorage.getItem('wd_ajandek_popup_2026_' + String(user.email).toLowerCase()); } catch (e) { return false; }
  }

  // ── Ajándékdoboz a napközi oldalon ─────────────────────────
  function doboz() {
    var hely = $('ajandek-doboz');
    if (!hely) return;
    stilus();
    if (allapot.szabadHely === 0) {
      hely.innerHTML = '<div class="aj-kartya"><div class="aj-ikon">🎁</div><h2 class="aj-cim">A DECEMBER <span style="white-space:nowrap">31-I</span> AJÁNDÉK NAPKÖZI BETELT</h2>' +
        '<p class="aj-szoveg" style="margin:0;">Sajnos minden hely elfogyott.</p></div>';
      hely.style.display = 'block';
      return;
    }
    var kutyak = allapot.szabad.map(function (n, i) {
      return '<label class="aj-opcio"><input type="checkbox" class="aj-kutya" data-i="' + i + '" checked> ' + esc(n) + '</label>';
    }).join('');
    var idok = '';
    for (var p = 8 * 60; p <= 14 * 60; p += 15) {
      var t = ('0' + Math.floor(p / 60)).slice(-2) + ':' + ('0' + (p % 60)).slice(-2);
      idok += '<option value="' + t + '">' + t + '</option>';
    }
    var cim = '';
    try { cim = (JSON.parse(localStorage.getItem('wd_napkozi_prefs') || '{}') || {}).helyszin || ''; } catch (e) {}

    hely.innerHTML =
      '<div class="aj-kartya">' +
      '<div class="aj-ikon">🎁</div>' +
      '<h2 class="aj-cim">AJÁNDÉK: INGYEN NAPKÖZI DECEMBER <span style="white-space:nowrap">31-ÉN</span> 8:00-14:00</h2>' +
      '<p class="aj-szoveg" style="margin-bottom:14px;">Kutyánként 1 ingyen alkalom, csak erre a napra. A bérletedből nem vonunk le. Foglalható december 30-án 17:00-ig, amíg van hely.</p>' +
      '<button type="button" class="aj-gomb" id="aj-nyit">Lefoglalom december 31-re</button>' +
      '<div class="aj-urlap" id="aj-urlap" style="display:none;">' +
      '<div class="aj-blokk"><span class="aj-felirat">🐶 Melyik kutyád jön?</span>' + kutyak + '</div>' +
      '<div class="aj-blokk"><span class="aj-felirat">🚐 Kérsz kutyataxit?</span>' +
      '<label class="aj-opcio"><input type="radio" name="aj-km" value="" checked> Nem, én hozom és viszem</label>' +
      '<label class="aj-opcio"><input type="radio" name="aj-km" value="10km"> Taxi, 10 km-en belül</label>' +
      '<label class="aj-opcio"><input type="radio" name="aj-km" value="25km"> Taxi, 10 km felett</label>' +
      '<p class="aj-kis">A napközi ingyenes, a taxi fizetős (taxis bérlettel is). A kutyataxi csak 8:00 és 14:00 között közlekedik.</p></div>' +
      '<div class="aj-blokk" id="aj-taxi-reszlet" style="display:none;">' +
      '<span class="aj-felirat">Melyik útra kéred?</span>' +
      '<label class="aj-opcio"><input type="checkbox" id="aj-oda" checked> Hozás (hozzánk)</label>' +
      '<label class="aj-opcio"><input type="checkbox" id="aj-vissza" checked> Hazavivés</label>' +
      '<span class="aj-felirat" style="margin-top:12px;">📍 Felvételi cím</span>' +
      '<input type="text" class="aj-mezo" id="aj-cim" placeholder="Település, utca, házszám" value="' + esc(cim) + '">' +
      '</div>' +
      '<div class="aj-blokk" id="aj-ido-blokk"><span class="aj-felirat">⏰ Mikor érkeztek?</span><select class="aj-mezo" id="aj-ido">' + idok + '</select></div>' +
      '<div class="aj-blokk"><span class="aj-felirat">💬 Megjegyzés (nem kötelező)</span><textarea class="aj-mezo" id="aj-megj" rows="2"></textarea></div>' +
      '<p class="aj-hiba" id="aj-hiba" role="alert"></p>' +
      '<div style="text-align:center;"><button type="button" class="aj-gomb" id="aj-kuld">Foglalás (ingyenes)</button></div>' +
      '</div></div>';
    hely.style.display = 'block';

    $('aj-nyit').addEventListener('click', dobozMegnyit);
    // Csak a választógombok rajzolják újra az űrlapot. Szövegmező "change" eseménye akkor fut,
    // amikor a gazdi a gombra koppint; ha ilyenkor tűnne el a hibaüzenet, a gomb elugrana és a koppintás elveszne.
    $('aj-urlap').addEventListener('change', function (e) {
      if (e.target.type === 'radio' || e.target.type === 'checkbox') frissit();
    });
    $('aj-kuld').addEventListener('click', kuld);
    frissit();
  }

  function dobozMegnyit() {
    var u = $('aj-urlap');
    if (!u) return;
    u.style.display = 'block';
    $('aj-nyit').style.display = 'none';
    $('ajandek-doboz').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function valasztott() {
    var km = document.querySelector('input[name="aj-km"]:checked');
    return {
      km: km ? km.value : '',
      oda: $('aj-oda').checked,
      vissza: $('aj-vissza').checked,
      kutyak: Array.prototype.map.call(document.querySelectorAll('.aj-kutya:checked'), function (c) { return allapot.szabad[Number(c.dataset.i)]; }),
    };
  }

  function gombFelirat(v) {
    if (!v.km) return 'Foglalás (ingyenes)';
    if (!v.oda && !v.vissza) return 'Fizetés';
    var ar = allapot.taxiArak['taxi_' + (v.oda && v.vissza ? 'odavissza' : '1ut') + '_' + v.km];
    return 'Fizetés - taxi ' + ft(ar);
  }

  function frissit() {
    var v = valasztott();
    $('aj-taxi-reszlet').style.display = v.km ? 'block' : 'none';
    // Taxinál nincs érkezési idő: mi megyünk a kutyáért
    $('aj-ido-blokk').style.display = v.km && v.oda ? 'none' : 'block';
    $('aj-kuld').textContent = gombFelirat(v);
    $('aj-hiba').style.display = 'none';
  }

  function hiba(szoveg) {
    var h = $('aj-hiba');
    h.textContent = szoveg;
    h.style.display = 'block';
  }

  function kuld() {
    var v = valasztott();
    var cim = $('aj-cim').value.trim();
    if (!v.kutyak.length) return hiba('Válaszd ki, melyik kutyádat hozod.');
    if (v.km && !v.oda && !v.vissza) return hiba('Jelöld be, melyik útra kéred a taxit.');
    if (v.km && !cim) return hiba('Add meg a taxi felvételi címet!');
    var user = wdGetUser();
    if (!user) { window.location.href = 'bejelentkezes.html?return=napkozi.html'; return; }
    var gomb = $('aj-kuld');
    $('aj-hiba').style.display = 'none';
    gomb.disabled = true;
    gomb.textContent = v.km ? 'Átirányítás a fizetéshez...' : 'Foglalás folyamatban...';
    api({
      action: v.km ? 'ajandek_checkout' : 'ajandek_foglalas',
      email: user.email, auth_token: user.auth_token || '', nev: user.nev || '',
      kutyaNev: v.kutyak.join(', '),
      erkezes: v.km && v.oda ? '08:00' : $('aj-ido').value,
      km: v.km, taxiOda: String(v.oda), taxiVissza: String(v.vissza),
      helyszin: v.km ? cim : '',
      megjegyzes: $('aj-megj').value.trim(),
    }).then(function (r) {
      if (r.ok && r.checkout_url) { window.location.href = r.checkout_url; return; }
      if (r.ok && r.kutyak) { siker(r.kutyak, false); return; }
      if (typeof wdHandleSessionError === 'function' && wdHandleSessionError(r)) return;
      gomb.disabled = false;
      gomb.textContent = gombFelirat(valasztott());
      hiba(r.error || 'Nem sikerült, kérlek próbáld újra.');
      // Közben másik eszközön lefoglalta, vagy betelt: ne maradjon kint a régi űrlap
      if (/már van foglalásod|betelt/.test(r.error || '')) elavult(r.error);
    }).catch(function () {
      gomb.disabled = false;
      gomb.textContent = gombFelirat(valasztott());
      hiba('Hálózati hiba. Mielőtt újrapróbálod, nézd meg, kaptál-e visszaigazoló emailt.');
    });
  }

  function dobozElrejt() {
    var h = $('ajandek-doboz');
    if (h) { h.style.display = 'none'; h.innerHTML = ''; }
  }

  function elavult(szoveg) {
    ablak('<div class="aj-ikon">ℹ️</div><h2 class="aj-cim" id="aj-ablak-cim">Frissítettük az adatokat</h2>' +
      '<p class="aj-szoveg">' + esc(szoveg) + '</p><button type="button" class="aj-gomb" data-aj-bezar>Rendben</button>');
    dobozElrejt();
    allapot = null;
    betolt(false);
    if (typeof loadNapkoziNapok === 'function') loadNapkoziNapok();
  }

  function siker(kutyak, fizetett) {
    try { localStorage.removeItem('wd_berlet_cache'); } catch (e) {}
    var f = ablak(
      '<div class="aj-ikon">✅</div>' +
      '<h2 class="aj-cim" id="aj-ablak-cim">Lefoglalva: december 31.</h2>' +
      '<p class="aj-szoveg"><strong>' + esc(kutyak.join(', ')) + '</strong><br>Szilveszteri napközi 8:00-14:00.' +
      (fizetett ? '<br>A taxi díját megkaptuk.' : '<br>Ingyenes, a bérletedből nem vontunk le.') +
      '<br>Emailben küldtük a visszaigazolást.</p>' +
      '<button type="button" class="aj-gomb" data-aj-bezar>Rendben</button>');
    if (f) dobozElrejt();
    allapot = null;
    betolt(false);
    if (typeof loadNapkoziNapok === 'function') loadNapkoziNapok();
  }

  // ── Visszatérés a Stripe-ról ───────────────────────────────
  function fizetesVisszaigazolas(sessionId) {
    var proba = 0;
    ablak('<div class="aj-ikon">⏳</div><h2 class="aj-cim" id="aj-ablak-cim">Foglalás rögzítése...</h2><p class="aj-szoveg">Kérlek várj pár másodpercet.</p>');
    function megy() {
      proba++;
      api({ action: 'ajandek_confirm', session_id: sessionId }).then(function (r) {
        if (r.ok) {
          try { window.history.replaceState(null, '', 'napkozi.html'); } catch (e) {}
          siker(r.kutyak || [], true);
        } else ujra();
      }).catch(ujra);
    }
    function ujra() {
      if (proba < 3) { setTimeout(megy, 3000); return; }
      ablak('<div class="aj-ikon">⚠️</div><h2 class="aj-cim" id="aj-ablak-cim">Még nem látjuk a visszaigazolást</h2>' +
        '<p class="aj-szoveg">Ha a fizetés sikerült, ne fizess újra. Frissítsd az oldalt pár perc múlva, és ha nem kapsz emailt, hívj minket: 0670/5626926.</p>' +
        '<button type="button" class="aj-gomb" data-aj-bezar>Rendben</button>');
    }
    megy();
  }

  // A naptárban dec. 31-re kattintva a jogosult gazdi az ajándékhoz kerül
  function naptarAtiranyitas() {
    if (!napkozi || typeof window.nkCalSelect !== 'function' || window.nkCalSelect._aj) return;
    var eredeti = window.nkCalSelect;
    window.nkCalSelect = function (datumStr, el) {
      if (datumStr === '2026-12-31' && allapot && allapot.szabad.length && allapot.szabadHely !== 0) {
        var w = $('napkozi-foglal-btn-wrapper');
        if (w) w.style.display = 'none';
        var ido = $('napkozi-ido-valaszto');
        if (ido) ido.style.display = 'none';
        if (typeof _selectedNapkoziDate !== 'undefined') _selectedNapkoziDate = '';
        if (typeof renderNapkoziCalendar === 'function') renderNapkoziCalendar();
        dobozMegnyit();
        return;
      }
      return eredeti(datumStr, el);
    };
    window.nkCalSelect._aj = true;
  }

  function betolt(felugroKell) {
    var user = wdGetUser();
    if (!user || !user.registered || !user.email || new Date() >= HATARIDO) return;
    var kellFelugro = felugroKell && !felugroVoltMar(user) &&
      !/koszonjuk|bejelentkezes|regisztracio|jelszo-reset/.test(oldal);
    if (!napkozi && !kellFelugro) return;
    // Először egy MEGLÉVŐ, csak olvasó kérés: tud-e a szerver az ajándékról. A régi backend
    // az ismeretlen actiont kapcsolati űrlapnak venné (CRM sor + email), ezért ez kötelező.
    api({ action: 'zarva_check', szolgaltatas: 'ajandek' }).then(function (t) {
      if (!t || t.ajandek !== true) return;
      return api({ action: 'ajandek_check', email: user.email, auth_token: user.auth_token || '' }).then(function (r) {
        if (!r || !r.ok || !r.jogosult || !r.szabad || !r.szabad.length) return;
        allapot = r;
        var felugrobolJott = window.location.hash === '#ajandek';
        if (napkozi) {
          doboz();
          naptarAtiranyitas();
          if (felugrobolJott) {
            dobozMegnyit();
            // egyszeri: foglalás után a doboz ne nyíljon ki magától újra
            try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
          }
        }
        // Felugró csak annak, aki még semmit nem foglalt le (bármelyik eszközön), és csak ha van hely
        if (kellFelugro && !felugrobolJott && !(r.foglalt && r.foglalt.length) && r.szabadHely !== 0) (window.wdHopeUtan || function (f) { f(); })(function () { felugro(user); });
      });
    }).catch(function () { /* az ajándék sosem törheti el az oldalt */ });
  }

  function indul() {
    if (typeof WD_WEBAPP_URL === 'undefined' || typeof wdGetUser !== 'function') return;
    var sid = napkozi && new URLSearchParams(window.location.search).get('ajandek_session');
    if (sid) { fizetesVisszaigazolas(sid); return; }
    betolt(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', indul);
  else indul();
})();
