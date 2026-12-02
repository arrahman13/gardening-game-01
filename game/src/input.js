// Sunnyplot Garden — mouse and keyboard input: clicking beds, picking tools
// and seeds, and the shortcut keys. Wires the DOM panels to the game state.
import { CROP_IDS } from './config.js';
import { plantSeed, waterPlot, harvestPlot, readyCount } from './garden.js';
import { plotAt } from './render.js';

export function bindInput(deps) {
  const { canvas, state, sounds, onChange, getLayout, endDay, sell, restart } = deps;

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function flash(message, ok = true) {
    state.lastMessage = message;
    state.messageUntil = performance.now() + 2200;
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = message;
      toast.style.opacity = '1';
      toast.style.background = ok ? 'rgba(47,82,51,.92)' : 'rgba(140,40,30,.92)';
      window.clearTimeout(flash._t);
      flash._t = window.setTimeout(() => { toast.style.opacity = '0'; }, 2200);
    }
    const status = document.getElementById('status');
    if (status) status.textContent = message;
    onChange();
  }

  function actOnPlot(index) {
    if (index < 0) return;
    if (state.over) { flash('The season is over — press R to play again.', false); return; }
    const plot = state.plots[index];
    sounds.unlock();
    if (state.tool === 'can') {
      const res = waterPlot(state, index);
      if (res.ok) { sounds.water(); flash('Watered! It will grow overnight.'); }
      else { sounds.error(); flash(res.why || 'Cannot water this bed.', false); }
    } else if (state.tool === 'harvest') {
      const res = harvestPlot(state, index);
      if (res.ok) { sounds.harvest(); flash(`${res.crop} harvested — sell it for coins!`); }
      else { sounds.error(); flash(res.why || 'Nothing to harvest.', false); }
    } else {
      // A seed is selected.
      const res = plantSeed(state, index, state.tool);
      if (res.ok) { sounds.plant(); flash('Planted! Water it so it grows.'); }
      else {
        sounds.error();
        flash(res.why || 'Cannot plant here.', false);
        if (plot.crop) state.tool = 'can';
      }
    }
    // The gardener walks over to the bed just touched.
    const layout = getLayout();
    if (layout && layout.plots[index]) {
      const p = layout.plots[index];
      state.gardener.tx = Math.min(0.94, Math.max(0.06, (p.x + p.w / 2) / canvas.width));
      state.gardener.face = state.gardener.tx >= state.gardener.x ? 1 : -1;
    }
    onChange();
  }

  canvas.addEventListener('pointerdown', (event) => {
    const pos = canvasPos(event);
    const layout = getLayout();
    if (!layout) return;
    actOnPlot(plotAt(layout, pos.x, pos.y));
  });

  function selectTool(tool) {
    state.tool = tool;
    const note = document.getElementById('toolNote');
    if (note) {
      note.textContent = tool === 'can'
        ? 'Can in hand: click a bed to water it. Watered beds grow overnight.'
        : tool === 'harvest'
          ? 'Harvest hands: click a glowing, ready crop to pick it.'
          : `Seed in hand: click an empty bed to plant ${tool}.`;
    }
    onChange();
  }

  window.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= String(Math.min(6, CROP_IDS.length))) {
      selectTool(CROP_IDS[Number(key) - 1]);
    } else if (key === 'w') {
      selectTool('can');
    } else if (key === 'h') {
      selectTool('harvest');
    } else if (key === 'n') {
      endDay();
    } else if (key === 'm') {
      sounds.setMuted(!sounds.muted);
      onChange();
    } else if (key === 'r' && state.over) {
      restart();
    } else if (key === 'escape') {
      document.getElementById('help')?.classList.remove('open');
    }
  });

  return { flash, selectTool, actOnPlot, readyCount: () => readyCount(state) };
}
