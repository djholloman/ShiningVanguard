/**
 * SHINING VANGUARD
 * Tactical Turn-Based Grid RPG inspired by Shining Force
 * Pure HTML5 Canvas + Vanilla JS (Zero external dependencies, ready for GitHub Pages)
 */

const TILE_SIZE = 48;
const GRID_COLS = 14;
const GRID_ROWS = 11;

// Terrain definitions with Shining Force style defense bonuses & movement costs
const TERRAIN = {
  0: { name: 'Plains', moveCost: 1, defBonus: 0.00, color: '#4c8c4a', accent: '#5ca359' },
  1: { name: 'Forest', moveCost: 2, defBonus: 0.15, color: '#2b5e2e', accent: '#1e4620' },
  2: { name: 'Cobble Road', moveCost: 1, defBonus: 0.00, color: '#8d8678', accent: '#a39c8e' },
  3: { name: 'Mountain / Wall', moveCost: 99, defBonus: 0.30, color: '#475569', accent: '#334155' },
  4: { name: 'River', moveCost: 99, defBonus: 0.00, color: '#2563eb', accent: '#3b82f6' },
  5: { name: 'Fortress Tile', moveCost: 1, defBonus: 0.25, color: '#64748b', accent: '#94a3b8' },
  6: { name: 'Bridge', moveCost: 1, defBonus: 0.00, color: '#92400e', accent: '#b45309' }
};

// Spells & Abilities
const SPELLS = {
  blaze: {
    id: 'blaze',
    name: 'Blaze II',
    mpCost: 4,
    power: 16,
    range: 2,
    type: 'damage',
    desc: 'Scorches an enemy up to 2 tiles away.'
  },
  freeze: {
    id: 'freeze',
    name: 'Freeze II',
    mpCost: 5,
    power: 19,
    range: 2,
    type: 'damage',
    desc: 'Piercing ice shards ignoring 50% defense.'
  },
  heal: {
    id: 'heal',
    name: 'Heal',
    mpCost: 3,
    power: 18,
    range: 2,
    type: 'heal',
    desc: 'Restores ~18 HP to an ally within 2 tiles.'
  },
  aura: {
    id: 'aura',
    name: 'Aura',
    mpCost: 6,
    power: 15,
    range: 2,
    type: 'heal',
    desc: 'Radiant light heals high HP at range.'
  },
  bolt: {
    id: 'bolt',
    name: 'Bolt',
    mpCost: 5,
    power: 17,
    range: 3,
    type: 'damage',
    desc: 'Long-range lightning strike (3 tiles).'
  }
};

// Consumable Items
const ITEMS = {
  herb: {
    id: 'herb',
    name: 'Medical Herb',
    power: 16,
    range: 1,
    type: 'heal',
    desc: 'Restores 16 HP to self or adjacent ally.'
  },
  powerRing: {
    id: 'powerRing',
    name: 'Power Draught',
    power: 4,
    range: 1,
    type: 'buff_atk',
    desc: 'Permanently boosts ATK by +4 for this battle.'
  }
};

// Hero Roster Templates (Diverse Shining Force archetypes)
const HERO_TEMPLATES = [
  {
    id: 'max',
    name: 'Max',
    title: 'Swordsman',
    icon: '🗡️',
    team: 'player',
    hp: 32, maxHp: 32, mp: 8, maxMp: 8,
    atk: 14, def: 9, agi: 13, mov: 5,
    minRange: 1, maxRange: 1,
    spells: ['blaze'],
    items: ['herb'],
    level: 1, xp: 0
  },
  {
    id: 'mae',
    name: 'Mae',
    title: 'Centaur Knight',
    icon: '🐎',
    team: 'player',
    hp: 30, maxHp: 30, mp: 0, maxMp: 0,
    atk: 15, def: 10, agi: 14, mov: 6,
    minRange: 1, maxRange: 1,
    spells: [],
    items: ['herb'],
    level: 1, xp: 0
  },
  {
    id: 'hans',
    name: 'Hans',
    title: 'Elven Archer',
    icon: '🏹',
    team: 'player',
    hp: 24, maxHp: 24, mp: 0, maxMp: 0,
    atk: 13, def: 6, agi: 12, mov: 5,
    minRange: 2, maxRange: 3,
    spells: [],
    items: ['herb'],
    level: 1, xp: 0
  },
  {
    id: 'tao',
    name: 'Tao',
    title: 'Pyromancer',
    icon: '🔥',
    team: 'player',
    hp: 21, maxHp: 21, mp: 18, maxMp: 18,
    atk: 8, def: 5, agi: 15, mov: 4,
    minRange: 1, maxRange: 1,
    spells: ['blaze', 'bolt'],
    items: ['herb'],
    level: 1, xp: 0
  },
  {
    id: 'lowe',
    name: 'Lowe',
    title: 'Cleric',
    icon: '✨',
    team: 'player',
    hp: 23, maxHp: 23, mp: 16, maxMp: 16,
    atk: 9, def: 7, agi: 10, mov: 4,
    minRange: 1, maxRange: 1,
    spells: ['heal', 'aura'],
    items: ['herb'],
    level: 1, xp: 0
  },
  {
    id: 'gort',
    name: 'Gort',
    title: 'Dwarf Warrior',
    icon: '🪓',
    team: 'player',
    hp: 36, maxHp: 36, mp: 0, maxMp: 0,
    atk: 16, def: 12, agi: 8, mov: 4,
    minRange: 1, maxRange: 1,
    spells: [],
    items: ['powerRing'],
    level: 1, xp: 0
  }
];

// Enemy Archetypes
const ENEMY_TEMPLATES = {
  goblin: {
    name: 'Goblin Scout',
    title: 'Raider',
    icon: '👺',
    hp: 22, maxHp: 22, mp: 0, maxMp: 0,
    atk: 11, def: 6, agi: 11, mov: 5,
    minRange: 1, maxRange: 1,
    spells: [],
    xpReward: 45
  },
  skeleton: {
    name: 'Bone Archer',
    title: 'Undead Sniper',
    icon: '💀',
    hp: 20, maxHp: 20, mp: 0, maxMp: 0,
    atk: 12, def: 5, agi: 10, mov: 4,
    minRange: 2, maxRange: 3,
    spells: [],
    xpReward: 50
  },
  darkMage: {
    name: 'Dark Mage',
    title: 'Shadow Caster',
    icon: '🧙‍♂️',
    hp: 21, maxHp: 21, mp: 14, maxMp: 14,
    atk: 9, def: 5, agi: 13, mov: 4,
    minRange: 1, maxRange: 1,
    spells: ['freeze', 'blaze'],
    xpReward: 60
  },
  runeKnight: {
    name: 'Rune Knight',
    title: 'Heavy Guard',
    icon: '🛡️',
    hp: 34, maxHp: 34, mp: 0, maxMp: 0,
    atk: 15, def: 11, agi: 9, mov: 4,
    minRange: 1, maxRange: 1,
    spells: [],
    xpReward: 70
  },
  chimera: {
    name: 'Dread Chimera',
    title: 'Siege Beast',
    icon: '🐉',
    hp: 46, maxHp: 46, mp: 10, maxMp: 10,
    atk: 18, def: 12, agi: 12, mov: 5,
    minRange: 1, maxRange: 1,
    spells: ['blaze'],
    xpReward: 100
  }
};

// 3 Campaign Chapters with unique maps & enemy formations
const STAGES = [
  {
    name: 'Chapter 1: Ambush at Guardiana Crossing',
    desc: 'Cross the river bridges and defeat the Goblin vanguard.',
    map: [
      [1,1,0,0,0,4,4,0,0,1,1,0,0,5],
      [1,0,0,2,2,6,6,2,2,0,0,0,5,5],
      [0,0,1,2,0,4,4,0,2,1,0,0,0,0],
      [0,0,0,2,0,4,4,0,2,0,0,1,0,0],
      [0,1,0,2,2,2,2,2,2,0,1,1,0,0],
      [0,0,0,0,0,4,4,0,0,0,0,0,0,5],
      [0,0,1,0,0,4,4,0,1,0,0,0,0,0],
      [0,0,0,2,2,6,6,2,2,0,0,1,0,0],
      [1,0,0,2,0,4,4,0,2,0,0,0,0,0],
      [1,1,0,0,0,4,4,0,0,1,0,0,5,5],
      [1,1,1,0,0,4,4,0,0,0,0,5,5,5]
    ],
    playerSpawns: [
      { id: 'max', x: 2, y: 4 },
      { id: 'mae', x: 2, y: 2 },
      { id: 'hans', x: 1, y: 5 },
      { id: 'tao', x: 1, y: 3 },
      { id: 'lowe', x: 1, y: 6 },
      { id: 'gort', x: 2, y: 7 }
    ],
    enemySpawns: [
      { type: 'goblin', x: 8, y: 2 },
      { type: 'goblin', x: 8, y: 7 },
      { type: 'skeleton', x: 10, y: 4 },
      { type: 'darkMage', x: 11, y: 2 },
      { type: 'runeKnight', x: 12, y: 5 }
    ]
  },
  {
    name: 'Chapter 2: Whispering Woods Citadel',
    desc: 'Navigate dense forest cover and breach the ruined fortress.',
    map: [
      [3,3,1,1,0,0,0,0,1,1,3,3,3,3],
      [3,1,1,0,0,1,0,0,0,1,5,5,5,3],
      [1,1,0,0,1,1,0,0,0,0,5,2,5,3],
      [1,0,0,2,2,2,2,2,2,2,2,2,5,3],
      [0,0,1,2,0,0,1,0,0,1,5,2,5,3],
      [0,0,0,2,0,3,3,0,0,0,5,5,5,3],
      [0,1,0,2,0,3,3,0,1,0,0,0,0,3],
      [0,0,0,2,2,2,2,2,2,0,0,1,0,3],
      [1,0,1,0,0,0,1,0,0,0,1,1,0,3],
      [1,1,0,0,1,0,0,0,1,0,0,0,3,3],
      [3,1,1,0,0,0,0,1,1,0,0,3,3,3]
    ],
    playerSpawns: [
      { id: 'max', x: 2, y: 3 },
      { id: 'mae', x: 2, y: 7 },
      { id: 'hans', x: 1, y: 4 },
      { id: 'tao', x: 1, y: 6 },
      { id: 'lowe', x: 0, y: 5 },
      { id: 'gort', x: 3, y: 5 }
    ],
    enemySpawns: [
      { type: 'goblin', x: 7, y: 3 },
      { type: 'skeleton', x: 8, y: 6 },
      { type: 'darkMage', x: 10, y: 3 },
      { type: 'runeKnight', x: 10, y: 4 },
      { type: 'skeleton', x: 11, y: 1 },
      { type: 'chimera', x: 11, y: 3 }
    ]
  },
  {
    name: 'Chapter 3: Throne of the Dread Chimera',
    desc: 'Defeat the elite Shadow Legion inside the obsidian keep.',
    map: [
      [3,3,3,3,3,3,3,3,3,3,3,3,3,3],
      [3,5,2,2,5,0,0,0,5,2,2,5,5,3],
      [3,2,2,2,2,0,4,0,2,2,2,2,5,3],
      [3,2,5,2,0,0,4,0,0,2,5,2,5,3],
      [3,2,2,2,2,2,6,2,2,2,2,2,5,3],
      [3,5,2,0,0,0,4,0,0,0,2,5,5,3],
      [3,2,2,2,2,2,6,2,2,2,2,2,5,3],
      [3,2,5,2,0,0,4,0,0,2,5,2,5,3],
      [3,2,2,2,2,0,4,0,2,2,2,2,5,3],
      [3,5,2,2,5,0,0,0,5,2,2,5,5,3],
      [3,3,3,3,3,3,3,3,3,3,3,3,3,3]
    ],
    playerSpawns: [
      { id: 'max', x: 2, y: 4 },
      { id: 'mae', x: 2, y: 6 },
      { id: 'hans', x: 1, y: 3 },
      { id: 'tao', x: 1, y: 7 },
      { id: 'lowe', x: 1, y: 5 },
      { id: 'gort', x: 3, y: 5 }
    ],
    enemySpawns: [
      { type: 'runeKnight', x: 8, y: 4 },
      { type: 'runeKnight', x: 8, y: 6 },
      { type: 'darkMage', x: 9, y: 2 },
      { type: 'darkMage', x: 9, y: 8 },
      { type: 'skeleton', x: 10, y: 4 },
      { type: 'skeleton', x: 10, y: 6 },
      { type: 'chimera', x: 11, y: 5 }
    ]
  }
];

// Simple Web Audio Chiptune Synthesizer
class RetroAudio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  playTone(freq, type = 'square', duration = 0.12, gainVal = 0.08) {
    if (!this.enabled) return;
    this.ensureCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  move() { this.playTone(320, 'triangle', 0.07, 0.06); }
  select() { this.playTone(520, 'square', 0.09, 0.06); }
  hit() {
    this.playTone(150, 'sawtooth', 0.16, 0.12);
    setTimeout(() => this.playTone(95, 'square', 0.18, 0.12), 60);
  }
  heal() {
    this.playTone(523, 'sine', 0.12, 0.09);
    setTimeout(() => this.playTone(659, 'sine', 0.12, 0.09), 90);
    setTimeout(() => this.playTone(784, 'sine', 0.2, 0.09), 180);
  }
  levelUp() {
    [440, 554, 659, 880].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 'square', 0.15, 0.08), idx * 90);
    });
  }
}

const sfx = new RetroAudio();

// Main Game State
const state = {
  stageIndex: 0,
  map: [],
  units: [],
  turnQueue: [],
  activeUnit: null,
  phase: 'IDLE', // IDLE, MOVE_SELECT, COMMAND_WHEEL, TARGET_SELECT, ANIMATING, GAME_OVER
  preMovePos: null,
  reachableTiles: [], // {x, y}
  targetableTiles: [], // {x, y}
  pendingAction: null, // { type: 'attack' | 'spell' | 'item', id?: string }
  hoverTile: { x: 0, y: 0 },
  inspectedUnit: null,
  floatingTexts: [] // { x, y, text, color, alpha, vy }
};

// DOM Elements
const canvas = document.getElementById('battle-canvas');
const ctx = canvas.getContext('2d');
const stageSelect = document.getElementById('stage-select');
const turnQueueEl = document.getElementById('turn-queue');
const battleLogEl = document.getElementById('battle-log');
const phaseIndicatorEl = document.getElementById('phase-indicator');
const terrainReadoutEl = document.getElementById('terrain-readout');
const activeUnitContentEl = document.getElementById('active-unit-content');
const inspectUnitContentEl = document.getElementById('inspect-unit-content');
const commandWheelEl = document.getElementById('command-wheel');
const wheelUnitNameEl = document.getElementById('wheel-unit-name');
const subMenuEl = document.getElementById('sub-menu');
const subMenuTitleEl = document.getElementById('sub-menu-title');
const subMenuListEl = document.getElementById('sub-menu-list');
const combatCutinEl = document.getElementById('combat-cutin');
const outcomeModalEl = document.getElementById('outcome-modal');

function init() {
  STAGES.forEach((st, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = st.name;
    stageSelect.appendChild(opt);
  });

  stageSelect.addEventListener('change', (e) => {
    loadStage(parseInt(e.target.value, 10));
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    loadStage(state.stageIndex);
  });

  document.getElementById('btn-sound').addEventListener('click', (e) => {
    sfx.enabled = !sfx.enabled;
    e.target.textContent = sfx.enabled ? 'SFX: ON' : 'SFX: OFF';
  });

  document.getElementById('btn-replay-stage').addEventListener('click', () => {
    loadStage(state.stageIndex);
  });

  document.getElementById('btn-next-stage').addEventListener('click', () => {
    const nextIdx = (state.stageIndex + 1) % STAGES.length;
    stageSelect.value = nextIdx;
    loadStage(nextIdx);
  });

  // Command Wheel buttons
  document.getElementById('cmd-attack').addEventListener('click', () => selectCommand('attack'));
  document.getElementById('cmd-magic').addEventListener('click', () => openSubMenu('magic'));
  document.getElementById('cmd-item').addEventListener('click', () => openSubMenu('item'));
  document.getElementById('cmd-stay').addEventListener('click', () => finishUnitTurn());
  document.getElementById('cmd-cancel').addEventListener('click', () => cancelMove());
  document.getElementById('sub-menu-close').addEventListener('click', () => {
    subMenuEl.classList.add('hidden');
    commandWheelEl.classList.remove('hidden');
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!subMenuEl.classList.contains('hidden')) {
        subMenuEl.classList.add('hidden');
        commandWheelEl.classList.remove('hidden');
      } else if (state.phase === 'TARGET_SELECT') {
        state.phase = 'COMMAND_WHEEL';
        state.targetableTiles = [];
        commandWheelEl.classList.remove('hidden');
      } else if (state.phase === 'COMMAND_WHEEL') {
        cancelMove();
      }
    }
  });

  canvas.addEventListener('mousemove', handleCanvasMove);
  canvas.addEventListener('click', handleCanvasClick);

  loadStage(0);
  requestAnimationFrame(renderLoop);
}

function loadStage(index) {
  state.stageIndex = index;
  const stage = STAGES[index];
  state.map = stage.map.map(row => [...row]);
  state.units = [];
  state.floatingTexts = [];
  battleLogEl.innerHTML = '';
  outcomeModalEl.classList.add('hidden');
  commandWheelEl.classList.add('hidden');
  subMenuEl.classList.add('hidden');
  combatCutinEl.classList.add('hidden');

  // Spawn Heroes
  stage.playerSpawns.forEach((sp) => {
    const tpl = HERO_TEMPLATES.find(h => h.id === sp.id);
    if (tpl) {
      state.units.push({
        ...JSON.parse(JSON.stringify(tpl)),
        uid: `player_${tpl.id}`,
        x: sp.x,
        y: sp.y,
        alive: true
      });
    }
  });

  // Spawn Enemies (scaled slightly by chapter)
  const scale = 1 + index * 0.15;
  stage.enemySpawns.forEach((sp, i) => {
    const tpl = ENEMY_TEMPLATES[sp.type];
    const scaledHp = Math.round(tpl.maxHp * scale);
    state.units.push({
      ...JSON.parse(JSON.stringify(tpl)),
      uid: `enemy_${i}_${sp.type}`,
      team: 'enemy',
      hp: scaledHp,
      maxHp: scaledHp,
      atk: Math.round(tpl.atk * scale),
      def: Math.round(tpl.def * scale),
      x: sp.x,
      y: sp.y,
      items: [],
      level: index + 1,
      xp: 0,
      alive: true
    });
  });

  addLog(`=== ${stage.name} ===`, 'system');
  addLog(stage.desc, 'system');

  buildTurnQueue();
  nextTurn();
}

function buildTurnQueue() {
  const living = state.units.filter(u => u.alive);
  // Shining Force uses Agility + slight random variance per round
  living.forEach(u => {
    u.turnRoll = u.agi + (Math.random() * 2.5);
  });
  living.sort((a, b) => b.turnRoll - a.turnRoll);
  state.turnQueue = living;
}

function nextTurn() {
  if (checkBattleOutcome()) return;

  // Remove dead units from queue
  state.turnQueue = state.turnQueue.filter(u => u.alive);
  if (state.turnQueue.length === 0) {
    buildTurnQueue();
  }

  const unit = state.turnQueue.shift();
  state.activeUnit = unit;
  state.inspectedUnit = unit;
  updateUnitPanels();
  updateTurnQueueUI();

  if (unit.team === 'player') {
    state.phase = 'MOVE_SELECT';
    state.preMovePos = { x: unit.x, y: unit.y };
    state.reachableTiles = computeReachableTiles(unit);
    state.targetableTiles = [];
    phaseIndicatorEl.textContent = `PLAYER TURN — ${unit.name.toUpperCase()}`;
    phaseIndicatorEl.classList.remove('enemy-phase');
    sfx.select();
  } else {
    state.phase = 'ANIMATING';
    state.reachableTiles = [];
    state.targetableTiles = [];
    phaseIndicatorEl.textContent = `ENEMY TURN — ${unit.name.toUpperCase()}`;
    phaseIndicatorEl.classList.add('enemy-phase');
    setTimeout(() => runEnemyAI(unit), 450);
  }
}

function computeReachableTiles(unit) {
  const visited = new Map();
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  visited.set(`${unit.x},${unit.y}`, 0);

  const dirs = [[1,0], [-1,0], [0,1], [0,-1]];
  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const curr = queue.shift();

    for (const [dx, dy] of dirs) {
      const nx = curr.x + dx;
      const ny = curr.y + dy;
      if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) continue;

      const terrainId = state.map[ny][nx];
      const moveCost = TERRAIN[terrainId].moveCost;
      const newCost = curr.cost + moveCost;
      if (newCost > unit.mov) continue;

      // Cannot pass through opposing units
      const occupant = getUnitAt(nx, ny);
      if (occupant && occupant.team !== unit.team) continue;

      const key = `${nx},${ny}`;
      if (!visited.has(key) || newCost < visited.get(key)) {
        visited.set(key, newCost);
        queue.push({ x: nx, y: ny, cost: newCost });
      }
    }
  }

  // Filter out tiles occupied by friendly units (except self)
  const results = [];
  for (const [key] of visited.entries()) {
    const [x, y] = key.split(',').map(Number);
    const occ = getUnitAt(x, y);
    if (!occ || occ.uid === unit.uid) {
      results.push({ x, y });
    }
  }
  return results;
}

function getTilesInRange(cx, cy, minR, maxR) {
  const tiles = [];
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const dist = Math.abs(x - cx) + Math.abs(y - cy);
      if (dist >= minR && dist <= maxR) {
        tiles.push({ x, y });
      }
    }
  }
  return tiles;
}

function handleCanvasMove(e) {
  const rect = canvas.getBoundingClientRect();
  const tx = Math.floor((e.clientX - rect.left) / TILE_SIZE);
  const ty = Math.floor((e.clientY - rect.top) / TILE_SIZE);
  if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_ROWS) return;

  state.hoverTile = { x: tx, y: ty };
  const t = TERRAIN[state.map[ty][tx]];
  terrainReadoutEl.textContent = `Tile (${tx}, ${ty}): ${t.name} | DEF Bonus: +${Math.round(t.defBonus * 100)}% | Move Cost: ${t.moveCost >= 99 ? 'Impassable' : t.moveCost}`;

  const hoveredUnit = getUnitAt(tx, ty);
  if (hoveredUnit) {
    state.inspectedUnit = hoveredUnit;
    updateUnitPanels();
  }
}

function handleCanvasClick(e) {
  const rect = canvas.getBoundingClientRect();
  const tx = Math.floor((e.clientX - rect.left) / TILE_SIZE);
  const ty = Math.floor((e.clientY - rect.top) / TILE_SIZE);
  if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_ROWS) return;

  const clickedUnit = getUnitAt(tx, ty);
  if (clickedUnit) {
    state.inspectedUnit = clickedUnit;
    updateUnitPanels();
  }

  if (state.phase === 'MOVE_SELECT') {
    const isReachable = state.reachableTiles.some(t => t.x === tx && t.y === ty);
    if (isReachable) {
      state.activeUnit.x = tx;
      state.activeUnit.y = ty;
      sfx.move();
      openCommandWheel();
    }
  } else if (state.phase === 'TARGET_SELECT') {
    const isTargetable = state.targetableTiles.some(t => t.x === tx && t.y === ty);
    if (!isTargetable) return;

    const targetUnit = getUnitAt(tx, ty);
    if (!targetUnit) return;

    executePlayerAction(targetUnit);
  }
}

function openCommandWheel() {
  state.phase = 'COMMAND_WHEEL';
  state.reachableTiles = [];
  state.targetableTiles = [];
  const u = state.activeUnit;
  wheelUnitNameEl.textContent = `${u.name} (${u.title})`;

  // Check if any enemies are in attack range
  const atkTiles = getTilesInRange(u.x, u.y, u.minRange, u.maxRange);
  const hasEnemyInRange = atkTiles.some(t => {
    const occ = getUnitAt(t.x, t.y);
    return occ && occ.team === 'enemy';
  });

  document.getElementById('cmd-attack').disabled = !hasEnemyInRange;
  document.getElementById('cmd-magic').disabled = u.spells.length === 0;
  document.getElementById('cmd-item').disabled = u.items.length === 0;

  commandWheelEl.classList.remove('hidden');
  subMenuEl.classList.add('hidden');
}

function cancelMove() {
  if (!state.activeUnit || !state.preMovePos) return;
  state.activeUnit.x = state.preMovePos.x;
  state.activeUnit.y = state.preMovePos.y;
  commandWheelEl.classList.add('hidden');
  subMenuEl.classList.add('hidden');
  state.phase = 'MOVE_SELECT';
  state.reachableTiles = computeReachableTiles(state.activeUnit);
  state.targetableTiles = [];
  sfx.move();
}

function selectCommand(type, id = null) {
  const u = state.activeUnit;
  state.pendingAction = { type, id };
  commandWheelEl.classList.add('hidden');
  subMenuEl.classList.add('hidden');
  state.phase = 'TARGET_SELECT';

  if (type === 'attack') {
    state.targetableTiles = getTilesInRange(u.x, u.y, u.minRange, u.maxRange);
  } else if (type === 'spell') {
    const sp = SPELLS[id];
    const minR = sp.type === 'heal' ? 0 : 1;
    state.targetableTiles = getTilesInRange(u.x, u.y, minR, sp.range);
  } else if (type === 'item') {
    const it = ITEMS[id];
    state.targetableTiles = getTilesInRange(u.x, u.y, 0, it.range);
  }
  sfx.select();
}

function openSubMenu(kind) {
  const u = state.activeUnit;
  commandWheelEl.classList.add('hidden');
  subMenuEl.classList.remove('hidden');
  subMenuListEl.innerHTML = '';

  if (kind === 'magic') {
    subMenuTitleEl.textContent = `Magic (MP: ${u.mp}/${u.maxMp})`;
    u.spells.forEach(spId => {
      const sp = SPELLS[spId];
      const btn = document.createElement('button');
      btn.className = 'sub-item-btn';
      btn.disabled = u.mp < sp.mpCost;
      btn.innerHTML = `
        <div>
          <strong>${sp.name}</strong>
          <small>${sp.desc}</small>
        </div>
        <span>${sp.mpCost} MP</span>
      `;
      btn.addEventListener('click', () => selectCommand('spell', spId));
      subMenuListEl.appendChild(btn);
    });
  } else if (kind === 'item') {
    subMenuTitleEl.textContent = 'Inventory';
    u.items.forEach((itId, idx) => {
      const it = ITEMS[itId];
      const btn = document.createElement('button');
      btn.className = 'sub-item-btn';
      btn.innerHTML = `
        <div>
          <strong>${it.name}</strong>
          <small>${it.desc}</small>
        </div>
        <span>USE</span>
      `;
      btn.addEventListener('click', () => {
        state.pendingItemIndex = idx;
        selectCommand('item', itId);
      });
      subMenuListEl.appendChild(btn);
    });
  }
}

async function executePlayerAction(target) {
  const actor = state.activeUnit;
  const action = state.pendingAction;

  if (action.type === 'attack') {
    if (target.team !== 'enemy') return;
    state.phase = 'ANIMATING';
    state.targetableTiles = [];
    await performCombatCutin(actor, target, { kind: 'attack' });
    finishUnitTurn();
  } else if (action.type === 'spell') {
    const sp = SPELLS[action.id];
    if (sp.type === 'damage' && target.team !== 'enemy') return;
    if (sp.type === 'heal' && target.team !== 'player') return;

    actor.mp -= sp.mpCost;
    state.phase = 'ANIMATING';
    state.targetableTiles = [];
    await performCombatCutin(actor, target, { kind: 'spell', spell: sp });
    finishUnitTurn();
  } else if (action.type === 'item') {
    const it = ITEMS[action.id];
    if (target.team !== 'player') return;

    actor.items.splice(state.pendingItemIndex, 1);
    state.phase = 'ANIMATING';
    state.targetableTiles = [];
    await performCombatCutin(actor, target, { kind: 'item', item: it });
    finishUnitTurn();
  }
}

function finishUnitTurn() {
  commandWheelEl.classList.add('hidden');
  subMenuEl.classList.add('hidden');
  state.reachableTiles = [];
  state.targetableTiles = [];
  updateUnitPanels();
  nextTurn();
}

// Shining Force Close-up Cut-in Animation & Damage Calculation
function performCombatCutin(attacker, defender, opts) {
  return new Promise((resolve) => {
    const atkSprite = document.getElementById('cutin-atk-sprite');
    const defSprite = document.getElementById('cutin-def-sprite');
    const atkName = document.getElementById('cutin-atk-name');
    const defName = document.getElementById('cutin-def-name');
    const atkHpBar = document.getElementById('cutin-atk-hp');
    const defHpBar = document.getElementById('cutin-def-hp');
    const atkHpTxt = document.getElementById('cutin-atk-hp-text');
    const defHpTxt = document.getElementById('cutin-def-hp-text');
    const msgEl = document.getElementById('cutin-message');

    atkSprite.textContent = attacker.icon;
    defSprite.textContent = defender.icon;
    atkName.textContent = attacker.name;
    defName.textContent = defender.name;

    const refreshBars = () => {
      atkHpBar.style.width = `${Math.max(0, (attacker.hp / attacker.maxHp) * 100)}%`;
      defHpBar.style.width = `${Math.max(0, (defender.hp / defender.maxHp) * 100)}%`;
      atkHpTxt.textContent = `${attacker.hp}/${attacker.maxHp}`;
      defHpTxt.textContent = `${defender.hp}/${defender.maxHp}`;
    };
    refreshBars();

    combatCutinEl.classList.remove('hidden');

    let summaryText = '';
    if (opts.kind === 'attack') {
      summaryText = `${attacker.name} attacks ${defender.name}!`;
    } else if (opts.kind === 'spell') {
      summaryText = `${attacker.name} casts ${opts.spell.name}!`;
    } else if (opts.kind === 'item') {
      summaryText = `${attacker.name} uses ${opts.item.name} on ${defender.name}!`;
    }
    msgEl.textContent = summaryText;

    setTimeout(() => {
      atkSprite.classList.add('lunge-left');

      setTimeout(() => {
        atkSprite.classList.remove('lunge-left');

        if (opts.kind === 'attack') {
          const terrain = TERRAIN[state.map[defender.y][defender.x]];
          const effectiveDef = Math.round(defender.def * (1 + terrain.defBonus));
          const variance = Math.floor(Math.random() * 4) - 1;
          const isCrit = Math.random() < 0.12;
          let dmg = Math.max(2, attacker.atk - Math.floor(effectiveDef * 0.65) + variance);
          if (isCrit) dmg = Math.round(dmg * 1.5);

          defender.hp = Math.max(0, defender.hp - dmg);
          defSprite.classList.add('hit-shake');
          sfx.hit();
          spawnFloatingText(defender.x, defender.y, `-${dmg}${isCrit ? ' CRIT!' : ''}`, '#ff4d6d');

          const hitMsg = `${isCrit ? 'Critical hit! ' : ''}${defender.name} takes ${dmg} damage!`;
          msgEl.textContent = hitMsg;
          addLog(`${attacker.name} hits ${defender.name} for ${dmg} DMG${isCrit ? ' (CRIT!)' : ''}.`, attacker.team);

          if (attacker.team === 'player') {
            grantXp(attacker, defender.hp === 0 ? defender.xpReward : 18);
          }
        } else if (opts.kind === 'spell') {
          const sp = opts.spell;
          if (sp.type === 'damage') {
            const dmg = sp.power + Math.floor(Math.random() * 4);
            defender.hp = Math.max(0, defender.hp - dmg);
            defSprite.classList.add('hit-shake');
            sfx.hit();
            spawnFloatingText(defender.x, defender.y, `-${dmg}`, '#f72585');
            msgEl.textContent = `${sp.name} deals ${dmg} magic damage to ${defender.name}!`;
            addLog(`${attacker.name} casts ${sp.name} on ${defender.name} for ${dmg} DMG!`, attacker.team);

            if (attacker.team === 'player') {
              grantXp(attacker, defender.hp === 0 ? defender.xpReward : 22);
            }
          } else {
            const healed = Math.min(defender.maxHp - defender.hp, sp.power + Math.floor(Math.random() * 4));
            defender.hp += healed;
            sfx.heal();
            spawnFloatingText(defender.x, defender.y, `+${healed} HP`, '#06d6a0');
            msgEl.textContent = `${defender.name} recovers ${healed} HP!`;
            addLog(`${attacker.name} heals ${defender.name} for ${healed} HP.`, 'heal');
            if (attacker.team === 'player') grantXp(attacker, 20);
          }
        } else if (opts.kind === 'item') {
          const it = opts.item;
          if (it.type === 'heal') {
            const healed = Math.min(defender.maxHp - defender.hp, it.power);
            defender.hp += healed;
            sfx.heal();
            spawnFloatingText(defender.x, defender.y, `+${healed} HP`, '#06d6a0');
            msgEl.textContent = `${defender.name} recovers ${healed} HP!`;
            addLog(`${attacker.name} uses ${it.name}, restoring ${healed} HP.`, 'heal');
          } else if (it.type === 'buff_atk') {
            defender.atk += it.power;
            sfx.heal();
            spawnFloatingText(defender.x, defender.y, `+${it.power} ATK`, '#ffd166');
            msgEl.textContent = `${defender.name}'s Attack rose by +${it.power}!`;
            addLog(`${defender.name}'s ATK increased by +${it.power}!`, 'heal');
          }
        }

        if (defender.hp === 0) {
          defender.alive = false;
          addLog(`${defender.name} is defeated!`, 'system');
        }

        refreshBars();

        setTimeout(() => {
          defSprite.classList.remove('hit-shake');
          combatCutinEl.classList.add('hidden');
          resolve();
        }, 850);
      }, 260);
    }, 350);
  });
}

function grantXp(unit, amount) {
  if (!unit.alive) return;
  unit.xp += amount;
  if (unit.xp >= 100) {
    unit.xp -= 100;
    unit.level += 1;
    const hpGain = 3 + Math.floor(Math.random() * 3);
    const atkGain = 2 + Math.floor(Math.random() * 2);
    const defGain = 1 + Math.floor(Math.random() * 2);
    const agiGain = 1 + Math.floor(Math.random() * 2);

    unit.maxHp += hpGain;
    unit.hp = unit.maxHp;
    if (unit.maxMp > 0) {
      unit.maxMp += 3;
      unit.mp = unit.maxMp;
    }
    unit.atk += atkGain;
    unit.def += defGain;
    unit.agi += agiGain;

    sfx.levelUp();
    spawnFloatingText(unit.x, unit.y, `LEVEL UP! Lv.${unit.level}`, '#ffd166');
    addLog(`★ ${unit.name} reached Level ${unit.level}! (+${hpGain} HP, +${atkGain} ATK, +${defGain} DEF)`, 'system');
  }
}

// Enemy Tactical AI
async function runEnemyAI(enemy) {
  if (!enemy.alive) {
    nextTurn();
    return;
  }

  const players = state.units.filter(u => u.alive && u.team === 'player');
  if (players.length === 0) {
    checkBattleOutcome();
    return;
  }

  const reachable = computeReachableTiles(enemy);
  let bestMove = { x: enemy.x, y: enemy.y };
  let bestTarget = null;
  let bestSpell = null;
  let bestScore = -9999;

  for (const tile of reachable) {
    // Check spell opportunities from this tile
    for (const spId of enemy.spells) {
      const sp = SPELLS[spId];
      if (enemy.mp < sp.mpCost || sp.type !== 'damage') continue;
      for (const p of players) {
        const dist = Math.abs(tile.x - p.x) + Math.abs(tile.y - p.y);
        if (dist >= 1 && dist <= sp.range) {
          const score = 120 + (p.maxHp - p.hp) + TERRAIN[state.map[tile.y][tile.x]].defBonus * 20;
          if (score > bestScore) {
            bestScore = score;
            bestMove = tile;
            bestTarget = p;
            bestSpell = sp;
          }
        }
      }
    }

    // Check standard weapon attacks from this tile
    for (const p of players) {
      const dist = Math.abs(tile.x - p.x) + Math.abs(tile.y - p.y);
      if (dist >= enemy.minRange && dist <= enemy.maxRange) {
        const estDmg = Math.max(2, enemy.atk - Math.floor(p.def * 0.65));
        const killBonus = estDmg >= p.hp ? 80 : 0;
        const score = 90 + estDmg * 2 + killBonus + TERRAIN[state.map[tile.y][tile.x]].defBonus * 20;
        if (score > bestScore) {
          bestScore = score;
          bestMove = tile;
          bestTarget = p;
          bestSpell = null;
        }
      }
    }
  }

  // If no immediate attack possible, advance toward nearest player
  if (!bestTarget) {
    let minPlayerDist = 9999;
    for (const tile of reachable) {
      for (const p of players) {
        const d = Math.abs(tile.x - p.x) + Math.abs(tile.y - p.y);
        if (d < minPlayerDist) {
          minPlayerDist = d;
          bestMove = tile;
        }
      }
    }
  }

  // Animate movement
  if (bestMove.x !== enemy.x || bestMove.y !== enemy.y) {
    enemy.x = bestMove.x;
    enemy.y = bestMove.y;
    sfx.move();
    await sleep(320);
  }

  // Execute attack if target acquired
  if (bestTarget) {
    if (bestSpell) {
      enemy.mp -= bestSpell.mpCost;
      await performCombatCutin(enemy, bestTarget, { kind: 'spell', spell: bestSpell });
    } else {
      await performCombatCutin(enemy, bestTarget, { kind: 'attack' });
    }
  }

  nextTurn();
}

function checkBattleOutcome() {
  const alivePlayers = state.units.filter(u => u.alive && u.team === 'player');
  const aliveEnemies = state.units.filter(u => u.alive && u.team === 'enemy');

  if (aliveEnemies.length === 0) {
    state.phase = 'GAME_OVER';
    document.getElementById('outcome-title').textContent = 'VICTORY!';
    document.getElementById('outcome-desc').textContent = `You cleared ${STAGES[state.stageIndex].name}!`;
    document.getElementById('btn-next-stage').classList.remove('hidden');
    outcomeModalEl.classList.remove('hidden');
    sfx.levelUp();
    return true;
  }

  if (alivePlayers.length === 0) {
    state.phase = 'GAME_OVER';
    document.getElementById('outcome-title').textContent = 'DEFEAT...';
    document.getElementById('outcome-desc').textContent = 'The Shining Force was overwhelmed. Regroup and try again!';
    document.getElementById('btn-next-stage').classList.add('hidden');
    outcomeModalEl.classList.remove('hidden');
    return true;
  }

  return false;
}

function getUnitAt(x, y) {
  return state.units.find(u => u.alive && u.x === x && u.y === y) || null;
}

function addLog(text, cls = '') {
  const div = document.createElement('div');
  div.className = `log-entry ${cls}`;
  div.textContent = text;
  battleLogEl.appendChild(div);
  battleLogEl.scrollTop = battleLogEl.scrollHeight;
}

function spawnFloatingText(gx, gy, text, color) {
  state.floatingTexts.push({
    x: gx * TILE_SIZE + TILE_SIZE / 2,
    y: gy * TILE_SIZE + 12,
    text,
    color,
    alpha: 1.0,
    vy: -0.65
  });
}

function updateTurnQueueUI() {
  turnQueueEl.innerHTML = '';
  const list = [state.activeUnit, ...state.turnQueue].filter(Boolean);
  list.slice(0, 9).forEach((u, idx) => {
    const chip = document.createElement('div');
    chip.className = `turn-chip ${u.team} ${idx === 0 ? 'active' : ''}`;
    chip.innerHTML = `
      <span>${u.icon} ${u.name}</span>
      <span class="agi-tag">AGI ${u.agi}</span>
    `;
    turnQueueEl.appendChild(chip);
  });
}

function renderUnitCard(unit, container) {
  if (!unit) return;
  const hpPct = Math.max(0, (unit.hp / unit.maxHp) * 100);
  const mpPct = unit.maxMp > 0 ? Math.max(0, (unit.mp / unit.maxMp) * 100) : 0;
  const xpPct = Math.max(0, unit.xp);

  container.classList.remove('empty-state');
  container.innerHTML = `
    <div class="unit-header-row">
      <div class="unit-avatar ${unit.team}">${unit.icon}</div>
      <div class="unit-title-group">
        <strong>${unit.name} (Lv.${unit.level})</strong>
        <span>${unit.title} • Range ${unit.minRange}-${unit.maxRange}</span>
      </div>
    </div>

    <div class="bars-stack">
      <div class="bar-line">
        <span style="width:24px">HP</span>
        <div class="bar-track"><div class="bar-fill-hp" style="width:${hpPct}%"></div></div>
        <span>${unit.hp}/${unit.maxHp}</span>
      </div>
      ${unit.maxMp > 0 ? `
      <div class="bar-line">
        <span style="width:24px">MP</span>
        <div class="bar-track"><div class="bar-fill-mp" style="width:${mpPct}%"></div></div>
        <span>${unit.mp}/${unit.maxMp}</span>
      </div>` : ''}
      ${unit.team === 'player' ? `
      <div class="bar-line">
        <span style="width:24px">XP</span>
        <div class="bar-track"><div class="bar-fill-xp" style="width:${xpPct}%"></div></div>
        <span>${unit.xp}/100</span>
      </div>` : ''}
    </div>

    <div class="stat-grid">
      <div class="stat-row"><span class="stat-label">ATK</span><span>${unit.atk}</span></div>
      <div class="stat-row"><span class="stat-label">DEF</span><span>${unit.def}</span></div>
      <div class="stat-row"><span class="stat-label">AGI</span><span>${unit.agi}</span></div>
      <div class="stat-row"><span class="stat-label">MOV</span><span>${unit.mov}</span></div>
    </div>
  `;
}

function updateUnitPanels() {
  renderUnitCard(state.activeUnit, activeUnitContentEl);
  if (state.inspectedUnit) {
    renderUnitCard(state.inspectedUnit, inspectUnitContentEl);
  }
}

function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

// Canvas Tactical Grid Renderer
function renderLoop(timestamp) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 1. Draw Terrain Tiles
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const tid = state.map[y][x];
      const t = TERRAIN[tid];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      ctx.fillStyle = t.color;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Decorative pixel-art inspired terrain details
      ctx.fillStyle = t.accent;
      if (tid === 1) {
        // Forest canopy trees
        ctx.beginPath();
        ctx.arc(px + 16, py + 18, 9, 0, Math.PI * 2);
        ctx.arc(px + 31, py + 28, 10, 0, Math.PI * 2);
        ctx.fill();
      } else if (tid === 3) {
        // Mountain peaks
        ctx.beginPath();
        ctx.moveTo(px + 8, py + 40);
        ctx.lineTo(px + 24, py + 10);
        ctx.lineTo(px + 40, py + 40);
        ctx.fill();
      } else if (tid === 4) {
        // River ripples
        const wave = Math.sin(timestamp / 400 + x + y) * 3;
        ctx.fillRect(px + 10 + wave, py + 16, 16, 3);
        ctx.fillRect(px + 18 - wave, py + 30, 14, 3);
      } else if (tid === 5) {
        // Fortress battlements
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12);
      }

      // Grid lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
    }
  }

  // 2. Highlight Reachable Tiles (Flashing Shining Force Blue)
  const pulse = 0.32 + Math.sin(timestamp / 220) * 0.12;
  if (state.phase === 'MOVE_SELECT') {
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
    for (const t of state.reachableTiles) {
      ctx.fillRect(t.x * TILE_SIZE + 2, t.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(t.x * TILE_SIZE + 2, t.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    }
  }

  // 3. Highlight Targetable Tiles (Red for Attack/Damage, Green for Heal)
  if (state.phase === 'TARGET_SELECT') {
    const isSupport =
      (state.pendingAction?.type === 'spell' && SPELLS[state.pendingAction.id].type === 'heal') ||
      state.pendingAction?.type === 'item';
    ctx.fillStyle = isSupport ? `rgba(16, 185, 129, ${pulse + 0.1})` : `rgba(244, 63, 94, ${pulse + 0.1})`;
    const borderCol = isSupport ? '#6ee7b7' : '#fda4af';

    for (const t of state.targetableTiles) {
      ctx.fillRect(t.x * TILE_SIZE + 2, t.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2;
      ctx.strokeRect(t.x * TILE_SIZE + 2, t.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    }
  }

  // 4. Draw Units
  for (const u of state.units) {
    if (!u.alive) continue;
    const px = u.x * TILE_SIZE;
    const py = u.y * TILE_SIZE;
    const isActive = state.activeUnit && state.activeUnit.uid === u.uid;
    const bob = isActive ? Math.sin(timestamp / 180) * 2.5 : 0;

    // Active Unit Gold Ring
    if (isActive) {
      ctx.strokeStyle = '#f5c542';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    }

    // Team Disc Base
    ctx.fillStyle = u.team === 'player' ? 'rgba(29, 78, 216, 0.85)' : 'rgba(190, 18, 60, 0.85)';
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2 + 2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Unit Emoji / Sprite Icon
    ctx.font = '24px Segoe UI Emoji, Apple Color Emoji, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(u.icon, px + TILE_SIZE / 2, py + TILE_SIZE / 2 + bob);

    // Mini HP Bar below unit
    const barW = 34;
    const barX = px + (TILE_SIZE - barW) / 2;
    const barY = py + TILE_SIZE - 7;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(barX, barY, barW, 4);
    ctx.fillStyle = u.hp / u.maxHp > 0.35 ? '#10b981' : '#ef4444';
    ctx.fillRect(barX, barY, barW * (u.hp / u.maxHp), 4);
  }

  // 5. Cursor Selection Box
  const hx = state.hoverTile.x * TILE_SIZE;
  const hy = state.hoverTile.y * TILE_SIZE;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(hx + 1, hy + 1, TILE_SIZE - 2, TILE_SIZE - 2);

  // 6. Floating Combat Text
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ctx.save();
    ctx.globalAlpha = ft.alpha;
    ctx.font = 'bold 14px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();

    ft.y += ft.vy;
    ft.alpha -= 0.015;
    if (ft.alpha <= 0) state.floatingTexts.splice(i, 1);
  }

  requestAnimationFrame(renderLoop);
}

init();
