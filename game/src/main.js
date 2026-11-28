import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createGame } from './game.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const urlParams = new URLSearchParams(window.location.search);
const seed = parseInt(urlParams.get('seed')) || Math.floor(Math.random() * 1000000);
const shotName = urlParams.get('shot');

const audio = createAudio();
const game = createGame(seed, audio);

try {
  game.state.best = parseInt(localStorage.getItem('turkey-run-best')) || 0;
} catch (e) {}

function setStatus(text) { status.textContent = text; }

function resize() {
  const dpr = Math.min(window.devicePixelRatio, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}
window.addEventListener('resize', resize);
resize();

function draw() {
  const w = canvas.width;
  const h = canvas.height;
  const scale = Math.min(w / VIEW.width, h / VIEW.height);
  const sw = VIEW.width * scale;
  const sh = VIEW.height * scale;
  const x = (w - sw) / 2;
  const y = (h - sh) / 2;

  ctx.fillStyle = '#1a120b';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  game.draw(ctx, performance.now() / 1000);
  ctx.restore();
}

let paused = false;
const input = { jump: false, duck: false, slow: false, sprint: false };
const keys = {};

window.addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = true;
  if (e.code === 'Space' || e.code === 'Enter') {
    if (game.state.screen !== 'play') {
      game.start();
      audio.unlock();
      setStatus('Playing');
    } else {
      input.jump = true;
    }
  }
  if (e.code === 'ArrowUp') input.jump = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') input.duck = true;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.slow = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.sprint = true;
  if (e.code === 'KeyP' || e.code === 'Escape') paused = !paused;
  if (e.code === 'KeyM') {
    game.state.muted = !game.state.muted;
    audio.setMuted(game.state.muted);
  }
  if (paused) setStatus('Paused');
  else if (game.state.screen === 'play') setStatus('Playing');
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') input.duck = false;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.slow = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.sprint = false;
});

canvas.addEventListener('click', () => {
  if (game.state.screen !== 'play') {
    game.start();
    audio.unlock();
    setStatus('Playing');
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) paused = true;
});

if (shotName) {
  const stage = parseInt(urlParams.get('stage')) || 1;
  const result = urlParams.get('result');
  game.stageShot(shotName, { stage, result });
  requestAnimationFrame(() => {
    draw();
    requestAnimationFrame(() => {
      draw();
      window.__shotReady = true;
    });
  });
} else {
  let lastTime = performance.now();
  let accumulator = 0;
  function loop(now) {
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.25) dt = 0.25;
    accumulator += dt;
    
    while (accumulator >= 1/60) {
      if (!paused) {
        game.step(1/60, input);
        input.jump = false;
        if (game.state.screen === 'caught' || game.state.screen === 'escaped') {
          setStatus(`${game.state.screen === 'caught' ? 'Caught!' : 'Escaped!'} Score: ${game.state.score}`);
          try {
            if (game.state.score > game.state.best) {
              game.state.best = game.state.score;
              localStorage.setItem('turkey-run-best', game.state.best);
            }
          } catch(e) {}
        }
      }
      accumulator -= 1/60;
    }
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
