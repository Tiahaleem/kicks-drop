/* =========================================================
   KICKS DROP — script.js

   Sections in this file:
   0. Setup
   1. Smooth scrolling (Lenis)
   2. Magnetic buttons
   3. Custom cursor (now in shared.js)
   4. Hover sound
   5. Hero mouse effects (3D tilt + spotlight)
   6. Intro: preloader + hero animation
   7. Scroll animations (hero exit, anatomy, colorways, countdown)
   8. Countdown timer
   9. Colorway card tilt
   10. Spin it: the 3D shoe (model-viewer)
   11. Don't sleep on it: letters run away from the mouse
   12. Apple-style frame sequence (scroll plays 120 images)
   ========================================================= */


/* ===== 0. SETUP ===== */
gsap.registerPlugin(SplitText, ScrollTrigger);

// always start at the top of the page on refresh
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);


/* ===== 1. SMOOTH SCROLLING (Lenis) =====
   Lenis makes the mouse wheel glide instead of jump.
   The 3 lines after it keep GSAP ScrollTrigger in sync with it. */
const lenis = new Lenis({ lerp: 0.09 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();   // locked while the preloader plays


/* ===== 2. MAGNETIC BUTTONS =====
   Based on "Magnetic button with sound" by Gabriel Norman (CodePen).
   Changed so it works with MORE than one button on the page. */
var cerchio = document.querySelectorAll('.cerchio');

$(document).on('mousemove touch', function (e) {
  var anyNear = false;
  cerchio.forEach(function (elem) {
    if (magnetize(elem, e)) anyNear = true;
  });
  // cursor grows + turns red if the mouse is near ANY button
  $('.js-cursor').toggleClass('active', anyNear);
});

function magnetize(el, e) {
  var mX = e.pageX,
      mY = e.pageY;
  const item = $(el);

  const customDist = item.data('dist') * 20 || 120;
  const centerX = item.offset().left + (item.width() / 2);
  const centerY = item.offset().top + (item.height() / 2);

  var deltaX = Math.floor((centerX - mX)) * -0.45;
  var deltaY = Math.floor((centerY - mY)) * -0.45;

  var distance = calculateDistance(item, mX, mY);

  if (distance < customDist) {
    gsap.to(item, { duration: 0.5, y: deltaY, x: deltaX, scale: 1.1, overwrite: 'auto' });
    item.addClass('magnet');
    return true;
  } else {
    gsap.to(item, { duration: 0.6, y: 0, x: 0, scale: 1, overwrite: 'auto' });
    item.removeClass('magnet');
    return false;
  }
}

function calculateDistance(elem, mouseX, mouseY) {
  return Math.floor(Math.sqrt(
    Math.pow(mouseX - (elem.offset().left + (elem.width() / 2)), 2) +
    Math.pow(mouseY - (elem.offset().top + (elem.height() / 2)), 2)
  ));
}


/* ===== 3. CUSTOM CURSOR =====
   Moved to shared.js, because the product page uses it too. */


/* ===== 4. HOVER SOUND (browsers block sound until you click once) ===== */
var SoundHover = $('#sound-hover')[0];
$('.trigger-audio').on('mouseenter', function () {
  SoundHover.currentTime = 0;
  SoundHover.play().catch(function () {});
});


/* ===== 5. HERO MOUSE EFFECTS =====
   quickTo = a super-fast way to keep sending new values to GSAP
   (perfect for things that follow the mouse) */
const hero = document.querySelector('.hero');
const shoeWrap = document.querySelector('.hero-shoe-wrap');
gsap.set(shoeWrap, { transformPerspective: 1000 });

const tiltY  = gsap.quickTo(shoeWrap, 'rotationY', { duration: 0.8, ease: 'power3' });
const tiltX  = gsap.quickTo(shoeWrap, 'rotationX', { duration: 0.8, ease: 'power3' });
const shiftX = gsap.quickTo(shoeWrap, 'x', { duration: 0.8, ease: 'power3' });
const bgX    = gsap.quickTo('.bg-text', 'x', { duration: 1.2, ease: 'power3' });

hero.addEventListener('mousemove', function (e) {
  const r = hero.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 (left) to 0.5 (right)
  const py = (e.clientY - r.top) / r.height - 0.5;   // -0.5 (top) to 0.5 (bottom)

  tiltY(px * 30);      // shoe turns toward the mouse
  tiltX(-py * 20);
  shiftX(px * 40);
  bgX(-px * 80);       // background text moves the opposite way = depth

  // move the red spotlight
  hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
});

hero.addEventListener('mouseleave', function () {
  tiltY(0); tiltX(0); shiftX(0); bgX(0);
});


/* ===== 6. INTRO: PRELOADER + HERO =====
   Waits for the page, images AND fonts to load, then plays in order */
window.addEventListener('load', async function () {
  await document.fonts.ready;

  gsap.set('.hero', { autoAlpha: 1 });
  const split = SplitText.create('.hero-title', { type: 'chars', mask: 'chars' });

  const countEl = document.querySelector('.count');
  const counter = { val: 0 };

  const intro = gsap.timeline({
    onComplete: function () { lenis.start(); }   // unlock scrolling
  });

  if (PageWipe.arriving) {
    // coming back from a product page: skip the preloader, just pull the red wipe away
    gsap.set('.preloader', { display: 'none' });
    intro.add(PageWipe.revealPage());
  } else {
    // first visit: preloader counts 0 -> 100, then the red curtain slides up
    intro
      .to(counter, {
        val: 100, duration: 1.6, ease: 'power2.inOut',
        onUpdate: function () { countEl.textContent = Math.round(counter.val); }
      })
      .to('.preloader-bar span', { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
      .to('.preloader-inner', { yPercent: -40, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.15')
      .to('.preloader', { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '-=0.2');
  }

  intro
    // hero: shoe drops in and bounces
    .from('.hero-shoe', { y: -700, rotation: -25, opacity: 0, duration: 1.2, ease: 'bounce.out' }, '-=0.45')
    // title letters rise one by one
    .from(split.chars, { yPercent: 110, duration: 0.7, stagger: 0.04, ease: 'power4.out' }, '-=0.9')
    .from('.bg-text', { opacity: 0, scale: 1.2, duration: 1 }, '-=0.6')
    .from('.nav, .scroll-hint', { autoAlpha: 0, y: -15, duration: 0.6, stagger: 0.1 }, '-=0.7')
    .from('.hero .cerchio', { autoAlpha: 0, duration: 0.6 }, '<')
    // shoe floats forever
    .add(function () {
      gsap.to('.hero-shoe', {
        y: -20, rotation: -3,
        duration: 2, ease: 'sine.inOut',
        yoyo: true, repeat: -1
      });
    });

  initScrollAnimations();
});


/* ===== 7. SCROLL ANIMATIONS ===== */
function initScrollAnimations() {

  /* --- 7a. hero exit: things drift apart as you scroll away --- */
  const heroOut = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  heroOut
    .to('.hero-title', { yPercent: -80, opacity: 0, ease: 'none' }, 0)
    .to('.hero-shoe-wrap', { y: 160, scale: 0.85, ease: 'none' }, 0)
    .to('.bg-text', { scale: 1.3, opacity: 0, ease: 'none' }, 0);


  /* --- 7b. ANATOMY: pinned scene ---
     shoe spins in -> white floods from the centre -> labels draw out */
  gsap.set('.anatomy-shoe', { xPercent: -50, yPercent: -50 });

  const anatomy = gsap.timeline({
    scrollTrigger: {
      trigger: '.anatomy',
      start: 'top top',
      end: '+=3200',          // 3200px of scrolling for the whole scene
      scrub: 1,
      pin: true,
      invalidateOnRefresh: true
      // markers: true
    }
  });

  anatomy
    // 1. shoe flies in from bottom-left with a full 3D spin
    .fromTo('.anatomy-shoe',
      { x: () => -window.innerWidth * 0.55, y: 250, scale: 0.4, rotation: -40, rotationY: 0, transformPerspective: 1000 },
      { x: 0, y: 0, scale: 1, rotation: 0, rotationY: 360, duration: 1.4, ease: 'power2.out' },
      0)
    // 2. white circle floods out from the centre
    .fromTo('.flood',
      { clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(75% at 50% 50%)', duration: 1, ease: 'power2.inOut' },
      0.9)
    // 3. giant outline text slides sideways behind the shoe
    .fromTo('.giant-text', { xPercent: 5 }, { xPercent: -45, duration: 3.2, ease: 'none' }, 0.9);

  // 4. each label: dot pops -> line draws -> text slides in
  gsap.utils.toArray('.hotspot').forEach(function (spot, i) {
    const at = 2 + i * 0.45;
    const fromLeft = spot.classList.contains('left');
    anatomy
      .from(spot.querySelector('.dot'),   { scale: 0, duration: 0.2, ease: 'back.out(3)' }, at)
      .from(spot.querySelector('.line'),  { scaleX: 0, duration: 0.3, ease: 'power2.out' }, at + 0.1)
      .from(spot.querySelector('.label'), { opacity: 0, x: fromLeft ? 20 : -20, duration: 0.3 }, at + 0.3);
  });

  anatomy.to({}, { duration: 0.6 });   // short pause at the end before un-pinning


  /* --- 7c. COLORWAYS: vertical scroll moves the cards sideways --- */
  const track = document.querySelector('.cw-track');
  const distance = function () { return track.scrollWidth - window.innerWidth; };

  const sideways = gsap.to(track, {
    x: function () { return -distance(); },
    ease: 'none',
    scrollTrigger: {
      trigger: '.colorways',
      start: 'top top',
      end: function () { return '+=' + distance(); },
      scrub: 1,
      pin: true,
      invalidateOnRefresh: true
    }
  });

  // each shoe swings into place as its card slides in
  gsap.utils.toArray('.cw-card').forEach(function (card) {
    gsap.fromTo(card.querySelector('.cw-shoe'),
      { rotation: -25, x: 80 },
      {
        rotation: 0, x: 0, ease: 'none',
        scrollTrigger: {
          trigger: card,
          containerAnimation: sideways,   // "watch the sideways scroll, not the normal one"
          start: 'left right',
          end: 'center center',
          scrub: true
        }
      });
  });


  // each colorway NAME decodes from random letters as its card slides in
  gsap.utils.toArray('.cw-card h3').forEach(function (title) {
    const realName = title.textContent;
    ScrollTrigger.create({
      trigger: title.closest('.cw-card'),
      containerAnimation: sideways,
      start: 'left 80%',
      onEnter: decode,
      onEnterBack: decode
    });
    function decode() {
      gsap.to(title, {
        duration: 1, overwrite: true,
        scrambleText: { text: realName, chars: 'upperCase', revealDelay: 0.3, speed: 0.5 }
      });
    }
  });


  /* --- 7c2. FRAME SEQUENCE (section 12) --- */
  initSequence();


  /* --- 7d. COUNTDOWN: numbers rise in when you reach the section --- */
  gsap.from('.cd-unit', {
    y: 80, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '.countdown', start: 'top 65%' }
  });

  gsap.from('.cd-ghost', {
    scale: 1.4, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.countdown', start: 'top bottom', end: 'center center', scrub: true }
  });

  initSpinAnimations();   // the 3D section (section 10)
  initSleepSection();     // the "don't sleep on it" letters (section 11)

  ScrollTrigger.refresh();
}


/* ===== 8. COUNTDOWN TIMER ===== */
const dropDate = new Date('2027-01-01T00:00:00');   // change this to any date you want

// puts a new number in a box; the old one rolls up and out, the new one rolls in
function setUnit(box, value) {
  if (box.dataset.value === value) return;   // nothing changed, do nothing
  box.dataset.value = value;

  const oldNum = box.querySelector('span');
  const newNum = document.createElement('span');
  newNum.textContent = value;
  box.appendChild(newNum);

  if (oldNum) {
    gsap.to(oldNum, {
      yPercent: -100, opacity: 0, duration: 0.5, ease: 'power3.inOut',
      onComplete: function () { oldNum.remove(); }
    });
    gsap.fromTo(newNum, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.inOut' });
  }
}

function tick() {
  let diff = Math.max(0, dropDate - new Date());   // milliseconds left

  const days  = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000) % 24;
  const mins  = Math.floor(diff / 60000) % 60;
  const secs  = Math.floor(diff / 1000) % 60;

  const pad = function (n) { return String(n).padStart(2, '0'); };

  setUnit(document.querySelector('[data-unit="days"]'), pad(days));
  setUnit(document.querySelector('[data-unit="hours"]'), pad(hours));
  setUnit(document.querySelector('[data-unit="mins"]'), pad(mins));
  setUnit(document.querySelector('[data-unit="secs"]'), pad(secs));

  if (diff === 0) {
    document.querySelector('.cd-kicker').textContent = 'DROP 001 IS LIVE 🔥';
  }
}

tick();
setInterval(tick, 1000);


/* ===== 9. COLORWAY CARD TILT (3D tilt toward the mouse) ===== */
document.querySelectorAll('.cw-card').forEach(function (card) {
  const shoe = card.querySelector('.cw-shoe-wrap');

  card.addEventListener('mousemove', function (e) {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;

    gsap.to(card, { rotationY: px * 16, rotationX: -py * 16, transformPerspective: 900, duration: 0.4 });
    gsap.to(shoe, { x: px * 30, y: py * 30, duration: 0.4 });   // shoe moves more = depth
  });

  card.addEventListener('mouseleave', function () {
    gsap.to(card, { rotationY: 0, rotationX: 0, duration: 0.6, ease: 'power3.out' });
    gsap.to(shoe, { x: 0, y: 0, duration: 0.6, ease: 'power3.out' });
  });
});


/* ===== 10. SPIN IT — the 3D shoe (model-viewer) ===== */
const shoe3d = document.querySelector('#shoe3d');
const mvBar = document.querySelector('.mv-progress');

// red loading bar: model-viewer tells us how much of the 3D file has loaded (0 to 1)
shoe3d.addEventListener('progress', function (e) {
  mvBar.querySelector('span').style.transform = 'scaleX(' + e.detail.totalProgress + ')';
  if (e.detail.totalProgress === 1) mvBar.classList.add('done');
});

// colour buttons: switch the colour variant that's built into the 3D file
document.querySelectorAll('.variant-btns button').forEach(function (btn) {
  btn.addEventListener('click', function () {
    shoe3d.variantName = btn.dataset.variant;   // this one line changes the colour

    document.querySelectorAll('.variant-btns button').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');

    // little "pop" so the change feels physical
    gsap.fromTo(shoe3d, { scale: 0.94 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
  });
});

// scroll animations for this section
// (called from initScrollAnimations so they're created AFTER the pinned sections above)
function initSpinAnimations() {
  // when the section scrolls into view: heading rises, shoe grows in, buttons pop up
  gsap.from('.spin-head > *', {
    y: 60, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '.spin', start: 'top 70%' }
  });
  gsap.from('#shoe3d', {
    scale: 0.6, opacity: 0, duration: 1.2, ease: 'power3.out',
    scrollTrigger: { trigger: '.spin', start: 'top 60%' }
  });
  gsap.from('.variant-btns button', {
    y: 30, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.variant-btns', start: 'top 90%' }
  });
  gsap.from('.spin-ghost', {
    scale: 1.3, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.spin', start: 'top bottom', end: 'center center', scrub: true }
  });
}


/* ===== 11. DON'T SLEEP ON IT — letters run away from the mouse =====
   Same idea as the COP NOW magnet, but:
   - done for EVERY letter separately
   - REVERSED: letters move AWAY from the mouse instead of toward it */
function initSleepSection() {
  const section = document.querySelector('.sleep');
  const split = SplitText.create('.sleep-text', { type: 'chars' });
  const letters = split.chars;

  // letters fly in from below in a random order when you reach the section
  gsap.from(letters, {
    yPercent: 120, opacity: 0, rotation: 15,
    duration: 0.8, ease: 'power4.out',
    stagger: { each: 0.03, from: 'random' },
    scrollTrigger: { trigger: '.sleep', start: 'top 70%' }
  });

  // one set of "quick setters" per letter. Elastic ease = springs back with a wobble
  const movers = letters.map(function (letter) {
    return {
      el: letter,
      x: gsap.quickTo(letter, 'x', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }),
      y: gsap.quickTo(letter, 'y', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }),
      r: gsap.quickTo(letter, 'rotation', { duration: 0.9, ease: 'elastic.out(1, 0.4)' })
    };
  });

  const radius = 180;   // how close the mouse must be (in px) before a letter reacts
  const power = 90;     // how far a letter can be pushed (in px)

  section.addEventListener('mousemove', function (e) {
    movers.forEach(function (m) {
      // where the letter's centre is RIGHT NOW, minus how far we've already pushed it = its "home"
      const r = m.el.getBoundingClientRect();
      const homeX = r.left + r.width / 2 - gsap.getProperty(m.el, 'x');
      const homeY = r.top + r.height / 2 - gsap.getProperty(m.el, 'y');

      const dx = homeX - e.clientX;
      const dy = homeY - e.clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < radius) {
        const force = 1 - dist / radius;          // 1 = mouse right on it, 0 = edge of the radius
        const angle = Math.atan2(dy, dx);         // direction from the mouse to the letter
        m.x(Math.cos(angle) * force * power);     // push it along that direction
        m.y(Math.sin(angle) * force * power);
        m.r((dx > 0 ? 1 : -1) * force * 30);      // and tilt it
      } else {
        m.x(0); m.y(0); m.r(0);                   // too far: spring back home
      }
    });
  });

  section.addEventListener('mouseleave', function () {
    movers.forEach(function (m) { m.x(0); m.y(0); m.r(0); });
  });
}


/* ===== 12. APPLE-STYLE FRAME SEQUENCE =====
   Apple doesn't scroll a real video. They:
   1. export the video as lots of separate images (we have 120 in frames/)
   2. load them all
   3. draw ONE of them on a <canvas>: which one depends on how far you've scrolled
   Scroll forward = next images, scroll back = previous ones. It looks like a video. */
const SEQ_FRAMES = 120;
const seqCanvas = document.querySelector('.seq-canvas');
const seqCtx = seqCanvas.getContext('2d');
const seqImages = [];
const seqState = { frame: 0 };   // GSAP animates this number from 0 to 119
let seqLoaded = 0;

// frame 0 -> "frames/frame-001.webp", frame 119 -> "frames/frame-120.webp"
function framePath(i) {
  return 'frames/frame-' + String(i + 1).padStart(3, '0') + '.webp';
}

// load all 120 images (the browser downloads them in the background)
function loadSequence() {
  for (let i = 0; i < SEQ_FRAMES; i++) {
    const img = new Image();
    img.onload = function () {
      seqLoaded++;
      document.querySelector('.seq-pct').textContent = Math.round(seqLoaded / SEQ_FRAMES * 100);
      if (seqLoaded === SEQ_FRAMES) gsap.to('.seq-loading', { autoAlpha: 0, duration: 0.4 });
      if (i === Math.round(seqState.frame)) drawFrame();   // draw it if it's the one we're waiting for
    };
    img.src = framePath(i);
    seqImages.push(img);
  }
}

// make the canvas match its size on screen (x2 on sharp "retina" screens)
function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  seqCanvas.width = seqCanvas.clientWidth * dpr;
  seqCanvas.height = seqCanvas.clientHeight * dpr;
  drawFrame();
}

// draw the current frame in the middle of the canvas
function drawFrame() {
  const i = Math.round(seqState.frame);
  const img = seqImages[i];
  if (!img || !img.complete || !img.naturalWidth) return;   // not downloaded yet

  const cw = seqCanvas.width;
  const ch = seqCanvas.height;
  let scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);   // fit inside
  if (cw < ch) scale *= 1.6;                                             // phones (tall screens): a bit bigger
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;

  const x = (cw - w) / 2;
  const y = (ch - h) / 2;

  seqCtx.clearRect(0, 0, cw, ch);
  seqCtx.globalCompositeOperation = 'source-over';
  seqCtx.drawImage(img, x, y, w, h);

  // soften the 4 edges of the image so you never see a hard line (matters in the zoomed frames)
  // "destination-in" = keep only the parts of the image where this gradient is solid
  seqCtx.globalCompositeOperation = 'destination-in';
  const fadeX = seqCtx.createLinearGradient(x, 0, x + w, 0);
  fadeX.addColorStop(0, 'rgba(0,0,0,0)');
  fadeX.addColorStop(0.08, 'rgba(0,0,0,1)');
  fadeX.addColorStop(0.92, 'rgba(0,0,0,1)');
  fadeX.addColorStop(1, 'rgba(0,0,0,0)');
  seqCtx.fillStyle = fadeX;
  seqCtx.fillRect(0, 0, cw, ch);

  const fadeY = seqCtx.createLinearGradient(0, y, 0, y + h);
  fadeY.addColorStop(0, 'rgba(0,0,0,0)');
  fadeY.addColorStop(0.08, 'rgba(0,0,0,1)');
  fadeY.addColorStop(0.92, 'rgba(0,0,0,1)');
  fadeY.addColorStop(1, 'rgba(0,0,0,0)');
  seqCtx.fillStyle = fadeY;
  seqCtx.fillRect(0, 0, cw, ch);
  seqCtx.globalCompositeOperation = 'source-over';

  document.querySelector('.seq-frame').textContent = String(i + 1).padStart(3, '0');
}

function initSequence() {
  loadSequence();
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);

  const seq = gsap.timeline({
    scrollTrigger: {
      trigger: '.sequence',
      start: 'top top',
      end: '+=3000',     // 3000px of scrolling plays all 120 frames
      scrub: 0.5,
      pin: true
    }
  });

  // the "video": move the frame number from 0 to 119, and redraw every time it changes
  seq.to(seqState, {
    frame: SEQ_FRAMES - 1,
    snap: 'frame',       // whole numbers only (there's no frame 45.7!)
    ease: 'none',
    duration: 1,
    onUpdate: drawFrame
  }, 0);

  // captions swap at different points of the "video" (0 = start, 1 = end)
  const caps = gsap.utils.toArray('.seq-cap');
  seq
    .fromTo(caps[0], { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.07 }, 0.04)
    .to(caps[0], { y: -40, opacity: 0, duration: 0.07 }, 0.28)
    .fromTo(caps[1], { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.07 }, 0.38)
    .to(caps[1], { y: -40, opacity: 0, duration: 0.07 }, 0.62)
    .fromTo(caps[2], { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.07 }, 0.78);   // the zoom starts here
}