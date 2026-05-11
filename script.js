const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hpEl = document.getElementById("hp");
const waveEl = document.getElementById("wave");
const scoreEl = document.getElementById("score");
const runCoinsEl = document.getElementById("runCoins");
const weaponNameEl = document.getElementById("weaponName");
const accountInput = document.getElementById("accountInput");
const loadAccountBtn = document.getElementById("loadAccountBtn");
const resetSaveBtn = document.getElementById("resetSaveBtn");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const statusText = document.getElementById("statusText");
const accountNameEl = document.getElementById("accountName");
const walletCoinsEl = document.getElementById("walletCoins");
const bestScoreEl = document.getElementById("bestScore");
const bestWaveEl = document.getElementById("bestWave");
const shopGrid = document.getElementById("shopGrid");

const STORAGE_KEY = "voidfront_profiles_v2";
const ACTIVE_KEY = "voidfront_active_profile_v2";

const SHOP_ITEMS = [
  {
    id: "scatter",
    name: "Scatter Cannon",
    cost: 120,
    type: "weapon",
    desc: "Fires a cone of shells that clears groups fast.",
  },
  {
    id: "seeker",
    name: "Seeking Launcher",
    cost: 160,
    type: "weapon",
    desc: "Fires A* guided missiles that steer around asteroids.",
  },
  {
    id: "burst",
    name: "Burst Coil",
    cost: 100,
    type: "weapon",
    desc: "Rapid three-shot coil with strong close-range pressure.",
  },
  {
    id: "engine",
    name: "Engine Mk II",
    cost: 90,
    type: "attribute",
    desc: "Boosts movement speed for tighter dodges.",
  },
  {
    id: "shield",
    name: "Shield Core",
    cost: 110,
    type: "attribute",
    desc: "Adds more max health and starts you with a shield.",
  },
  {
    id: "overclock",
    name: "Overclock Rig",
    cost: 130,
    type: "attribute",
    desc: "Reduces weapon cooldown for faster firing.",
  },
];

let W = 900;
let H = 560;
let gridCols = 18;
let gridRows = 12;
let cellW = W / gridCols;
let cellH = H / gridRows;

const keys = new Set();
const mouse = { x: 0, y: 0, down: false };
let audioCtx = null;
let audioUnlocked = false;

let profiles = loadProfiles();
let activeName = localStorage.getItem(ACTIVE_KEY) || "Pilot";
let profile = ensureProfile(activeName);
let paused = false;
let runActive = false;

let bullets = [];
let missiles = [];
let enemyBullets = [];
let enemies = [];
let particles = [];
let coinDrops = [];
let asteroids = [];
let blocked = new Set();
let score = 0;
let runCoins = 0;
let wave = 1;
let spawnTicker = 0;
let bossTicker = 0;
let spawnGrace = 0;
let gameOver = false;

const player = {
  x: W / 2,
  y: H / 2,
  r: 14,
  hp: 100,
  maxHp: 100,
  speed: 2.7,
  ang: 0,
  shield: false,
  shotCooldown: 8,
  shotTimer: 0,
  weapon: "blaster",
};

function loadProfiles() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function saveProfiles() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  localStorage.setItem(ACTIVE_KEY, profile.name);
}

function ensureProfile(name) {
  const clean = (name || "Pilot").trim().slice(0, 18) || "Pilot";
  if (!profiles[clean]) {
    profiles[clean] = {
      name: clean,
      coins: 0,
      bestScore: 0,
      bestWave: 0,
      owned: {
        scatter: false,
        seeker: false,
        burst: false,
        engine: false,
        shield: false,
        overclock: false,
      },
      weapon: "blaster",
    };
  } else if (!profiles[clean].weapon) {
    profiles[clean].weapon = profiles[clean].equipped || "blaster";
  }
  return profiles[clean];
}

function loadProfile(name) {
  profile = ensureProfile(name);
  activeName = profile.name;
  accountInput.value = profile.name;
  accountNameEl.textContent = profile.name;
  walletCoinsEl.textContent = profile.coins;
  bestScoreEl.textContent = profile.bestScore;
  bestWaveEl.textContent = profile.bestWave;
  weaponNameEl.textContent = weaponLabel(
    profile.weapon || profile.equipped || "blaster",
  );
  statusText.textContent = `Loaded ${profile.name}. Coins save automatically.`;
  saveProfiles();
  renderShop();
}

function weaponLabel(id) {
  return (
    {
      blaster: "Blaster",
      scatter: "Scatter Cannon",
      seeker: "Seeking Launcher",
      burst: "Burst Coil",
    }[id] || "Blaster"
  );
}

function applyLoadout() {
  player.maxHp = 100 + (profile.owned.shield ? 30 : 0);
  player.hp = Math.min(player.maxHp, player.hp || player.maxHp);
  player.speed = 2.7 + (profile.owned.engine ? 0.7 : 0);
  player.shield = !!profile.owned.shield;
  player.shotCooldown = profile.owned.overclock ? 5 : 8;
  player.weapon = profile.weapon || "blaster";
  weaponNameEl.textContent = weaponLabel(player.weapon);
}

function awardCoins(amount) {
  profile.coins += amount;
  runCoins += amount;
  walletCoinsEl.textContent = profile.coins;
  runCoinsEl.textContent = runCoins;
  saveProfiles();
}

function spendCoins(amount) {
  if (profile.coins < amount) return false;
  profile.coins -= amount;
  walletCoinsEl.textContent = profile.coins;
  saveProfiles();
  return true;
}

function setStatus(text) {
  statusText.textContent = text;
}

function tone(freq, duration, type = "sine", volume = 0.05) {
  if (!audioUnlocked) return;
  if (!audioCtx)
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = volume;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    audioCtx.currentTime + duration,
  );
  osc.stop(audioCtx.currentTime + duration + 0.02);
}

function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  if (!audioCtx)
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function fit() {
  W = Math.min(980, innerWidth - 28);
  H = Math.min(640, innerHeight - 220);
  canvas.width = W;
  canvas.height = H;
  gridCols = 18;
  gridRows = 12;
  cellW = W / gridCols;
  cellH = H / gridRows;
}

function keyOf(c) {
  return `${c.x},${c.y}`;
}

function cellAt(x, y) {
  return {
    x: Math.max(0, Math.min(gridCols - 1, Math.floor(x / cellW))),
    y: Math.max(0, Math.min(gridRows - 1, Math.floor(y / cellH))),
  };
}

function centerOf(c) {
  return { x: c.x * cellW + cellW / 2, y: c.y * cellH + cellH / 2 };
}

function rebuildArena() {
  asteroids = [];
  blocked = new Set();
  const keepClear = new Set([
    "0,0",
    "0,1",
    "1,0",
    "1,1",
    `${gridCols - 1},${gridRows - 1}`,
  ]);
  const count = 20;
  while (asteroids.length < count) {
    const c = {
      x: Math.floor(Math.random() * gridCols),
      y: Math.floor(Math.random() * gridRows),
    };
    const k = keyOf(c);
    if (keepClear.has(k) || blocked.has(k)) continue;
    blocked.add(k);
    asteroids.push({
      x: c.x,
      y: c.y,
      r: Math.min(cellW, cellH) * (0.32 + Math.random() * 0.18),
    });
  }
}

function passable(c) {
  return (
    c.x >= 0 &&
    c.y >= 0 &&
    c.x < gridCols &&
    c.y < gridRows &&
    !blocked.has(keyOf(c))
  );
}

function neighbors(c) {
  return [
    { x: c.x + 1, y: c.y },
    { x: c.x - 1, y: c.y },
    { x: c.x, y: c.y + 1 },
    { x: c.x, y: c.y - 1 },
  ].filter(passable);
}

function heuristic(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function astar(start, goal) {
  const open = [start];
  const came = new Map();
  const g = new Map();
  const f = new Map();
  came.set(keyOf(start), null);
  g.set(keyOf(start), 0);
  f.set(keyOf(start), heuristic(start, goal));

  while (open.length) {
    open.sort((a, b) => (f.get(keyOf(a)) || 1e9) - (f.get(keyOf(b)) || 1e9));
    const current = open.shift();
    const currentKey = keyOf(current);
    if (current.x === goal.x && current.y === goal.y) {
      const path = [];
      let node = current;
      while (node) {
        path.push(node);
        node = came.get(keyOf(node));
      }
      return path.reverse();
    }
    for (const next of neighbors(current)) {
      const nextKey = keyOf(next);
      const tentative = (g.get(currentKey) || 0) + 1;
      if (!g.has(nextKey) || tentative < g.get(nextKey)) {
        came.set(nextKey, current);
        g.set(nextKey, tentative);
        f.set(nextKey, tentative + heuristic(next, goal));
        if (!open.some((n) => n.x === next.x && n.y === next.y))
          open.push(next);
      }
    }
  }
  return null;
}

function resetRun() {
  rebuildArena();
  bullets = [];
  missiles = [];
  enemyBullets = [];
  enemies = [];
  particles = [];
  coinDrops = [];
  score = 0;
  runCoins = 0;
  wave = 1;
  spawnTicker = 360;
  bossTicker = 0;
  gameOver = false;
  paused = false;
  runActive = true;
  spawnGrace = 360;
  player.x = W * 0.18;
  player.y = H * 0.16;
  applyLoadout();
  player.hp = player.maxHp;
  player.shotTimer = 0;
  setStatus("Run started. Harvest coins and unlock stronger weapons.");
  waveEl.textContent = wave;
  renderHud();
}

function renderHud() {
  hpEl.textContent = Math.max(0, Math.floor(player.hp));
  waveEl.textContent = wave;
  scoreEl.textContent = score;
  runCoinsEl.textContent = runCoins;
  weaponNameEl.textContent = weaponLabel(player.weapon);
  walletCoinsEl.textContent = profile.coins;
  bestScoreEl.textContent = profile.bestScore;
  bestWaveEl.textContent = profile.bestWave;
  accountNameEl.textContent = profile.name;
}

function renderShop() {
  shopGrid.innerHTML = "";
  for (const item of SHOP_ITEMS) {
    const owned = !!profile.owned[item.id];
    const equipped = profile.weapon === item.id;
    const label =
      item.type === "weapon"
        ? equipped
          ? "Equipped"
          : owned
            ? "Equip"
            : "Buy"
        : owned
          ? "Owned"
          : "Buy";
    const box = document.createElement("div");
    box.className = "shop-item";
    box.innerHTML = `
      <div class="tag">${item.type}</div>
      <h3>${item.name}</h3>
      <p>${item.desc}</p>
      <div class="shop-row">
        <strong>${owned ? "Owned" : item.cost + " coins"}</strong>
        <button type="button">${label}</button>
      </div>
    `;
    const btn = box.querySelector("button");
    btn.disabled = item.type === "weapon" && equipped;
    btn.addEventListener("click", () => {
      unlockAudio();
      if (!profile.owned[item.id]) {
        if (!spendCoins(item.cost)) {
          setStatus(
            "Not enough coins yet. Defeat more enemies or clear another wave.",
          );
          tone(170, 0.12, "sawtooth", 0.05);
          return;
        }
        profile.owned[item.id] = true;
        tone(540, 0.12, "triangle", 0.06);
      } else {
        tone(680, 0.08, "triangle", 0.04);
      }
      if (item.type === "weapon") profile.weapon = item.id;
      applyLoadout();
      if (item.id === "shield")
        player.hp = Math.min(player.maxHp, player.hp + 30);
      saveProfiles();
      renderShop();
      renderHud();
      setStatus(`${item.name} applied.`);
    });
    shopGrid.appendChild(box);
  }
}

function spawnWave(count) {
  for (let i = 0; i < count; i++) {
    const edge = Math.floor(Math.random() * 4);
    const c =
      edge === 0
        ? { x: 0, y: Math.floor(Math.random() * gridRows) }
        : edge === 1
          ? { x: gridCols - 1, y: Math.floor(Math.random() * gridRows) }
          : edge === 2
            ? { x: Math.floor(Math.random() * gridCols), y: 0 }
            : { x: Math.floor(Math.random() * gridCols), y: gridRows - 1 };
    const pos = centerOf(c);
    const type =
      Math.random() < 0.2
        ? "shooter"
        : Math.random() < 0.16
          ? "charger"
          : "drone";
    enemies.push({
      x: pos.x,
      y: pos.y,
      r: type === "charger" ? 16 : 13,
      hp: type === "charger" ? 30 + wave * 4 : 18 + wave * 3,
      type,
      speed: type === "charger" ? 1.6 : type === "shooter" ? 1.05 : 1.25,
      repath: 0,
      path: null,
      shootTimer: 60 + Math.floor(Math.random() * 60),
    });
  }
  if (wave % 4 === 0) {
    const c = { x: gridCols - 2, y: Math.floor(gridRows / 2) };
    const p = centerOf(c);
    enemies.push({
      x: p.x,
      y: -70,
      r: 34,
      hp: 160 + wave * 25,
      type: "boss",
      speed: 0.9,
      repath: 0,
      path: null,
      shootTimer: 40,
      phase: 0,
    });
  }
}

function spawnCoin(x, y, amount) {
  coinDrops.push({ x, y, amount, r: 9 + Math.min(6, amount), life: 420 });
}

function fireWeapon() {
  if (player.weapon === "scatter") {
    for (let i = -2; i <= 2; i++) bulletShot(i * 0.11, 8, 6);
    tone(320, 0.05, "square", 0.03);
  } else if (player.weapon === "burst") {
    bulletShot(0, 10, 8);
    bulletShot(0.04, 9, 8);
    bulletShot(-0.04, 9, 8);
    tone(360, 0.04, "square", 0.03);
  } else if (player.weapon === "seeker") {
    const target = nearestEnemy();
    if (target)
      missiles.push({
        x: player.x,
        y: player.y,
        r: 5,
        speed: 5.2,
        life: 200,
        splash: true,
        target,
      });
    else bulletShot(0, 8, 10);
    tone(520, 0.05, "triangle", 0.04);
  } else {
    bulletShot(0, 8, 10);
    tone(300, 0.04, "triangle", 0.03);
  }
}

function bulletShot(spread, speed, damage) {
  const ang = player.ang + spread;
  bullets.push({
    x: player.x + Math.cos(ang) * player.r,
    y: player.y + Math.sin(ang) * player.r,
    dx: Math.cos(ang) * speed,
    dy: Math.sin(ang) * speed,
    r: 4,
    life: 70,
    damage,
  });
}

function nearestEnemy() {
  let found = null;
  let best = Infinity;
  for (const e of enemies) {
    const d = Math.hypot(e.x - player.x, e.y - player.y);
    if (d < best) {
      best = d;
      found = e;
    }
  }
  return found;
}

function explode(x, y, radius, damage, source) {
  for (const e of enemies) {
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < radius) e.hp -= Math.max(1, Math.floor(damage * (1 - d / radius)));
  }
  for (let i = 0; i < 16; i++)
    particles.push({
      x,
      y,
      vx: Math.cos(i) * rand(1, 3),
      vy: Math.sin(i) * rand(1, 3),
      life: 22,
      col: source,
    });
  tone(100, 0.08, "sawtooth", 0.05);
}

function rand(a, b) {
  return Math.random() * (b - a) + a;
}

function movePlayer() {
  let dx = 0;
  let dy = 0;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  const len = Math.hypot(dx, dy);
  if (len > 0) {
    dx = (dx / len) * player.speed;
    dy = (dy / len) * player.speed;
    const nx = Math.max(player.r, Math.min(W - player.r, player.x + dx));
    const ny = Math.max(player.r, Math.min(H - player.r, player.y + dy));
    if (!blocked.has(keyOf(cellAt(nx, ny)))) {
      player.x = nx;
      player.y = ny;
    }
  }
}

function updateEnemies() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    const start = cellAt(e.x, e.y);
    const goal = cellAt(player.x, player.y);
    if (e.type === "boss") {
      e.phase += 0.02;
      e.shootTimer--;
      if (e.shootTimer <= 0) {
        for (let j = 0; j < 10; j++) {
          const ang = (Math.PI * 2 * j) / 10 + e.phase * 0.7;
          enemyBullets.push({
            x: e.x,
            y: e.y,
            dx: Math.cos(ang) * 2.9,
            dy: Math.sin(ang) * 2.9,
            r: 4,
            life: 180,
            damage: 10,
          });
        }
        e.shootTimer = 55;
      }
    }
    if (
      e.repath <= 0 ||
      !e.path ||
      !e.path.length ||
      e.goalX !== goal.x ||
      e.goalY !== goal.y
    ) {
      e.path = astar(start, goal);
      e.goalX = goal.x;
      e.goalY = goal.y;
      e.repath = e.type === "boss" ? 14 : e.type === "shooter" ? 20 : 10;
    }
    e.repath--;
    let tx = player.x;
    let ty = player.y;
    if (e.path && e.path.length > 1) {
      const next = centerOf(e.path[1]);
      tx = next.x;
      ty = next.y;
    }
    const ang = Math.atan2(ty - e.y, tx - e.x);
    if (e.type === "shooter") {
      const dist = Math.hypot(player.x - e.x, player.y - e.y);
      if (dist > 210) {
        e.x += Math.cos(ang) * e.speed * 0.55;
        e.y += Math.sin(ang) * e.speed * 0.55;
      }
      e.shootTimer--;
      if (e.shootTimer <= 0) {
        enemyBullets.push({
          x: e.x,
          y: e.y,
          dx: Math.cos(ang) * 3.8,
          dy: Math.sin(ang) * 3.8,
          r: 3,
          life: 160,
          damage: 9,
        });
        e.shootTimer = 80 + Math.floor(rand(0, 45));
      }
    } else if (e.type === "charger") {
      e.x += Math.cos(ang) * e.speed * 1.55;
      e.y += Math.sin(ang) * e.speed * 1.55;
    } else if (e.type === "boss") {
      e.x += Math.cos(ang) * e.speed * 0.65;
      e.y += Math.sin(ang) * e.speed * 0.65;
      if (Math.random() < 0.01) spawnCoin(e.x, e.y, 4);
    } else {
      e.x += Math.cos(ang) * e.speed;
      e.y += Math.sin(ang) * e.speed;
    }
    if (
      spawnGrace <= 0 &&
      Math.hypot(e.x - player.x, e.y - player.y) < e.r + player.r - 2
    ) {
      if (!player.shield) player.hp -= e.type === "boss" ? 1.5 : 0.9;
      else player.shield = false;
    }
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b = bullets[j];
      if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + b.r) {
        e.hp -= b.damage;
        bullets.splice(j, 1);
        particles.push({
          x: b.x,
          y: b.y,
          vx: rand(-1, 1),
          vy: rand(-1, 1),
          life: 12,
          col: "#9fe8ff",
        });
      }
    }
    if (e.hp <= 0) {
      score +=
        e.type === "boss"
          ? 80
          : e.type === "shooter"
            ? 20
            : e.type === "charger"
              ? 18
              : 12;
      awardCoins(
        e.type === "boss"
          ? 10
          : e.type === "shooter"
            ? 4
            : e.type === "charger"
              ? 3
              : 2,
      );
      spawnCoin(
        e.x,
        e.y,
        e.type === "boss" ? 6 : 2 + Math.floor(Math.random() * 3),
      );
      for (let k = 0; k < 14; k++)
        particles.push({
          x: e.x,
          y: e.y,
          vx: rand(-3, 3),
          vy: rand(-3, 3),
          life: 26,
          col: e.type === "boss" ? "#ffd36d" : "#ff6b7f",
        });
      tone(90, 0.09, "sawtooth", 0.05);
      enemies.splice(i, 1);
    }
  }
}

function updateProjectiles() {
  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const b = enemyBullets[i];
    b.x += b.dx;
    b.y += b.dy;
    b.life--;
    if (b.life <= 0 || b.x < -40 || b.x > W + 40 || b.y < -40 || b.y > H + 40) {
      enemyBullets.splice(i, 1);
      continue;
    }
    if (
      spawnGrace <= 0 &&
      Math.hypot(b.x - player.x, b.y - player.y) < b.r + player.r
    ) {
      enemyBullets.splice(i, 1);
      if (player.shield) player.shield = false;
      else player.hp -= b.damage;
      tone(120, 0.05, "square", 0.04);
    }
  }

  for (let i = missiles.length - 1; i >= 0; i--) {
    const m = missiles[i];
    m.life--;
    if (!m.target || m.target.hp <= 0) m.target = nearestEnemy();
    if (m.target) {
      const s = cellAt(m.x, m.y);
      const g = cellAt(m.target.x, m.target.y);
      const path = astar(s, g);
      if (path && path.length > 1) {
        const next = centerOf(path[1]);
        const ang = Math.atan2(next.y - m.y, next.x - m.x);
        m.dx = Math.cos(ang) * m.speed;
        m.dy = Math.sin(ang) * m.speed;
      } else if (m.target) {
        const ang = Math.atan2(m.target.y - m.y, m.target.x - m.x);
        m.dx = Math.cos(ang) * m.speed;
        m.dy = Math.sin(ang) * m.speed;
      }
    }
    m.x += m.dx;
    m.y += m.dy;
    if (m.life <= 0 || m.x < -30 || m.x > W + 30 || m.y < -30 || m.y > H + 30) {
      missiles.splice(i, 1);
      continue;
    }
    let hit = false;
    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (Math.hypot(m.x - e.x, m.y - e.y) < e.r + m.r) {
        explode(m.x, m.y, m.splash ? 72 : 40, m.splash ? 24 : 16, "#ffd36d");
        enemies[j].hp -= 999;
        missiles.splice(i, 1);
        hit = true;
        score += 4;
        break;
      }
    }
    if (hit) continue;
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.dx;
    b.y += b.dy;
    b.life--;
    if (b.life <= 0 || b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20)
      bullets.splice(i, 1);
  }
}

function updateDrops() {
  for (let i = coinDrops.length - 1; i >= 0; i--) {
    const c = coinDrops[i];
    c.life--;
    const d = Math.hypot(c.x - player.x, c.y - player.y);
    if (d < 26) {
      awardCoins(c.amount);
      tone(740, 0.05, "triangle", 0.05);
      coinDrops.splice(i, 1);
      continue;
    }
    if (c.life <= 0) coinDrops.splice(i, 1);
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function updatePlayer() {
  player.ang = Math.atan2(mouse.y - player.y, mouse.x - player.x);
  movePlayer();
  if (
    mouse.down &&
    player.shotTimer <= 0 &&
    runActive &&
    !paused &&
    !gameOver
  ) {
    unlockAudio();
    fireWeapon();
    player.shotTimer = player.shotCooldown;
  }
  player.shotTimer = Math.max(0, player.shotTimer - 1);
}

function updateRun() {
  if (!runActive || paused || gameOver) return;
  spawnGrace = Math.max(0, spawnGrace - 1);
  spawnTicker--;
  bossTicker++;
  if (spawnTicker <= 0) {
    spawnWave(1 + Math.min(2, Math.floor(wave / 3)));
    spawnTicker = Math.max(42, 90 - wave * 2);
  }
  if (
    bossTicker > 220 &&
    wave % 4 === 0 &&
    enemies.filter((e) => e.type === "boss").length < 1
  ) {
    spawnWave(0);
    bossTicker = 0;
  }
  updatePlayer();
  updateEnemies();
  updateProjectiles();
  updateDrops();
  updateParticles();
  if (enemies.length === 0 && spawnTicker > 30) {
    wave++;
    score += 25;
    awardCoins(6 + Math.floor(wave / 2));
    waveEl.textContent = wave;
    spawnTicker = 55;
    spawnWave(2 + Math.min(4, wave));
    if (wave > profile.bestWave) profile.bestWave = wave;
  }
  if (player.hp <= 0) endRun();
  if (score > profile.bestScore) profile.bestScore = score;
  renderHud();
  saveProfiles();
}

function endRun() {
  gameOver = true;
  runActive = false;
  if (score > profile.bestScore) profile.bestScore = score;
  if (wave > profile.bestWave) profile.bestWave = wave;
  saveProfiles();
  renderHud();
  setStatus("Run over. Coins and progress are saved to the account.");
  tone(70, 0.16, "sawtooth", 0.06);
}

function drawArena() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#06101a";
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 96; i++) {
    ctx.fillStyle = "rgba(255,255,255,0.02)";
    ctx.fillRect((i * 71) % W, (i * 37) % H, 1, 1);
  }
  for (const a of asteroids) {
    const c = centerOf(a);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(a.r * 0.02);
    ctx.fillStyle = "#24344e";
    ctx.beginPath();
    ctx.arc(0, 0, a.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.beginPath();
    ctx.arc(-a.r * 0.18, -a.r * 0.2, a.r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const p of particles) {
    ctx.fillStyle = p.col;
    ctx.globalAlpha = Math.max(0, p.life / 26);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const c of coinDrops) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.fillStyle = "#ffd36d";
    ctx.beginPath();
    ctx.arc(0, 0, c.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(-c.r * 0.3, -c.r * 0.5, c.r * 0.18, c.r);
    ctx.restore();
  }
  for (const e of enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);
    if (e.type === "boss") {
      ctx.fillStyle = "#ff9f9f";
      ctx.beginPath();
      ctx.arc(0, 0, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.fillRect(-e.r, e.r + 8, (e.hp / (160 + wave * 25)) * e.r * 2, 5);
    } else {
      ctx.fillStyle =
        e.type === "shooter"
          ? "#8ecbff"
          : e.type === "charger"
            ? "#ff6b7f"
            : "#ff9a9a";
      ctx.beginPath();
      ctx.moveTo(e.r, 0);
      ctx.lineTo(-e.r * 0.6, e.r * 0.7);
      ctx.lineTo(-e.r * 0.6, -e.r * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  for (const b of bullets) {
    ctx.fillStyle = "#9fe8ff";
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const m of missiles) {
    ctx.fillStyle = "#ffd36d";
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const b of enemyBullets) {
    ctx.fillStyle = "#ffb4b9";
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.ang);
  ctx.fillStyle = player.shield ? "#d3fff0" : "#74e3c1";
  ctx.beginPath();
  ctx.moveTo(player.r + 2, 0);
  ctx.lineTo(-player.r * 0.7, player.r * 0.7);
  ctx.lineTo(-player.r * 0.7, -player.r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 16, 0, Math.PI * 2);
  ctx.stroke();
}

function frame() {
  if (!paused) updateRun();
  drawArena();
  requestAnimationFrame(frame);
}

function endWithDamage(amount) {
  player.hp -= amount;
  if (player.hp <= 0) endRun();
  tone(120, 0.05, "square", 0.04);
}

function startGame() {
  unlockAudio();
  if (!profile) loadProfile(accountInput.value || "Pilot");
  if (!runActive || gameOver) resetRun();
  else setStatus("Run already active.");
}

function initButtons() {
  loadAccountBtn.addEventListener("click", () => {
    unlockAudio();
    loadProfile(accountInput.value || "Pilot");
    tone(520, 0.06, "triangle", 0.04);
  });
  resetSaveBtn.addEventListener("click", () => {
    unlockAudio();
    if (confirm("Reset this account and all upgrades?")) {
      delete profiles[profile.name];
      saveProfiles();
      profiles = loadProfiles();
      profile = ensureProfile(accountInput.value || "Pilot");
      loadProfile(profile.name);
      tone(190, 0.06, "sawtooth", 0.04);
    }
  });
  startBtn.addEventListener("click", startGame);
  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.textContent = paused ? "Resume" : "Pause";
    setStatus(paused ? "Paused." : "Running.");
    unlockAudio();
    tone(paused ? 220 : 440, 0.05, "triangle", 0.03);
  });
}

window.addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === "r") resetRun();
  if (e.key.toLowerCase() === "p") pauseBtn.click();
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left;
  mouse.y = e.clientY - r.top;
});
canvas.addEventListener("mousedown", () => {
  unlockAudio();
  mouse.down = true;
});
canvas.addEventListener("mouseup", () => (mouse.down = false));
canvas.addEventListener("mouseleave", () => (mouse.down = false));

fit();
initButtons();
loadProfile(activeName);
resetRun();
requestAnimationFrame(frame);
