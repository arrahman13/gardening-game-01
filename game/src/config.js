// Sunnyplot Garden — crop, season and layout constants.
// Every crop pays off on its own schedule: fast crops are cheap and quick,
// slow crops cost more but are worth much more at harvest.
export const CROPS = {
  radish:     { name: 'Radish',     days: 2, cost: 3,  sell: 8,  season: 'Spring', color: '#e2547a', leaf: '#5da24a' },
  carrot:     { name: 'Carrot',     days: 3, cost: 5,  sell: 14, season: 'Autumn', color: '#f08a24', leaf: '#4d8f3e' },
  sunflower:  { name: 'Sunflower',  days: 3, cost: 6,  sell: 18, season: 'Summer', color: '#f7c531', leaf: '#4d8f3e' },
  tomato:     { name: 'Tomato',     days: 4, cost: 8,  sell: 24, season: 'Summer', color: '#e23b2e', leaf: '#3f7d33' },
  strawberry: { name: 'Strawberry', days: 4, cost: 10, sell: 30, season: 'Spring', color: '#ef4d6b', leaf: '#4d8f3e' },
  pumpkin:    { name: 'Pumpkin',    days: 5, cost: 12, sell: 40, season: 'Autumn', color: '#f07f13', leaf: '#4d8f3e' },
};
export const CROP_IDS = Object.keys(CROPS);

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 10;
export const TOTAL_DAYS = 30; // goal must be met before Winter begins
export const GOAL_COINS = 500;
export const START_COINS = 40;
export const START_SEEDS = { radish: 6, carrot: 4, sunflower: 4, tomato: 3, strawberry: 3, pumpkin: 2 };

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_COUNT = GRID_COLS * GRID_ROWS;

// Growth stages shown on the beds: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready.
export function stageOfPlot(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  const progress = Math.min(1, plot.growth / crop.days);
  return Math.min(4, Math.floor(progress * 5));
}

export function sellPrice(cropId, season) {
  const crop = CROPS[cropId];
  return crop.season === season ? Math.round(crop.sell * 1.5) : crop.sell;
}

export function seasonOfDay(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function seasonDayOf(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
