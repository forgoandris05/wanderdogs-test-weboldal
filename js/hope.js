// ============================================================
// HOPE FOR PAWS 2026 - karácsonyi adománygyűjtés felugró
// Minden látogatónak egyszer (böngészőnként), december 22. végéig.
// Más felugró a wdHopeUtan(fn) hívással várja meg, hogy ezt bezárják.
// ============================================================
(function () {
  var HATARIDO = new Date('2026-12-23T00:00:00+01:00');
  var KULCS = 'wd_hope_popup_2026';
  var KEP = 'kepek/hope-for-paws-2026.webp';

  var foglalt = false; // amíg igaz, a többi felugró sorban áll
  var sor = [];
  window.wdHopeUtan = function (fn) { if (foglalt) sor.push(fn); else fn(); };
  function elenged() {
    foglalt = false;
    sor.splice(0).forEach(function (fn) { setTimeout(fn, 500); });
  }

  function kell() {
    if (new Date() >= HATARIDO) return false;
    // Űrlapos oldalakat és a foglalás közben érkezőket nem szakítjuk meg
    if (/bejelentkezes|regisztracio|jelszo-reset|koszonjuk/.test(window.location.pathname)) return false;
    if (window.location.hash === '#ajandek' || /session/.test(window.location.search)) return false;
    try { return !localStorage.getItem(KULCS); } catch (e) { return true; }
  }

  function mutat() {
    var s = document.createElement('style');
    s.textContent =
      '.hp-fedo{position:fixed;inset:0;background:rgba(0,0,0,.82);z-index:10001;display:flex;align-items:center;justify-content:center;padding:16px;}' +
      '.hp-keret{position:relative;width:100%;max-width:460px;}' +
      '.hp-ablak{background:#141414;border:2px solid var(--gold,#FFD700);border-radius:18px;max-height:88vh;max-height:88dvh;overflow:auto;overscroll-behavior:contain;color:#ddd;}' +
      '.hp-ablak img{display:block;width:100%;height:auto;aspect-ratio:1218/1292;}' +
      '.hp-x{position:absolute;top:-9px;right:-6px;width:30px;height:30px;padding:0;border-radius:50%;background:var(--gold,#FFD700);color:#000;border:2px solid #000;font-size:20px;line-height:1;cursor:pointer;z-index:1;}' +
      '.hp-szoveg{padding:20px 22px 24px;font-size:14.5px;line-height:1.65;text-align:left;}' +
      '.hp-szoveg p{margin:0 0 12px;}' +
      '.hp-szoveg h2,.hp-szoveg h3{color:var(--gold,#FFD700);margin:0 0 10px;line-height:1.3;}' +
      '.hp-szoveg h2{font-size:19px;}' +
      '.hp-szoveg h3{font-size:16px;margin-top:18px;}' +
      '.hp-szoveg ul{list-style:none;margin:0 0 12px;padding:0;}' +
      '.hp-gomb{display:block;margin:20px auto 0;background:var(--gold,#FFD700);color:#000;border:0;border-radius:10px;padding:13px 34px;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit;}';
    document.head.appendChild(s);

    var f = document.createElement('div');
    f.id = 'hope-fedo';
    f.className = 'hp-fedo';
    f.innerHTML =
      '<div class="hp-keret" role="dialog" aria-modal="true" aria-labelledby="hp-cim">' +
      '<button type="button" class="hp-x" data-hp-bezar aria-label="Bezárás">&times;</button>' +
      '<div class="hp-ablak">' +
      '<img src="' + KEP + '" alt="Hope for Paws Project 2026 - karácsonyi adománygyűjtés. Amivel segíthetsz: száraztáp, konzerv, jutalomfalatok, takarók, plédek, kutyás felszerelések.">' +
      '<div class="hp-szoveg">' +
      '<h2 id="hp-cim">🐾 WANDER DOGS WORLD - HOPE FOR PAWS PROJECT 2026 ❤️</h2>' +
      '<p><strong>Mert minden mancs megérdemel egy esélyt.</strong></p>' +
      '<p>A Wander Dogs küldetése mindig is több volt, mint a kutyák oktatása. Egész évben azon dolgozunk, hogy egy tudatosabb, felelősségteljesebb és szeretetteljesebb kutyás világot teremtsünk.</p>' +
      '<p>A Ti támogatásotoknak, az SZJA 1%-os felajánlásaitoknak és az összefogásotoknak köszönhetően idén két kutyus rehabilitációját, szocializációját és örökbeadását is segíthettük. Emellett folyamatosan dolgozunk a gazdik edukációján, a felelős állattartás népszerűsítésén és az állatvédelem ügyén. ❤️</p>' +
      '<p>Számunkra ez nem csupán egy karácsonyi kampány, hanem egy egész éves küldetés.</p>' +
      '<h3>🎄 IDÉN KARÁCSONYKOR IS FOGJUNK ÖSSZE!</h3>' +
      '<p>Ahogyan minden évben, úgy idén is szeretnénk segíteni azoknak a kutyusoknak, akiknek még nem adatott meg a szerető otthon és a saját család.</p>' +
      '<p>Évek óta hagyomány nálunk a karácsonyi adománygyűjtés, amely idén már saját néven, Hope for Paws Projectként folytatódik.</p>' +
      '<p>Idei választott támogatottunk a <strong>kisvárdai Ugat-lak Alapítvány</strong>, akiknek Veletek közösen szeretnénk egy kicsit szebbé tenni az ünnepeket. Ezért a legnépszerűbb napközis napunk TELJES NAPI bevételét elutaljuk az Alapítványnak! 🎄❤️<br>' +
      'Illetve további rászoruló menhelyeknek gyűjtést szervezünk Wander Dogs Sport Egyesületünk projektjének keretében 😍🎄</p>' +
      '<p><strong>Amivel segíthettek:</strong></p>' +
      '<ul><li>🐾 Száraztáp, konzerv</li><li>🐾 Jutalomfalatok</li><li>🐾 Takarók, plédek</li><li>🐾 Kutyás felszerelések</li></ul>' +
      '<p>Minden adomány számít, legyen az bármilyen apró! <strong>Az adományokat nálunk tudjátok leadni December 22-ig.</strong></p>' +
      '<p>Mutassuk meg ismét, hogy a Wander Dogs World, egy olyan összetartó közösség, ahol azok a mancsok is számítanak, akiknek még nincs saját gazdijuk.</p>' +
      '<p>Köszönjük, hogy mellettünk álltok, hisztek bennünk, és részesei vagytok annak, amit képviselünk!</p>' +
      '<p>Mi egész évben a kutyákért dolgozunk. Veletek pedig még többet tehetünk értük.</p>' +
      '<p><strong>Együtt többek vagyunk. Együtt többet tehetünk. ❤️</strong></p>' +
      '<p>🐾 HOPE FOR PAWS<br>Because every paw deserves a chance.</p>' +
      '<button type="button" class="hp-gomb" data-hp-bezar>Bezárás</button>' +
      '</div></div></div>';
    document.body.appendChild(f);
    try { localStorage.setItem(KULCS, '1'); } catch (e) {}

    function bezar() {
      f.remove();
      document.removeEventListener('keydown', esc);
      elenged();
    }
    function esc(e) { if (e.key === 'Escape') bezar(); }
    document.addEventListener('keydown', esc);
    f.addEventListener('click', function (e) {
      if (e.target === f || e.target.closest('[data-hp-bezar]')) bezar();
    });
    f.querySelector('.hp-x').focus();
  }

  if (!kell()) return;
  foglalt = true;
  // Csak betöltött képpel nyílik ki; ha a kép nem jön, nem jelölöm látottnak
  var kep = new Image();
  kep.onload = mutat;
  kep.onerror = elenged;
  kep.src = KEP;
})();
