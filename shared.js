/* =========================================================
   shared.js — code used on EVERY page (index.html + product.html)

   1. Custom cursor
   2. Page transitions (the red wipe between pages)
   3. Cart counter (remembered with localStorage)
   4. Scramble text on the nav date
   ========================================================= */

// ScrambleText = GSAP plugin that glitches text through random characters
gsap.registerPlugin(ScrambleTextPlugin);


/* ===== 1. CUSTOM CURSOR (follows the mouse with a smooth delay) =====
   From "Magnetic button with sound" by Gabriel Norman (CodePen) */
function lerp(a, b, n) {
  return (1 - n) * a + n * b;
}

class Cursor {
  constructor() {
    this.bind();
    this.cursor = document.querySelector('.js-cursor');
    this.mouseCurrent = { x: -100, y: -100 };
    this.mouseLast = { x: this.mouseCurrent.x, y: this.mouseCurrent.y };
    this.rAF = undefined;
  }
  bind() {
    ['getMousePosition', 'run'].forEach((fn) => this[fn] = this[fn].bind(this));
  }
  getMousePosition(e) {
    this.mouseCurrent = { x: e.clientX, y: e.clientY };
  }
  run() {
    // move only 20% of the way each frame = smooth "rubber band" follow
    this.mouseLast.x = lerp(this.mouseLast.x, this.mouseCurrent.x, 0.2);
    this.mouseLast.y = lerp(this.mouseLast.y, this.mouseCurrent.y, 0.2);
    this.mouseLast.x = Math.floor(this.mouseLast.x * 100) / 100;
    this.mouseLast.y = Math.floor(this.mouseLast.y * 100) / 100;
    this.cursor.style.transform = `translate3d(${this.mouseLast.x}px, ${this.mouseLast.y}px, 0)`;
    this.rAF = requestAnimationFrame(this.run);
  }
  requestAnimationFrame() {
    this.rAF = requestAnimationFrame(this.run);
  }
  addEvents() {
    window.addEventListener('mousemove', this.getMousePosition, false);
  }
  on() {
    this.addEvents();
    this.requestAnimationFrame();
  }
  init() {
    this.on();
  }
}

const cursor = new Cursor();
cursor.init();


/* ===== 2. PAGE TRANSITIONS =====

   HOW IT WORKS:
   LEAVING a page:
     1. You click a link that has data-wipe="SOME TEXT"
     2. We STOP the browser from leaving straight away (preventDefault)
     3. The red panel slides up and covers the screen
     4. We save the text in sessionStorage (the browser's short-term memory)
     5. THEN we go to the new page

   ARRIVING on the new page:
     6. A tiny script in the <head> sees the saved text and keeps the
        red panel covering the screen from the very first moment (no flash)
     7. The page builds itself behind the red
     8. revealPage() slides the red panel away upward
   ========================================================= */

const wipe = document.querySelector('.page-wipe');
const wipeText = document.querySelector('.wipe-text');

// true if we arrived here through a wipe (the <head> script added this class)
const arriving = document.documentElement.classList.contains('is-wiping');

// ARRIVING: pull the red panel away. Returns a timeline so pages can add it to their intro.
function revealPage() {
  wipeText.textContent = sessionStorage.getItem('wipeLabel') || '';
  sessionStorage.removeItem('wipeLabel');   // used once, then forget it

  return gsap.timeline({
    onComplete: function () {
      gsap.set(wipe, { autoAlpha: 0 });
      document.documentElement.classList.remove('is-wiping');
    }
  })
    .to(wipeText, { yPercent: -110, duration: 0.45, ease: 'power3.in' }, 0.15)
    .to(wipe, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '-=0.1');
}

// LEAVING: cover the screen, then go to the new page
function leaveTo(url, label) {
  sessionStorage.setItem('wipeLabel', label);
  wipeText.textContent = label;

  gsap.timeline({
    onComplete: function () { window.location.href = url; }
  })
    .fromTo(wipe, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, duration: 0.8, ease: 'power4.inOut' })
    .fromTo(wipeText, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'power3.out' }, '-=0.25')
    // the name glitches through random letters before landing
    .to(wipeText, {
      duration: 0.6,
      scrambleText: { text: label, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&@', revealDelay: 0.15, speed: 1 }
    }, '<')
    .to({}, { duration: 0.15 });   // tiny pause so you can read the text
}

// listen for clicks on ANY link with data-wipe (even links added later by JS)
document.addEventListener('click', function (e) {
  const link = e.target.closest('a[data-wipe]');
  if (!link) return;
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // let "open in new tab" work normally
  e.preventDefault();
  leaveTo(link.href, link.dataset.wipe);
});

// Browser "Back" button fix: some browsers restore the OLD page from memory
// with the red panel still covering it. If that happens, hide the panel.
window.addEventListener('pageshow', function (e) {
  if (e.persisted) {
    gsap.set(wipe, { autoAlpha: 0 });
    document.documentElement.classList.remove('is-wiping');
  }
});

// make these available to script.js and product.js
window.PageWipe = { arriving: arriving, revealPage: revealPage, leaveTo: leaveTo };


/* ===== 3. CART COUNTER =====
   localStorage = the browser's LONG-term memory (survives closing the tab).
   sessionStorage (used by the wipe) = SHORT-term memory (forgets when the tab closes).

   To empty the cart while testing: open the browser console (F12) and type
   localStorage.removeItem('kd-cart')   then refresh. */
const CART_KEY = 'kd-cart';

function getCartCount() {
  try { return parseInt(localStorage.getItem(CART_KEY) || '0', 10); }
  catch (err) { return 0; }   // some private-browsing modes block storage
}

function setCartCount(n) {
  try { localStorage.setItem(CART_KEY, n); } catch (err) {}
  document.querySelectorAll('.cart-count').forEach(function (el) {
    el.textContent = n;
    el.classList.toggle('has-items', n > 0);
  });
}

// the cart icon jumps and wobbles back (elastic ease)
function bumpCart() {
  gsap.fromTo('.cart', { scale: 1.6 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.35)' });
}

setCartCount(getCartCount());   // show the saved number as soon as the page opens

// the cart has no page yet, so clicking it just gives a little wiggle
document.querySelectorAll('.cart').forEach(function (cartLink) {
  cartLink.addEventListener('click', function (e) {
    e.preventDefault();
    gsap.fromTo(cartLink, { rotation: 0 }, { keyframes: { rotation: [-14, 12, -8, 5, 0] }, duration: 0.5 });
  });
});

window.Cart = { get: getCartCount, set: setCartCount, bump: bumpCart };


/* ===== 4. SCRAMBLE TEXT ON THE NAV DATE =====
   Hover over "DROP 001 — 01.01.2027": it glitches, then settles back */
document.querySelectorAll('.nav-date').forEach(function (el) {
  const original = el.textContent;

  el.addEventListener('mouseenter', function () {
    gsap.to(el, {
      duration: 0.9,
      overwrite: true,               // if you hover again quickly, restart cleanly
      scrambleText: {
        text: original,              // the text it lands on
        chars: '!<>-_/[]{}=+*^?#01', // the random characters it uses
        revealDelay: 0.25,           // stay fully scrambled for this long first
        speed: 0.6                   // how fast the random characters change
      }
    });
  });
});