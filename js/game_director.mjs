// Deterministic Director layer for scripted, frame-accurate game.html recordings.
// Activated only when game.html?director=1; never touches js/game_engine.mjs.
const PANEL_DEFS = {
  science: {
    img: 'assets/charts/game_lever_dominance.svg',
    titleKey: 'chart_mod_game_lever_dominance_title',
    captionKey: 'chart_caption_abb13'
  },
  pareto: {
    img: 'assets/charts/game_pareto_scatter.svg',
    titleKey: 'chart_mod_game_pareto_scatter_title',
    captionKey: 'chart_caption_abb12'
  },
  rollout: {
    img: 'assets/charts/game_rollout_bridge.svg',
    titleKey: 'chart_mod_game_rollout_bridge_title',
    captionKey: 'chart_caption_abb14'
  }
};

let hooks = null;
let activeHighlights = [];
let subtitleText = '';
let visiblePanels = new Set();
let mapFocus = null;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function ensureSubtitleElement() {
  let el = document.getElementById('gameDirectorSubtitle');
  if (!el) {
    el = document.createElement('div');
    el.id = 'gameDirectorSubtitle';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.hidden = true;
    document.body.appendChild(el);
  }
  return el;
}
function ensurePanelHost() {
  let host = document.getElementById('gameDirectorPanels');
  if (!host) {
    host = document.createElement('div');
    host.id = 'gameDirectorPanels';
    host.className = 'director-panels';
    const shell = document.querySelector('.game-shell') || document.body;
    shell.appendChild(host);
  }
  return host;
}
function ensurePanel(panelName) {
  const def = PANEL_DEFS[panelName];
  if (!def) throw new Error(`director: unbekanntes Panel ${panelName}`);
  const host = ensurePanelHost();
  let el = host.querySelector(`[data-director-panel="${panelName}"]`);
  if (!el) {
    el = document.createElement('section');
    el.className = 'director-panel';
    el.setAttribute('data-director-panel', panelName);
    el.hidden = true;
    const caption = hooks && typeof hooks.label === 'function'
      ? `${hooks.label(def.titleKey, def.titleKey)} — ${hooks.label(def.captionKey, def.captionKey)}`
      : panelName;
    const figcaption = document.createElement('figcaption');
    figcaption.textContent = caption;
    const img = document.createElement('img');
    img.src = def.img;
    img.alt = panelName;
    img.setAttribute('loading', 'eager');
    el.appendChild(figcaption);
    el.appendChild(img);
    host.appendChild(el);
  }
  return el;
}
function setPanelVisibility(panelName, open) {
  const el = ensurePanel(panelName);
  const next = typeof open === 'boolean' ? open : !visiblePanels.has(panelName);
  if (next) {
    el.hidden = false;
    visiblePanels.add(panelName);
  } else {
    el.hidden = true;
    visiblePanels.delete(panelName);
  }
  return next;
}
function clearAllPanels() {
  for (const name of Object.keys(PANEL_DEFS)) {
    const host = document.getElementById('gameDirectorPanels');
    const el = host && host.querySelector(`[data-director-panel="${name}"]`);
    if (el) el.hidden = true;
  }
  visiblePanels = new Set();
}
function applyHighlights(selectors) {
  document.querySelectorAll('.director-highlight').forEach((el) => el.classList.remove('director-highlight'));
  const matched = [];
  activeHighlights = [];
  if (!Array.isArray(selectors)) return 0;
  for (const selector of selectors) {
    if (typeof selector !== 'string' || !selector.trim()) continue;
    activeHighlights.push(selector);
    let nodes = [];
    try { nodes = Array.from(document.querySelectorAll(selector)); } catch (e) { nodes = []; }
    for (const node of nodes) {
      node.classList.add('director-highlight');
      matched.push(selector);
    }
  }
  return matched.length;
}

export function installDirector(api) {
  if (!api || typeof api.applyAction !== 'function' || typeof api.getSnapshot !== 'function') {
    throw new Error('installDirector: game hooks erforderlich');
  }
  hooks = api;
  document.documentElement.classList.add('director-mode');
  const params = new URLSearchParams(window.location.search);
  if (params.get('hud') === 'clean') document.documentElement.classList.add('hud-clean');

  const director = {
    ready: true,
    async reset(initialState) {
      activeHighlights = [];
      subtitleText = '';
      mapFocus = null;
      delete document.documentElement.dataset.directorMapFocus;
      applyHighlights([]);
      const sub = ensureSubtitleElement();
      sub.textContent = '';
      sub.hidden = true;
      clearAllPanels();
      await hooks.reset(initialState || {});
      return director.getSnapshot();
    },
    async applyAction(action) {
      if (!action || typeof action !== 'object' || !action.type) {
        throw new Error('director.applyAction: action mit type erforderlich');
      }
      const transitionMs = Number.isFinite(Number(action.transition_ms)) ? Math.max(0, Number(action.transition_ms)) : 0;
      document.documentElement.style.setProperty('--director-transition-ms', `${transitionMs}ms`);
      if (action.type === 'toggle_panel') {
        setPanelVisibility(action.panel, action.open);
      } else if (action.type === 'focus_map') {
        mapFocus = {
          layer: action.layer || null,
          corridor: action.corridor || null,
          href: action.href || null
        };
        document.documentElement.dataset.directorMapFocus = JSON.stringify(mapFocus);
        if (action.navigate === true && action.href) window.location.href = action.href;
      } else {
        await hooks.applyAction(action);
      }
      if (Object.prototype.hasOwnProperty.call(action, 'highlight_selectors')) {
        applyHighlights(action.highlight_selectors || []);
      }
      if (transitionMs > 0) await sleep(transitionMs);
    },
    setHighlight(selectors) {
      return applyHighlights(selectors);
    },
    setSubtitle(text) {
      const value = text == null ? '' : String(text);
      subtitleText = value;
      const el = ensureSubtitleElement();
      if (!value.trim()) {
        el.textContent = '';
        el.hidden = true;
      } else {
        el.textContent = value;
        el.hidden = false;
      }
      return value;
    },
    getSnapshot() {
      const base = hooks.getSnapshot();
      return Object.assign({}, base, {
        director: true,
        subtitle: subtitleText,
        highlights: activeHighlights.slice(),
        panels: Array.from(visiblePanels),
        mapFocus: mapFocus ? Object.assign({}, mapFocus) : null,
        viewport: { width: window.innerWidth, height: window.innerHeight }
      });
    }
  };
  window.__DIRECTOR__ = director;
  return director;
}
