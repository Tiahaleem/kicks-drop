/* =========================================================
   product.js — ONE product page that shows ANY colorway

   The link decides which shoe to show:
     product.html?color=ice-blue
     product.html?color=toxic-green
   ========================================================= */

gsap.registerPlugin(SplitText);


/* ===== 1. THE PRODUCTS =====
   All the info for each colorway lives here.
   The word on the left (e.g. 'ice-blue') is what goes in the link after ?color= */
const shoes = {
  'blood-red': {
    num: '01', name: 'BLOOD RED', price: '₦185,000',
    tint: '#ff1e1e', filter: 'none',
    desc: 'The original. Deep red Flyknit, a sole that feels like nothing, made for people who want to be seen.'
  },
  'ice-blue': {
    num: '02', name: 'ICE BLUE', price: '₦185,000',
    tint: '#2b7bff', filter: 'hue-rotate(205deg) saturate(1.1)',
    desc: 'Cool, calm, collected. A cold blue knit that keeps its head when everything else is on fire.'
  },
  'toxic-green': {
    num: '03', name: 'TOXIC GREEN', price: '₦190,000',
    tint: '#2fff5a', filter: 'hue-rotate(105deg) saturate(1.2)',
    desc: 'Loud on purpose. Electric green that you can spot from across the street.'
  },
  'sunset': {
    num: '04', name: 'SUNSET', price: '₦200,000',
    tint: '#ff8a1e', filter: 'hue-rotate(55deg) saturate(1.5) brightness(1.15)',
    desc: 'Warm orange like Lagos at 6pm. Easy to wear, hard to forget.'
  },
  'ghost': {
    num: '05', name: 'GHOST', price: '₦210,000',
    tint: '#bdbdbd', filter: 'grayscale(1) brightness(1.15) contrast(1.05)',
    desc: 'All grey, no noise. The quiet one in the drop, and the rarest.'
  }
};


/* ===== 2. READ THE URL AND FILL THE PAGE ===== */
// URLSearchParams reads the part of the link after the "?"
const params = new URLSearchParams(window.location.search);
let key = params.get('color');
if (!shoes[key]) key = 'blood-red';   // unknown or missing colour? show the red one
const shoe = shoes[key];

document.title = shoe.name + ' — KICKS DROP';

// every element with data-fill="name" gets shoe.name, data-fill="price" gets shoe.price, etc.
document.querySelectorAll('[data-fill]').forEach(function (el) {
  el.textContent = shoe[el.dataset.fill];
});

// colour the page: these CSS variables are used in style.css
const page = document.querySelector('.product');
page.style.setProperty('--tint', shoe.tint);
page.style.setProperty('--filter', shoe.filter);
document.querySelector('.p-shoe').alt = shoe.name + ' sneaker';

// "other colorways" thumbnails: one link for every shoe except this one
const othersList = document.querySelector('.p-others-list');
Object.keys(shoes).forEach(function (otherKey) {
  if (otherKey === key) return;
  const other = shoes[otherKey];

  const link = document.createElement('a');
  link.href = 'product.html?color=' + otherKey;
  link.className = 'p-other';
  link.dataset.wipe = other.name;   // the red wipe shows this name
  link.style.setProperty('--tint', other.tint);
  link.style.setProperty('--filter', other.filter);
  link.innerHTML = '<img src="image/shoe.png" alt="' + other.name + '">';
  othersList.appendChild(link);
});


/* ===== 3. SIZE PICKER + ADD TO CART ===== */
let chosenSize = null;
let busy = false;   // stops double-clicks while the animation is playing
const sizeMsg = document.querySelector('.p-size-msg');
const addBtn = document.querySelector('.p-add');
const addLabel = document.querySelector('.p-add-label');

document.querySelectorAll('.p-sizes button').forEach(function (btn) {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.p-sizes button').forEach(function (b) { b.classList.remove('selected'); });
    btn.classList.add('selected');
    chosenSize = btn.textContent;
    sizeMsg.textContent = '';
  });
});

// LOTTIE: load the tick animation (from LottieFiles) but don't play it yet
const tickAnim = lottie.loadAnimation({
  container: document.querySelector('.p-add-tick'),   // where to draw it
  renderer: 'svg',
  loop: false,
  autoplay: false,
  path: 'lottie/added.json'                           // the file you downloaded
});

addBtn.addEventListener('click', function () {
  if (busy) return;

  if (!chosenSize) {
    // no size picked: shake the sizes and show a message
    sizeMsg.textContent = 'PICK A SIZE FIRST';
    gsap.fromTo('.p-sizes', { x: 0 }, {
      keyframes: { x: [-12, 12, -8, 8, -4, 0] }, duration: 0.5, ease: 'power1.inOut'
    });
    return;
  }

  busy = true;

  // 1. button turns white, the Lottie tick plays
  addLabel.textContent = 'ADDED — SIZE ' + chosenSize;
  addBtn.classList.add('added');
  tickAnim.goToAndPlay(0, true);
  gsap.fromTo(addBtn, { scale: 0.95 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });

  // 2. confetti bursts from the button
  burstConfetti();

  // 3. a copy of the shoe flies into the cart (the count goes up when it lands)
  flyToCart();

  // 4. after 2.5 seconds, the button goes back to normal
  setTimeout(function () {
    addLabel.textContent = 'ADD TO CART';
    addBtn.classList.remove('added');
    busy = false;
  }, 2500);
});

// CONFETTI: canvas-confetti wants the start point as 0–1 of the screen (0.5 = middle)
function burstConfetti() {
  const b = addBtn.getBoundingClientRect();
  confetti({
    particleCount: 140,
    spread: 80,
    startVelocity: 45,
    origin: {
      x: (b.left + b.width / 2) / window.innerWidth,
      y: (b.top + b.height / 2) / window.innerHeight
    },
    colors: ['#ff1e1e', '#ffffff', shoe.tint],
    zIndex: 120
  });
}

// FLY TO CART: copy the shoe image, place it exactly over the real one, then fly it to the cart icon
function flyToCart() {
  const realShoe = document.querySelector('.p-shoe');
  const from = realShoe.getBoundingClientRect();                       // where the shoe is
  const to = document.querySelector('.cart').getBoundingClientRect();  // where the cart is

  const flyer = realShoe.cloneNode();
  flyer.removeAttribute('style');            // don't copy the floating animation
  flyer.className = 'fly-shoe';
  flyer.style.left = from.left + 'px';
  flyer.style.top = from.top + 'px';
  flyer.style.width = from.width + 'px';
  flyer.style.filter = shoe.filter;          // keep the right colour
  document.body.appendChild(flyer);

  // how far it has to travel (centre to centre)
  const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
  const dy = (to.top + to.height / 2) - (from.top + from.height / 2);

  gsap.timeline({
    onComplete: function () {
      flyer.remove();
      Cart.set(Cart.get() + 1);   // add 1 to the saved count
      Cart.bump();                // cart icon jumps
    }
  })
    // x and y use DIFFERENT eases. That's what makes it fly in a curve instead of a straight line
    .to(flyer, { x: dx, duration: 0.9, ease: 'power1.in' }, 0)
    .to(flyer, { y: dy, duration: 0.9, ease: 'back.in(1.7)' }, 0)
    .to(flyer, { scale: 0.06, rotation: -360, duration: 0.9, ease: 'power2.in' }, 0)
    .to(flyer, { opacity: 0, duration: 0.15 }, 0.8);
}


/* ===== 4. SHOE FOLLOWS THE MOUSE (same trick as the hero) ===== */
const stage = document.querySelector('.p-stage');
const pShoeWrap = document.querySelector('.p-shoe-wrap');
gsap.set(pShoeWrap, { transformPerspective: 1000 });

const pTiltY = gsap.quickTo(pShoeWrap, 'rotationY', { duration: 0.8, ease: 'power3' });
const pTiltX = gsap.quickTo(pShoeWrap, 'rotationX', { duration: 0.8, ease: 'power3' });
const pGhostX = gsap.quickTo('.p-ghost', 'x', { duration: 1.2, ease: 'power3' });

stage.addEventListener('mousemove', function (e) {
  const r = stage.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - 0.5;
  const py = (e.clientY - r.top) / r.height - 0.5;
  pTiltY(px * 30);
  pTiltX(-py * 20);
  pGhostX(-px * 60);
});

stage.addEventListener('mouseleave', function () {
  pTiltY(0); pTiltX(0); pGhostX(0);
});


/* ===== 5. INTRO ANIMATION ===== */
window.addEventListener('load', async function () {
  await document.fonts.ready;

  const split = SplitText.create('.p-name', { type: 'chars', mask: 'chars' });

  // start the price at ₦000,000 so the slot-machine roll has something to roll from
  document.querySelector('.p-price').textContent = shoe.price.replace(/[0-9]/g, '0');
  const intro = gsap.timeline();

  if (PageWipe.arriving) {
    intro.add(PageWipe.revealPage());          // red wipe slides away
  } else {
    intro.from('.product', { opacity: 0, duration: 0.6 });   // opened directly: simple fade
  }

  intro
    .from('.p-shoe', { x: 300, rotation: 25, opacity: 0, duration: 1.2, ease: 'power4.out' }, '-=0.5')
    .from('.p-ghost', { opacity: 0, scale: 1.2, duration: 1 }, '<')
    .from(split.chars, { yPercent: 110, duration: 0.7, stagger: 0.04, ease: 'power4.out' }, '<0.1')
    // price rolls through NUMBERS ONLY, like a slot machine, then lands on the real price
    .to('.p-price', {
      duration: 1.4,
      scrambleText: { text: shoe.price, chars: '0123456789', revealDelay: 0.4, speed: 0.4 }
    }, '<0.2')
    .from('.p-info > *:not(.p-name)', { y: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' }, '<0.2')
    .add(function () {
      // shoe floats forever
      gsap.to('.p-shoe', { y: -18, rotation: -3, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
});