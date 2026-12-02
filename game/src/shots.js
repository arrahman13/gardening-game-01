// Sunnyplot Garden — deterministic screenshot presets. `?shot=<name>` rebuilds
// the state into a staged garden so every screenshot is a real render of the
// game's own code, with beds at several growth stages, the watering can in
// hand, both inventories and the season calendar on screen.
import { createState } from './state.js';
import { CROPS } from './config.js';

function setPlot(state, index, crop, growth, moist) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.growth = growth;
  plot.moist = moist;
}

// Growth values: stage = floor(min(1, growth/days) * 5), capped at 4, so
// growth == days is ready. Aim at the middle of the stage's band; fast
// crops simply skip a band (a radish jumps sprout to growing in one day).
function growthFor(crop, stage) {
  const days = CROPS[crop].days;
  if (stage >= 4) return days;
  if (stage <= 0) return 0;
  return Math.max(1, Math.round(((stage + 0.5) / 5) * days));
}

const PRESETS = {
  // Cover: a lush Summer garden mid-day, gardener watering, everything visible.
  cover(state) {
    state.day = 16; state.coins = 212; state.earned = 212; state.weather = 'sunny';
    state.seeds = { radish: 5, carrot: 4, sunflower: 3, tomato: 4, strawberry: 2, pumpkin: 2 };
    state.basket = { radish: 1, carrot: 2, sunflower: 2, tomato: 3, strawberry: 1, pumpkin: 0 };
    const layout = [
      ['tomato', 4, false], ['sunflower', 4, false], ['tomato', 3, true], ['carrot', 2, true], ['radish', 1, true], ['strawberry', 3, false],
      ['pumpkin', 3, true], ['tomato', 4, false], ['carrot', 4, false], ['sunflower', 2, true], ['strawberry', 1, true], ['radish', 0, false],
      ['carrot', 3, true], ['pumpkin', 2, true], ['strawberry', 4, false], ['tomato', 2, true], ['sunflower', 3, false], ['radish', 4, false],
      [null, 0, true], ['tomato', 1, true], ['carrot', 0, false], ['pumpkin', 4, false], ['strawberry', 2, true], ['sunflower', 1, true],
    ];
    layout.forEach(([crop, stage, moist], i) => {
      if (crop) setPlot(state, i, crop, growthFor(crop, stage), moist);
      else state.plots[i].moist = moist;
    });
    state.tool = 'can';
    state.fx.waterPlot = 2; // looping droplets over a tomato bed
    state.fx.waterUntil = Infinity;
    state.gardener.tx = 0.42; state.gardener.ty = 0.8;
    state.hint = 'Watering the tomatoes — Summer is the season for Tomato and Sunflower (+50%).';
  },
  // Planting: fresh Spring morning, empty beds, seed pouch full.
  planting(state) {
    state.day = 2; state.coins = 34; state.earned = 34; state.weather = 'sunny';
    state.seeds = { radish: 6, carrot: 4, sunflower: 4, tomato: 3, strawberry: 3, pumpkin: 2 };
    state.basket = { radish: 0, carrot: 0, sunflower: 0, tomato: 0, strawberry: 0, pumpkin: 0 };
    setPlot(state, 0, 'radish', growthFor('radish', 1), true);
    setPlot(state, 1, 'radish', growthFor('radish', 0), false);
    setPlot(state, 6, 'carrot', growthFor('carrot', 1), true);
    setPlot(state, 7, 'sunflower', growthFor('sunflower', 0), false);
    state.plots[2].moist = true;
    state.plots[3].moist = true;
    state.plots[8].moist = true;
    state.tool = 'radish';
    state.gardener.tx = 0.3; state.gardener.ty = 0.8;
    state.hint = 'Spring Day 2 — plant Radish seeds in the empty beds, then water them.';
  },
  // Growth: mid Summer, beds at sprout, growing and mature stages at once.
  growth(state) {
    state.day = 13; state.coins = 96; state.earned = 96; state.weather = 'cloudy';
    state.seeds = { radish: 3, carrot: 3, sunflower: 2, tomato: 3, strawberry: 2, pumpkin: 1 };
    state.basket = { radish: 1, carrot: 1, sunflower: 0, tomato: 0, strawberry: 0, pumpkin: 0 };
    const layout = [
      ['radish', 2, true], ['carrot', 1, true], ['sunflower', 3, true], ['tomato', 2, true], ['strawberry', 1, false], ['pumpkin', 2, true],
      ['tomato', 3, true], ['carrot', 2, true], ['sunflower', 1, true], ['radish', 3, false], ['strawberry', 2, true], ['pumpkin', 1, true],
      ['carrot', 3, true], ['sunflower', 2, true], ['tomato', 1, true], ['radish', 0, false], ['strawberry', 3, true], ['pumpkin', 3, false],
      [null, 0, true], ['tomato', 2, true], ['carrot', 1, false], ['sunflower', 3, true], ['radish', 1, true], [null, 0, false],
    ];
    layout.forEach(([crop, stage, moist], i) => {
      if (crop) setPlot(state, i, crop, growthFor(crop, stage), moist);
      else state.plots[i].moist = moist;
    });
    state.tool = 'can';
    state.fx.waterPlot = 6;
    state.fx.waterUntil = Infinity;
    state.gardener.tx = 0.55; state.gardener.ty = 0.8;
    state.hint = 'Keep every bed watered — watered beds grow when the day ends.';
  },
  // Harvest: late Autumn, ripe crops everywhere, basket full, goal nearly met.
  harvest(state) {
    state.day = 28; state.coins = 431; state.earned = 431; state.weather = 'sunny';
    state.seeds = { radish: 2, carrot: 3, sunflower: 1, tomato: 2, strawberry: 1, pumpkin: 1 };
    state.basket = { radish: 2, carrot: 3, sunflower: 1, tomato: 2, strawberry: 2, pumpkin: 4 };
    const layout = [
      ['pumpkin', 4, false], ['carrot', 4, false], ['pumpkin', 3, true], ['carrot', 4, false], ['strawberry', 4, false], ['tomato', 3, true],
      ['carrot', 4, false], ['pumpkin', 4, false], ['strawberry', 3, true], ['tomato', 4, false], ['radish', 4, false], ['carrot', 2, true],
      ['pumpkin', 4, false], ['carrot', 4, false], ['tomato', 4, false], ['strawberry', 4, false], ['pumpkin', 3, true], ['radish', 3, true],
      ['carrot', 4, false], ['pumpkin', 4, false], [null, 0, true], ['tomato', 4, false], ['carrot', 3, true], ['strawberry', 4, false],
    ];
    layout.forEach(([crop, stage, moist], i) => {
      if (crop) setPlot(state, i, crop, growthFor(crop, stage), moist);
      else state.plots[i].moist = moist;
    });
    state.tool = 'harvest';
    state.gardener.tx = 0.62; state.gardener.ty = 0.8;
    state.hint = 'Autumn Day 8 — harvest the glowing crops before Winter comes!';
  },
};

export function applyShot(state, shotName) {
  const preset = PRESETS[shotName];
  if (!preset) return false;
  const fresh = createState(state.seed);
  // Keep the fresh state's seed/rng fields but take the preset's garden.
  Object.assign(state, fresh);
  preset(state);
  return true;
}

export function listShots() {
  return Object.keys(PRESETS);
}
