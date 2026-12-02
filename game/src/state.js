// Sunnyplot Garden — the game state: one plain object, created fresh for a
// new game and rebuilt wholesale by the screenshot presets.
import {
  CROPS, CROP_IDS, GRID_COLS, GRID_ROWS, PLOT_COUNT,
  START_COINS, START_SEEDS, GOAL_COINS, TOTAL_DAYS,
} from './config.js';

export function createState(seed) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ crop: null, growth: 0, moist: false, row: Math.floor(i / GRID_COLS), col: i % GRID_COLS });
  }
  return {
    seed,
    day: 1,
    coins: START_COINS,
    goal: GOAL_COINS,
    totalDays: TOTAL_DAYS,
    seeds: { ...START_SEEDS },
    basket: Object.fromEntries(CROP_IDS.map((id) => [id, 0])),
    plots,
    tool: 'can', // 'can' | 'harvest' | a crop id (seed selected)
    weather: 'sunny', // 'sunny' | 'cloudy' | 'rainy'
    muted: false,
    over: false,
    won: false,
    earned: 0, // coins earned in total (goal progress)
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0 },
    gardener: { x: 0.5, y: 0.86, tx: 0.5, ty: 0.86, face: 1 },
    fx: { waterPlot: -1, waterUntil: 0, sparkles: [] },
    hint: 'Pick a seed on the left, then click an empty bed to plant it.',
    lastMessage: '',
    messageUntil: 0,
  };
}

export function emptyPlot() {
  return { crop: null, growth: 0, moist: false };
}

export function cropName(id) {
  return CROPS[id].name;
}
