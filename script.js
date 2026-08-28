// ====== EDIT DI SINI: isi catatan cintamu ======
const NOTE_TEXT = `Setiap kali aku melihat foto ini, aku teringat betapa beruntungnya aku memilikimu.
Terima kasih sudah selalu ada, di hari biasa maupun di hari istimewa.
Ini kado kecil, tapi rasa sayangku untukmu jauh lebih besar dari apapun.`;
// ================================================

document.addEventListener('DOMContentLoaded', () => {
  initFireflies();
  initFlow();
});

/* ---------- Scene flow: box -> envelope -> reveal ---------- */
function initFlow(){
  const sceneBox = document.getElementById('scene-box');
  const sceneEnvelope = document.getElementById('scene-envelope');
  const sceneReveal = document.getElementById('scene-reveal');
  const giftbox = document.getElementById('giftbox');
  const envelope = document.getElementById('envelope');

  const goTo = (fromEl, toEl) => {
    fromEl.classList.add('scene--out');
    setTimeout(() => {
      fromEl.hidden = true;
      fromEl.classList.remove('scene--out');
      toEl.hidden = false;
    }, 550);
  };

  const openBox = () => {
    if (giftbox.classList.contains('is-open')) return;
    giftbox.classList.add('is-open');
    setTimeout(() => goTo(sceneBox, sceneEnvelope), 900);
  };

  const openEnvelope = () => {
    if (envelope.classList.contains('is-open')) return;
    envelope.classList.add('is-open');
    setTimeout(() => {
      goTo(sceneEnvelope, sceneReveal);
      typewriter(document.getElementById('noteText'), NOTE_TEXT, 28);
      initPlayer();
    }, 1000);
  };

  bindActivate(giftbox, openBox);
  bindActivate(envelope, openEnvelope);
}

function bindActivate(el, handler){
  el.addEventListener('click', handler);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler();
    }
  });
}

/* ---------- Typewriter for the note ---------- */
function typewriter(el, text, speed){
  el.textContent = '';
  let i = 0;
  const tick = () => {
    if (i <= text.length){
      el.textContent = text.slice(0, i);
      i++;
      setTimeout(tick, speed);
    }
  };
  tick();
}

/* ---------- Music player ---------- */
function initPlayer(){
  const player = document.getElementById('player');
  const playBtn = document.getElementById('playBtn');
  const audio = document.getElementById('audio');
  let started = false;

  const play = () => {
    audio.play().then(() => {
      player.classList.add('is-playing');
    }).catch(() => {
      // autoplay ditolak browser, tunggu interaksi pengguna
    });
  };

  // Coba putar otomatis begitu amplop terbuka (biasanya diizinkan
  // karena berasal dari interaksi klik pengguna sebelumnya)
  if (!started){
    started = true;
    play();
  }

  playBtn.addEventListener('click', () => {
    if (audio.paused){
      play();
    } else {
      audio.pause();
      player.classList.remove('is-playing');
    }
  });
}

/* ---------- Ambient fireflies ---------- */
function initFireflies(){
  const canvas = document.getElementById('fireflies');
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const COUNT = reduceMotion ? 0 : 34;
  particles = Array.from({ length: COUNT }, () => spawn());

  function spawn(){
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.6,
      vy: -(Math.random() * 0.25 + 0.06),
      vx: (Math.random() - 0.5) * 0.15,
      a: Math.random() * 0.6 + 0.2,
      tw: Math.random() * Math.PI * 2
    };
  }

  function frame(){
    ctx.clearRect(0, 0, w, h);
    for (const p of particles){
      p.x += p.vx;
      p.y += p.vy;
      p.tw += 0.02;
      const alpha = p.a * (0.5 + 0.5 * Math.sin(p.tw));
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      ctx.beginPath();
      ctx.fillStyle = `rgba(217,184,119,${alpha})`;
      ctx.shadowColor = 'rgba(217,184,119,0.8)';
      ctx.shadowBlur = 6;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
}
