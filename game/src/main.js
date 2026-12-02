// Sunnyplot Garden — bootstrap: owns the canvas loop, keeps the DOM panels
// (seed pouch, calendar, harvest basket, header) in sync with the state,
// and applies the ?shot= / ?seed= screenshot presets.
import { CROPS, CROP_IDS, SEASONS, DAYS_PER_SEASON, GOAL_COINS } from './config.js';
import { makeRandom } from './random.js';
import { createSoundKit } from './audio.js';
import { createState } from './state.js';
import { endDay, sellBasket, season, seasonDay, basketCount, basketValue, buySeeds } from './garden.js';
import { renderGame, computeLayout } from './render.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sounds = createSoundKit();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const rng = makeRandom(seed * 7919 + 13);
let state = createState(seed);
let layout = null;

const shotName = params.get('shot');
if (shotName) applyShot(state, shotName);

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(320, Math.round(rect.width * dpr));
  canvas.height = Math.max(240, Math.round(rect.height * dpr));
  layout = computeLayout(canvas.width, canvas.height);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- DOM sync ---------------------------------------------------------------
const seedListEl = document.getElementById('seedList');
const basketListEl = document.getElementById('basketList');
const calSeasonsEl = document.getElementById('calSeasons');
const calDaysEl = document.getElementById('calDays');
const seasonNoteEl = document.getElementById('seasonNote');
const dayPillEl = document.getElementById('dayPill');
const weatherPillEl = document.getElementById('weatherPill');
const coinPillEl = document.getElementById('coinPill');
const goalTextEl = document.getElementById('goalText');
const goalFillEl = document.getElementById('goalFill');
const hintEl = document.getElementById('hint');
const sellBtnEl = document.getElementById('sellBtn');
const soundBtnEl = document.getElementById('soundBtn');
const toolCanEl = document.getElementById('toolCan');
const toolHarvestEl = document.getElementById('toolHarvest');

function seedCard(id) {
  const crop = CROPS[id];
  const btn = document.createElement('button');
  btn.className = 'seed';
  btn.dataset.crop = id;
  btn.innerHTML = `<span class="dot" style="background:${crop.color}"></span>
    <span class="nm">${crop.name}<small>${crop.days} days · ${crop.cost}🪙 · ${crop.season}</small></span>
    <span class="ct">×<span class="n">${state.seeds[id]}</span></span>`;
  btn.addEventListener('click', () => {
    sounds.unlock();
    if (state.seeds[id] <= 0) {
      input.flash(`Out of ${crop.name} seeds — buy more below.`, false);
      sounds.error();
      return;
    }
    input.selectTool(id);
    sounds.plant();
  });
  // Right-click a packet to buy 3 more with coins.
  btn.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    const res = buySeeds(state, id, 3);
    if (res.ok) { sounds.coin(); input.flash(`Bought 3 ${crop.name} seeds.`); }
    else { sounds.error(); input.flash(res.why, false); }
    syncDom();
  });
  btn.title = 'Click to plant · right-click to buy 3 more';
  return btn;
}

function syncDom() {
  // Header.
  const s = season(state);
  dayPillEl.textContent = state.over
    ? (state.won ? '🏆 Master Gardener!' : '❄️ Winter')
    : `Day ${state.day} · ${s} (${seasonDay(state)}/${DAYS_PER_SEASON})`;
  weatherPillEl.textContent = state.weather === 'rainy' ? '🌧️ Rainy' : state.weather === 'cloudy' ? '☁️ Cloudy' : '☀️ Sunny';
  coinPillEl.textContent = `🪙 ${state.coins}`;
  goalTextEl.textContent = `Goal ${Math.min(state.earned, GOAL_COINS)} / ${GOAL_COINS}`;
  goalFillEl.style.width = `${Math.min(100, (state.earned / GOAL_COINS) * 100)}%`;
  hintEl.innerHTML = state.hint;
  soundBtnEl.textContent = sounds.muted ? '🔇 Muted' : '🔊 Sound';

  // Seed pouch.
  seedListEl.innerHTML = '';
  for (const id of CROP_IDS) {
    const card = seedCard(id);
    if (state.tool === id) card.classList.add('sel');
    const count = card.querySelector('.ct');
    if (state.seeds[id] <= 0) count.classList.add('zero');
    seedListEl.appendChild(card);
  }
  const buyNote = document.createElement('p');
  buyNote.className = 'note';
  buyNote.textContent = 'Right-click a packet to buy 3 more seeds.';
  seedListEl.appendChild(buyNote);

  // Tool buttons.
  toolCanEl.classList.toggle('sel', state.tool === 'can');
  toolHarvestEl.classList.toggle('sel', state.tool === 'harvest');

  // Calendar.
  calSeasonsEl.innerHTML = '';
  for (const name of SEASONS) {
    const chip = document.createElement('span');
    chip.textContent = name;
    if (name === s) chip.classList.add('cur');
    calSeasonsEl.appendChild(chip);
  }
  calDaysEl.innerHTML = '';
  const today = seasonDay(state);
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cell = document.createElement('span');
    cell.textContent = String(d);
    if (state.over || d < today) cell.classList.add('done');
    else if (d === today && !state.over) cell.classList.add('today');
    calDaysEl.appendChild(cell);
  }
  const inSeason = CROP_IDS.filter((id) => CROPS[id].season === s);
  seasonNoteEl.textContent = state.over
    ? 'The year is over — press R to start a new garden.'
    : `In season now: ${inSeason.map((id) => CROPS[id].name).join(' + ')} sell for +50%.`;

  // Harvest basket.
  basketListEl.innerHTML = '';
  let any = false;
  for (const id of CROP_IDS) {
    if (state.basket[id] <= 0) continue;
    any = true;
    const row = document.createElement('div');
    row.className = 'basketRow';
    row.innerHTML = `<span>● ${CROPS[id].name}</span><b>×${state.basket[id]}</b>`;
    basketListEl.appendChild(row);
  }
  if (!any) {
    const row = document.createElement('div');
    row.className = 'basketRow';
    row.innerHTML = '<span>Empty — harvest ripe crops!</span>';
    basketListEl.appendChild(row);
  }
  const value = basketValue(state);
  sellBtnEl.textContent = value > 0 ? `Sell harvest (+${value} 🪙)` : 'Sell harvest';
  sellBtnEl.disabled = value <= 0 || state.over;
}

// --- actions ----------------------------------------------------------------
function doEndDay() {
  if (state.over) { input.flash('The season is over — press R to play again.', false); return; }
  sounds.unlock();
  const res = endDay(state, rng);
  if (res.ok) {
    if (res.ended) { sounds.win(); }
    else sounds.dayEnd();
  }
  syncDom();
}

function doSell() {
  const res = sellBasket(state);
  if (res.ok) {
    sounds.coin();
    input.flash(`Sold the harvest for ${res.value} coins!`);
    if (state.won) sounds.win();
  } else {
    sounds.error();
    input.flash(res.why, false);
  }
  syncDom();
}

function restart() {
  state = createState(seed);
  syncDom();
}

const input = bindInput({
  canvas,
  state,
  sounds,
  onChange: syncDom,
  getLayout: () => layout,
  endDay: doEndDay,
  sell: doSell,
  restart,
});

// Buttons.
document.getElementById('endDayBtn').addEventListener('click', doEndDay);
sellBtnEl.addEventListener('click', doSell);
soundBtnEl.addEventListener('click', () => {
  sounds.setMuted(!sounds.muted);
  syncDom();
});
document.getElementById('helpBtn').addEventListener('click', () => {
  document.getElementById('help').classList.add('open');
});
document.getElementById('helpClose').addEventListener('click', () => {
  document.getElementById('help').classList.remove('open');
});
document.getElementById('help').addEventListener('click', (event) => {
  if (event.target.id === 'help') event.target.classList.remove('open');
});

// --- main loop --------------------------------------------------------------
let lastNow = 0;
function frame(now) {
  // The gardener strolls toward the last touched bed.
  const g = state.gardener;
  const dx = g.tx - g.x;
  if (Math.abs(dx) > 0.002) {
    g.x += dx * 0.06;
    g.face = dx >= 0 ? 1 : -1;
  }
  // Watering effect fades shortly after a manual watering.
  if (state.fx.waterPlot >= 0 && state.fx.waterUntil !== Infinity && now > state.fx.waterUntil) {
    state.fx.waterPlot = -1;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  renderGame(ctx, state, canvas.width, canvas.height, now);
  lastNow = now;
  requestAnimationFrame(frame);
}

syncDom();
requestAnimationFrame(frame);
