// Sunnyplot Garden — the rules: planting, watering, growing, harvesting,
// selling, weather and the day/season cycle. No drawing lives here.
import {
  CROPS, CROP_IDS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS,
  seasonOfDay, seasonDayOf, sellPrice, stageOfPlot,
} from './config.js';

export { seasonOfDay, seasonDayOf, sellPrice, stageOfPlot };

export function season(state) {
  return seasonOfDay(state.day);
}

export function seasonDay(state) {
  return seasonDayOf(state.day);
}

export function readyCount(state) {
  return state.plots.filter((p) => p.crop && stageOfPlot(p) === 4).length;
}

export function basketCount(state) {
  return CROP_IDS.reduce((sum, id) => sum + state.basket[id], 0);
}

export function basketValue(state) {
  const s = season(state);
  return CROP_IDS.reduce((sum, id) => sum + state.basket[id] * sellPrice(id, s), 0);
}

export function plantSeed(state, plotIndex, cropId) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop) return { ok: false, why: 'That bed is already planted.' };
  if (!CROPS[cropId]) return { ok: false, why: 'Pick a seed first.' };
  if (state.seeds[cropId] <= 0) return { ok: false, why: `No ${CROPS[cropId].name} seeds left — buy more with coins.` };
  if (state.coins < CROPS[cropId].cost) return { ok: false, why: `A ${CROPS[cropId].name} seed costs ${CROPS[cropId].cost} coins.` };
  state.coins -= CROPS[cropId].cost;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.moist = false;
  state.stats.planted += 1;
  state.hint = `${CROPS[cropId].name} planted! Water it with the can so it grows overnight.`;
  return { ok: true };
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return { ok: false, why: '' };
  if (!plot.crop) return { ok: false, why: 'Nothing planted here yet.' };
  if (plot.moist) return { ok: false, why: 'This bed is already watered.' };
  if (stageOfPlot(plot) === 4) return { ok: false, why: 'This crop is ready — harvest it instead!' };
  plot.moist = true;
  state.stats.watered += 1;
  state.fx.waterPlot = plotIndex;
  state.fx.waterUntil = performance.now() + 900;
  state.hint = 'Watered! This bed will grow when the day ends.';
  return { ok: true };
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return { ok: false, why: 'Nothing to harvest here.' };
  if (stageOfPlot(plot) !== 4) return { ok: false, why: 'Not ripe yet — keep watering it.' };
  const id = plot.crop;
  state.basket[id] += 1;
  state.stats.harvested += 1;
  state.plots[plotIndex] = { crop: null, growth: 0, moist: false, row: plot.row, col: plot.col };
  state.hint = `${CROPS[id].name} harvested into your basket. Sell it for coins!`;
  return { ok: true, crop: id };
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return { ok: false, why: 'Your basket is empty.' };
  state.coins += value;
  state.earned += value;
  state.stats.sold += basketCount(state);
  for (const id of CROP_IDS) state.basket[id] = 0;
  state.hint = `Sold the harvest for ${value} coins!`;
  if (state.earned >= GOAL_COINS && !state.over) {
    state.over = true;
    state.won = true;
    state.hint = 'Goal reached — you are a Master Gardener!';
  }
  return { ok: true, value };
}

// Roll the next day's weather with the state's seeded random source.
export function rollWeather(rng) {
  const roll = rng();
  if (roll < 0.22) return 'rainy';
  if (roll < 0.5) return 'cloudy';
  return 'sunny';
}

export function endDay(state, rng) {
  if (state.over) return { ok: false, why: 'The season is over.' };
  // Rain waters every planted bed for free.
  if (state.weather === 'rainy') {
    for (const plot of state.plots) if (plot.crop) plot.moist = true;
  }
  // Watered beds grow one step; soil dries overnight.
  let grew = 0;
  for (const plot of state.plots) {
    if (plot.crop && plot.moist && stageOfPlot(plot) < 4) {
      plot.growth += 1;
      grew += 1;
    }
    plot.moist = false;
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.earned >= GOAL_COINS;
    state.hint = state.won
      ? 'Winter arrives — goal reached! You are a Master Gardener!'
      : 'Winter arrives. The goal slipped away — try again, gardener!';
    return { ok: true, grew, ended: true };
  }
  state.weather = rollWeather(rng);
  state.hint = state.weather === 'rainy'
    ? `Day ${state.day}: rain is coming — every bed gets watered for free!`
    : `Day ${state.day} begins. ${grew} bed${grew === 1 ? '' : 's'} grew overnight.`;
  return { ok: true, grew, ended: false };
}

export function buySeeds(state, cropId, count) {
  const cost = CROPS[cropId].cost * count;
  if (state.coins < cost) return { ok: false, why: `Need ${cost} coins for ${count} ${CROPS[cropId].name} seeds.` };
  state.coins -= cost;
  state.seeds[cropId] += count;
  return { ok: true };
}
