'use strict';
/* LEVIATHAN LEDGER — a one-button fishing empire.
   240 species across 12 waters, 12 named leviathan boss hunts, a crew,
   harbor upgrades, rotating quests, weather, a day ledger and an album.
   Hold to charge the cast, release into a depth zone, tap on the bite,
   then fight the tension meter. Everything is drawn in code; no assets. */

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- seeded RNG (deterministic for tests, lively for play) ---------- */
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || (Date.now() % 2147483647);
function rng() { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; }
function rand(a, b) { return a + rng() * (b - a); }
function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }

/* ---------- the 12 waters ---------- */
const WATERS = [
  { name: 'Sunpetal Pond',   icon: '🌻', unlock: 0,     sky: ['#7ed6ff', '#dff7ff'], sea: ['#35c4e8', '#0b6e9e'], sand: '#f4e2a1', flora: '#2e9e5b', boss: 'Old Sunpetal' },
  { name: 'Reedwhisper Fen', icon: '🌾', unlock: 250,   sky: ['#a8e6c9', '#f2ffe8'], sea: ['#3ec98f', '#0b6e57'], sand: '#d9e6a3', flora: '#558b2f', boss: 'Fenmother' },
  { name: 'Coral Confetti',  icon: '🪸', unlock: 600,   sky: ['#8fe3ff', '#fff0f6'], sea: ['#ff9ecb', '#7b4bb7'], sand: '#ffd9ec', flora: '#ff5252', boss: 'Confetti Queen' },
  { name: 'Ember Caldera',   icon: '🌋', unlock: 1200,  sky: ['#ffb37e', '#ffe8d6'], sea: ['#ff8a5c', '#8e2a3c'], sand: '#5d4037', flora: '#ff7043', boss: 'Caldera Maw' },
  { name: 'Frostbite Fjord', icon: '🧊', unlock: 2200,  sky: ['#bfe9ff', '#ffffff'], sea: ['#7fd4f7', '#155e8a'], sand: '#e8f6ff', flora: '#4db6ac', boss: 'Fjordfather' },
  { name: 'Jade Lanterns',   icon: '🏮', unlock: 3600,  sky: ['#2e5e8c', '#bfe9d8'], sea: ['#1fae8a', '#063b4d'], sand: '#cfe8b8', flora: '#00bfa5', boss: 'Lantern Keeper' },
  { name: 'Stormspine Sea',  icon: '⛈️', unlock: 5600,  sky: ['#5a6b8c', '#c9d6e8'], sea: ['#3d7ea6', '#10243e'], sand: '#90a4ae', flora: '#26a69a', boss: 'Stormspine' },
  { name: 'Honeyglass Bay',  icon: '🍯', unlock: 8200,  sky: ['#ffd97e', '#fff6da'], sea: ['#ffb74d', '#a85b12'], sand: '#ffe0a3', flora: '#8bc34a', boss: 'Honeyglass Giant' },
  { name: 'Moonmilk Lagoon', icon: '🌙', unlock: 12000, sky: ['#1c2a5e', '#7e9fd4'], sea: ['#4a6fd4', '#0a1440'], sand: '#cfd8ff', flora: '#7e57c2', boss: 'Moonmilk Whale' },
  { name: 'Clockwork Canal', icon: '⚙️', unlock: 17500, sky: ['#c9b18c', '#f7ecd4'], sea: ['#8d9e6b', '#3e4a2a'], sand: '#d7c9a3', flora: '#a1887f', boss: 'The Grand Cog' },
  { name: 'Aurora Abyss',    icon: '🌌', unlock: 26000, sky: ['#0d1b3e', '#3e7e6b'], sea: ['#1de9b6', '#04122e'], sand: '#9adbc8', flora: '#69f0ae', boss: 'Aurora Leviathan' },
  { name: 'The Gilded Deep', icon: '👑', unlock: 40000, sky: ['#3e2a0d', '#ffd97e'], sea: ['#ffca28', '#4a2c00'], sand: '#ffe082', flora: '#ffb300', boss: 'King of the Deep' },
];

/* ---------- 240 species: 20 per water, 5 rarity tiers ---------- */
const RARITIES = [
  { name: 'Common',    stars: '★',     color: '#66bb6a', value: 6,    kg: [0.2, 2.5],   fight: 0.35 },
  { name: 'Uncommon',  stars: '★★',    color: '#29b6f6', value: 18,   kg: [0.8, 6],     fight: 0.55 },
  { name: 'Rare',      stars: '★★★',   color: '#ab47bc', value: 55,   kg: [2, 16],      fight: 0.8 },
  { name: 'Epic',      stars: '★★★★',  color: '#ffb300', value: 170,  kg: [6, 45],      fight: 1.15 },
  { name: 'Leviathan', stars: '★★★★★', color: '#ff1744', value: 1500, kg: [180, 900],   fight: 1.9 },
];
const ADJ = ['Ember', 'Velvet', 'Copper', 'Misty', 'Golden', 'Silver', 'Coral', 'Jade', 'Amber', 'Pearl',
  'Storm', 'Honey', 'Frost', 'Ruby', 'Opal', 'Saffron', 'Indigo', 'Scarlet', 'Ivory', 'Onyx',
  'Willow', 'Cinder', 'Lagoon', 'Harbor', 'Meadow', 'Twilight', 'Crimson', 'Azure', 'Briar', 'Sable',
  'Mango', 'Pepper', 'Velour', 'Quartz', 'Bramble', 'Clover', 'Dusky', 'Garnet', 'Hazel', 'Zephyr'];
const NOUN = ['Pike', 'Perch', 'Koi', 'Eel', 'Trout', 'Bream', 'Mackerel', 'Grouper', 'Snapper', 'Barbel',
  'Chub', 'Dace', 'Gudgeon', 'Hake', 'Ide', 'Jobfish', 'Kelp Cod', 'Ling', 'Mullet', 'Needlefish',
  'Opah', 'Pollock', 'Quillback', 'Rudd', 'Sprat', 'Tench', 'Umbra', 'Vendace', 'Wrasse', 'Zander'];
const PATTERNS = ['stripes', 'spots', 'bands', 'speckle', 'plain', 'chevrons', 'rings', 'diamonds'];
const FISH_HUES = [8, 28, 48, 95, 140, 175, 200, 225, 262, 300, 330, 355];

const SPECIES = [];
for (let w = 0; w < 12; w++) {
  for (let i = 0; i < 20; i++) {
    const rarity = i < 8 ? 0 : i < 13 ? 1 : i < 17 ? 2 : i < 19 ? 3 : 4;
    const g = w * 20 + i;
    const boss = rarity === 4;
    SPECIES.push({
      id: g, water: w, rarity, boss,
      name: boss ? WATERS[w].boss : ADJ[g % 40] + ' ' + NOUN[Math.floor(g / 40) % 30],
      hue: FISH_HUES[(g * 5 + w * 3) % 12] + (g % 17),
      pattern: PATTERNS[g % PATTERNS.length],
      size: boss ? 3.4 : 0.55 + rarity * 0.32 + ((g * 7) % 10) / 22,
      value: Math.round(RARITIES[rarity].value * (1 + w * 0.55)),
    });
  }
}

/* ---------- harbor, crew, bait ---------- */
const UPGRADES = [
  { key: 'rod',  icon: '🎣', name: 'Rod',  desc: 'wider gold zone, faster charge', costs: [150, 400, 1000, 2500, 6000] },
  { key: 'reel', icon: '🌀', name: 'Reel', desc: 'reels fish in faster',            costs: [150, 400, 1000, 2500, 6000] },
  { key: 'line', icon: '🧵', name: 'Line', desc: 'tension snaps far later',         costs: [120, 350, 900, 2200, 5500] },
  { key: 'boat', icon: '⛵', name: 'Boat', desc: '+luck, cheaper new waters',      costs: [300, 800, 2000, 5000, 12000] },
];
const CREW = [
  { key: 'netter',  icon: '🥅', name: 'Nia the Netter',  desc: '+12% sale coins',      cost: 500 },
  { key: 'spotter', icon: '🔭', name: 'Sol the Spotter', desc: 'bites come 35% sooner', cost: 900 },
  { key: 'cook',    icon: '🍳', name: 'Cook Marisol',    desc: '+50% XP, combo lasts', cost: 1400 },
];
const BAITS = [
  { key: 'worm',   icon: '🪱', name: 'Worm',        desc: 'free & cheerful',   cost: 0,   luck: 0,    boss: 0 },
  { key: 'shrimp', icon: '🦐', name: 'Shrimp',      desc: '+luck',              cost: 400, luck: 0.10, boss: 0.02 },
  { key: 'squid',  icon: '🦑', name: 'Glow Squid',  desc: '++luck, boss bait',  cost: 1500, luck: 0.22, boss: 0.07 },
  { key: 'lure',   icon: '✨', name: 'Golden Lure', desc: 'legend magnet',      cost: 5000, luck: 0.38, boss: 0.15 },
];
const WEATHERS = [
  { name: 'Sunny', icon: '🌤️', bite: 1, luck: 0 },
  { name: 'Breezy', icon: '🍃', bite: 0.85, luck: 0.04 },
  { name: 'Soft Rain', icon: '🌦️', bite: 0.7, luck: 0.08 },
  { name: 'Golden Hour', icon: '🌇', bite: 0.9, luck: 0.14 },
  { name: 'Moonlit', icon: '🌙', bite: 1.15, luck: 0.2 },
];

/* ---------- state ---------- */
const DAY_SECONDS = 180;
const freshState = () => ({
  coins: 120, gems: 3, xp: 0, level: 1, day: 1,
  water: 0, unlocked: [true, ...Array(11).fill(false)],
  album: {}, bossesCaught: {}, bucket: [],
  upgrades: { rod: 0, reel: 0, line: 0, boat: 0 },
  crew: {}, bait: 'worm', baitsOwned: { worm: true },
  quests: [], combo: 1, comboTimer: 0,
  stats: { caught: 0, earned: 0, perfect: 0, bestKg: 0, bestName: '—', todayCaught: 0, todayEarned: 0 },
  sound: true,
});
let S = freshState();
try {
  const saved = JSON.parse(localStorage.getItem('leviathan-ledger-v1') || 'null');
  if (saved && saved.album) S = Object.assign(freshState(), saved);
} catch (e) { /* fresh start */ }
function save() { try { localStorage.setItem('leviathan-ledger-v1', JSON.stringify(S)); } catch (e) {} }

let phase = 'ready';        // ready | charging | waiting | bite | reeling | caught | ledger
let paused = false;
let power = 0, powerDir = 1, zone = 0;          // zone 0 shallow 1 deep 2 abyss
let bobber = { x: 0, y: 0, splash: 0 };
let biteTimer = 0, biteWindow = 0, hooked = null;
let tension = 0, fishDist = 1, surge = 0, surgeWarn = 0, slackTimer = 0;
let dayLeft = DAY_SECONDS, weather = WEATHERS[0], weatherTimer = 45;
let bannerTimer = 0, toastTimer = 0, shake = 0, time = 0;
let held = false, particles = [], floaters = [];
const swimmers = [];
for (let i = 0; i < 26; i++) {
  swimmers.push({ sp: null, x: rng(), y: rng(), dir: rng() < 0.5 ? -1 : 1, speed: rand(0.008, 0.03), phase: rand(0, 6.28) });
}
function refreshSwimmers() {
  const pool = SPECIES.filter((s) => s.water === S.water);
  swimmers.forEach((f, i) => {
    f.sp = pool[(i * 7 + Math.floor(rng() * 5)) % 18];
    if (i === 0) f.sp = pool[19];                 // the leviathan always looms
    if (i === 1) f.sp = pool[18];
    f.y = f.sp.boss ? 0.86 : clamp(0.12 + (f.sp.rarity / 4) * 0.62 + rand(-0.06, 0.1), 0.08, 0.92);
  });
}

/* ---------- audio: tiny synth, no files ---------- */
let audioCtx = null;
function beep(freq, dur, type, vol, slide) {
  if (!S.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, audioCtx.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* silent */ }
}
const sfx = {
  cast: () => beep(700, 0.25, 'sine', 0.08, 240),
  splash: () => beep(320, 0.18, 'triangle', 0.1, 90),
  bite: () => { beep(1180, 0.12, 'square', 0.07); setTimeout(() => beep(1180, 0.12, 'square', 0.07), 130); },
  hook: () => beep(520, 0.2, 'sawtooth', 0.08, 980),
  snap: () => beep(220, 0.3, 'sawtooth', 0.12, 60),
  coin: () => { beep(1320, 0.09, 'square', 0.05); setTimeout(() => beep(1760, 0.14, 'square', 0.05), 80); },
  fanfare: (big) => [523, 659, 784, 1047, ...(big ? [1319, 1568] : [])]
    .forEach((f, i) => setTimeout(() => beep(f, 0.22, 'triangle', 0.11), i * 95)),
};

/* ---------- quests ---------- */
const QUEST_TEMPLATES = [
  { kind: 'catch',  text: (n) => `Catch ${n} fish`,              target: () => 4 + Math.floor(rng() * 6) },
  { kind: 'rare',   text: (n) => `Land ${n} Rare+ fish`,         target: () => 1 + Math.floor(rng() * 3) },
  { kind: 'new',    text: (n) => `Discover ${n} new species`,    target: () => 1 + Math.floor(rng() * 3) },
  { kind: 'earn',   text: (n) => `Earn ${n} coins selling`,      target: () => 200 + Math.floor(rng() * 8) * 100 },
  { kind: 'perfect',text: (n) => `Hook ${n} perfect bites`,      target: () => 1 + Math.floor(rng() * 3) },
  { kind: 'abyss',  text: (n) => `Catch ${n} from the ABYSS`,    target: () => 1 + Math.floor(rng() * 3) },
];
function newQuest() {
  const t = pick(QUEST_TEMPLATES), target = t.target();
  return { kind: t.kind, text: t.text(target), target, progress: 0,
           reward: 120 + target * 60, gems: rng() < 0.4 ? 1 : 0 };
}
function ensureQuests() { while (S.quests.length < 3) S.quests.push(newQuest()); }
function questEvent(kind, amount) {
  ensureQuests();
  S.quests.forEach((q, i) => {
    if (q.kind !== kind) return;
    q.progress += amount;
    if (q.progress >= q.target) {
      S.coins += q.reward; S.gems += q.gems;
      toast(`📜 Quest done: ${q.text} → +${q.reward}🪙${q.gems ? ' +' + q.gems + '💎' : ''}`);
      sfx.coin(); S.quests[i] = newQuest();
    }
  });
}

/* ---------- helpers ---------- */
const albumCount = () => Object.keys(S.album).length;
const bossCount = () => Object.keys(S.bossesCaught).length;
const bait = () => BAITS.find((b) => b.key === S.bait);
const luck = () => bait().luck + S.upgrades.boat * 0.03 + weather.luck;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); toastTimer = 2.6; }
function floater(x, y, text, color) { floaters.push({ x, y, text, color: color || '#fff', life: 1.6 }); }
function burst(x, y, n, colors) {
  for (let i = 0; i < n; i++) particles.push({
    x, y, vx: rand(-140, 140), vy: rand(-230, -30), life: rand(0.5, 1.2),
    color: pick(colors), size: rand(2.5, 6), grav: 420,
  });
}
function gainXp(n) {
  S.xp += Math.round(n * (S.crew.cook ? 1.5 : 1));
  while (S.xp >= S.level * 120) {
    S.xp -= S.level * 120; S.level++; S.gems += 2;
    toast(`⭐ Level ${S.level}! +2💎 — the harbor cheers`);
    sfx.fanfare(false);
  }
}

/* ---------- panels ---------- */
function renderWaters() {
  $('waters-count').textContent = `${S.unlocked.filter(Boolean).length}/12 open`;
  $('waters').innerHTML = WATERS.map((w, i) => {
    const found = SPECIES.filter((s) => s.water === i && S.album[s.id]).length;
    const cost = Math.round(w.unlock * (1 - S.upgrades.boat * 0.06));
    const label = S.unlocked[i]
      ? `<small>${found}/20 species ${S.bossesCaught[i] ? '· 🐉 slain' : ''}</small>`
      : `<small>🔒 ${cost.toLocaleString()}🪙 to open</small>`;
    return `<div class="water ${i === S.water ? 'current' : ''} ${S.unlocked[i] ? '' : 'locked'}" data-water="${i}">
      ${w.icon} ${w.name}${label}<div class="bar"><i style="width:${found * 5}%"></i></div></div>`;
  }).join('');
  document.querySelectorAll('.water').forEach((el) => el.onclick = () => travelTo(Number(el.dataset.water)));
}
function travelTo(i) {
  if (phase !== 'ready') { toast('🎣 Finish this cast first!'); return; }
  if (!S.unlocked[i]) {
    const cost = Math.round(WATERS[i].unlock * (1 - S.upgrades.boat * 0.06));
    if (S.coins < cost) { toast(`🔒 ${WATERS[i].name} needs ${cost.toLocaleString()}🪙 — sell fish & finish quests`); return; }
    S.coins -= cost; S.unlocked[i] = true;
    toast(`🗺️ ${WATERS[i].icon} ${WATERS[i].name} is open! 20 new species await`);
    sfx.fanfare(false);
  }
  S.water = i; refreshSwimmers(); renderAll(); save();
}
function renderAlbum() {
  $('album-count').textContent = `${albumCount()}/240 · 🐉 ${bossCount()}/12`;
  $('album').innerHTML = SPECIES.map((s) => {
    const found = S.album[s.id];
    const title = found
      ? `${s.name} — ${RARITIES[s.rarity].name}, ${WATERS[s.water].name}, best ${found.bestKg}kg ×${found.count}`
      : `??? — ${RARITIES[s.rarity].name} of ${WATERS[s.water].name}`;
    return `<i class="${found ? 'found' : ''} r${s.rarity} ${s.boss ? 'boss' : ''}" title="${title}"></i>`;
  }).join('');
}
function renderQuests() {
  ensureQuests();
  $('quests').innerHTML = S.quests.map((q) =>
    `<div class="quest">📜 ${q.text} <span style="float:right">+${q.reward}🪙${q.gems ? ' +' + q.gems + '💎' : ''}</span>
     <small>${Math.min(q.progress, q.target)} / ${q.target}</small>
     <div class="bar"><i style="width:${clamp(q.progress / q.target * 100, 0, 100)}%"></i></div></div>`).join('');
}
function renderShop() {
  $('upgrades').innerHTML = UPGRADES.map((u) => {
    const tier = S.upgrades[u.key], maxed = tier >= 5;
    const cost = maxed ? null : u.costs[tier];
    return `<div class="shop-row"><span>${u.icon}</span><div class="grow"><b>${u.name}</b>
      <span class="pips">${'●'.repeat(tier)}${'○'.repeat(5 - tier)}</span>
      <small>${u.desc}</small></div>
      <button class="buy" data-up="${u.key}" ${maxed || S.coins < cost ? 'disabled' : ''}>${maxed ? 'MAX' : cost.toLocaleString() + '🪙'}</button></div>`;
  }).join('');
  document.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => {
    const u = UPGRADES.find((x) => x.key === b.dataset.up);
    const cost = u.costs[S.upgrades[u.key]];
    if (S.coins < cost) return;
    S.coins -= cost; S.upgrades[u.key]++;
    toast(`${u.icon} ${u.name} upgraded to tier ${S.upgrades[u.key]}!`);
    sfx.coin(); renderAll(); save();
  });
  $('crew').innerHTML = CREW.map((c) => {
    const hired = S.crew[c.key];
    return `<div class="crew-row"><span>${c.icon}</span><div class="grow"><b>${c.name}</b>
      <small>${c.desc}</small></div>
      <button class="buy ${hired ? 'sel' : ''}" data-crew="${c.key}" ${hired || S.coins < c.cost ? 'disabled' : ''}>${hired ? 'ABOARD ✓' : 'Hire ' + c.cost + '🪙'}</button></div>`;
  }).join('');
  document.querySelectorAll('[data-crew]').forEach((b) => b.onclick = () => {
    const c = CREW.find((x) => x.key === b.dataset.crew);
    if (S.coins < c.cost) return;
    S.coins -= c.cost; S.crew[c.key] = true;
    toast(`${c.icon} ${c.name} joins the crew!`);
    sfx.fanfare(false); renderAll(); save();
  });
  $('baits').innerHTML = BAITS.map((b) => {
    const owned = S.baitsOwned[b.key], sel = S.bait === b.key;
    return `<div class="bait-row"><span>${b.icon}</span><div class="grow"><b>${b.name}</b>
      <small>${b.desc}</small></div>
      <button class="buy ${sel ? 'sel' : ''}" data-bait="${b.key}" ${!owned && S.coins < b.cost ? 'disabled' : ''}>${sel ? 'IN USE ✓' : owned ? 'Use' : b.cost.toLocaleString() + '🪙'}</button></div>`;
  }).join('');
  document.querySelectorAll('[data-bait]').forEach((b) => b.onclick = () => {
    const bt = BAITS.find((x) => x.key === b.dataset.bait);
    if (!S.baitsOwned[bt.key]) {
      if (S.coins < bt.cost) return;
      S.coins -= bt.cost; S.baitsOwned[bt.key] = true;
      toast(`${bt.icon} ${bt.name} stocked for good!`);
    }
    S.bait = bt.key; sfx.coin(); renderAll(); save();
  });
}
function renderBosses() {
  $('bosses').innerHTML = WATERS.map((w, i) =>
    `<div class="boss-row ${S.bossesCaught[i] ? 'caught' : ''}" title="${w.boss} — ${w.name}">${S.bossesCaught[i] ? '🏆' : '🐉'} ${S.bossesCaught[i] ? w.boss.split(' ')[0] : '???'}<small>${w.icon} ${w.name.split(' ')[0]}</small></div>`).join('');
}
function renderHud() {
  $('hud-coins').textContent = `🪙 ${S.coins.toLocaleString()}`;
  $('hud-gems').textContent = `💎 ${S.gems}`;
  $('hud-level').textContent = `⭐ Lv ${S.level} (${S.xp}/${S.level * 120} XP)`;
  $('hud-album').textContent = `📖 Album ${albumCount()}/240`;
  $('hud-bosses').textContent = `🐉 Bosses ${bossCount()}/12`;
  const m = Math.floor(dayLeft / 60), s = Math.floor(dayLeft % 60);
  $('hud-day').textContent = `${dayLeft > 45 ? '☀️' : '🌇'} Day ${S.day} · ${m}:${String(s).padStart(2, '0')}`;
  $('hud-weather').textContent = `${weather.icon} ${weather.name}`;
  $('hud-combo').textContent = `🔥 Combo ×${S.combo.toFixed(1)}`;
  $('bucket-n').textContent = S.bucket.length;
  $('bucket-v').textContent = S.bucket.reduce((a, f) => a + f.value, 0).toLocaleString();
  $('btn-sound').textContent = S.sound ? '🔊' : '🔇';
}
function renderAll() { renderHud(); renderWaters(); renderAlbum(); renderQuests(); renderShop(); renderBosses(); }

/* ---------- canvas scene ---------- */
const cv = $('sea'), ctx = cv.getContext('2d');
const W = 660, H = 512, SURFACE = 168;

function drawFish(x, y, sp, scale, dir, wiggle, alpha) {
  const len = 44 * sp.size * scale, hgt = len * 0.42;
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  const wag = Math.sin(time * 6 + wiggle) * 0.16;
  // tail
  ctx.fillStyle = `hsl(${sp.hue},75%,42%)`;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.72, -hgt * (0.75 + wag));
  ctx.lineTo(-len * 0.66, 0);
  ctx.lineTo(-len * 0.72, hgt * (0.75 - wag));
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, `hsl(${sp.hue},85%,62%)`);
  grad.addColorStop(0.55, `hsl(${sp.hue},80%,48%)`);
  grad.addColorStop(1, `hsl(${(sp.hue + 40) % 360},75%,34%)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, len / 2, hgt / 2, 0, 0, 6.29); ctx.fill();
  // pattern, clipped to the body
  ctx.save(); ctx.clip();
  ctx.fillStyle = `hsla(${(sp.hue + 150) % 360},90%,78%,0.85)`;
  ctx.strokeStyle = `hsla(${(sp.hue + 150) % 360},90%,78%,0.85)`;
  if (sp.pattern === 'stripes' || sp.pattern === 'bands') {
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * len * 0.17 - len * 0.045, -hgt / 2, len * 0.09, hgt);
  } else if (sp.pattern === 'spots' || sp.pattern === 'speckle') {
    const n = sp.pattern === 'spots' ? 7 : 16;
    for (let i = 0; i < n; i++) {
      const px = -len * 0.4 + ((i * 37 + sp.id * 13) % 80) / 100 * len * 0.85;
      const py = (((i * 53 + sp.id * 7) % 70) / 100 - 0.35) * hgt;
      ctx.beginPath(); ctx.arc(px, py, len * (sp.pattern === 'spots' ? 0.07 : 0.035), 0, 6.29); ctx.fill();
    }
  } else if (sp.pattern === 'rings' || sp.pattern === 'diamonds' || sp.pattern === 'chevrons') {
    ctx.lineWidth = Math.max(2, len * 0.035);
    for (let i = -1; i <= 2; i++) {
      ctx.beginPath();
      if (sp.pattern === 'rings') ctx.arc(i * len * 0.24, 0, hgt * 0.3, 0, 6.29);
      else if (sp.pattern === 'diamonds') {
        ctx.moveTo(i * len * 0.24, -hgt * 0.32); ctx.lineTo(i * len * 0.24 + len * 0.1, 0);
        ctx.lineTo(i * len * 0.24, hgt * 0.32); ctx.lineTo(i * len * 0.24 - len * 0.1, 0); ctx.closePath();
      } else {
        ctx.moveTo(i * len * 0.22 - len * 0.08, -hgt * 0.34);
        ctx.lineTo(i * len * 0.22 + len * 0.06, 0);
        ctx.lineTo(i * len * 0.22 - len * 0.08, hgt * 0.34);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
  // fin, gill, eye, mouth
  ctx.fillStyle = `hsl(${sp.hue},80%,38%)`;
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, -hgt * 0.42); ctx.lineTo(len * 0.14, -hgt * 0.78); ctx.lineTo(len * 0.22, -hgt * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(len * 0.22, 0, hgt * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.34, -hgt * 0.14, Math.max(2.4, len * 0.055), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#10243e';
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.14, Math.max(1.3, len * 0.03), 0, 6.29); ctx.fill();
  if (sp.boss) { // crown + fangs: this one is the boss
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    const cx = len * 0.3, cy = -hgt * 0.52;
    ctx.moveTo(cx - 16, cy); ctx.lineTo(cx - 16, cy - 16); ctx.lineTo(cx - 6, cy - 6);
    ctx.lineTo(cx, cy - 20); ctx.lineTo(cx + 6, cy - 6); ctx.lineTo(cx + 16, cy - 16); ctx.lineTo(cx + 16, cy);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(len * (0.4 + i * 0.045), hgt * 0.16);
      ctx.lineTo(len * (0.42 + i * 0.045), hgt * 0.34);
      ctx.lineTo(len * (0.44 + i * 0.045), hgt * 0.16);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawScene() {
  const w = WATERS[S.water];
  ctx.save();
  if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE);
  sky.addColorStop(0, w.sky[0]); sky.addColorStop(1, w.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, SURFACE);
  // sun / moon + clouds + birds
  const dayFrac = dayLeft / DAY_SECONDS;
  const sunX = lerp(W - 90, 90, 1 - dayFrac), sunY = 44 + Math.sin((1 - dayFrac) * Math.PI) * -18 + (1 - dayFrac) * 46;
  ctx.fillStyle = weather.name === 'Moonlit' ? '#f5f3ce' : '#fff176';
  ctx.shadowColor = '#ffecb3'; ctx.shadowBlur = 34;
  ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, 6.29); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 173 + time * (6 + i * 2)) % (W + 160)) - 80, cy = 26 + (i % 3) * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 13, 0, 0, 6.29); ctx.ellipse(cx + 24, cy + 3, 24, 10, 0, 0, 6.29);
    ctx.ellipse(cx - 26, cy + 4, 22, 9, 0, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(16,36,62,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 211 + time * 22) % (W + 80)) - 40, by = 40 + i * 17 + Math.sin(time * 3 + i) * 4;
    const flap = Math.sin(time * 9 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap); ctx.stroke();
  }
  // islands + lighthouse + harbor huts
  ctx.fillStyle = '#7cb97c';
  ctx.beginPath(); ctx.ellipse(66, SURFACE - 4, 96, 30, 0, Math.PI, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(W - 40, SURFACE - 2, 110, 24, 0, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(38, SURFACE - 92, 22, 66);
  ctx.fillStyle = '#e53935';
  ctx.fillRect(38, SURFACE - 80, 22, 13); ctx.fillRect(38, SURFACE - 54, 22, 13);
  ctx.beginPath(); ctx.moveTo(33, SURFACE - 92); ctx.lineTo(49, SURFACE - 112); ctx.lineTo(65, SURFACE - 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,241,118,0.5)';
  ctx.beginPath(); ctx.moveTo(49, SURFACE - 96);
  ctx.lineTo(49 + Math.cos(time * 0.7) * 190, SURFACE - 96 + Math.sin(time * 0.7) * 60);
  ctx.lineTo(49 + Math.cos(time * 0.7 + 0.22) * 190, SURFACE - 96 + Math.sin(time * 0.7 + 0.22) * 60);
  ctx.closePath(); ctx.fill();
  [[W - 118, '#ff8a65'], [W - 78, '#4db6ac'], [W - 40, '#ba68c8']].forEach(([hx, col]) => {
    ctx.fillStyle = col; ctx.fillRect(hx, SURFACE - 34, 32, 30);
    ctx.fillStyle = '#6d4c41';
    ctx.beginPath(); ctx.moveTo(hx - 4, SURFACE - 34); ctx.lineTo(hx + 16, SURFACE - 52); ctx.lineTo(hx + 36, SURFACE - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff9c4'; ctx.fillRect(hx + 11, SURFACE - 24, 10, 12);
  });
  // water body
  const sea = ctx.createLinearGradient(0, SURFACE, 0, H);
  sea.addColorStop(0, w.sea[0]); sea.addColorStop(1, w.sea[1]);
  ctx.fillStyle = sea; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // light rays
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 5; i++) {
    const rx = 70 + i * 130 + Math.sin(time * 0.6 + i) * 14;
    ctx.beginPath(); ctx.moveTo(rx, SURFACE); ctx.lineTo(rx + 34, SURFACE);
    ctx.lineTo(rx + 92, H); ctx.lineTo(rx + 30, H); ctx.closePath(); ctx.fill();
  }
  // depth zone bands + labels
  const zones = [['SHALLOW', 0.45], ['DEEP', 0.78], ['ABYSS 🐉', 1]];
  ctx.font = '900 13px Trebuchet MS'; ctx.textAlign = 'left';
  let prevY = SURFACE;
  zones.forEach(([label, frac], zi) => {
    const y = SURFACE + (H - SURFACE) * frac;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([7, 7]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = zi === 2 ? '#ffcdd2' : 'rgba(255,255,255,0.85)';
    ctx.fillText(label, 10, prevY + 18);
    prevY = y;
  });
  // seabed, flora, chest, wreck
  ctx.fillStyle = w.sand;
  ctx.beginPath(); ctx.ellipse(W / 2, H + 26, W * 0.62, 52, 0, Math.PI, 6.29); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const fx = 24 + i * 47 + ((i * 29) % 17), fh = 26 + ((i * 37) % 44);
    ctx.strokeStyle = w.flora; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx, H - 8);
    ctx.quadraticCurveTo(fx + Math.sin(time * 1.6 + i) * 9, H - fh * 0.6, fx + Math.sin(time * 1.6 + i + 1) * 13, H - fh);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = ['#ff8a80', '#ff80ab', '#ea80fc'][i % 3];
      ctx.beginPath(); ctx.arc(fx + 12, H - 14, 8, 0, 6.29); ctx.arc(fx + 22, H - 9, 6, 0, 6.29); ctx.fill();
    }
  }
  ctx.fillStyle = '#6d4c41'; ctx.fillRect(W - 96, H - 34, 44, 26);
  ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.ellipse(W - 74, H - 34, 22, 10, 0, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd700'; ctx.fillRect(W - 79, H - 30, 10, 12);
  ctx.fillStyle = 'rgba(255,215,0,0.85)';
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(W - 104 + i * 9, H - 10 - (i % 2) * 4, 4, 0, 6.29); ctx.fill(); }
  // swimmers (boss looms biggest, at the back)
  const sorted = [...swimmers].sort((a, b) => (b.sp.boss ? 1 : 0) - (a.sp.boss ? 1 : 0));
  sorted.forEach((f) => {
    const y = SURFACE + 26 + f.y * (H - SURFACE - 70) + Math.sin(time * 1.7 + f.phase) * 5;
    drawFish(f.x * W, y, f.sp, f.sp.boss ? 1.15 : 0.85, f.dir, f.phase, f.sp.boss ? 0.92 : 0.95);
    if (f.sp.boss) {
      ctx.font = '900 13px Trebuchet MS'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffcdd2'; ctx.strokeStyle = 'rgba(60,0,20,0.8)'; ctx.lineWidth = 4;
      ctx.strokeText(`🐉 ${f.sp.name}`, f.x * W, y - 62);
      ctx.fillText(`🐉 ${f.sp.name}`, f.x * W, y - 62);
    }
  });
  // bubbles
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 22; i++) {
    const bx = (i * 97 + 31) % W, by = H - ((time * (14 + i % 5 * 4) + i * 61) % (H - SURFACE - 12));
    ctx.beginPath(); ctx.arc(bx + Math.sin(time * 2 + i) * 3, by, 1.6 + (i % 4), 0, 6.29); ctx.fill();
  }
  drawBoatAndLine();
  // surface sparkle
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    const y = SURFACE + Math.sin(x * 0.045 + time * 3.2) * 3.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // particles + floaters
  particles.forEach((p) => {
    ctx.globalAlpha = clamp(p.life, 0, 1); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.29); ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.font = '900 17px Trebuchet MS'; ctx.textAlign = 'center';
  floaters.forEach((f) => {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    ctx.fillStyle = f.color; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y); ctx.fillText(f.text, f.x, f.y);
  });
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawPerson(x, y, shirt, hat, label) {
  ctx.fillStyle = shirt;
  ctx.beginPath(); ctx.ellipse(x, y, 11, 15, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffcc9e';
  ctx.beginPath(); ctx.arc(x, y - 21, 9.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x, y - 27, 13, 4.5, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(x - 8, y - 35, 16, 9);
  ctx.fillStyle = '#10243e';
  ctx.beginPath(); ctx.arc(x + 3.5, y - 21, 1.5, 0, 6.29); ctx.fill();
  if (label) {
    ctx.font = '800 10px Trebuchet MS'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText(label, x, y - 42);
  }
}

function drawBoatAndLine() {
  const bobY = Math.sin(time * 2.1) * 3;
  const bx = 196, by = SURFACE - 6 + bobY;
  // hull
  ctx.fillStyle = '#8d4e2a';
  ctx.beginPath();
  ctx.moveTo(bx - 92, by - 16); ctx.lineTo(bx + 104, by - 16);
  ctx.lineTo(bx + 76, by + 18); ctx.lineTo(bx - 60, by + 18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b06a35'; ctx.fillRect(bx - 92, by - 24, 196, 10);
  ctx.fillStyle = '#ffd54f'; ctx.fillRect(bx - 92, by - 24, 196, 3.5);
  // mast + sail + flag
  ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(bx - 52, by - 22); ctx.lineTo(bx - 52, by - 118); ctx.stroke();
  ctx.fillStyle = 'rgba(255,253,244,0.95)';
  ctx.beginPath(); ctx.moveTo(bx - 48, by - 114); ctx.lineTo(bx - 48, by - 30);
  ctx.quadraticCurveTo(bx - 96, by - 66, bx - 48, by - 114); ctx.fill();
  ctx.fillStyle = '#e53935';
  ctx.beginPath(); ctx.moveTo(bx - 52, by - 118);
  ctx.quadraticCurveTo(bx - 28, by - 112 + Math.sin(time * 6) * 3, bx - 14, by - 116);
  ctx.lineTo(bx - 52, by - 106); ctx.closePath(); ctx.fill();
  ctx.font = '900 13px Trebuchet MS'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4'; ctx.fillText('S.S. LEDGER', bx + 6, by + 8);
  // crew aboard (they appear as you hire them)
  if (S.crew.netter) drawPerson(bx - 34, by - 38, '#00897b', '#004d40');
  if (S.crew.spotter) drawPerson(bx - 4, by - 38, '#5e35b1', '#311b92');
  if (S.crew.cook) drawPerson(bx + 26, by - 38, '#e65100', '#fff');
  // angler + rod
  const ax = bx + 62, ay = by - 40;
  drawPerson(ax, ay, '#1565c0', '#ffb300', 'YOU');
  const bend = phase === 'reeling' ? tension * 46 : phase === 'charging' ? power * 0.22 : 6;
  const tipX = ax + 96, tipY = ay - 74 + bend;
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 12);
  ctx.quadraticCurveTo(ax + 58, ay - 62 + bend * 0.4, tipX, tipY); ctx.stroke();
  ctx.fillStyle = '#ffd700';
  ctx.beginPath(); ctx.arc(ax + 14, ay - 6, 6, 0, 6.29); ctx.fill();
  // line + bobber + hooked fish
  if (phase === 'waiting' || phase === 'bite' || phase === 'reeling') {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + bobber.x) / 2, Math.min(tipY, bobber.y) + 26, bobber.x, bobber.y);
    ctx.stroke();
    if (phase !== 'reeling') {
      const dip = phase === 'bite' ? 7 + Math.sin(time * 26) * 3 : Math.sin(time * 3.4) * 2.5;
      ctx.fillStyle = '#e53935';
      ctx.beginPath(); ctx.arc(bobber.x, bobber.y + dip, 7, Math.PI, 6.29); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(bobber.x, bobber.y + dip, 7, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
      const rr = 13 + ((time * 26) % 22);
      ctx.beginPath(); ctx.ellipse(bobber.x, SURFACE + 3, rr, rr * 0.3, 0, 0, 6.29); ctx.stroke();
      if (phase === 'bite') {
        ctx.font = '900 52px Trebuchet MS'; ctx.textAlign = 'center';
        ctx.fillStyle = '#ff1744'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7;
        const byy = bobber.y - 44 + Math.sin(time * 18) * 4;
        ctx.strokeText('!', bobber.x, byy); ctx.fillText('!', bobber.x, byy);
      }
    } else if (hooked) {
      drawFish(bobber.x, bobber.y + 16, hooked.sp, 0.95, bobber.x > ax ? -1 : 1, 2);
      ctx.font = '900 13px Trebuchet MS'; ctx.textAlign = 'center';
      ctx.fillStyle = RARITIES[hooked.sp.rarity].color;
      ctx.fillText(`${hooked.sp.name} ${hooked.kg}kg`, bobber.x, bobber.y - 26);
      if (surgeWarn > 0) {
        ctx.font = '900 21px Trebuchet MS'; ctx.fillStyle = '#ff1744';
        ctx.fillText('⚠️ SURGE — LET GO!', W / 2, 40);
      }
    }
  }
  if (phase === 'charging') {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(tipX + 120, tipY - 70 - power, tipX + 60 + power * 2.6, SURFACE);
    ctx.stroke(); ctx.setLineDash([]);
  }
}

/* ---------- gameplay ---------- */
const ZONE_NAMES = ['SHALLOW', 'DEEP', 'ABYSS 🐉'];
function goldZone() { const half = 9 + S.upgrades.rod * 1.6; return [86 - half, 86 + half]; }
function setHint(t) { $('hint').textContent = t; }
function setButton(label, cls) {
  const b = $('btn-action'); b.textContent = label;
  b.className = cls || ''; b.id = 'btn-action';
}
function press() {
  if (paused || phase === 'ledger') return;
  if (phase === 'caught') { // skip the banner, cast again at once
    $('banner').classList.add('hidden');
    phase = 'ready';
  }
  held = true; $('btn-action').classList.add('held');
  if (phase === 'ready') {
    phase = 'charging'; power = 0; powerDir = 1;
    setHint('Release in the GOLD zone for an ABYSS cast — leviathans live down there!');
    setButton('🎣 RELEASE TO CAST!', '');
  } else if (phase === 'waiting') {
    // tapped too early: scare the fish
    phase = 'ready'; shake = 3; sfx.splash();
    burst(bobber.x, SURFACE, 14, ['#b3e5fc', '#fff']);
    setHint('💨 Too soon — you scared it off! Hold to cast again.');
    setButton('🎣 HOLD TO CAST', '');
    S.combo = 1; renderHud();
  } else if (phase === 'bite') {
    hookFish();
  }
}
function release() {
  held = false; $('btn-action').classList.remove('held');
  if (phase === 'charging') castNow();
}
function castNow() {
  const [g0, g1] = goldZone();
  zone = power >= 78 ? 2 : power >= 45 ? 1 : 0;
  const perfectCast = power >= g0 && power <= g1;
  phase = 'waiting';
  bobber.x = clamp(330 + power * 3.1, 350, W - 36);
  bobber.y = SURFACE + 4;
  biteTimer = rand(1.1, 3.4) * weather.bite * (S.crew.spotter ? 0.65 : 1) * (zone === 2 ? 1.25 : 1);
  if (perfectCast) { biteTimer *= 0.55; floater(bobber.x, SURFACE - 52, '✨ PERFECT CAST!', '#fff176'); }
  sfx.cast(); setTimeout(() => sfx.splash(), 180);
  burst(bobber.x, SURFACE, 16, ['#b3e5fc', '#ffffff', '#81d4fa']);
  setHint(`🎯 ${ZONE_NAMES[zone]} cast… watch the bobber. TAP the instant you see the red !`);
  setButton('👀 WAIT FOR THE ! …', '');
}
function chooseSpecies() {
  // depth + luck steer rarity; new species get a gentle album-completion bias
  const roll = rng() + luck() + zone * 0.16;
  let rarity = roll > 1.32 ? 4 : roll > 1.08 ? 3 : roll > 0.82 ? 2 : roll > 0.52 ? 1 : 0;
  if (zone === 0) rarity = Math.min(rarity, 2);
  if (zone === 1) rarity = Math.min(rarity, 3);
  if (rarity === 4 && rng() > 0.25 + bait().boss) rarity = 3;
  let pool = SPECIES.filter((s) => s.water === S.water && s.rarity === rarity);
  const fresh = pool.filter((s) => !S.album[s.id]);
  if (fresh.length && rng() < 0.55) pool = fresh;
  return pick(pool);
}
function hookFish() {
  const reaction = 0.95 - biteWindow;           // seconds since the ! appeared
  const perfect = reaction < 0.26;
  const sp = chooseSpecies();
  const r = RARITIES[sp.rarity];
  const kg = Math.round(rand(r.kg[0], r.kg[1]) * (1 + S.water * 0.08) * 10) / 10;
  hooked = { sp, kg, perfect, stamina: 0.55 + r.fight * 0.75, zone };
  phase = 'reeling'; tension = 0.32; fishDist = 1; surge = 0; surgeWarn = -999; slackTimer = 0;
  bobber.y = SURFACE + 46 + zone * 62;
  sfx.hook(); shake = sp.boss ? 7 : 3;
  burst(bobber.x, SURFACE, sp.boss ? 42 : 20, ['#b3e5fc', '#fff', RARITIES[sp.rarity].color]);
  if (perfect) {
    S.stats.perfect++; questEvent('perfect', 1);
    floater(bobber.x, SURFACE - 64, '⚡ PERFECT HOOK ×1.5', '#fff176');
  }
  setHint(sp.boss
    ? `🐉 ${sp.name.toUpperCase()}! HOLD to reel, RELEASE on the surge — do not let the line snap!`
    : `🎣 ${r.stars} ${sp.name} on the line! HOLD to reel — keep tension in the green, release on SURGE!`);
  setButton('🌀 HOLD TO REEL — RELEASE ON SURGE!', 'reel');
  renderQuests();
}
function landFish() {
  const { sp, kg, perfect } = hooked;
  const r = RARITIES[sp.rarity];
  const isNew = !S.album[sp.id];
  const value = Math.round(sp.value * (0.7 + kg / (r.kg[1] + 1)) * S.combo * (perfect ? 1.5 : 1));
  S.bucket.push({ id: sp.id, name: sp.name, kg, value, rarity: sp.rarity });
  const rec = S.album[sp.id] || { count: 0, bestKg: 0 };
  rec.count++; rec.bestKg = Math.max(rec.bestKg, kg); S.album[sp.id] = rec;
  if (sp.boss) S.bossesCaught[S.water] = true;
  S.stats.caught++; S.stats.todayCaught++;
  if (kg > S.stats.bestKg) { S.stats.bestKg = kg; S.stats.bestName = sp.name; }
  S.combo = clamp(S.combo + 0.2, 1, 3); S.comboTimer = S.crew.cook ? 26 : 16;
  gainXp(6 + sp.rarity * 9 + (isNew ? 14 : 0));
  questEvent('catch', 1);
  if (sp.rarity >= 2) questEvent('rare', 1);
  if (isNew) questEvent('new', 1);
  if (hooked.zone === 2) questEvent('abyss', 1);
  phase = 'caught'; bannerTimer = sp.boss ? 3.4 : 2.1;
  const banner = $('banner');
  banner.innerHTML =
    (isNew ? '<div class="stamp">★ NEW SPECIES ' + albumCount() + '/240 ★</div>' : '') +
    `<div class="big">${sp.boss ? '🐉 ' : '🎣 '}${sp.name}</div>
     <div class="sub">${r.stars} ${r.name} · ${kg} kg · worth ${value.toLocaleString()}🪙 · combo ×${S.combo.toFixed(1)}</div>`;
  banner.classList.remove('hidden');
  burst(W / 2, 190, sp.boss ? 90 : 44, ['#ffd54f', '#ff8a65', '#81d4fa', '#a5d6a7', r.color]);
  sfx.fanfare(sp.rarity >= 3);
  setHint(sp.boss ? `🏆 LEVIATHAN LANDED! ${bossCount()}/12 bosses in the ledger!` : 'In the bucket! Sell at the dock or cast again.');
  setButton('🎣 HOLD TO CAST', '');
  hooked = null; renderAll(); save();
}
function loseFish(why) {
  phase = 'ready'; hooked = null; shake = 5; sfx.snap();
  S.combo = 1;
  setHint(why);
  setButton('🎣 HOLD TO CAST', '');
  renderHud(); save();
}
function sellBucket() {
  if (!S.bucket.length) { toast('🪣 Bucket is empty — catch something first!'); return; }
  let total = S.bucket.reduce((a, f) => a + f.value, 0);
  if (S.crew.netter) total = Math.round(total * 1.12);
  S.coins += total; S.stats.earned += total; S.stats.todayEarned += total;
  const n = S.bucket.length; S.bucket = [];
  questEvent('earn', total);
  gainXp(n * 2);
  toast(`🧾 Sold ${n} fish for ${total.toLocaleString()}🪙 — the ledger grows!`);
  floater(W / 2, 120, `+${total.toLocaleString()}🪙`, '#fff176');
  sfx.coin(); renderAll(); save();
}
function endDay() {
  phase = 'ledger';
  const earned = S.stats.todayEarned, caught = S.stats.todayCaught;
  const grade = earned >= 6000 ? 'S 🏆' : earned >= 3500 ? 'A' : earned >= 2000 ? 'B' : earned >= 900 ? 'C' : 'D';
  const bonus = { 'S 🏆': 800, A: 500, B: 300, C: 150, D: 60 }[grade];
  S.coins += bonus;
  $('ledger-body').innerHTML =
    `<div class="grade">${grade}</div>
     🐟 Fish caught today: <b>${caught}</b><br>
     🪙 Earned selling: <b>${earned.toLocaleString()}</b> (+${bonus} harbor bonus)<br>
     📖 Album: <b>${albumCount()}/240</b> species · 🐉 Bosses: <b>${bossCount()}/12</b><br>
     🏅 Biggest ever: <b>${S.stats.bestName}</b> (${S.stats.bestKg} kg)<br>
     ⭐ Level ${S.level} · 🪙 ${S.coins.toLocaleString()} · 💎 ${S.gems}`;
  $('ledger').classList.remove('hidden');
  sfx.fanfare(true); renderAll(); save();
}
$('btn-next-day').onclick = () => {
  S.day++; S.stats.todayCaught = 0; S.stats.todayEarned = 0;
  dayLeft = DAY_SECONDS; phase = 'ready';
  weather = pick(WEATHERS); weatherTimer = 45;
  $('ledger').classList.add('hidden');
  setHint(`☀️ Day ${S.day} on ${WATERS[S.water].name} — hold to cast!`);
  setButton('🎣 HOLD TO CAST', '');
  renderAll(); save();
};
$('btn-sell').onclick = sellBucket;
$('btn-sound').onclick = () => { S.sound = !S.sound; renderHud(); save(); };
$('btn-pause').onclick = () => {
  paused = !paused;
  $('btn-pause').textContent = paused ? '▶️' : '⏸️';
  if (paused) toast('⏸️ Paused — the fish wait patiently');
};

/* ---------- input: mouse, touch, keyboard ---------- */
const actionBtn = $('btn-action');
actionBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
window.addEventListener('pointerup', () => release());
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.repeat) { e.preventDefault(); press(); }
  if (e.code === 'KeyS') sellBucket();
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });

/* ---------- meter + per-frame update ---------- */
function renderMeter() {
  const fill = $('meter-fill'), mark = $('meter-mark'), zoneEl = $('meter-zone'), label = $('meter-label');
  if (phase === 'charging') {
    const [g0, g1] = goldZone();
    zoneEl.style.left = g0 + '%'; zoneEl.style.width = (g1 - g0) + '%';
    fill.style.width = power + '%'; mark.style.display = 'none';
    label.textContent = `CAST POWER ${Math.round(power)}% — ${power >= 78 ? 'ABYSS 🐉' : power >= 45 ? 'DEEP' : 'SHALLOW'}`;
  } else if (phase === 'reeling') {
    const snapAt = 0.86 + S.upgrades.line * 0.025;
    zoneEl.style.left = '38%'; zoneEl.style.width = '34%';
    fill.style.width = (tension * 100) + '%';
    mark.style.display = 'block'; mark.style.left = (snapAt * 100) + '%';
    label.textContent = surgeWarn > 0 ? '⚠️ SURGE INCOMING — LET GO!'
      : `LINE TENSION ${Math.round(tension * 100)}% · fish ${Math.round((1 - fishDist) * 100)}% landed · stamina ${Math.max(0, Math.round(hooked.stamina * 100))}%`;
  } else if (phase === 'bite') {
    fill.style.width = (biteWindow / 0.95 * 100) + '%'; mark.style.display = 'none';
    zoneEl.style.left = '0%'; zoneEl.style.width = '100%';
    label.textContent = '‼️ BITE! TAP NOW — fast tap = PERFECT HOOK ×1.5';
  } else {
    fill.style.width = '0%'; mark.style.display = 'none';
    const [g0, g1] = goldZone();
    zoneEl.style.left = g0 + '%'; zoneEl.style.width = (g1 - g0) + '%';
    label.textContent = 'CAST POWER — gold zone = ABYSS';
  }
}
let lastTs = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = clamp((ts - lastTs) / 1000, 0, 0.05); lastTs = ts;
  if (paused) { drawScene(); return; }
  update(dt);
  renderMeter();
  drawScene();
}
function update(dt) {
  time += dt;
  shake = Math.max(0, shake - dt * 14);
  particles = particles.filter((p) => (p.life -= dt) > 0);
  particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; });
  floaters = floaters.filter((f) => (f.life -= dt) > 0);
  floaters.forEach((f) => { f.y -= 34 * dt; });
  swimmers.forEach((f) => {
    f.x += f.dir * f.speed * dt * (f.sp.boss ? 0.45 : 1);
    if (f.x > 1.12) { f.x = 1.12; f.dir = -1; }
    if (f.x < -0.12) { f.x = -0.12; f.dir = 1; }
  });
  if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').classList.add('hidden');
  if (S.comboTimer > 0 && (S.comboTimer -= dt) <= 0) { S.combo = 1; renderHud(); }
  weatherTimer -= dt;
  if (weatherTimer <= 0) {
    weather = pick(WEATHERS); weatherTimer = 45;
    toast(`${weather.icon} Weather turns: ${weather.name}`);
    renderHud();
  }
  if (phase !== 'ledger') {
    dayLeft -= dt;
    if (dayLeft <= 0) { dayLeft = 0; endDay(); }
    else if (Math.floor(dayLeft * 2) !== Math.floor((dayLeft + dt) * 2)) renderHud();
  }
  if (phase === 'charging') {
    power += powerDir * dt * (118 + S.upgrades.rod * 7);
    if (power >= 100) { power = 100; powerDir = -1; }
    if (power <= 0) { power = 0; powerDir = 1; }
  } else if (phase === 'waiting') {
    biteTimer -= dt;
    if (biteTimer <= 0) {
      phase = 'bite'; biteWindow = 0.95; sfx.bite();
      setHint('‼️ BITE! TAP NOW!');
      setButton('‼️ TAP! HOOK IT!', 'hook');
    }
  } else if (phase === 'bite') {
    biteWindow -= dt;
    if (biteWindow <= 0) {
      phase = 'ready'; S.combo = 1;
      setHint('🐟 It slipped away… tap faster on the ! Hold to cast again.');
      setButton('🎣 HOLD TO CAST', ''); renderHud();
    }
  } else if (phase === 'reeling' && hooked) {
    const fight = RARITIES[hooked.sp.rarity].fight;
    surgeWarn -= dt; surge -= dt;
    if (surgeWarn <= 0 && surge <= 0 && rng() < dt * (0.16 + fight * 0.13)) surgeWarn = 0.55;
    if (surgeWarn <= 0 && surgeWarn > -dt && surge <= 0) surge = rand(0.55, 0.95);
    const surging = surge > 0;
    if (held) {
      tension += dt * (surging ? 0.85 + fight * 0.3 : 0.34 + fight * 0.12);
      const green = tension > 0.38 && tension < 0.72;
      const reelRate = (0.16 + S.upgrades.reel * 0.035) * (green ? 1.9 : 1) / (0.7 + fight * 0.45);
      fishDist -= dt * reelRate;
      hooked.stamina -= dt * (green ? 0.34 : 0.16);
      slackTimer = 0;
      if (rng() < dt * 9) burst(bobber.x, SURFACE + 4, 2, ['#b3e5fc', '#fff']);
    } else {
      tension -= dt * 0.85;
      fishDist += dt * 0.045 * fight;
      slackTimer += dt;
    }
    tension = clamp(tension, 0, 1.05);
    bobber.x = clamp(lerp(300, 612, fishDist) + Math.sin(time * 7) * (surging ? 13 : 5), 280, W - 24);
    bobber.y = SURFACE + 30 + fishDist * (34 + hooked.zone * 52);
    const snapAt = 0.86 + S.upgrades.line * 0.025;
    if (tension >= snapAt) loseFish('💥 SNAP! The line broke — release during surges, and upgrade your Line at the harbor.');
    else if (slackTimer > 2.6) loseFish('🐟 Too much slack — it shook the hook free. Keep gentle pressure on!');
    else if (fishDist <= 0 || hooked.stamina <= 0) landFish();
  } else if (phase === 'caught') {
    bannerTimer -= dt;
    if (bannerTimer <= 0) {
      $('banner').classList.add('hidden');
      phase = 'ready';
      setHint('Hold to cast — gold zone for the ABYSS, where leviathans wait.');
    }
  }
}

/* ---------- screenshot staging: real renders of real states ---------- */
function stageShot(kind) {
  S.coins = 18450; S.gems = 27; S.level = 9; S.xp = 640; S.day = 6;
  S.unlocked = WATERS.map((_, i) => i < 7);
  S.water = 5; // Jade Lanterns: lanterns, teal sea, boss below
  S.upgrades = { rod: 3, reel: 3, line: 2, boat: 2 };
  S.crew = { netter: true, spotter: true, cook: true };
  S.bait = 'squid'; S.baitsOwned = { worm: true, shrimp: true, squid: true };
  S.combo = 2.2;
  S.album = {}; S.bossesCaught = { 0: true, 1: true, 2: true };
  SPECIES.forEach((s) => {
    if (s.water < 6 && (s.id * 7) % 10 < 7) S.album[s.id] = { count: 1 + (s.id % 5), bestKg: Math.round((1 + (s.id % 40)) * 10) / 10 };
  });
  S.bucket = [
    { id: 101, name: SPECIES[101].name, kg: 4.2, value: 210, rarity: 2 },
    { id: 114, name: SPECIES[114].name, kg: 11.8, value: 640, rarity: 3 },
    { id: 97, name: SPECIES[97].name, kg: 1.1, value: 38, rarity: 0 },
  ];
  S.quests = [
    { kind: 'rare', text: 'Land 3 Rare+ fish', target: 3, progress: 2, reward: 300, gems: 1 },
    { kind: 'new', text: 'Discover 2 new species', target: 2, progress: 1, reward: 240, gems: 0 },
    { kind: 'abyss', text: 'Catch 2 from the ABYSS', target: 2, progress: 1, reward: 240, gems: 1 },
  ];
  weather = WEATHERS[3]; dayLeft = 132;
  refreshSwimmers();
  swimmers.forEach((f, i) => { f.x = 0.06 + (i % 9) * 0.115; f.dir = i % 2 ? -1 : 1; });
  swimmers[0].x = 0.58; // leviathan center-stage in the abyss
  if (kind === 'bite') {
    phase = 'bite'; biteWindow = 0.8; zone = 2;
    bobber.x = 548; bobber.y = SURFACE + 4;
    setHint('‼️ BITE! TAP NOW — fast tap = PERFECT HOOK ×1.5');
    setButton('‼️ TAP! HOOK IT!', 'hook');
  } else if (kind === 'reel') {
    const sp = SPECIES[S.water * 20 + 19];
    hooked = { sp, kg: 412.6, perfect: true, stamina: 0.62, zone: 2 };
    phase = 'reeling'; tension = 0.58; fishDist = 0.55; surgeWarn = 0.4; held = true;
    bobber.x = 478; bobber.y = SURFACE + 128;
    setHint(`🐉 ${sp.name.toUpperCase()}! HOLD to reel, RELEASE on the surge!`);
    setButton('🌀 HOLD TO REEL — RELEASE ON SURGE!', 'reel');
  } else if (kind === 'caught') {
    const sp = SPECIES[S.water * 20 + 18];
    S.album[sp.id] = { count: 1, bestKg: 38.4 };
    phase = 'caught'; bannerTimer = 99;
    const banner = $('banner');
    banner.innerHTML = '<div class="stamp">★ NEW SPECIES ' + albumCount() + '/240 ★</div>' +
      `<div class="big">🎣 ${sp.name}</div>
       <div class="sub">★★★★ Epic · 38.4 kg · worth 1,240🪙 · combo ×2.4</div>`;
    banner.classList.remove('hidden');
    for (let i = 0; i < 70; i++) particles.push({
      x: rand(120, W - 120), y: rand(60, 300), vx: rand(-60, 60), vy: rand(-40, 60),
      life: rand(0.8, 1.6), color: pick(['#ffd54f', '#ff8a65', '#81d4fa', '#a5d6a7', '#ffb300']),
      size: rand(3, 6.5), grav: 130,
    });
    setHint('In the bucket! Sell at the dock or cast again — the leviathan still waits below.');
  } else {
    phase = 'ready';
    setHint('HOLD the big button (or SPACE) — release in the GOLD zone for the ABYSS and its leviathan!');
  }
  renderAll();
}

/* ---------- autotest: a bot plays the real loop ---------- */
async function autotest() {
  const out = [];
  const check = (name, ok) => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  check('240 species', SPECIES.length === 240);
  check('species names unique', new Set(SPECIES.map((s) => s.name)).size === 240);
  check('12 waters', WATERS.length === 12);
  check('12 leviathan bosses', SPECIES.filter((s) => s.boss).length === 12);
  check('20 species per water', WATERS.every((_, w) => SPECIES.filter((s) => s.water === w).length === 20));
  check('album renders 240 cells', document.querySelectorAll('#album i').length === 240);
  check('waters render 12', document.querySelectorAll('.water').length === 12);
  check('quests render 3', document.querySelectorAll('.quest').length === 3);
  let landed = 0;
  for (let cast = 0; cast < 6 && landed < 3; cast++) {
    phase = 'ready'; dayLeft = DAY_SECONDS; press();
    check(`cast ${cast} charging`, phase === 'charging');
    power = [88, 60, 30, 90, 55, 84][cast]; release();
    if (phase !== 'waiting') { check(`cast ${cast} waiting`, false); break; }
    biteTimer = 0.01;
    for (let i = 0; i < 200 && phase === 'waiting'; i++) update(1 / 30);
    if (phase !== 'bite') { check(`cast ${cast} bite`, false); break; }
    press(); // hook
    if (phase !== 'reeling') { check(`cast ${cast} reeling`, false); break; }
    const before = S.bucket.length;
    for (let i = 0; i < 2400 && phase === 'reeling'; i++) {
      held = !(surge > 0 || surgeWarn > 0) && tension < 0.62;
      update(1 / 30);
    }
    held = false;
    if (S.bucket.length > before) landed++;
    if (phase === 'caught') { bannerTimer = 0.01; for (let i = 0; i < 100 && phase === 'caught'; i++) update(1 / 30); }
  }
  check(`bot landed fish (${landed})`, landed >= 2);
  check('album recorded catches', albumCount() >= 1);
  const coinsBefore = S.coins;
  sellBucket();
  check('sell pays coins', S.coins > coinsBefore && S.bucket.length === 0);
  const q = S.quests[0]; q.progress = q.target - 1;
  questEvent(q.kind, 1);
  check('quest completes & rotates', S.quests.length === 3);
  endDay();
  check('day ledger shows', !$('ledger').classList.contains('hidden'));
  $('btn-next-day').click();
  check('next day starts', phase === 'ready' && dayLeft > 170);
  const fails = out.filter((l) => l.startsWith('FAIL')).length;
  const el = $('autotest');
  el.textContent = `AUTOTEST ${fails === 0 ? 'PASS' : 'FAIL'} ${out.length - fails}/${out.length} :: ` + out.join(' | ');
  el.classList.remove('hidden');
  document.title = `AUTOTEST ${fails === 0 ? 'PASS' : 'FAIL'} ${out.length - fails}/${out.length}`;
}

/* ---------- init ---------- */
ensureQuests();
refreshSwimmers();
renderAll();
setHint('HOLD the big button (or SPACE) to charge your cast — release in the gold zone for the ABYSS!');
requestAnimationFrame(frame);
if (params.get('shot')) stageShot(params.get('shot'));
if (params.get('autotest')) autotest();
