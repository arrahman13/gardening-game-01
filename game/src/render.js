// Sunnyplot Garden — canvas drawing: sky, beds, crops at every growth stage,
// the gardener with the watering can, and ambient life. All art is drawn here;
// no image files are loaded.
import { CROPS, GRID_COLS, GRID_ROWS, SEASONS } from './config.js';
import { stageOfPlot } from './garden.js';

const SKY = {
  Spring: ['#aee3f5', '#dff3d8'],
  Summer: ['#8fd4f7', '#e8f7c8'],
  Autumn: ['#f7cf9a', '#fbeecb'],
  Winter: ['#c9d8e8', '#eef2f6'],
};
const GRASS = {
  Spring: '#79c25e', Summer: '#5fb84e', Autumn: '#a8a04b', Winter: '#9db08a',
};

export function computeLayout(w, h) {
  const padX = 26;
  const top = 66;
  const pathH = 92;
  const gridW = w - padX * 2;
  const gridH = h - top - pathH - 18;
  const gap = 10;
  const plotW = (gridW - gap * (GRID_COLS - 1)) / GRID_COLS;
  const plotH = (gridH - gap * (GRID_ROWS - 1)) / GRID_ROWS;
  const plots = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      plots.push({
        x: padX + c * (plotW + gap),
        y: top + r * (plotH + gap),
        w: plotW,
        h: plotH,
      });
    }
  }
  return { plots, pathY: top + gridH + 8, pathH, top, padX };
}

export function plotAt(layout, x, y) {
  for (let i = 0; i < layout.plots.length; i++) {
    const p = layout.plots[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 16 * s, 0, Math.PI * 2);
  ctx.arc(x + 18 * s, y - 6 * s, 20 * s, 0, Math.PI * 2);
  ctx.arc(x + 40 * s, y, 16 * s, 0, Math.PI * 2);
  ctx.arc(x + 20 * s, y + 6 * s, 18 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrop(ctx, cropId, stage, cx, cy, size) {
  const crop = CROPS[cropId];
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // Seeds: three little dots in the soil.
    ctx.fillStyle = '#e8d9a0';
    for (const [dx, dy] of [[-14, 4], [0, -4], [14, 4]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two fresh leaves.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 8 * s); ctx.quadraticCurveTo(-4 * s, -8 * s, -16 * s, -14 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 8 * s); ctx.quadraticCurveTo(4 * s, -8 * s, 16 * s, -14 * s); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-16 * s, -14 * s, 9 * s, 5 * s, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16 * s, -14 * s, 9 * s, 5 * s, 0.6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Stem + leaves, taller with each stage.
    const height = stage === 2 ? 26 : stage === 3 ? 38 : 46;
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 10 * s); ctx.lineTo(0, -height * s); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 14 * s, -height * 0.55 * s, 13 * s, 7 * s, side * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, -height * s, 12 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    if (stage >= 3) drawFruit(ctx, cropId, s, height);
  }
  ctx.restore();
}

function drawFruit(ctx, cropId, s, height) {
  const crop = CROPS[cropId];
  ctx.fillStyle = crop.color;
  if (cropId === 'sunflower') {
    ctx.beginPath(); ctx.arc(0, (-height - 8) * s, 17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath(); ctx.arc(0, (-height - 8) * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7c531';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 19 * s, (-height - 8) * s + Math.sin(a) * 19 * s, 7 * s, 4 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(0, -6 * s, 24 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c85f0a'; ctx.lineWidth = 2 * s;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.ellipse(dx * s, -6 * s, 5 * s, 15 * s, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (cropId === 'carrot') {
    ctx.beginPath(); ctx.moveTo(-9 * s, -4 * s); ctx.lineTo(9 * s, -4 * s); ctx.lineTo(0, 16 * s); ctx.closePath(); ctx.fill();
  } else if (cropId === 'radish') {
    ctx.beginPath(); ctx.arc(0, 2 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-4 * s, 0, 2.5 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    // Tomato / strawberry: round fruits hanging off the plant.
    for (const [dx, dy, r] of [[-13, -height * 0.45, 8], [12, -height * 0.7, 7], [0, -height * 0.35, 8]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath(); ctx.arc(-15 * s, (-height * 0.45 - 3) * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGardener(ctx, x, y, s, face, tool, watering) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  // Legs (overalls).
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(-11 * s, -26 * s, 9 * s, 26 * s);
  ctx.fillRect(2 * s, -26 * s, 9 * s, 26 * s);
  // Shirt.
  ctx.fillStyle = '#e2574c';
  roundRect(ctx, -14 * s, -52 * s, 28 * s, 28 * s, 6 * s); ctx.fill();
  // Arm out in front.
  ctx.strokeStyle = '#e2574c'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10 * s, -44 * s); ctx.lineTo(26 * s, -34 * s); ctx.stroke();
  if (tool === 'can') {
    // The watering can, held out in front.
    ctx.fillStyle = '#3f8fbf';
    roundRect(ctx, 18 * s, -40 * s, 26 * s, 20 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#2f6f9f';
    ctx.fillRect(40 * s, -36 * s, 14 * s, 6 * s); // spout
    ctx.beginPath(); ctx.moveTo(44 * s, -36 * s); ctx.lineTo(56 * s, -30 * s); ctx.lineTo(56 * s, -24 * s); ctx.lineTo(44 * s, -28 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2f6f9f'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(22 * s, -40 * s, 8 * s, Math.PI, 0); ctx.stroke(); // handle
    if (watering) {
      // Droplets arcing from the spout.
      ctx.fillStyle = '#7ec8f0';
      for (let i = 0; i < 5; i++) {
        const t = (performance.now() / 260 + i * 0.2) % 1;
        const dx = 56 * s + t * 26 * s;
        const dy = -24 * s + t * t * 46 * s;
        ctx.beginPath(); ctx.arc(dx, dy, 3.2 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (tool === 'harvest') {
    // A wicker basket for the harvest.
    ctx.fillStyle = '#b07a3e';
    roundRect(ctx, 16 * s, -38 * s, 26 * s, 18 * s, 4 * s); ctx.fill();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.arc(29 * s, -38 * s, 9 * s, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e2574c';
    ctx.beginPath(); ctx.arc(24 * s, -38 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath(); ctx.arc(33 * s, -38 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    // A seed packet in hand.
    ctx.fillStyle = '#f4e9c8';
    roundRect(ctx, 16 * s, -42 * s, 18 * s, 24 * s, 3 * s); ctx.fill();
    ctx.strokeStyle = '#7a9e4b'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(25 * s, -38 * s); ctx.lineTo(25 * s, -28 * s); ctx.stroke();
    ctx.fillStyle = '#7a9e4b';
    ctx.beginPath(); ctx.ellipse(25 * s, -30 * s, 5 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Head + straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -60 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(0, -68 * s, 19 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-11 * s, -82 * s, 22 * s, 12 * s);
  ctx.beginPath(); ctx.ellipse(0, -70 * s, 19 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-11 * s, -72 * s, 22 * s, 3.5 * s);
  ctx.restore();
}

function drawButterfly(ctx, x, y, t, color) {
  const flap = Math.sin(t * 9 + x) * 0.5;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2 + x) * 4);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(-5, 0, 6, 4 + flap * 3, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5, 0, 6, 4 - flap * 3, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function renderGame(ctx, state, w, h, now) {
  const season = SEASONS[Math.min(3, Math.floor((state.day - 1) / 10))];
  const layout = computeLayout(w, h);
  const t = now / 1000;

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, SKY[season][0]);
  sky.addColorStop(0.55, SKY[season][1]);
  sky.addColorStop(0.56, GRASS[season]);
  sky.addColorStop(1, GRASS[season]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun + drifting clouds.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(w - 90, 52, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(w - 90, 52, 22, 0, Math.PI * 2); ctx.fill();
  drawCloud(ctx, (t * 6) % (w + 160) - 80, 44, 0.9, 'rgba(255,255,255,.85)');
  drawCloud(ctx, w - ((t * 4) % (w + 200)) + 40, 96, 0.7, 'rgba(255,255,255,.7)');

  // Fence along the top of the beds.
  ctx.fillStyle = '#a9804e';
  for (let x = 20; x < w - 10; x += 64) ctx.fillRect(x, layout.top - 30, 7, 30);
  ctx.fillRect(14, layout.top - 26, w - 28, 5);
  ctx.fillRect(14, layout.top - 14, w - 28, 5);

  // Grass tufts and flowers around the beds.
  ctx.fillStyle = '#4d8f3e';
  for (let i = 0; i < 26; i++) {
    const gx = ((i * 137) % (w - 30)) + 15;
    const gy = layout.top + layout.plots[0].h * 4 + 26 + ((i * 53) % 60);
    if (gy > h - 8) continue;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 9); ctx.lineTo(gx + 6, gy); ctx.fill();
  }

  // Beds.
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = layout.plots[i];
    const ready = plot.crop && stageOfPlot(plot) === 4;
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10); ctx.fill();
    ctx.fillStyle = plot.moist ? '#5d3a1e' : '#7a4a26';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (plot.moist) {
      // Wet soil: a blue water sheen with two droplet glints.
      ctx.fillStyle = 'rgba(90,170,230,.5)';
      roundRect(ctx, r.x + 5, r.y + r.h - 14, r.w - 10, 7, 3); ctx.fill();
      ctx.fillStyle = 'rgba(200,235,255,.9)';
      ctx.beginPath(); ctx.arc(r.x + r.w * 0.3, r.y + r.h - 10.5, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(r.x + r.w * 0.68, r.y + r.h - 10.5, 2, 0, Math.PI * 2); ctx.fill();
    }
    // Soil speckles.
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(r.x + 12 + ((i * 31 + k * 47) % Math.max(20, r.w - 24)), r.y + 10 + ((k * 23 + i * 11) % Math.max(16, r.h - 20)), 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (plot.crop) {
      const stage = stageOfPlot(plot);
      if (ready) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + i);
        ctx.strokeStyle = `rgba(255,215,80,${0.45 + pulse * 0.4})`;
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8); ctx.stroke();
      }
      drawCrop(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 12, Math.min(r.w, r.h) * 0.62);
      if (ready) {
        ctx.fillStyle = '#ffd94d';
        ctx.font = 'bold 15px Trebuchet MS, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦ ripe! ✦', r.x + r.w / 2, r.y + 15);
      }
    }
  }

  // Dirt path + gardener.
  ctx.fillStyle = '#d9b380';
  ctx.fillRect(0, layout.pathY, w, layout.pathH);
  ctx.fillStyle = 'rgba(0,0,0,.08)';
  for (let x = 10; x < w; x += 46) {
    ctx.beginPath(); ctx.ellipse(x, layout.pathY + 22 + ((x * 7) % 40), 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  const gx = state.gardener.x * w;
  const gy = layout.pathY + layout.pathH * 0.62;
  const watering = state.fx.waterPlot >= 0 && now < state.fx.waterUntil;
  drawGardener(ctx, gx, gy, 0.92, state.gardener.face, state.tool, watering);

  // Water droplets over the watered bed (also when the looping shot effect runs).
  if (state.fx.waterPlot >= 0 && now < state.fx.waterUntil) {
    const pr = layout.plots[state.fx.waterPlot];
    ctx.fillStyle = '#7ec8f0';
    for (let i = 0; i < 6; i++) {
      const tt = (now / 300 + i * 0.17) % 1;
      ctx.beginPath();
      ctx.arc(pr.x + 14 + tt * (pr.w - 28), pr.y - 6 + tt * tt * (pr.h + 10), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Butterflies.
  drawButterfly(ctx, w * 0.18 + Math.sin(t * 0.4) * 30, 130, t, '#f2a6c8');
  drawButterfly(ctx, w * 0.78 + Math.cos(t * 0.3) * 26, 170, t, '#a6c8f2');

  // Season banner + goal state.
  if (state.over) {
    ctx.fillStyle = 'rgba(30,45,25,.45)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, w / 2 - 240, h / 2 - 78, 480, 156, 16); ctx.fill();
    ctx.fillStyle = '#2f5233';
    ctx.font = 'bold 30px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.won ? '🌻 Master Gardener! 🌻' : 'Winter has come…', w / 2, h / 2 - 28);
    ctx.font = '16px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#5a6b48';
    ctx.fillText(
      state.won
        ? `You earned ${state.earned} coins — the garden thrives!`
        : `You earned ${state.earned} of ${state.goal} coins. Try again!`,
      w / 2, h / 2 + 6,
    );
    ctx.fillText('Press R to play again', w / 2, h / 2 + 36);
  }

  // Toast message on the canvas (mirrors the DOM toast).
  if (state.lastMessage && now < state.messageUntil) {
    ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    const tw = ctx.measureText(state.lastMessage).width + 32;
    ctx.fillStyle = 'rgba(47,82,51,.92)';
    roundRect(ctx, w / 2 - tw / 2, h - 46, tw, 30, 15); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(state.lastMessage, w / 2, h - 25);
  }
}
