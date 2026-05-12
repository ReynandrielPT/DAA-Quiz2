const STORAGE_KEY = "voidfront_profiles_v3";
const LEGACY_KEY = "voidfront_profiles_v2";
const SETTINGS_KEY = "voidfront_settings_v1";
const ACTIVE_KEY = "voidfront_active_profile_v3";

const WEAPONS = {
  pistol: {
    name: "Pistol", price: 0, kind: "single",
    damage: 12, cooldown: 18, clipSize: 10, reloadTime: 90,
    desc: "Reliable sidearm. Medium range, 1 click = 1 shot.",
    dmgStat: 0.3, spdStat: 0.6, rngStat: 0.5,
  },
  shotgun: {
    name: "Shotgun", price: 60, kind: "scatter",
    damage: 7, cooldown: 32, clipSize: 4, reloadTime: 150,
    desc: "3-pellet close-range burst. Devastating at point blank.",
    dmgStat: 0.5, spdStat: 0.4, rngStat: 0.2,
  },
  ar_burst: {
    name: "Assault Rifle I", price: 80, kind: "burst",
    damage: 8, cooldown: 12, clipSize: 6, reloadTime: 120,
    desc: "3-shot burst per click with tight spread.",
    dmgStat: 0.3, spdStat: 0.7, rngStat: 0.5,
  },
  ar_auto: {
    name: "Assault Rifle II", price: 120, kind: "auto",
    damage: 6, cooldown: 5, clipSize: 25, reloadTime: 110,
    desc: "Hold to fire. Accuracy degrades with sustained fire.",
    dmgStat: 0.2, spdStat: 0.95, rngStat: 0.4,
  },
  seeker: {
    name: "Seeking Launcher", price: 160, kind: "seeker",
    damage: 20, cooldown: 48, clipSize: 2, reloadTime: 180,
    desc: "Guided missile that steers smoothly to the nearest enemy.",
    dmgStat: 0.6, spdStat: 0.3, rngStat: 0.8,
  },
  machinegun: {
    name: "Machine Gun", price: 200, kind: "machinegun",
    damage: 4, cooldown: 3, clipSize: 40, reloadTime: 130,
    desc: "Extreme fire rate, wide spread. Shreds groups at close range.",
    dmgStat: 0.15, spdStat: 1.0, rngStat: 0.35,
  },
  dmr: {
    name: "DMR", price: 100, kind: "single",
    damage: 18, cooldown: 28, clipSize: 5, reloadTime: 120,
    desc: "Designated marksman rifle. Long range, deliberate trigger.",
    dmgStat: 0.5, spdStat: 0.45, rngStat: 0.8,
  },
  sniper: {
    name: "Sniper", price: 220, kind: "sniper",
    damage: 35, cooldown: 55, clipSize: 1, reloadTime: 130,
    desc: "Single pierce round. One-shots most enemies at any range.",
    dmgStat: 0.9, spdStat: 0.1, rngStat: 1.0,
  },
  railgun: {
    name: "Railgun", price: 300, kind: "railgun",
    damage: 40, cooldown: 90, clipSize: 1, reloadTime: 200,
    desc: "Fires an instant beam across the arena. Extreme power, very slow.",
    dmgStat: 1.0, spdStat: 0.05, rngStat: 1.0,
  },
  grenade: {
    name: "Grenade Launcher", price: 140, kind: "grenade",
    damage: 22, cooldown: 55, clipSize: 2, reloadTime: 170,
    desc: "Bouncing grenade with area-of-effect detonation on contact.",
    dmgStat: 0.65, spdStat: 0.2, rngStat: 0.5,
  },
  minelauncher: {
    name: "Mine Launcher", price: 250, kind: "mine",
    damage: 25, cooldown: 30, clipSize: 3, reloadTime: 160,
    desc: "Drops proximity mines that explode on a 3-second fuse.",
    dmgStat: 0.7, spdStat: 0.15, rngStat: 0.3,
  },
};

const ARMOR = {
  scout: {
    name: "Scout Armor",
    price: 0,
    hp: 0,
    speed: 0.25,
    reduction: 0,
    desc: "Light armor with the fastest movement.",
  },
  guard: {
    name: "Guard Armor",
    price: 90,
    hp: 22,
    speed: 0.05,
    reduction: 0.05,
    desc: "A sturdier chassis with a mild damage cut.",
  },
  bastion: {
    name: "Bastion Armor",
    price: 140,
    hp: 38,
    speed: -0.08,
    reduction: 0.1,
    desc: "More hull and better defense at a small speed cost.",
  },
  titan: {
    name: "Titan Armor",
    price: 200,
    hp: 58,
    speed: -0.16,
    reduction: 0.16,
    desc: "Maximum durability for longer, safer runs.",
  },
};

const SKILL_TREE = [
  // Mobility — thrusters branches into sprint (passive path) and dash_i (active path)
  { id:"thrusters",    branch:"Mobility", tier:1, parent:null,          name:"Thrusters",      cost:1, type:"passive", desc:"Speed +0.35" },
  { id:"sprint",       branch:"Mobility", tier:2, parent:"thrusters",   name:"Sprint",         cost:2, type:"passive", desc:"Speed +0.25, dash cd -20%",          side:"left" },
  { id:"dash_i",       branch:"Mobility", tier:2, parent:"thrusters",   name:"Dash I",         cost:2, type:"active",  cd:240,  desc:"Dash in move direction (Space)", side:"right" },
  { id:"dash_ii",      branch:"Mobility", tier:3, parent:"sprint",      name:"Dash II",        cost:3, type:"active",  cd:240,  desc:"Two dash charges before cooldown" },
  // Defense — reactor branches into armorweave (passive path) and shieldburst (active path)
  { id:"reactor",      branch:"Defense",  tier:1, parent:null,          name:"Reactor Core",   cost:1, type:"passive", desc:"Max HP +25" },
  { id:"armorweave",   branch:"Defense",  tier:2, parent:"reactor",     name:"Armor Weave",    cost:1, type:"passive", desc:"Damage taken -15%",                  side:"left" },
  { id:"shieldburst",  branch:"Defense",  tier:2, parent:"reactor",     name:"Shield Burst",   cost:2, type:"active",  cd:720,  desc:"3s personal shield absorbs 40 dmg", side:"right" },
  { id:"barrier",      branch:"Defense",  tier:3, parent:"armorweave",  name:"Barrier",        cost:3, type:"active",  cd:1500, desc:"6s invulnerability + 30% speed" },
  // Offense — targeting branches into overdrive (cooldown path) and railmaster (damage path)
  { id:"targeting",    branch:"Offense",  tier:1, parent:null,          name:"Targeting Array",cost:1, type:"passive", desc:"Seeker turn speed +25%" },
  { id:"overdrive",    branch:"Offense",  tier:2, parent:"targeting",   name:"Overdrive Rig",  cost:2, type:"passive", desc:"Cooldown -18%",                      side:"left" },
  { id:"railmaster",   branch:"Offense",  tier:2, parent:"targeting",   name:"Rail Mastery",   cost:2, type:"passive", desc:"Rail pierce +1, dmg +5",             side:"right" },
  { id:"dualfire",     branch:"Offense",  tier:3, parent:"overdrive",   name:"Dual Fire",      cost:3, type:"active",  cd:1200, desc:"Fire 2 bullets simultaneously 5s" },
  // Utility — salvage branches into medkit (heal path) and cloak (stealth path)
  { id:"salvage",      branch:"Utility",  tier:1, parent:null,          name:"Salvage Drone",  cost:1, type:"passive", desc:"Coin gain +20%" },
  { id:"medkit",       branch:"Utility",  tier:2, parent:"salvage",     name:"Medkit",         cost:2, type:"active",  cd:1200, desc:"Instant +30 HP",             side:"left" },
  { id:"cloak",        branch:"Utility",  tier:2, parent:"salvage",     name:"Stealth Cloak",  cost:2, type:"active",  cd:1080, desc:"3s enemies stop-chase, player fades", side:"right" },
  { id:"ghost",        branch:"Utility",  tier:3, parent:"medkit",      name:"Ghost Mode",     cost:3, type:"active",  cd:1800, desc:"6s full invisibility + speed +1" },
  // Combat — quickreload branches into extendmag (magazine path) and grenademaster (explosive path)
  { id:"quickreload",  branch:"Combat",   tier:1, parent:null,          name:"Quick Reload",   cost:1, type:"passive", desc:"Reload time -25%" },
  { id:"extendmag",    branch:"Combat",   tier:2, parent:"quickreload", name:"Extended Mag",   cost:1, type:"passive", desc:"Clip size +50%",                     side:"left" },
  { id:"grenademaster",branch:"Combat",   tier:2, parent:"quickreload", name:"Grenade Master", cost:2, type:"active",  cd:480,  desc:"Throw frag grenade at cursor",   side:"right" },
  { id:"bombout",      branch:"Combat",   tier:3, parent:"extendmag",   name:"Bomb Out",       cost:3, type:"active",  cd:900,  desc:"Stun grenade, stuns all in 120px for 3s" },
  // Tech — homing branches into splash (explosion path) and stunamp (cc path)
  { id:"homing",       branch:"Tech",     tier:1, parent:null,          name:"Homing Upgrade", cost:1, type:"passive", desc:"Missile turn speed +50%" },
  { id:"splash",       branch:"Tech",     tier:2, parent:"homing",      name:"Splash Radius",  cost:2, type:"passive", desc:"Explosion radius +40%",              side:"left" },
  { id:"stunamp",      branch:"Tech",     tier:2, parent:"homing",      name:"Stun Amp",       cost:2, type:"passive", desc:"Stun duration x1.5",                 side:"right" },
  { id:"warhead",      branch:"Tech",     tier:3, parent:"splash",      name:"Warhead",        cost:3, type:"active",  cd:1800, desc:"Massive airstrike at cursor, 80px radius" },
];
const SKILLS = SKILL_TREE; // backwards compat alias
const SKILL_CD = Object.fromEntries(SKILL_TREE.filter(s=>s.type==="active").map(s=>[s.id,s.cd]));

function xpForLevel(lv) { return Math.round(100 * Math.pow(lv, 1.4)); }
const XP_REWARDS = { boss:80, tank:22, sniper:18, shielder:20, healer:18, charger:12, sprinter:10, shooter:14, drone:8 };

const DEFAULT_SETTINGS = {
  sound: true,
  difficulty: "relaxed",
  volume: 0.7,
  keys: { up: "w", down: "s", left: "a", right: "d", reload: "r", pause: "p", skill_q: "q", skill_e: "e" },
};
let _masterGain = null;
const DIFFICULTY = {
  relaxed: {
    name: "Relaxed",
    enemyScale: 0.82,
    damageScale: 0.8,
    obstacleCount: 8,
    spawnGap: 120,
  },
  normal: {
    name: "Normal",
    enemyScale: 1,
    damageScale: 1,
    obstacleCount: 11,
    spawnGap: 100,
  },
  veteran: {
    name: "Veteran",
    enemyScale: 1.18,
    damageScale: 1.12,
    obstacleCount: 14,
    spawnGap: 88,
  },
};

const page = document.body.dataset.page || "menu";
const dom = (id) => document.getElementById(id);
const state = { profiles: loadProfiles(), settings: loadSettings() };
let activeName = localStorage.getItem(ACTIVE_KEY) || "Pilot";
let profile = ensureProfile(activeName);
let currentGame = null;

function defaultProfile(name) {
  return {
    name,
    coins: 0,
    totalScore: 0,
    bestScore: 0,
    bestWave: 0,
    xp: 0,
    level: 1,
    skillPoints: 0,
    unlockedSkills: {},
    qSkill: null,
    eSkill: null,
    passive1: null,
    passive2: null,
    ownedWeapons: { pistol: true },
    ownedArmor: { scout: true },
    equippedWeapon: "pistol",
    equippedArmor: "scout",
    skills: {},
  };
}

function normalizeProfile(raw, nameFallback) {
  const name =
    (raw?.name || nameFallback || "Pilot").trim().slice(0, 18) || "Pilot";
  const base = defaultProfile(name);
  const migrated = { ...base, ...raw, name };
  migrated.ownedWeapons = { ...base.ownedWeapons, ...(raw?.ownedWeapons || {}) };
  migrated.ownedArmor = { ...base.ownedArmor, ...(raw?.ownedArmor || {}) };
  migrated.skills = { ...base.skills, ...(raw?.skills || {}) };
  migrated.unlockedSkills = { ...(raw?.unlockedSkills || {}) };
  migrated.xp = raw?.xp ?? 0;
  migrated.level = raw?.level ?? 1;
  migrated.skillPoints = raw?.skillPoints ?? 0;
  migrated.qSkill = raw?.qSkill ?? null;
  migrated.eSkill = raw?.eSkill ?? null;
  migrated.passive1 = raw?.passive1 ?? null;
  migrated.passive2 = raw?.passive2 ?? null;
  migrated.equippedWeapon = (migrated.ownedWeapons[migrated.equippedWeapon] && WEAPONS[migrated.equippedWeapon])
    ? migrated.equippedWeapon
    : "pistol";
  migrated.equippedArmor = migrated.ownedArmor[migrated.equippedArmor]
    ? migrated.equippedArmor
    : "scout";
  return migrated;
}

function loadProfiles() {
  let store = {};
  try {
    store = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    store = {};
  }
  if (Object.keys(store).length === 0) {
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "{}");
      if (legacy && Object.keys(legacy).length) {
        for (const [name, data] of Object.entries(legacy)) {
          store[name] = normalizeProfile(
            {
              name,
              coins: data.coins || 0,
              totalScore: data.totalScore || 0,
              bestScore: data.bestScore || 0,
              bestWave: data.bestWave || 0,
              equippedWeapon: data.weapon || "blaster",
              equippedArmor: "scout",
            },
            name,
          );
        }
      }
    } catch {
      store = {};
    }
  }
  const normalized = {};
  for (const [name, data] of Object.entries(store))
    normalized[name] = normalizeProfile(data, name);
  if (!normalized.Pilot) normalized.Pilot = defaultProfile("Pilot");
  return normalized;
}

function loadSettings() {
  try {
    return {
      ...DEFAULT_SETTINGS,
      ...(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") || {}),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveAll() {
  state.profiles[profile.name] = profile;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.profiles));
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
  localStorage.setItem(ACTIVE_KEY, profile.name);
}

function ensureProfile(name) {
  const clean = (name || "Pilot").trim().slice(0, 18) || "Pilot";
  if (!state.profiles[clean]) state.profiles[clean] = defaultProfile(clean);
  return normalizeProfile(state.profiles[clean], clean);
}

function setProfile(name) {
  profile = ensureProfile(name);
  activeName = profile.name;
  saveAll();
  renderCommon();
  renderPage();
}

function unlockSkills() {
  // Legacy score-based compat: also mark skills in profile.skills for loadout()
  for (const s of SKILL_TREE)
    if (profile.unlockedSkills[s.id]) profile.skills[s.id] = true;
}

function activeSkillCount() {
  return Object.values(profile.unlockedSkills).filter(Boolean).length;
}

function canUnlockSkill(skill) {
  if (profile.skillPoints < skill.cost) return false;
  if (profile.unlockedSkills[skill.id]) return false;
  if (skill.parent && !profile.unlockedSkills[skill.parent]) return false;
  return true;
}

function gainXp(amount) {
  profile.xp = (profile.xp || 0) + amount;
  let leveled = false;
  while (profile.xp >= xpForLevel(profile.level || 1)) {
    profile.xp -= xpForLevel(profile.level || 1);
    profile.level = (profile.level || 1) + 1;
    const bonus = (profile.level % 5 === 0) ? 2 : 1;
    profile.skillPoints = (profile.skillPoints || 0) + bonus;
    leveled = true;
  }
  return leveled;
}

function checkLevelUp(game) {
  if (!game) return;
  const leveled = gainXp(0); // check without adding
  if (leveled) {
    game.waveAnnounce = { text: `LEVEL UP! → Lv.${profile.level}  (+${(profile.level % 5 === 0) ? 2 : 1} SP)`, timer: 120, boss: false };
  }
}

function loadout() {
  unlockSkills();
  const weapon = WEAPONS[profile.equippedWeapon] || WEAPONS.blaster;
  const armor = ARMOR[profile.equippedArmor] || ARMOR.scout;
  const sk = profile.unlockedSkills || {};
  const speedBonus = (sk.thrusters ? 0.35 : 0) + (sk.sprint ? 0.25 : 0);
  const hpBonus = sk.reactor ? 25 : 0;
  const damRedBonus = sk.armorweave ? 0.15 : 0;
  const coinBoost = sk.salvage ? 1.2 : 1;
  const cooldownMul = sk.overdrive ? 0.82 : 1;
  const homing = (sk.targeting ? 1.25 : 1) * (sk.homing ? 1.5 : 1);
  const reloadMul = sk.quickreload ? 0.75 : 1;
  const clipMul = sk.extendmag ? 1.5 : 1;
  const splashMul = sk.splash ? 1.4 : 1;
  const railBonus = sk.railmaster ? 5 : 0;
  const railPierceBonus = sk.railmaster ? 1 : 0;
  const dashCharges = sk.dash_ii ? 2 : sk.dash_i ? 1 : 0;
  const dashCdMul = sk.sprint ? 0.8 : 1;
  return {
    weapon,
    armor,
    speed: 1.9 + armor.speed + speedBonus,
    maxHp: 100 + armor.hp + hpBonus,
    damageReduction: Math.min(0.40, armor.reduction + damRedBonus),
    cooldown: Math.max(3, Math.round(weapon.cooldown * cooldownMul)),
    coinBoost,
    homing,
    reloadMul,
    clipMul,
    splashMul,
    railBonus,
    railPierceBonus,
    dashCharges,
    dashCdMul,
  };
}

function weaponLabel(id) {
  return WEAPONS[id]?.name || "Pistol";
}
function armorLabel(id) {
  return ARMOR[id]?.name || "Scout Armor";
}
function go(pagePath) {
  window.location.href = pagePath;
}

function wireNavigation() {
  document.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => go(btn.dataset.go));
  });
}

function wireAccountInput() {
  const input = dom("accountInput");
  const loadBtn = dom("loadAccountBtn");
  if (!input || !loadBtn) return;
  input.value = profile.name;
  loadBtn.addEventListener("click", () => setProfile(input.value));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") setProfile(input.value);
  });
}

function renderCommon() {
  const accountName = dom("accountName");
  if (accountName) accountName.textContent = profile.name;
  const walletCoins = dom("walletCoins");
  if (walletCoins) walletCoins.textContent = profile.coins;
  const bestScore = dom("bestScore");
  if (bestScore) bestScore.textContent = profile.bestScore;
  const bestWave = dom("bestWave");
  if (bestWave) bestWave.textContent = profile.bestWave;
  const totalScore = dom("menuTotalScore");
  if (totalScore) totalScore.textContent = profile.totalScore;
  const menuWeapon = dom("menuWeapon");
  if (menuWeapon) menuWeapon.textContent = weaponLabel(profile.equippedWeapon);
  const menuArmor = dom("menuArmor");
  if (menuArmor) menuArmor.textContent = armorLabel(profile.equippedArmor);
  const menuSkills = dom("menuSkills");
  if (menuSkills) menuSkills.textContent = activeSkillCount();
  const shopWeaponName = dom("shopWeaponName");
  if (shopWeaponName)
    shopWeaponName.textContent = weaponLabel(profile.equippedWeapon);
  const shopArmorName = dom("shopArmorName");
  if (shopArmorName)
    shopArmorName.textContent = armorLabel(profile.equippedArmor);
  const skillScore = dom("skillScore");
  if (skillScore) skillScore.textContent = profile.totalScore;
  const skillCount = dom("skillCount");
  if (skillCount) skillCount.textContent = activeSkillCount();
  const soundToggle = dom("soundToggle");
  if (soundToggle) soundToggle.checked = state.settings.sound;
  const volumeSlider = dom("volumeSlider");
  if (volumeSlider) {
    volumeSlider.value = state.settings.volume ?? 0.7;
    const volumeLabel = dom("volumeLabel");
    if (volumeLabel) volumeLabel.textContent = `${Math.round((state.settings.volume ?? 0.7) * 100)}%`;
  }
  const difficultySelect = dom("difficultySelect");
  if (difficultySelect) difficultySelect.value = state.settings.difficulty;
}

function addProgress(points, coinBonus = 0) {
  const bonuses = loadout();
  profile.totalScore += points;
  profile.coins += Math.max(
    1,
    Math.floor((points / 5 + coinBonus) * bonuses.coinBoost),
  );
  if (currentGame) {
    currentGame.score += points;
    currentGame.runCoins += coinBonus;
    profile.bestScore = Math.max(profile.bestScore, currentGame.score);
    profile.bestWave = Math.max(profile.bestWave, currentGame.wave);
  }
  unlockSkills();
  saveAll();
  renderCommon();
}

function currentProgressForNextSkill() {
  unlockSkills();
  const next = SKILLS.find((skill) => !profile.skills[skill.id]);
  if (!next) return { text: "All skills unlocked", fill: 100 };
  const prevReq = Math.max(
    0,
    ...SKILLS.filter((skill) => skill.req < next.req).map((skill) => skill.req),
  );
  const span = Math.max(1, next.req - prevReq);
  const fill = Math.min(
    100,
    Math.max(0, ((profile.totalScore - prevReq) / span) * 100),
  );
  return { text: `${next.name} at ${next.req} score`, fill };
}

function renderMenuPage() {}

function renderShopPage() {
  const weaponsEl = dom("weaponShop");
  const armorEl = dom("armorShop");
  const status = dom("shopStatus");

  function statBar(label, frac, color) {
    return `<div style="margin-bottom:5px">
      <div style="font-size:9px;color:var(--muted);letter-spacing:.07em;margin-bottom:2px">${label}</div>
      <div style="height:3px;background:rgba(255,255,255,0.08);border-radius:2px">
        <div style="height:100%;width:${Math.round(frac*100)}%;background:${color};border-radius:2px"></div>
      </div>
    </div>`;
  }

  if (weaponsEl) {
    const cards = Object.entries(WEAPONS).map(([id, item]) => {
      const owned = !!profile.ownedWeapons[id];
      const equipped = profile.equippedWeapon === id;
      const label = owned ? (equipped ? "Equipped" : "Equip") : (item.price === 0 ? "Take" : `Buy — ${item.price}c`);
      const kindLabel = item.kind.replace(/_/g, " ").toUpperCase();
      const borderStyle = equipped ? "var(--gold)" : owned ? "rgba(105,239,207,0.35)" : "rgba(255,255,255,0.1)";
      const bgStyle = equipped ? "rgba(255,211,109,0.07)" : "rgba(255,255,255,0.03)";
      return `<div class="weapon-card" style="background:${bgStyle};border:1px solid ${borderStyle}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
          <div>
            <span class="weapon-kind-badge">${kindLabel}</span>
            <div style="font-size:15px;font-weight:bold;color:${equipped ? 'var(--gold)' : 'var(--text)'};margin-top:5px">${item.name}</div>
          </div>
          <div style="font-size:11px;text-align:right;color:${!owned ? 'var(--gold)' : 'var(--accent)'}">
            ${!owned ? (item.price === 0 ? "FREE" : `${item.price}c`) : (equipped ? "✓ ON" : "Owned")}
          </div>
        </div>
        <p style="margin:0 0 10px;font-size:11px;color:var(--muted);line-height:1.45">${item.desc}</p>
        ${statBar("DMG", item.dmgStat || 0.3, "#ff687d")}
        ${statBar("SPD", item.spdStat || 0.5, "#69efcf")}
        ${statBar("RNG", item.rngStat || 0.5, "#8bc8ff")}
        <button data-id="${id}" data-type="ownedWeapons" ${equipped ? "disabled" : ""} style="width:100%;margin-top:10px;padding:8px;border-radius:8px;font-size:12px;letter-spacing:.04em">${label}</button>
      </div>`;
    }).join("");
    weaponsEl.innerHTML = `<div class="weapon-grid">${cards}</div>`;
  }

  if (armorEl) {
    const cards = Object.entries(ARMOR).map(([id, item]) => {
      const owned = !!profile.ownedArmor[id];
      const equipped = profile.equippedArmor === id;
      const label = owned ? (equipped ? "Equipped" : "Equip") : (item.price === 0 ? "Take" : `Buy — ${item.price}c`);
      return `<div class="weapon-card" style="background:${equipped ? 'rgba(255,211,109,0.07)' : 'rgba(255,255,255,0.03)'};border:1px solid ${equipped ? 'var(--gold)' : owned ? 'rgba(105,239,207,0.35)' : 'rgba(255,255,255,0.1)'}">
        <div style="font-size:15px;font-weight:bold;color:${equipped ? 'var(--gold)' : 'var(--text)'};margin-bottom:6px">${item.name}</div>
        <p style="margin:0 0 10px;font-size:11px;color:var(--muted);line-height:1.45">${item.desc}</p>
        <div style="font-size:12px;color:var(--muted);line-height:1.8">
          <div>HP <b style="color:var(--text)">+${item.hp}</b></div>
          <div>Speed <b style="color:var(--text)">${item.speed >= 0 ? '+' : ''}${item.speed}</b></div>
          <div>Damage cut <b style="color:var(--text)">${Math.round(item.reduction*100)}%</b></div>
        </div>
        <button data-id="${id}" data-type="ownedArmor" ${equipped ? "disabled" : ""} style="width:100%;margin-top:10px;padding:8px;border-radius:8px;font-size:12px">${label}</button>
      </div>`;
    }).join("");
    armorEl.innerHTML = `<div style="display:grid;gap:12px">${cards}</div>`;
  }

  [weaponsEl, armorEl].forEach((root) => {
    if (!root) return;
    root.querySelectorAll("button[data-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const type = btn.dataset.type;
        const catalog = type === "ownedWeapons" ? WEAPONS : ARMOR;
        const price = catalog[id].price;
        if (!profile[type][id] && price > 0 && profile.coins < price) {
          if (status) status.textContent = "Not enough coins.";
          return;
        }
        if (!profile[type][id]) profile.coins -= price;
        profile[type][id] = true;
        if (type === "ownedWeapons") profile.equippedWeapon = id;
        else profile.equippedArmor = id;
        saveAll();
        renderCommon();
        renderShopPage();
        if (status) status.textContent = `${catalog[id].name} applied.`;
      });
    });
  });
}

function renderAttributesPage() {
  unlockSkills();
  const root = dom("skillTree");
  const skillCount = dom("skillCount");
  if (skillCount) skillCount.textContent = `${activeSkillCount()}/${SKILL_TREE.length}`;

  const lvEl = dom("skillScore");
  if (lvEl) lvEl.textContent = `Lv.${profile.level || 1}  ·  ${profile.skillPoints || 0} SP`;

  const nextEl = dom("nextUnlock");
  const xpNeed = xpForLevel(profile.level || 1);
  if (nextEl) nextEl.textContent = profile.skillPoints >= 1
    ? `${profile.skillPoints} SP available — click a node to spend`
    : `${profile.xp || 0} / ${xpNeed} XP to next level`;

  const prog = dom("skillProgress");
  if (prog) prog.style.width = `${Math.round(Math.min(1, (profile.xp || 0) / xpForLevel(profile.level || 1)) * 100)}%`;

  if (!root) return;
  root.style.display = "block";

  // ── Reset skill tree ─────────────────────────────────────────────────────
  window._resetSkillTree = function() {
    if ((profile.coins || 0) < 500) {
      const modal = dom("resetSkillModal");
      if (modal) modal.style.display = "none";
      const btn = dom("resetSkillBtn");
      if (btn) { btn.textContent = "Need 500 coins!"; btn.style.color = "#ff687d"; setTimeout(() => { btn.textContent = "Reset Tree (500c)"; btn.style.color = ""; }, 2200); }
      return;
    }
    let refund = 0;
    SKILL_TREE.forEach(s => { if (profile.unlockedSkills[s.id]) refund += s.cost; });
    profile.coins -= 500;
    profile.skillPoints = (profile.skillPoints || 0) + refund;
    profile.unlockedSkills = {};
    profile.skills = {};
    profile.qSkill = null; profile.eSkill = null;
    profile.passive1 = null; profile.passive2 = null;
    saveAll(); renderCommon(); renderAttributesPage();
  };

  const assignedSlot = (id) => {
    if (profile.qSkill   === id) return "Q";
    if (profile.eSkill   === id) return "E";
    if (profile.passive1 === id) return "P1";
    if (profile.passive2 === id) return "P2";
    return null;
  };
  window._skillAssign = function(skillId, slotKey) {
    ["qSkill","eSkill","passive1","passive2"].forEach(s => { if (profile[s] === skillId) profile[s] = null; });
    if (slotKey === "q")       profile.qSkill  = skillId;
    else if (slotKey === "e")  profile.eSkill  = skillId;
    else if (slotKey === "p1") profile.passive1 = skillId;
    else if (slotKey === "p2") profile.passive2 = skillId;
    saveAll(); renderAttributesPage();
  };

  // ── Slot bar ─────────────────────────────────────────────────────────────
  const slotBox = (label, key, skillId) => {
    const s = SKILL_TREE.find(x => x.id === skillId);
    const filled = !!skillId;
    return `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 14px;
      border:1px solid ${filled ? 'var(--accent)' : 'rgba(255,255,255,0.1)'};border-radius:10px;min-width:82px;
      background:${filled ? 'rgba(105,239,207,0.07)' : 'rgba(255,255,255,0.02)'}">
      <span style="font-size:9px;color:var(--muted);letter-spacing:.1em;text-transform:uppercase">${label}</span>
      <span style="font-size:14px;color:var(--accent);font-weight:bold;letter-spacing:.06em">[${key.toUpperCase()}]</span>
      <span style="font-size:11px;color:var(--text);text-align:center">${s ? s.name : "—"}</span>
    </div>`;
  };

  const topBar = `<div style="display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;align-items:center">
    ${slotBox("Active Q","q",profile.qSkill)}
    ${slotBox("Active E","e",profile.eSkill)}
    <div style="width:1px;background:rgba(255,255,255,0.08);align-self:stretch;margin:0 2px"></div>
    ${slotBox("Passive 1","p1",profile.passive1)}
    ${slotBox("Passive 2","p2",profile.passive2)}
    <div style="flex:1"></div>
    <button onclick="window._showOptimalBuild()" id="optimalBuildBtn"
      style="padding:7px 16px;border-radius:8px;font-size:12px;cursor:pointer;
        background:rgba(195,157,255,0.10);border:1px solid rgba(195,157,255,0.4);color:#c39dff;
        align-self:center">&#9733; Optimal Build</button>
    <button id="resetSkillBtn" onclick="document.getElementById('resetSkillModal').style.display='flex'"
      style="padding:7px 16px;border-radius:8px;font-size:12px;cursor:pointer;
        background:rgba(255,104,125,0.08);border:1px solid rgba(255,104,125,0.3);color:#ff9ea8;
        align-self:center">Reset Tree (500c)</button>
  </div>`;

  // ── Binary-tree layout ───────────────────────────────────────────────────
  const BRANCHES = ["Mobility","Defense","Offense","Utility","Combat","Tech"];
  const BRANCH_COLORS = {
    Mobility:"#69efcf", Defense:"#8bc8ff", Offense:"#ff687d",
    Utility:"#a5d6a7",  Combat:"#ffd36d",  Tech:"#c39dff",
  };
  const ABBR = {
    thrusters:"TH",  sprint:"SP",    dash_i:"D1",   dash_ii:"D2",
    reactor:"RC",    armorweave:"AW",shieldburst:"SB",barrier:"BR",
    targeting:"TA",  overdrive:"OD", railmaster:"RM",dualfire:"DF",
    salvage:"SV",    medkit:"MD",    cloak:"CL",     ghost:"GH",
    quickreload:"QR",extendmag:"EM", grenademaster:"GN",bombout:"BO",
    homing:"HM",     splash:"SR",    stunamp:"SA",   warhead:"WH",
  };

  const R             = 20;
  const CHILD_OFFSET  = 30;   // px left/right of branch center for tier-2 nodes
  const BX            = [65, 185, 305, 425, 545, 665]; // branch centers, 120px apart
  const rootX         = Math.round((BX[0] + BX[5]) / 2); // 365
  const rootY         = 30;
  const tierY         = { 1: 120, 2: 245, 3: 380 };
  const treeW         = BX[5] + CHILD_OFFSET + R + 16;  // ~731
  const treeH         = tierY[3] + R + 28;              // ~428

  // Build nodePos — tier-2 nodes split left/right, tier-3 inherits parent x
  const nodePos = {};
  SKILL_TREE.forEach(s => {
    const bi = BRANCHES.indexOf(s.branch);
    let x, y;
    if (s.tier === 1) {
      x = BX[bi]; y = tierY[1];
    } else if (s.tier === 2) {
      x = BX[bi] + (s.side === "right" ? CHILD_OFFSET : -CHILD_OFFSET);
      y = tierY[2];
    } else {
      const pp = nodePos[s.parent];
      x = pp ? pp.x : BX[bi];
      y = tierY[3];
    }
    nodePos[s.id] = { x, y, branch: s.branch };
  });

  // ── SVG edges ────────────────────────────────────────────────────────────
  let edges = "";

  // Root → each tier-1 (cubic bezier)
  SKILL_TREE.filter(s => s.tier === 1).forEach(s => {
    const bx  = nodePos[s.id].x;
    const by  = tierY[1];
    const col = profile.unlockedSkills[s.id] ? BRANCH_COLORS[s.branch] : "rgba(255,255,255,0.12)";
    const sw  = profile.unlockedSkills[s.id] ? 2 : 1;
    edges += `<path d="M ${rootX} ${rootY} C ${rootX} ${Math.round((rootY*2+by)/3)} ${bx} ${Math.round((rootY+by*2)/3)} ${bx} ${by}"
      stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  });

  // All other parent→child edges (diagonal for tier-1→tier-2 Y-split, vertical for tier-2→tier-3)
  SKILL_TREE.forEach(s => {
    if (!s.parent) return;
    const f = nodePos[s.parent], t = nodePos[s.id];
    if (!f || !t) return;
    const childOwned  = !!profile.unlockedSkills[s.id];
    const parentOwned = !!profile.unlockedSkills[s.parent];
    const bcol = BRANCH_COLORS[s.branch];
    const col  = (childOwned && parentOwned) ? bcol
               : parentOwned ? `${bcol}88`
               : "rgba(255,255,255,0.1)";
    const sw   = (childOwned && parentOwned) ? 2.5 : parentOwned ? 1.5 : 1;
    edges += `<line x1="${f.x}" y1="${f.y}" x2="${t.x}" y2="${t.y}"
      stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  });

  // ── Legend bar (above tree, outside absolute container) ──────────────────
  const legendBar = `<div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:10px;padding:0 4px">
    ${BRANCHES.map(b => `<span style="display:flex;align-items:center;gap:5px;font-size:10px;
      color:${BRANCH_COLORS[b]};letter-spacing:.06em;text-transform:uppercase">
      <span style="width:8px;height:8px;border-radius:50%;background:${BRANCH_COLORS[b]};
        flex-shrink:0;display:inline-block"></span>${b}</span>`).join("")}
  </div>`;

  // ── Root node (decorative ★) ──────────────────────────────────────────────
  const rootNode = `<div style="position:absolute;left:${rootX - R}px;top:${rootY - R}px;
    width:${R*2}px;height:${R*2}px;border-radius:50%;
    background:rgba(105,239,207,0.1);border:2px solid rgba(105,239,207,0.4);
    box-shadow:0 0 18px rgba(105,239,207,0.2);
    display:flex;align-items:center;justify-content:center;pointer-events:none">
    <span style="font-size:14px;color:rgba(105,239,207,0.7)">★</span>
  </div>`;

  // ── Branch name labels above tier-1 nodes ────────────────────────────────
  const branchLabels = BRANCHES.map((b, bi) =>
    `<div style="position:absolute;left:${BX[bi] - 30}px;top:${tierY[1] - R - 20}px;
      width:60px;text-align:center;font-size:7px;letter-spacing:.09em;text-transform:uppercase;
      color:${BRANCH_COLORS[b]};opacity:0.75;pointer-events:none">${b}</div>`
  ).join("");

  // ── Circle nodes ──────────────────────────────────────────────────────────
  const circles = SKILL_TREE.map(s => {
    const p        = nodePos[s.id];
    const owned    = !!profile.unlockedSkills[s.id];
    const parentOk = !s.parent || !!profile.unlockedSkills[s.parent];
    const canBuy   = (profile.skillPoints || 0) >= s.cost;
    const available = !owned && parentOk;
    const slot     = assignedSlot(s.id);
    const bc       = BRANCH_COLORS[s.branch];

    const border = owned              ? bc
                 : (available && canBuy) ? bc
                 : available          ? `${bc}55`
                 :                      "rgba(255,255,255,0.1)";
    const bg     = owned              ? `${bc}22`
                 : (available && canBuy) ? `${bc}11`
                 :                      "rgba(5,8,20,0.8)";
    const glow   = owned              ? `0 0 14px ${bc}88`
                 : (available && canBuy) ? `0 0 8px ${bc}44`
                 :                      "none";
    const textCol = owned ? bc : (available ? "#edf4ff" : "rgba(157,177,210,0.35)");
    const op      = (!owned && !available) ? 0.38 : 1;
    const abbr    = ABBR[s.id] || s.name.slice(0, 2).toUpperCase();

    const badge = slot
      ? `<div style="position:absolute;top:-7px;right:-7px;font-size:7px;font-weight:bold;
          background:${bc};color:#050814;border-radius:3px;padding:1px 3px;
          letter-spacing:.04em;line-height:1.4;pointer-events:none">${slot}</div>` : "";

    const nameLabel = `<div style="position:absolute;left:${p.x - 26}px;top:${p.y + R + 4}px;
      width:52px;text-align:center;font-size:7.5px;line-height:1.2;pointer-events:none;
      color:${owned ? bc : available ? 'rgba(157,177,210,0.6)' : 'rgba(157,177,210,0.22)'}">${s.name}</div>`;

    return `<div data-nodeid="${s.id}"
      style="position:absolute;left:${p.x - R}px;top:${p.y - R}px;
        width:${R*2}px;height:${R*2}px;border-radius:50%;
        background:${bg};border:2px solid ${border};box-shadow:${glow};
        opacity:${op};cursor:pointer;display:flex;align-items:center;justify-content:center;
        box-sizing:border-box;transition:transform .12s,box-shadow .15s;z-index:2">
      ${badge}
      <span style="font-size:9px;font-weight:bold;color:${textCol};
        letter-spacing:.05em;pointer-events:none">${abbr}</span>
    </div>${nameLabel}`;
  }).join("");

  // ── Detail panel ──────────────────────────────────────────────────────────
  const detailPanel = `<div id="skillDetailPanel"
    style="min-width:200px;width:210px;flex-shrink:0;background:rgba(5,8,20,0.9);
      border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:18px;
      display:flex;flex-direction:column;gap:10px;align-self:flex-start">
    <div style="font-size:11px;color:rgba(157,177,210,0.35);text-align:center;padding:28px 0;line-height:1.6">
      Click a node<br>to view details
    </div>
  </div>`;

  root.innerHTML = topBar + legendBar + `
    <div style="display:flex;gap:20px;align-items:flex-start;overflow-x:auto;flex-wrap:wrap;padding-bottom:8px">
      <div style="position:relative;width:${treeW}px;height:${treeH}px;flex-shrink:0;min-width:0">
        <svg width="${treeW}" height="${treeH}" style="position:absolute;inset:0;pointer-events:none;overflow:visible">
          ${edges}
        </svg>
        ${rootNode}${branchLabels}${circles}
      </div>
      ${detailPanel}
    </div>`;

  // ── Node interactions ─────────────────────────────────────────────────────
  let selectedId = null;
  root.querySelectorAll("[data-nodeid]").forEach(el => {
    const id = el.dataset.nodeid;
    el.addEventListener("mouseenter", () => { el.style.transform = "scale(1.18)"; });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    el.addEventListener("click", () => {
      root.querySelectorAll("[data-nodeid]").forEach(n => n.style.outline = "");
      el.style.outline = "2px solid rgba(255,255,255,0.35)";
      el.style.outlineOffset = "3px";
      selectedId = id;
      showDetail(id);
    });
  });

  function showDetail(id) {
    const panel = dom("skillDetailPanel");
    const s = SKILL_TREE.find(x => x.id === id);
    if (!panel || !s) return;

    const owned     = !!profile.unlockedSkills[id];
    const parentOk  = !s.parent || !!profile.unlockedSkills[s.parent];
    const canBuy    = (profile.skillPoints || 0) >= s.cost;
    const available = !owned && parentOk;
    const slot      = assignedSlot(id);
    const cdStr     = s.cd ? ` · CD ${(s.cd/60).toFixed(0)}s` : "";
    const bc        = BRANCH_COLORS[s.branch] || "var(--accent)";

    const titleCol = owned ? bc : available ? "var(--text)" : "var(--muted)";
    const typeCol  = s.type === "active" ? bc : "rgba(157,177,210,0.6)";

    let action = "";
    if (owned) {
      if (slot) {
        action = `<div style="padding:7px;text-align:center;border-radius:8px;
          background:${bc}18;border:1px solid ${bc}88;color:${bc};font-size:12px">
          Assigned to [${slot}]</div>`;
      } else if (s.type === "active") {
        action = `<div style="display:flex;gap:8px">
          <button onclick="window._skillAssign('${id}','q')"
            style="flex:1;padding:7px;border-radius:8px;font-size:11px;cursor:pointer;
              background:${bc}15;border:1px solid ${bc}88;color:${bc}">Assign [Q]</button>
          <button onclick="window._skillAssign('${id}','e')"
            style="flex:1;padding:7px;border-radius:8px;font-size:11px;cursor:pointer;
              background:${bc}15;border:1px solid ${bc}88;color:${bc}">Assign [E]</button>
        </div>`;
      } else {
        action = `<div style="display:flex;gap:8px">
          <button onclick="window._skillAssign('${id}','p1')"
            style="flex:1;padding:7px;border-radius:8px;font-size:11px;cursor:pointer;
              background:${bc}15;border:1px solid ${bc}88;color:${bc}">P1</button>
          <button onclick="window._skillAssign('${id}','p2')"
            style="flex:1;padding:7px;border-radius:8px;font-size:11px;cursor:pointer;
              background:${bc}15;border:1px solid ${bc}88;color:${bc}">P2</button>
        </div>`;
      }
    } else if (available && canBuy) {
      action = `<button data-buy="${id}"
        style="width:100%;padding:9px;border-radius:9px;font-size:13px;cursor:pointer;font-weight:bold;
          background:${bc}18;border:1px solid ${bc};color:${bc}">
        Unlock — ${s.cost} SP</button>`;
    } else if (!parentOk) {
      action = `<div style="font-size:11px;color:var(--muted);text-align:center;padding:4px">Unlock parent skill first</div>`;
    } else {
      action = `<div style="font-size:11px;color:var(--muted);text-align:center;padding:4px">Need ${s.cost} SP (have ${profile.skillPoints || 0})</div>`;
    }

    panel.innerHTML = `
      <div style="font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:${bc};opacity:0.7;margin-bottom:4px">${s.branch}</div>
      <div style="font-size:15px;font-weight:bold;color:${titleCol};margin-bottom:2px">${s.name}</div>
      <div style="font-size:10px;color:${typeCol};letter-spacing:.1em;text-transform:uppercase;margin-bottom:10px">${s.type}${cdStr}</div>
      <div style="height:1px;background:rgba(255,255,255,0.07);margin-bottom:10px"></div>
      <div style="font-size:12px;color:var(--muted);line-height:1.6">${s.desc}</div>
      <div style="height:1px;background:rgba(255,255,255,0.07);margin:10px 0 8px"></div>
      <div style="font-size:11px;color:${(owned || !canBuy) ? 'var(--muted)' : bc};margin-bottom:10px">
        ${owned ? "✓ Unlocked" : `Cost: ${s.cost} SP`}
      </div>
      ${action}`;

    panel.querySelector("[data-buy]")?.addEventListener("click", e => {
      const sid = e.currentTarget.dataset.buy;
      const skill = SKILL_TREE.find(x => x.id === sid);
      if (!skill || !canUnlockSkill(skill)) return;
      profile.skillPoints -= skill.cost;
      profile.unlockedSkills[sid] = true;
      profile.skills[sid] = true;
      saveAll();
      renderAttributesPage();
      showDetail(sid);
    });
  }

  // ── DP Skill Optimizer ───────────────────────────────────────────────────
  // Algoritma: Kahn's Topological Sort + Group Knapsack DP
  // Mencari kombinasi skill terbaik dalam budget SP yang tersedia
  // Kompleksitas: O(B × S × SP) — B=branches, S=subsets/branch, SP=skill points
  window._showOptimalBuild = function() {
    const availSP = profile.skillPoints || 0;
    const unlocked = profile.unlockedSkills || {};

    // Skor efektivitas tiap skill (domain knowledge)
    const SCORES = {
      thrusters:6, sprint:9,    dash_i:11,       dash_ii:15,
      reactor:7,   armorweave:10, shieldburst:12, barrier:17,
      targeting:6, overdrive:11, railmaster:10,   dualfire:16,
      salvage:5,   medkit:13,   cloak:11,         ghost:14,
      quickreload:7, extendmag:9, grenademaster:12, bombout:15,
      homing:6,    splash:10,   stunamp:9,         warhead:16,
    };

    // Step 1: Kahn's Algorithm — topological sort pada DAG skill tree
    const inDeg = {}, children = {};
    for (const s of SKILL_TREE) { inDeg[s.id] = 0; children[s.id] = []; }
    for (const s of SKILL_TREE) { if (s.parent) { inDeg[s.id]++; children[s.parent].push(s.id); } }
    const queue = SKILL_TREE.filter(s => inDeg[s.id] === 0).map(s => s.id);
    const topoOrder = [];
    while (queue.length > 0) {
      const id = queue.shift();
      topoOrder.push(id);
      for (const c of children[id]) { if (--inDeg[c] === 0) queue.push(c); }
    }

    // Step 2: Enumerate valid subsets per branch
    // Valid = respects parent-child dependency, menggunakan topological order
    const BRANCHES = ["Mobility","Defense","Offense","Utility","Combat","Tech"];
    function enumBranchSubsets(branch) {
      const nodes = topoOrder
        .map(id => SKILL_TREE.find(s => s.id === id))
        .filter(s => s && s.branch === branch);
      const results = [{ ids: [], cost: 0, score: 0 }];

      function dfs(idx, sel, cost, score) {
        results.push({ ids: [...sel], cost, score });
        for (let i = idx; i < nodes.length; i++) {
          const node = nodes[i];
          const parentOk = !node.parent || unlocked[node.parent] || sel.includes(node.parent);
          if (parentOk && !sel.includes(node.id)) {
            const addCost = unlocked[node.id] ? 0 : node.cost;
            sel.push(node.id);
            dfs(i + 1, sel, cost + addCost, score + (SCORES[node.id] || 5));
            sel.pop();
          }
        }
      }
      dfs(0, [], 0, 0);
      return results;
    }

    const branchSubsets = BRANCHES.map(b => enumBranchSubsets(b));

    // Step 3: Group Knapsack DP
    // dp[bi+1][j] = skor terbaik menggunakan branch 0..bi dengan j SP
    const B = BRANCHES.length;
    const dp = Array.from({ length: B + 1 }, () => new Array(availSP + 1).fill(0));
    const chosen = Array.from({ length: B + 1 }, () => new Array(availSP + 1).fill(0));

    for (let bi = 0; bi < B; bi++) {
      for (let j = 0; j <= availSP; j++) {
        dp[bi + 1][j] = dp[bi][j];
        chosen[bi + 1][j] = 0; // pilih subset kosong (index 0)
        const subs = branchSubsets[bi];
        for (let si = 1; si < subs.length; si++) {
          const sub = subs[si];
          if (sub.cost > j) continue;
          const val = dp[bi][j - sub.cost] + sub.score;
          if (val > dp[bi + 1][j]) {
            dp[bi + 1][j] = val;
            chosen[bi + 1][j] = si;
          }
        }
      }
    }

    // Backtrack untuk rekonstruksi skill yang dipilih
    let j = availSP;
    const recommended = new Set();
    let totalCost = 0;
    for (let bi = B - 1; bi >= 0; bi--) {
      const si = chosen[bi + 1][j];
      const sub = branchSubsets[bi][si];
      for (const id of sub.ids) {
        if (!unlocked[id]) recommended.add(id);
      }
      totalCost += sub.cost;
      j -= sub.cost;
    }

    // Tampilkan hasil: highlight node di tree + popup
    const existing = dom("dpResultPopup");
    if (existing) existing.remove();

    // Highlight recommended nodes dengan gold border
    document.querySelectorAll("[data-nodeid]").forEach(el => {
      el.style.outline = recommended.has(el.dataset.nodeid) ? "3px solid #ffd36d" : "";
    });

    const names = [...recommended].map(id => SKILL_TREE.find(s => s.id === id)?.name || id).join(", ") || "Semua skill sudah optimal!";
    const scoreVal = dp[B][availSP];

    const popup = document.createElement("div");
    popup.id = "dpResultPopup";
    popup.style.cssText = `position:fixed;bottom:24px;right:24px;z-index:300;
      background:rgba(5,8,20,0.97);border:1px solid rgba(195,157,255,0.45);
      border-radius:14px;padding:18px 22px;max-width:340px;font-family:Inter,system-ui,sans-serif`;
    popup.innerHTML = `
      <div style="font-size:13px;font-weight:bold;color:#c39dff;margin-bottom:10px;letter-spacing:.05em">
        &#9733; OPTIMAL BUILD (DP + Kahn's Topo Sort)
      </div>
      <div style="font-size:12px;color:#9db1d2;margin-bottom:6px">
        Budget: <b style="color:#ffd36d">${availSP} SP</b> &nbsp;|&nbsp; Score: <b style="color:#ffd36d">${scoreVal}</b>
      </div>
      <div style="font-size:12px;color:#e0e8ff;line-height:1.7;margin-bottom:12px">
        ${names || '<span style="color:#69efcf">Tidak ada skill yang bisa ditambah.</span>'}
      </div>
      <button onclick="this.parentElement.remove();document.querySelectorAll('[data-nodeid]').forEach(el=>el.style.outline='')"
        style="padding:5px 14px;border-radius:7px;cursor:pointer;font-size:11px;
          background:rgba(195,157,255,0.12);border:1px solid rgba(195,157,255,0.3);color:#c39dff">Tutup</button>`;
    document.body.appendChild(popup);
  };
}

function renderSettingsPage() {
  const volumeSlider = dom("volumeSlider");
  const volumeLabel = dom("volumeLabel");
  const diffSelect = dom("difficultySelect");
  const resetBtn = dom("resetProfileBtn");
  const status = dom("settingsStatus");
  if (volumeSlider) {
    volumeSlider.value = state.settings.volume ?? 0.7;
    if (volumeLabel) volumeLabel.textContent = `${Math.round((state.settings.volume ?? 0.7) * 100)}%`;
    volumeSlider.oninput = () => {
      const val = parseFloat(volumeSlider.value);
      state.settings.volume = val;
      if (_masterGain) _masterGain.gain.value = val;
      if (volumeLabel) volumeLabel.textContent = `${Math.round(val * 100)}%`;
      saveAll();
    };
  }
  if (diffSelect) diffSelect.value = state.settings.difficulty;
  if (diffSelect)
    diffSelect.onchange = () => {
      state.settings.difficulty = diffSelect.value;
      saveAll();
      if (status) status.textContent = "Difficulty updated.";
    };
  if (resetBtn)
    resetBtn.onclick = () => {
      if (!confirm("Reset this account and all progress?")) return;
      delete state.profiles[profile.name];
      profile = defaultProfile(profile.name);
      saveAll();
      renderCommon();
      if (status) status.textContent = "Account reset.";
    };

  // Keybind editor
  const keybindTable = dom("keybindTable");
  if (keybindTable) {
    const ks = state.settings.keys || {};
    const ACTIONS = [
      { key:"up",      label:"Move Up",    def:"w" },
      { key:"down",    label:"Move Down",  def:"s" },
      { key:"left",    label:"Move Left",  def:"a" },
      { key:"right",   label:"Move Right", def:"d" },
      { key:"reload",  label:"Reload",     def:"r" },
      { key:"pause",   label:"Pause",      def:"p" },
      { key:"skill_q", label:"Skill Q",    def:"q" },
      { key:"skill_e", label:"Skill E",    def:"e" },
    ];
    keybindTable.innerHTML = ACTIONS.map(a => {
      const cur = (ks[a.key] || a.def).toUpperCase();
      return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
        <span style="width:100px;font-size:13px">${a.label}</span>
        <span id="kb_${a.key}" style="display:inline-block;width:52px;text-align:center;padding:2px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:rgba(255,255,255,0.05);color:var(--text);font-weight:bold;font-size:13px">${cur === " " ? "SPACE" : cur}</span>
        <button id="rebind_${a.key}" data-action="${a.key}" style="padding:4px 12px;font-size:11px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:var(--muted);cursor:pointer;font-weight:normal">Rebind</button>
      </div>`;
    }).join("");
    keybindTable.querySelectorAll("[id^=rebind_]").forEach(btn => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        btn.textContent = "Press key…";
        btn.style.color = "var(--gold)";
        const onKey = (e) => {
          e.preventDefault();
          if (e.key === "Escape") { btn.textContent = "Rebind"; btn.style.color = ""; window.removeEventListener("keydown", onKey); return; }
          if (!state.settings.keys) state.settings.keys = {};
          state.settings.keys[action] = e.key.toLowerCase();
          saveAll();
          btn.textContent = "Rebind";
          btn.style.color = "";
          const kbEl = document.getElementById(`kb_${action}`);
          if (kbEl) kbEl.textContent = e.key === " " ? "SPACE" : e.key.toUpperCase();
          window.removeEventListener("keydown", onKey);
        };
        window.addEventListener("keydown", onKey);
      });
    });
  }
}

function createGame() {
  const canvas = dom("gameCanvas");
  const ctx = canvas.getContext("2d");
  // Polyfill roundRect for older browsers
  if (!ctx.roundRect) {
    ctx.roundRect = function(x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      this.beginPath();
      this.moveTo(x + rad, y);
      this.lineTo(x + w - rad, y); this.arcTo(x + w, y, x + w, y + rad, rad);
      this.lineTo(x + w, y + h - rad); this.arcTo(x + w, y + h, x + w - rad, y + h, rad);
      this.lineTo(x + rad, y + h); this.arcTo(x, y + h, x, y + h - rad, rad);
      this.lineTo(x, y + rad); this.arcTo(x, y, x + rad, y, rad);
      this.closePath();
    };
  }
  const hud = {
    hp: dom("hp"),
    wave: dom("wave"),
    score: dom("score"),
    runCoins: dom("runCoins"),
    weaponName: dom("weaponName"),
    armorName: dom("armorName"),
    enemyCount: dom("enemyCount"),
    status: dom("gameStatus"),
  };
  const sideStatus = dom("gameStatusSide");
  const buttons = {
    start: dom("startRunBtn"),
    restart: dom("restartRunBtn"),
    pause: dom("pauseBtn"),
  };
  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false, justPressed: false };
  let W = 1000,
    H = 700;
  let cols = 24,
    rows = 16,
    cellW = 40,
    cellH = 44;
  let obstacles = new Set();
  let game = null;
  let audioCtx = null;

  const playTone = (freq, time = 0.06, type = "sine", volume = 0.05) => {
    if (!state.settings.sound) return;
    if (!audioCtx)
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + time);
    osc.stop(audioCtx.currentTime + time + 0.02);
  };

  function fit() {
    W = window.innerWidth;
    H = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(16, Math.floor(W / 42));
    rows = Math.max(10, Math.floor(H / 42));
    cellW = W / cols;
    cellH = H / rows;
  }

  const cellKey = (x, y) => `${x},${y}`;
  const blocked = (x, y) =>
    x < 0 || y < 0 || x >= cols || y >= rows || obstacles.has(cellKey(x, y));
  const clampCell = (x, y) => ({
    x: Math.max(0, Math.min(cols - 1, x)),
    y: Math.max(0, Math.min(rows - 1, y)),
  });
  const centerOf = (cell) => ({
    x: cell.x * cellW + cellW / 2,
    y: cell.y * cellH + cellH / 2,
  });
  const cellOf = (x, y) =>
    clampCell(Math.floor(x / cellW), Math.floor(y / cellH));

  function aStar(start, goal) {
    const openHeap = new MinHeap();
    const came = new Map();
    const g = new Map();
    
    const getKey = (x, y) => (y << 16) | x; 
    
    const h = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);
    
    const startKey = getKey(start.x, start.y);
    g.set(startKey, 0);
    
    openHeap.push({ 
      x: start.x, 
      y: start.y, 
      f: h(start.x, start.y, goal.x, goal.y) 
    });

    const dirsX = [1, -1, 0, 0];
    const dirsY = [0, 0, 1, -1];

    while (openHeap.length > 0) {
      const cur = openHeap.pop();
      
      if (cur.x === goal.x && cur.y === goal.y) {
        const path = [];
        let currKey = getKey(cur.x, cur.y);
        let pathNode = { x: cur.x, y: cur.y };
        
        while (came.has(currKey)) {
          path.push(pathNode);
          const parentCoord = came.get(currKey);
          currKey = getKey(parentCoord.x, parentCoord.y);
          pathNode = { x: parentCoord.x, y: parentCoord.y };
        }
        path.push({ x: start.x, y: start.y });
        return path.reverse();
      }

      const curKey = getKey(cur.x, cur.y);
      const curG = g.get(curKey);

      for (let i = 0; i < 4; i++) {
        const nx = cur.x + dirsX[i];
        const ny = cur.y + dirsY[i];

        if (blocked(nx, ny)) continue;

        const nKey = getKey(nx, ny);
        const tentativeG = curG + 1;

        if (!g.has(nKey) || tentativeG < g.get(nKey)) {
          came.set(nKey, { x: cur.x, y: cur.y });
          g.set(nKey, tentativeG);
          
          const fScore = tentativeG + h(nx, ny, goal.x, goal.y);
          
          openHeap.push({ x: nx, y: ny, f: fScore });
        }
      }
    }
    
    return null; // Jalur tidak ditemukan
  }

  // Dijkstra Flow Field — Single-Source Shortest Path dari posisi player
  // Kompleksitas: O(V log V) sekali, vs O(k × A*) untuk k musuh individual
  // Mengisi seluruh grid dengan arah "flow" menuju player.
  // flowField.get((row<<16)|col) = {nextCol, nextRow} → cell berikutnya menuju player
  function computeFlowField(playerCol, playerRow) {
    const heap = new MinHeap();
    const dist = new Map();
    const came = new Map(); // came[key] = {x: col, y: row} satu langkah menuju player

    const startKey = (playerRow << 16) | playerCol;
    dist.set(startKey, 0);
    heap.push({ x: playerCol, y: playerRow, f: 0 });

    const dirsX = [1, -1, 0, 0];
    const dirsY = [0, 0, 1, -1];

    while (heap.length > 0) {
      const cur = heap.pop();
      const curKey = (cur.y << 16) | cur.x;
      const curDist = dist.get(curKey);

      for (let i = 0; i < 4; i++) {
        const nx = cur.x + dirsX[i];
        const ny = cur.y + dirsY[i];
        if (blocked(nx, ny)) continue;

        const nKey = (ny << 16) | nx;
        const newDist = curDist + 1;
        if (!dist.has(nKey) || newDist < dist.get(nKey)) {
          dist.set(nKey, newDist);
          // Dari (nx,ny), langkah menuju player = balik ke (cur.x, cur.y)
          came.set(nKey, { x: cur.x, y: cur.y });
          heap.push({ x: nx, y: ny, f: newDist });
        }
      }
    }
    return came; // came adalah flowField
  }

  function generateArena() {
    const difficulty = DIFFICULTY[state.settings.difficulty] || DIFFICULTY.relaxed;
    obstacles = new Set();

    // Kruskal's MST: build a spanning tree of grid cells, open corridor = MST edges
    const parent = new Array(cols * rows);
    const rank   = new Array(cols * rows).fill(0);
    for (let i = 0; i < parent.length; i++) parent[i] = i;
    const find = (n) => { while (parent[n] !== n) { parent[n] = parent[parent[n]]; n = parent[n]; } return n; };
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra === rb) return false;
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[ra] > rank[rb]) parent[rb] = ra;
      else { parent[rb] = ra; rank[ra]++; }
      return true;
    };
    const idx = (x, y) => y * cols + x;

    // Collect all edges and shuffle
    const edges = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (x + 1 < cols) edges.push([idx(x, y), idx(x + 1, y), x, y, x + 1, y]);
        if (y + 1 < rows) edges.push([idx(x, y), idx(x, y + 1), x, y, x, y + 1]);
      }
    }
    for (let i = edges.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [edges[i], edges[j]] = [edges[j], edges[i]];
    }

    // MST open set — these cells are on open corridors
    const openCells = new Set();
    for (const [a, b, x1, y1, x2, y2] of edges) {
      if (union(a, b)) {
        openCells.add(cellKey(x1, y1));
        openCells.add(cellKey(x2, y2));
      }
    }

    // Mark cells NOT in MST as potential obstacles, but keep density matching difficulty
    const targetObs = difficulty.obstacleCount + Math.floor(Math.random() * 4);
    const safe = new Set();
    // Safe zone: player spawn (top-left 2×2) and all edges (enemy spawns)
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) safe.add(cellKey(x, y));
    for (let x = 0; x < cols; x++) { safe.add(cellKey(x, 0)); safe.add(cellKey(x, rows - 1)); }
    for (let y = 0; y < rows; y++) { safe.add(cellKey(0, y)); safe.add(cellKey(cols - 1, y)); }

    const candidates = [];
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++)
        if (!openCells.has(cellKey(x, y)) && !safe.has(cellKey(x, y)))
          candidates.push(cellKey(x, y));
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    for (const k of candidates) {
      if (obstacles.size >= targetObs) break;
      obstacles.add(k);
      if (!aStar({ x: 0, y: 0 }, { x: cols - 1, y: rows - 1 })) obstacles.delete(k);
    }
  }

  function flash(text) {
    if (hud.status) hud.status.textContent = text;
    if (sideStatus) sideStatus.textContent = text;
  }

  function resetGame(startPaused = false) {
    const load = loadout();
    game = {
      running: true,
      paused: startPaused,
      initialPause: startPaused,
      wave: 1,
      score: 0,
      runCoins: 0,
      deathFade: 0,
      waveAnnounce: null,
      overlayButtons: [],
      railgunBeam: null,
      flowField: null,
      flowFieldTimer: 0,
      enemyQt: null,
      player: {
        x: cellW * 1.5,
        y: cellH * 1.5,
        r: 14,
        hp: load.maxHp,
        maxHp: load.maxHp,
        speed: load.speed,
        shield: true,
        personalShield: 0,
        cloakTimer: 0,
        barrierTimer: 0,
        dualFireTimer: 0,
        ghostTimer: 0,
        cooldown: 0,
        ammo: Math.round(load.weapon.clipSize * (load.clipMul || 1)),
        reloading: false,
        reloadTimer: 0,
        dashCharges: load.dashCharges || 0,
        dashVx: 0,
        dashVy: 0,
        dashFrames: 0,
        graceTimer: 240,
      },
      load,
      bullets: [],
      missiles: [],
      grenades: [],
      mines: [],
      enemies: [],
      particles: [],
      coins: [],
      enemyBullets: [],
      spawnDelay: DIFFICULTY[state.settings.difficulty].spawnGap,
      cooldowns: {},
      message: "Run started!",
    };
    generateArena();
    spawnWave();
    updateHud();
    flash(game.message);
  }

  function updateHud() {
    if (!game) return;
    if (hud.hp) hud.hp.textContent = Math.max(0, Math.floor(game.player.hp));
    if (hud.wave) hud.wave.textContent = game.wave;
    if (hud.score) hud.score.textContent = game.score;
    if (hud.runCoins) hud.runCoins.textContent = game.runCoins;
    if (hud.weaponName) hud.weaponName.textContent = game.load.weapon.name;
    if (hud.armorName) hud.armorName.textContent = game.load.armor.name;
    if (hud.enemyCount) hud.enemyCount.textContent = game.enemies.length;
    renderCommon();
  }

  function spawnEnemy() {
    const diff = DIFFICULTY[state.settings.difficulty] || DIFFICULTY.relaxed;
    const edge = Math.floor(Math.random() * 4);
    const cell =
      edge === 0
        ? { x: 0, y: Math.floor(Math.random() * rows) }
        : edge === 1
          ? { x: cols - 1, y: Math.floor(Math.random() * rows) }
          : edge === 2
            ? { x: Math.floor(Math.random() * cols), y: 0 }
            : { x: Math.floor(Math.random() * cols), y: rows - 1 };
    const pos = centerOf(cell);
    const scale = diff.enemyScale;
    const wave = game.wave;
    const roll = Math.random();
    // Wave-scaled spawn table: later waves bring harder enemies
    const snipThresh    = Math.min(0.10, 0.03 + wave * 0.007);
    const tankThresh    = snipThresh  + Math.min(0.07, 0.01 + wave * 0.004);
    const sprintThresh  = tankThresh  + Math.min(0.09, 0.02 + wave * 0.005);
    const chargeThresh  = sprintThresh + 0.13;
    const shieldThresh  = chargeThresh + Math.min(0.08, wave >= 4 ? 0.02 + (wave - 4) * 0.008 : 0);
    const healThresh    = shieldThresh + Math.min(0.06, wave >= 6 ? 0.01 + (wave - 6) * 0.005 : 0);
    const shootThresh   = healThresh  + Math.min(0.20, 0.10 + wave * 0.01);
    let type;
    if      (roll < snipThresh)   type = "sniper";
    else if (roll < tankThresh)   type = "tank";
    else if (roll < sprintThresh) type = "sprinter";
    else if (roll < chargeThresh) type = "charger";
    else if (roll < shieldThresh) type = "shielder";
    else if (roll < healThresh)   type = "healer";
    else if (roll < shootThresh)  type = "shooter";
    else                          type = "drone";

    const BASE = {
      drone:    { r: 13, hp: 14,  speed: 0.75,  armor: 0,   shield: 0  },
      shooter:  { r: 13, hp: 14,  speed: 0.58,  armor: 0,   shield: 0  },
      charger:  { r: 16, hp: 24,  speed: 0.95,  armor: 0,   shield: 0  },
      sniper:   { r: 11, hp: 10,  speed: 0.30,  armor: 0,   shield: 0  },
      tank:     { r: 18, hp: 50,  speed: 0.45,  armor: 0.5, shield: 30 },
      sprinter: { r: 11, hp: 12,  speed: 1.40,  armor: 0,   shield: 0  },
      shielder: { r: 15, hp: 30,  speed: 0.60,  armor: 0,   shield: 40 },
      healer:   { r: 13, hp: 25,  speed: 0.50,  armor: 0,   shield: 0  },
    };
    const b = BASE[type];
    game.enemies.push({
      x: pos.x,
      y: pos.y,
      r: b.r,
      hp: Math.round(b.hp * scale),
      maxHp: Math.round(b.hp * scale),
      shield: Math.round(b.shield * scale),
      maxShield: Math.round(b.shield * scale),
      type,
      speed: b.speed * scale,
      armor: b.armor,
      shootTimer: 40 + Math.floor(Math.random() * 40),
      healTimer: 0,
      stunTimer: 0,
      repath: 0,
      path: null,
      targetKey: "",
      ang: 0,
      zigzag: 0,
    });
    const spawned = game.enemies[game.enemies.length - 1];
    const pCell = cellOf(game.player.x, game.player.y);
    spawned.path = aStar(cellOf(pos.x, pos.y), pCell);
    spawned.targetKey = cellKey(pCell.x, pCell.y);
    spawned.repath = 18;
  }

  function spawnWave() {
    const base = 2 + Math.min(5, Math.floor(game.wave / 2));
    const amount = base + Math.floor(Math.random() * 3);
    for (let i = 0; i < amount; i++) spawnEnemy();

    const w = game.wave;
    const tier = w >= 25 ? 3 : w >= 15 ? 2 : w >= 5 ? 1 : 0;
    const bossChance = tier >= 2 ? 1 : tier === 1 ? 0.25 + (w - 5) * 0.15 : 0;

    const spawnBoss = (bossType) => {
      const HP_BASE = { boss_spinner: 140, boss_chaser: 120, boss_bomber: 130, boss_laser: 180, boss_shield: 160, boss_twins: 100, boss_swarm: 120, boss_titan: 250, boss_queen: 220 };
      const hp = (HP_BASE[bossType] || 140) + w * 20;
      const bShield = tier >= 3 ? 120 : tier >= 2 ? 60 : 0;
      game.enemies.push({
        x: W / 2 + (Math.random() - 0.5) * 60,
        y: -80,
        r: bossType === "boss_titan" ? 48 : bossType === "boss_swarm" || bossType === "boss_twins" || bossType === "boss_queen" ? 28 : 34,
        hp, maxHp: hp,
        shield: bShield, maxShield: bShield,
        type: "boss", bossType,
        speed: bossType === "boss_chaser" ? 0.65 : bossType === "boss_titan" ? 0.28 : bossType === "boss_queen" ? 0.30 : 0.42,
        armor: tier >= 3 ? 0.2 : 0,
        shootTimer: 35,
        laserAngle: 0,
        chargeTimer: 180,
        chargeFrames: 0,
        bombTimer: 90,
        queenSpawnTimer: 50,
        healTimer: 0,
        stunTimer: 0,
        repath: 0, path: null, targetKey: "",
        ang: Math.PI / 2, zigzag: 0,
      });
    };

    let hasBoss = false;
    if (Math.random() < bossChance) {
      hasBoss = true;
      if (tier >= 3) {
        spawnBoss("boss_titan");
        if (w >= 30) spawnBoss("boss_swarm");
      } else if (tier >= 2) {
        const t2 = ["boss_laser", "boss_shield", "boss_twins", "boss_queen"];
        spawnBoss(t2[Math.floor(Math.random() * t2.length)]);
        if (w >= 20) {
          const t1 = ["boss_spinner", "boss_chaser", "boss_bomber"];
          spawnBoss(t1[Math.floor(Math.random() * t1.length)]);
        }
      } else {
        const t1 = ["boss_spinner", "boss_chaser", "boss_bomber"];
        spawnBoss(t1[Math.floor(Math.random() * t1.length)]);
      }
    }

    if (hasBoss) {
      game.waveAnnounce = { text: `⚠ BOSS APPROACHING — WAVE ${w}`, timer: 180, boss: true, tier };
    } else {
      game.waveAnnounce = { text: `WAVE ${w}`, timer: 90, boss: false };
    }
  }

  function addProgress(points, coinBonus = 0, xpGain = 0) {
    const bonuses = loadout();
    game.score += points;
    const addCoins = Math.max(
      1,
      Math.floor((points / 5 + coinBonus) * bonuses.coinBoost),
    );
    game.runCoins += addCoins;
    profile.coins += addCoins;
    profile.totalScore += points;
    profile.bestScore = Math.max(profile.bestScore, game.score);
    profile.bestWave = Math.max(profile.bestWave, game.wave);
    if (xpGain > 0) {
      const leveled = gainXp(xpGain);
      if (leveled) {
        game.waveAnnounce = { text: `LEVEL UP!  Lv.${profile.level}  (+${profile.level % 5 === 0 ? 2 : 1} SP)`, timer: 120, boss: false };
      }
    }
    unlockSkills();
    saveAll();
    renderCommon();
  }

  function play(freq, time = 0.06, type = "sine", volume = 0.05) {
    const vol = state.settings.volume ?? 0.7;
    if (vol <= 0) return;
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      _masterGain = audioCtx.createGain();
      _masterGain.gain.value = vol;
      _masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(_masterGain);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + time);
    osc.stop(audioCtx.currentTime + time + 0.02);
  }

  function fireWeapon() {
    const p = game.player;
    const load = game.load;
    const ang = Math.atan2(mouse.y - p.y, mouse.x - p.x);
    const pushBullet = (offset = 0, speed = 8, damage = load.weapon.damage, extraPierce = 0) => {
      const a = ang + offset;
      const life = load.weapon.kind === "plasma" ? 110 : load.weapon.kind === "sniper" ? 100 : 80;
      game.bullets.push({
        x: p.x + Math.cos(a) * p.r,
        y: p.y + Math.sin(a) * p.r,
        dx: Math.cos(a) * speed,
        dy: Math.sin(a) * speed,
        r: load.weapon.kind === "sniper" ? 3 : 4,
        life,
        startLife: life,
        damage,
        kind: load.weapon.kind,
        pierce: load.weapon.kind === "sniper" ? 1 + (load.railPierceBonus || 0) + extraPierce : 0,
        splash: load.weapon.kind === "plasma" ? Math.round(56 * (load.splashMul || 1)) : 0,
        trail: (load.weapon.kind === "single" || load.weapon.kind === "burst" || load.weapon.kind === "sniper") ? [] : null,
      });
    };
    if (load.weapon.kind === "scatter") {
      [-0.22, 0, 0.22].forEach((offset) => pushBullet(offset, 7.5, load.weapon.damage));
      play(330, 0.04, "square", 0.03);
    } else if (load.weapon.kind === "burst") {
      pushBullet(-0.05, 9, load.weapon.damage);
      pushBullet(0, 9.2, load.weapon.damage);
      pushBullet(0.05, 9, load.weapon.damage);
      play(380, 0.04, "square", 0.03);
    } else if (load.weapon.kind === "seeker") {
      const target = nearestEnemy();
      if (target)
        game.missiles.push({
          x: p.x, y: p.y,
          dx: Math.cos(ang) * 4.6, dy: Math.sin(ang) * 4.6,
          r: 5, life: 200, target,
          turn: 0.12 * load.homing,
          damage: load.weapon.damage,
          splash: Math.round(50 * (load.splashMul || 1)),
          trail: [],
        });
      else pushBullet(0, 8, load.weapon.damage);
      play(560, 0.05, "triangle", 0.04);
    } else if (load.weapon.kind === "railgun") {
      // Instant beam — damage all enemies along the ray
      const dmg = load.weapon.damage + (load.railBonus || 0);
      game.railgunBeam = { x1: p.x, y1: p.y, ang, life: 10 };
      for (const enemy of game.enemies) {
        const ex = enemy.x - p.x, ey = enemy.y - p.y;
        const proj = ex * Math.cos(ang) + ey * Math.sin(ang);
        const perp = Math.abs(-ex * Math.sin(ang) + ey * Math.cos(ang));
        if (proj > 0 && perp < enemy.r + 8) {
          const reduced = Math.max(1, Math.floor(dmg * (1 - (enemy.armor || 0))));
          if ((enemy.shield || 0) > 0) { enemy.shield -= reduced; if (enemy.shield < 0) { enemy.hp += enemy.shield; enemy.shield = 0; } }
          else enemy.hp -= reduced;
        }
      }
      play(180, 0.15, "sawtooth", 0.08);
    } else if (load.weapon.kind === "sniper") {
      pushBullet(0, 16, load.weapon.damage + (load.railBonus || 0));
      play(680, 0.05, "triangle", 0.05);
    } else if (load.weapon.kind === "plasma") {
      pushBullet(0, 7.4, load.weapon.damage);
      play(220, 0.06, "sawtooth", 0.04);
    } else if (load.weapon.kind === "auto") {
      p.autoSpreadAcc = (p.autoSpreadAcc || 0) + 0.04;
      const spread = (Math.random() - 0.5) * p.autoSpreadAcc * 0.15;
      pushBullet(spread, 8.5, load.weapon.damage);
      play(380, 0.025, "square", 0.025);
    } else if (load.weapon.kind === "machinegun") {
      const spread = (Math.random() - 0.5) * 0.65;
      pushBullet(spread, 10, load.weapon.damage);
      play(420, 0.018, "square", 0.02);
    } else if (load.weapon.kind === "grenade") {
      game.grenades.push({
        x: p.x + Math.cos(ang) * p.r, y: p.y + Math.sin(ang) * p.r,
        dx: Math.cos(ang) * 9.5, dy: Math.sin(ang) * 9.5,
        r: 6, life: 220, damage: load.weapon.damage, bounces: 3,
        splash: Math.round(96 * (load.splashMul || 1)),
      });
      play(180, 0.06, "sawtooth", 0.04);
    } else if (load.weapon.kind === "mine") {
      game.mines.push({
        x: p.x + Math.cos(ang) * (p.r + 12),
        y: p.y + Math.sin(ang) * (p.r + 12),
        timer: 180, armed: false, countdown: 3,
        damage: load.weapon.damage,
        radius: Math.round(90 * (load.splashMul || 1)),
        fromEnemy: false,
      });
      play(180, 0.06, "sawtooth", 0.04);
    } else {
      pushBullet(0, 8.2, load.weapon.damage);
      play(300, 0.04, "triangle", 0.03);
    }
  }

  function useActiveSkill(skillId) {
    if (!skillId || !profile.unlockedSkills[skillId]) return;
    const cd = SKILL_CD[skillId] || 600;
    if ((game.cooldowns[skillId] || 0) > 0) return;
    game.cooldowns[skillId] = cd;
    const p = game.player;
    const sk = profile.unlockedSkills;
    if (skillId === "dash_i" || skillId === "dash_ii") {
      if (p.dashCharges > 0) {
        const dashAng = Math.atan2(
          (keys.has("s") || keys.has("arrowdown")) ? 1 : (keys.has("w") || keys.has("arrowup")) ? -1 : 0,
          (keys.has("d") || keys.has("arrowright")) ? 1 : (keys.has("a") || keys.has("arrowleft")) ? -1 : 0
        ) || p.ang;
        p.dashVx = Math.cos(dashAng) * 14;
        p.dashVy = Math.sin(dashAng) * 14;
        p.dashFrames = 10;
        p.dashCharges--;
        if (p.dashCharges <= 0) game.cooldowns[skillId] = Math.round(cd * (game.load.dashCdMul || 1));
        else game.cooldowns[skillId] = 0; // don't start cd until charges exhausted
        play(560, 0.05, "triangle", 0.04);
      }
    } else if (skillId === "shieldburst") {
      p.personalShield = 40;
      play(440, 0.08, "sine", 0.05);
    } else if (skillId === "barrier") {
      p.barrierTimer = 360;
      play(330, 0.1, "sine", 0.06);
    } else if (skillId === "medkit") {
      p.hp = Math.min(p.maxHp, p.hp + 30);
      play(880, 0.06, "sine", 0.05);
    } else if (skillId === "cloak") {
      p.cloakTimer = 180;
      play(660, 0.08, "triangle", 0.04);
    } else if (skillId === "ghost") {
      p.ghostTimer = 360;
      play(440, 0.1, "triangle", 0.05);
    } else if (skillId === "dualfire") {
      p.dualFireTimer = 300;
      play(500, 0.06, "square", 0.04);
    } else if (skillId === "grenademaster") {
      const ga = Math.atan2(mouse.y - p.y, mouse.x - p.x);
      game.grenades.push({ x: p.x + Math.cos(ga) * p.r, y: p.y + Math.sin(ga) * p.r, dx: Math.cos(ga) * 9.5, dy: Math.sin(ga) * 9.5, r: 6, life: 220, damage: 20, bounces: 3, splash: Math.round(96 * (sk.splash ? 1.4 : 1)) });
      play(180, 0.06, "sawtooth", 0.04);
    } else if (skillId === "bombout") {
      const ga = Math.atan2(mouse.y - p.y, mouse.x - p.x);
      const stunDur = sk.stunamp ? Math.round(180 * 1.5) : 180;
      const splashR = (sk.splash ? 1.4 : 1) * 120;
      for (const e of game.enemies) {
        if (Math.hypot(e.x - mouse.x, e.y - mouse.y) < splashR) {
          e.stunTimer = stunDur;
        }
      }
      for (let j = 0; j < 16; j++) game.particles.push({ x: mouse.x, y: mouse.y, vx: Math.cos(j) * 3, vy: Math.sin(j) * 3, life: 30, col: "#fffde8" });
      play(120, 0.1, "sawtooth", 0.06);
    } else if (skillId === "warhead") {
      const splashR = (sk.splash ? 1.4 : 1) * 80;
      explode(mouse.x, mouse.y, splashR, 80, 1);
      for (let j = 0; j < 24; j++) game.particles.push({ x: mouse.x, y: mouse.y, vx: Math.cos(j) * 4, vy: Math.sin(j) * 4, life: 40, col: "#ffd36d" });
      play(80, 0.15, "sawtooth", 0.08);
    }
  }

  function nearestEnemy() {
    let chosen = null;
    let best = Infinity;
    for (const enemy of game.enemies) {
      const d = Math.hypot(enemy.x - game.player.x, enemy.y - game.player.y);
      if (d < best) {
        best = d;
        chosen = enemy;
      }
    }
    return chosen;
  }

  function explode(x, y, radius, damage, source = 1) {
    for (const enemy of game.enemies) {
      const d = Math.hypot(enemy.x - x, enemy.y - y);
      if (d < radius) {
        const dmg = Math.max(1, Math.floor(damage * (1 - d / radius)));
        if ((enemy.shield || 0) > 0) {
          enemy.shield -= dmg;
          if (enemy.shield < 0) { enemy.hp += enemy.shield; enemy.shield = 0; }
        } else {
          enemy.hp -= dmg;
        }
      }
    }
    for (let i = 0; i < 14; i++) {
      game.particles.push({
        x,
        y,
        vx: Math.cos(i) * 2.2,
        vy: Math.sin(i) * 2.2,
        life: 20,
        col: source === 1 ? "#ffd36d" : "#ff6b7d",
      });
    }
  }

  function collectCoin(value, x, y) {
    game.coins.push({ x, y, value, life: 350 });
  }

  function damagePlayer(amount) {
    const p = game.player;
    if ((p.graceTimer || 0) > 0) return;  // spawn grace period
    if ((p.barrierTimer || 0) > 0) return; // invulnerable
    if ((p.ghostTimer || 0) > 0) return;   // fully invisible = no collision
    const actual = Math.max(1, amount * (1 - game.load.damageReduction));
    if (p.shield) {
      p.shield = false;
      play(160, 0.04, "square", 0.04);
      return;
    }
    if ((p.personalShield || 0) > 0) {
      p.personalShield -= actual;
      if (p.personalShield < 0) { p.hp += p.personalShield; p.personalShield = 0; }
      play(160, 0.04, "square", 0.04);
      return;
    }
    p.hp -= actual;
    play(120, 0.04, "square", 0.04);
  }

  function startReload() {
    const p = game.player;
    const fullClip = Math.round(game.load.weapon.clipSize * (game.load.clipMul || 1));
    if (p.reloading || p.ammo >= fullClip) return;
    p.reloading = true;
    p.reloadTimer = Math.round(game.load.weapon.reloadTime * (game.load.reloadMul || 1));
    play(200, 0.08, "sine", 0.03);
  }

  function updatePlayer() {
    const p = game.player;

    // Tick grace and active skill timers
    if ((p.graceTimer || 0) > 0) p.graceTimer--;
    if (p.cloakTimer > 0) p.cloakTimer--;
    if (p.ghostTimer > 0) p.ghostTimer--;
    if (p.barrierTimer > 0) p.barrierTimer--;
    if (p.dualFireTimer > 0) p.dualFireTimer--;

    // Tick cooldowns
    for (const id of Object.keys(game.cooldowns)) {
      if (game.cooldowns[id] > 0) game.cooldowns[id]--;
    }

    // Replenish dash charges when cooldown finishes
    const dashSkill = profile.unlockedSkills && profile.unlockedSkills.dash_ii ? "dash_ii" : "dash_i";
    if ((game.cooldowns[dashSkill] || 0) === 1) p.dashCharges = game.load.dashCharges || 0; // refill as cd expires

    // Barrier gives speed boost
    const speedMul = p.barrierTimer > 0 ? 1.3 : 1;

    const ks = state.settings.keys || {};
    let mx = 0;
    let my = 0;
    if (keys.has(ks.up || "w") || keys.has("arrowup")) my -= 1;
    if (keys.has(ks.down || "s") || keys.has("arrowdown")) my += 1;
    if (keys.has(ks.left || "a") || keys.has("arrowleft")) mx -= 1;
    if (keys.has(ks.right || "d") || keys.has("arrowright")) mx += 1;
    const len = Math.hypot(mx, my);
    if (len > 0) {
      mx = (mx / len) * p.speed * speedMul;
      my = (my / len) * p.speed * speedMul;
      const nx = Math.max(p.r, Math.min(W - p.r, p.x + mx));
      const ny = Math.max(p.r, Math.min(H - p.r, p.y + my));
      if (!blocked(cellOf(nx, ny).x, cellOf(nx, ny).y)) {
        p.x = nx;
        p.y = ny;
      }
    }

    // Dash impulse
    if (p.dashFrames > 0) {
      p.x = Math.max(p.r, Math.min(W - p.r, p.x + p.dashVx));
      p.y = Math.max(p.r, Math.min(H - p.r, p.y + p.dashVy));
      p.dashVx *= 0.8;
      p.dashVy *= 0.8;
      p.dashFrames--;
    }

    p.ang = Math.atan2(mouse.y - p.y, mouse.x - p.x);
    p.cooldown = Math.max(0, p.cooldown - 1);

    if (p.reloading) {
      p.reloadTimer--;
      if (p.reloadTimer <= 0) {
        p.ammo = Math.round(game.load.weapon.clipSize * (game.load.clipMul || 1));
        p.reloading = false;
        play(440, 0.06, "triangle", 0.04);
      }
    } else if (p.cooldown <= 0 && game.running && !game.paused) {
      const wkind = game.load.weapon.kind;
      const autoFire = wkind === "auto" || wkind === "machinegun";
      if (autoFire ? mouse.down : mouse.justPressed) {
        if (p.ammo > 0) {
          fireWeapon();
          if ((p.dualFireTimer || 0) > 0) fireWeapon(); // dual fire: two shots per trigger
          p.ammo--;
          p.cooldown = game.load.cooldown;
          if (p.ammo <= 0) startReload();
        } else {
          startReload();
        }
      }
    }
    if (!mouse.down) p.autoSpreadAcc = 0;
  }

  function boidsDelta(enemy) {
    const drones = game.enemies.filter(
      (e) => e !== enemy && e.type === "drone" &&
        Math.hypot(e.x - enemy.x, e.y - enemy.y) < 80,
    );
    if (drones.length < 3) return null;
    let cx = 0, cy = 0, sx = 0, sy = 0, ax = 0, ay = 0;
    for (const d of drones) {
      cx += d.x; cy += d.y;
      const sep = Math.hypot(d.x - enemy.x, d.y - enemy.y) || 1;
      sx -= (d.x - enemy.x) / sep; sy -= (d.y - enemy.y) / sep;
      ax += d.ang !== undefined ? Math.cos(d.ang) : 0;
      ay += d.ang !== undefined ? Math.sin(d.ang) : 0;
    }
    cx /= drones.length; cy /= drones.length;
    const cohA = Math.atan2(cy - enemy.y, cx - enemy.x);
    const sepA = Math.atan2(sy, sx);
    const aliA = Math.atan2(ay, ax);
    const blendA = cohA * 0.5 + sepA * 0.3 + aliA * 0.2;
    return { dx: Math.cos(blendA) * enemy.speed * 0.8, dy: Math.sin(blendA) * enemy.speed * 0.8 };
  }

  function updateEnemies() {
    const startCell = cellOf(game.player.x, game.player.y);
    for (let i = game.enemies.length - 1; i >= 0; i--) {
      const enemy = game.enemies[i];

      // Stun: skip all movement and shooting
      if (enemy.stunTimer > 0) { enemy.stunTimer--; continue; }

      const enemyCell = cellOf(enemy.x, enemy.y);

      // Healer: seek most-wounded nearby ally and heal
      if (enemy.type === "healer") {
        enemy.healTimer = (enemy.healTimer || 0) + 1;
        if (enemy.healTimer >= 80) {
          enemy.healTimer = 0;
          let wounded = null; let worstRatio = 1;
          for (const e2 of game.enemies) {
            if (e2 === enemy || e2.type === "healer") continue;
            const ratio = e2.hp / (e2.maxHp || 1);
            if (ratio < worstRatio && Math.hypot(e2.x - enemy.x, e2.y - enemy.y) < 80) { worstRatio = ratio; wounded = e2; }
          }
          if (wounded) { wounded.hp = Math.min(wounded.maxHp, wounded.hp + 5); }
        }
      }

      // Boss attack patterns
      if (enemy.type === "boss") {
        enemy.shootTimer--;
        if (enemy.shootTimer <= 0) {
          const bt = enemy.bossType || "boss_spinner";
          if (bt === "boss_spinner") {
            for (let j = 0; j < 8; j++) {
              const a = (Math.PI * 2 * j) / 8 + (enemy.laserAngle || 0);
              game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(a) * 2.4, dy: Math.sin(a) * 2.4, r: 4, life: 170, damage: 8 });
            }
            enemy.laserAngle = ((enemy.laserAngle || 0) + 0.2) % (Math.PI * 2);
            enemy.shootTimer = 60;
          } else if (bt === "boss_laser") {
            const sa = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
            for (let s = 0; s < 5; s++) {
              const off = (s - 2) * 0.06;
              game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(sa + off) * 5, dy: Math.sin(sa + off) * 5, r: 5, life: 130, damage: 10 });
            }
            enemy.shootTimer = 45;
          } else if (bt === "boss_swarm" || bt === "boss_titan") {
            const count = bt === "boss_titan" ? 5 : 3;
            for (let s = 0; s < count; s++) {
              const a = Math.random() * Math.PI * 2;
              game.enemies.push({ x: enemy.x + Math.cos(a) * enemy.r, y: enemy.y + Math.sin(a) * enemy.r, r: 9, hp: 8, maxHp: 8, shield: 0, maxShield: 0, type: "drone", speed: 0.9, armor: 0, shootTimer: 0, healTimer: 0, stunTimer: 0, repath: 0, path: null, targetKey: "", ang: 0, zigzag: 0 });
            }
            if (bt === "boss_titan") {
              const sa = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
              for (let j = 0; j < 12; j++) {
                const a = (Math.PI * 2 * j) / 12 + (enemy.laserAngle || 0);
                game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(a) * 3, dy: Math.sin(a) * 3, r: 5, life: 180, damage: 12 });
              }
              enemy.laserAngle = ((enemy.laserAngle || 0) + 0.15) % (Math.PI * 2);
            }
            enemy.shootTimer = bt === "boss_titan" ? 40 : 50;
          } else if (bt === "boss_chaser") {
            const sa = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
            for (let s = 0; s < 3; s++) {
              const off = (s - 1) * 0.1;
              game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(sa + off) * 4, dy: Math.sin(sa + off) * 4, r: 4, life: 140, damage: 10 });
            }
            enemy.shootTimer = 55;
          } else if (bt === "boss_bomber") {
            game.mines.push({ x: enemy.x, y: enemy.y, timer: 120, armed: false, countdown: 2, fromEnemy: true, damage: 18, radius: 60 });
            enemy.shootTimer = 80;
          } else if (bt === "boss_shield") {
            if (enemy.shield <= 0) {
              const sa = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
              for (let s = 0; s < 7; s++) {
                const off = (s - 3) * 0.08;
                game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(sa + off) * 4.5, dy: Math.sin(sa + off) * 4.5, r: 4, life: 140, damage: 10 });
              }
            }
            enemy.shootTimer = 50;
          } else if (bt === "boss_twins") {
            for (let j = 0; j < 6; j++) {
              const a = (Math.PI * 2 * j) / 6 + (enemy.laserAngle || 0);
              game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(a) * 2.8, dy: Math.sin(a) * 2.8, r: 4, life: 150, damage: 8 });
            }
            enemy.laserAngle = ((enemy.laserAngle || 0) + 0.25) % (Math.PI * 2);
            enemy.shootTimer = 55;
          } else if (bt === "boss_queen") {
            // 12-bullet circular burst
            for (let j = 0; j < 12; j++) {
              const a = (Math.PI * 2 * j) / 12 + (enemy.laserAngle || 0);
              game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(a) * 2.2, dy: Math.sin(a) * 2.2, r: 3, life: 160, damage: 7 });
            }
            enemy.laserAngle = ((enemy.laserAngle || 0) + 0.3) % (Math.PI * 2);
            enemy.shootTimer = 180;
          }
        }

        // boss_chaser: charge toward player every 3 seconds
        if (enemy.bossType === "boss_chaser") {
          enemy.chargeTimer = (enemy.chargeTimer || 180) - 1;
          if (enemy.chargeTimer <= 0) { enemy.chargeFrames = 60; enemy.chargeTimer = 180; }
          if (enemy.chargeFrames > 0) {
            const ca = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
            enemy.x += Math.cos(ca) * 2.5;
            enemy.y += Math.sin(ca) * 2.5;
            enemy.chargeFrames--;
            enemy.x = Math.max(enemy.r, Math.min(W - enemy.r, enemy.x));
            enemy.y = Math.max(enemy.r, Math.min(H - enemy.r, enemy.y));
          }
        }
        // boss_bomber: drop mines periodically
        if (enemy.bossType === "boss_bomber") {
          enemy.bombTimer = (enemy.bombTimer || 90) - 1;
          if (enemy.bombTimer <= 0) {
            game.mines.push({ x: enemy.x, y: enemy.y, timer: 180, armed: false, countdown: 3, fromEnemy: true, damage: 18, radius: 60 });
            enemy.bombTimer = 120;
          }
        }
        // boss_queen: spawn worker drones yang menggunakan Boid flocking (via QuadTree)
        if (enemy.bossType === "boss_queen") {
          enemy.queenSpawnTimer = (enemy.queenSpawnTimer || 50) - 1;
          const workerCount = game.enemies.filter(e => e.type === "queen_worker").length;
          if (enemy.queenSpawnTimer <= 0 && workerCount < 14) {
            const a = Math.random() * Math.PI * 2;
            game.enemies.push({
              x: enemy.x + Math.cos(a) * enemy.r * 1.5,
              y: enemy.y + Math.sin(a) * enemy.r * 1.5,
              r: 9, hp: 8, maxHp: 8, shield: 0, maxShield: 0,
              type: "queen_worker", speed: 0.9, armor: 0,
              shootTimer: 0, healTimer: 0, stunTimer: 0,
              repath: 0, path: null, targetKey: "", ang: 0, zigzag: 0,
              vx: 0, vy: 0,
            });
            enemy.queenSpawnTimer = 50;
          }
        }
      }

      // Shooter & sniper shoot toward player
      if (enemy.type === "shooter" || enemy.type === "sniper") {
        enemy.shootTimer--;
        const shootAng = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
        if (enemy.shootTimer <= 0) {
          const spd = enemy.type === "sniper" ? 5.5 : 3.1;
          const dmg = enemy.type === "sniper" ? 9 : 6;
          const life = enemy.type === "sniper" ? 220 : 150;
          game.enemyBullets.push({ x: enemy.x, y: enemy.y, dx: Math.cos(shootAng) * spd, dy: Math.sin(shootAng) * spd, r: enemy.type === "sniper" ? 4 : 3, life, damage: dmg });
          play(enemy.type === "sniper" ? 600 : 220, 0.04, "square", 0.025);
          enemy.shootTimer = enemy.type === "sniper" ? 70 : 90;
        }
      }

      // Cloak: enemies stop chasing when player is cloaked/ghosting
      const playerCloaked = (game.player.cloakTimer || 0) > 0 || (game.player.ghostTimer || 0) > 0;
      if (playerCloaked && enemy.type !== "boss" && enemy.type !== "queen_worker") continue;

      // Pathfinding: boss dan sniper tetap pakai A* (butuh presisi)
      // Musuh lain pakai Dijkstra Flow Field (lebih efisien, otomatis mengepung)
      const usesFlowField = enemy.type !== "boss" && enemy.type !== "sniper";
      const directAng = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
      let pathAng = directAng;

      if (usesFlowField && game.flowField) {
        const eKey = (enemyCell.y << 16) | enemyCell.x;
        const next = game.flowField.get(eKey);
        if (next) {
          const nextCenter = centerOf({ x: next.x, y: next.y });
          pathAng = Math.atan2(nextCenter.y - enemy.y, nextCenter.x - enemy.x);
        }
      } else {
        // A* untuk boss, sniper, dan queen_worker
        const repathRate = enemy.type === "boss" ? 12 : enemy.type === "charger" ? 10 : enemy.type === "sprinter" ? 8 : 18;
        if (enemy.repath <= 0 || enemy.path === undefined || enemy.targetKey !== cellKey(startCell.x, startCell.y)) {
          enemy.path = aStar(enemyCell, startCell) ?? null;
          enemy.targetKey = cellKey(startCell.x, startCell.y);
          enemy.repath = repathRate;
        }
        enemy.repath--;
        if (enemy.path && enemy.path.length > 1) {
          pathAng = Math.atan2(centerOf(enemy.path[1]).y - enemy.y, centerOf(enemy.path[1]).x - enemy.x);
        }
      }
      let angDiff = pathAng - directAng;
      while (angDiff > Math.PI) angDiff -= Math.PI * 2;
      while (angDiff < -Math.PI) angDiff += Math.PI * 2;
      const blendWeight = Math.abs(angDiff) > 0.8 ? 0.3 : 0.85;
      const ang = directAng + angDiff * (1 - blendWeight);
      enemy.ang = ang;

      if (enemy.type === "drone") {
        const boids = boidsDelta(enemy);
        if (boids) { enemy.x += boids.dx; enemy.y += boids.dy; }
        else { enemy.x += Math.cos(ang) * enemy.speed; enemy.y += Math.sin(ang) * enemy.speed; }
      } else if (enemy.type === "shooter") {
        const dist = Math.hypot(game.player.x - enemy.x, game.player.y - enemy.y);
        if (dist > 220) { enemy.x += Math.cos(ang) * enemy.speed * 0.55; enemy.y += Math.sin(ang) * enemy.speed * 0.55; }
      } else if (enemy.type === "sniper") {
        const dist = Math.hypot(game.player.x - enemy.x, game.player.y - enemy.y);
        if (dist < 350) { enemy.x -= Math.cos(ang) * enemy.speed; enemy.y -= Math.sin(ang) * enemy.speed; }
        else if (dist > 420) { enemy.x += Math.cos(ang) * enemy.speed; enemy.y += Math.sin(ang) * enemy.speed; }
      } else if (enemy.type === "tank") {
        enemy.x += Math.cos(ang) * enemy.speed;
        enemy.y += Math.sin(ang) * enemy.speed;
      } else if (enemy.type === "charger") {
        enemy.x += Math.cos(ang) * enemy.speed * 1.35;
        enemy.y += Math.sin(ang) * enemy.speed * 1.35;
      } else if (enemy.type === "sprinter") {
        enemy.zigzag = (enemy.zigzag || 0) + 0.18;
        const perp = ang + Math.PI / 2;
        enemy.x += Math.cos(ang) * enemy.speed + Math.cos(perp) * Math.sin(enemy.zigzag) * enemy.speed * 0.7;
        enemy.y += Math.sin(ang) * enemy.speed + Math.sin(perp) * Math.sin(enemy.zigzag) * enemy.speed * 0.7;
      } else if (enemy.type === "shielder") {
        enemy.x += Math.cos(ang) * enemy.speed;
        enemy.y += Math.sin(ang) * enemy.speed;
      } else if (enemy.type === "healer") {
        let healTarget = null; let worstRatio = 1;
        for (const e2 of game.enemies) {
          if (e2 === enemy || e2.type === "healer") continue;
          const r2 = e2.hp / (e2.maxHp || 1);
          if (r2 < worstRatio) { worstRatio = r2; healTarget = e2; }
        }
        if (healTarget) {
          const ha = Math.atan2(healTarget.y - enemy.y, healTarget.x - enemy.x);
          enemy.x += Math.cos(ha) * enemy.speed;
          enemy.y += Math.sin(ha) * enemy.speed;
        } else {
          enemy.x += Math.cos(ang) * enemy.speed;
          enemy.y += Math.sin(ang) * enemy.speed;
        }
      } else if (enemy.type === "queen_worker") {
        // Boid flocking menggunakan QuadTree neighbor query — O(log n + k) per worker
        let sepX = 0, sepY = 0, aliX = 0, aliY = 0, cohX = 0, cohY = 0;
        const boidR = 70;
        const neighbors = game.enemyQt
          ? game.enemyQt.query({ x: enemy.x - boidR, y: enemy.y - boidR, w: boidR * 2, h: boidR * 2 })
          : [];
        let count = 0;
        for (const nb of neighbors) {
          if (nb === enemy || nb.type !== "queen_worker") continue;
          const dx = nb.x - enemy.x, dy = nb.y - enemy.y;
          const d = Math.hypot(dx, dy) || 1;
          // Separation: jauhi tetangga terlalu dekat
          if (d < 28) { sepX -= dx / d; sepY -= dy / d; }
          // Alignment: ikuti arah tetangga
          aliX += Math.cos(nb.ang || 0);
          aliY += Math.sin(nb.ang || 0);
          // Cohesion: gerak ke centroid tetangga
          cohX += nb.x; cohY += nb.y;
          count++;
        }
        let fx = Math.cos(directAng), fy = Math.sin(directAng); // target force
        if (count > 0) {
          cohX = cohX / count - enemy.x;
          cohY = cohY / count - enemy.y;
          const cohD = Math.hypot(cohX, cohY) || 1;
          fx += (sepX * 2.0) + (aliX / count * 0.5) + (cohX / cohD * 0.8);
          fy += (sepY * 2.0) + (aliY / count * 0.5) + (cohY / cohD * 0.8);
        }
        const fMag = Math.hypot(fx, fy) || 1;
        enemy.ang = Math.atan2(fy / fMag, fx / fMag);
        enemy.x += (fx / fMag) * enemy.speed;
        enemy.y += (fy / fMag) * enemy.speed;
      } else if (enemy.type === "boss") {
        if (enemy.bossType !== "boss_chaser" || (enemy.chargeFrames || 0) <= 0) {
          // boss_queen menjaga jarak 150-220px dari player
          if (enemy.bossType === "boss_queen") {
            const dist = Math.hypot(game.player.x - enemy.x, game.player.y - enemy.y);
            if (dist < 150) {
              enemy.x -= Math.cos(ang) * enemy.speed;
              enemy.y -= Math.sin(ang) * enemy.speed;
            } else if (dist > 220) {
              enemy.x += Math.cos(ang) * enemy.speed;
              enemy.y += Math.sin(ang) * enemy.speed;
            }
          } else {
            enemy.x += Math.cos(ang) * enemy.speed * 0.72;
            enemy.y += Math.sin(ang) * enemy.speed * 0.72;
          }
        }
      }

      // Boundary clamp
      enemy.x = Math.max(enemy.r, Math.min(W - enemy.r, enemy.x));
      enemy.y = Math.max(enemy.r, Math.min(H - enemy.r, enemy.y));

      const hitDist = Math.hypot(enemy.x - game.player.x, enemy.y - game.player.y);
      if (hitDist < enemy.r + game.player.r - 2) {
        const dmg = enemy.type === "boss" ? 10 : enemy.type === "tank" ? 9 : 6;
        damagePlayer(dmg);
      }
    }
  }

  function updateProjectiles() {
    for (let i = game.bullets.length - 1; i >= 0; i--) {
      const b = game.bullets[i];
      if (b.trail) { b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 4) b.trail.shift(); }
      b.x += b.dx;
      b.y += b.dy;
      b.life--;
      if (b.kind === "plasma" && b.life <= 0) {
        explode(b.x, b.y, b.splash, b.damage, 1);
        game.bullets.splice(i, 1);
        continue;
      }
      if (
        b.life <= 0 ||
        b.x < -40 ||
        b.x > W + 40 ||
        b.y < -40 ||
        b.y > H + 40
      ) {
        game.bullets.splice(i, 1);
        continue;
      }
      let keep = true;
      // Quadtree query: O(log n + k) vs O(n) brute-force per bullet
      const qr = 32; // max enemy radius + bullet radius
      const candidates = game.enemyQt
        ? game.enemyQt.query({ x: b.x - qr, y: b.y - qr, w: qr * 2, h: qr * 2 })
        : game.enemies;
      for (let j = candidates.length - 1; j >= 0; j--) {
        const enemy = candidates[j];
        if (!enemy || enemy.hp <= 0) continue;
        if (Math.hypot(enemy.x - b.x, enemy.y - b.y) < enemy.r + b.r) {
          const reduced = Math.max(1, Math.floor(b.damage * (1 - (enemy.armor || 0))));
          if ((enemy.shield || 0) > 0) {
            enemy.shield -= reduced;
            if (enemy.shield < 0) { enemy.hp += enemy.shield; enemy.shield = 0; }
          } else {
            enemy.hp -= reduced;
          }
          if (b.kind === "plasma")
            explode(b.x, b.y, b.splash, b.damage * 1.2, 1);
          if (b.pierce > 0) b.pierce -= 1;
          else keep = false;
          if (b.kind !== "railgun") break;
        }
      }
      if (!keep || b.pierce < 0) game.bullets.splice(i, 1);
    }

    for (let i = game.missiles.length - 1; i >= 0; i--) {
      const m = game.missiles[i];
      if (m.trail) { m.trail.push({ x: m.x, y: m.y }); if (m.trail.length > 5) m.trail.shift(); }
      m.life--;
      if (!m.target || m.target.hp <= 0) m.target = nearestEnemy();
      if (m.target) {
        const seekAng = Math.atan2(m.target.y - m.y, m.target.x - m.x);
        const curAng = Math.atan2(m.dy, m.dx);
        let delta = seekAng - curAng;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        const newAng = curAng + Math.sign(delta) * Math.min(Math.abs(delta), m.turn);
        const spd = Math.hypot(m.dx, m.dy) || 5.2;
        m.dx = Math.cos(newAng) * spd;
        m.dy = Math.sin(newAng) * spd;
      }
      m.x += m.dx;
      m.y += m.dy;
      if (
        m.life <= 0 ||
        m.x < -40 ||
        m.x > W + 40 ||
        m.y < -40 ||
        m.y > H + 40
      ) {
        game.missiles.splice(i, 1);
        continue;
      }
      for (let j = game.enemies.length - 1; j >= 0; j--) {
        const enemy = game.enemies[j];
        if (Math.hypot(enemy.x - m.x, enemy.y - m.y) < enemy.r + m.r) {
          explode(m.x, m.y, m.splash, m.damage, 1);
          enemy.hp -= m.damage;
          game.missiles.splice(i, 1);
          break;
        }
      }
    }

    for (let i = game.grenades.length - 1; i >= 0; i--) {
      const g = game.grenades[i];
      g.dx *= 0.97;
      g.dy *= 0.97;
      g.x += g.dx;
      g.y += g.dy;
      g.life--;
      if (g.x < g.r || g.x > W - g.r) { g.dx *= -0.7; g.x = Math.max(g.r, Math.min(W - g.r, g.x)); g.bounces--; }
      else if (g.y < g.r || g.y > H - g.r) { g.dy *= -0.7; g.y = Math.max(g.r, Math.min(H - g.r, g.y)); g.bounces--; }
      let exploded = false;
      for (let j = game.enemies.length - 1; j >= 0; j--) {
        if (Math.hypot(game.enemies[j].x - g.x, game.enemies[j].y - g.y) < game.enemies[j].r + g.r) {
          explode(g.x, g.y, g.splash, g.damage, 1);
          game.grenades.splice(i, 1);
          exploded = true;
          play(120, 0.1, "sawtooth", 0.06);
          break;
        }
      }
      if (!exploded && (g.life <= 0 || g.bounces <= 0)) {
        explode(g.x, g.y, g.splash, g.damage, 1);
        game.grenades.splice(i, 1);
        play(120, 0.1, "sawtooth", 0.06);
      }
    }

    for (let i = game.enemyBullets.length - 1; i >= 0; i--) {
      const b = game.enemyBullets[i];
      b.x += b.dx;
      b.y += b.dy;
      b.life--;
      if (
        b.life <= 0 ||
        b.x < -40 ||
        b.x > W + 40 ||
        b.y < -40 ||
        b.y > H + 40
      ) {
        game.enemyBullets.splice(i, 1);
        continue;
      }
      if (
        Math.hypot(game.player.x - b.x, game.player.y - b.y) <
        game.player.r + b.r
      ) {
        damagePlayer(b.damage);
        game.enemyBullets.splice(i, 1);
      }
    }
  }

  function updateCoins() {
    for (let i = game.coins.length - 1; i >= 0; i--) {
      const c = game.coins[i];
      c.life--;
      if (
        Math.hypot(game.player.x - c.x, game.player.y - c.y) <
        game.player.r + 14
      ) {
        profile.coins += Math.max(1, Math.floor(c.value * game.load.coinBoost));
        game.runCoins += c.value;
        saveAll();
        game.coins.splice(i, 1);
        play(760, 0.04, "triangle", 0.05);
        continue;
      }
      if (c.life <= 0) game.coins.splice(i, 1);
    }
  }

  function updateParticles() {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      p.vx *= 0.98;
      p.vy *= 0.98;
      if (p.life <= 0) game.particles.splice(i, 1);
    }
  }

  function updateMines() {
    for (let i = game.mines.length - 1; i >= 0; i--) {
      const m = game.mines[i];
      if (!m.armed) {
        m.timer--;
        m.countdown = Math.max(0, Math.ceil(m.timer / 60));
        if (m.timer <= 0) m.armed = true;
      }
      if (!m.armed) continue;
      const dmg = m.damage || 24;
      const rad = m.radius || 76;
      if (m.fromEnemy) {
        if (Math.hypot(game.player.x - m.x, game.player.y - m.y) < 36) {
          damagePlayer(dmg);
          explode(m.x, m.y, rad, dmg, 2);
          game.mines.splice(i, 1);
          play(100, 0.09, "sawtooth", 0.05);
        }
        continue;
      }
      let hit = false;
      for (const enemy of game.enemies) {
        if (Math.hypot(enemy.x - m.x, enemy.y - m.y) < 40) {
          explode(m.x, m.y, rad, dmg, 1);
          game.mines.splice(i, 1);
          play(100, 0.09, "sawtooth", 0.05);
          hit = true; break;
        }
      }
    }
  }

  function cleanupEnemies() {
    let queenDied = false;
    for (let i = game.enemies.length - 1; i >= 0; i--) {
      const enemy = game.enemies[i];
      if (enemy.hp <= 0) {
        if (enemy.type === "queen_worker") {
          // Worker: partikel kecil, tanpa XP/koin
          for (let j = 0; j < 5; j++)
            game.particles.push({ x: enemy.x, y: enemy.y, vx: Math.cos(j * 1.26) * 1.8, vy: Math.sin(j * 1.26) * 1.8, life: 18, col: "#9b59b6" });
          game.enemies.splice(i, 1);
          continue;
        }
        if (enemy.type === "boss" && enemy.bossType === "boss_queen") queenDied = true;
        const POINTS   = { boss: 90, shooter: 18, charger: 16, sniper: 22, tank: 28, sprinter: 14, drone: 12, shielder: 24, healer: 20 };
        const COINS    = { boss: 10, shooter: 4,  charger: 3,  sniper: 5,  tank: 6,  sprinter: 3,  drone: 3,  shielder: 5,  healer: 4  };
        const COIN_VAL = { boss: 8,  shooter: 3,  charger: 2,  sniper: 4,  tank: 5,  sprinter: 2,  drone: 2,  shielder: 4,  healer: 3  };
        const xpGain = XP_REWARDS[enemy.type] || 8;
        addProgress(POINTS[enemy.type] || 12, COINS[enemy.type] || 3, xpGain);
        collectCoin((COIN_VAL[enemy.type] || 2) + Math.floor(Math.random() * 3), enemy.x, enemy.y);
        const col = enemy.type === "boss" ? "#ffd36d" : enemy.type === "tank" ? "#ef9a9a" : "#ff687d";
        for (let j = 0; j < 12; j++)
          game.particles.push({ x: enemy.x, y: enemy.y, vx: Math.cos(j) * 2.8, vy: Math.sin(j) * 2.8, life: 28, col });
        play(90, 0.08, "sawtooth", 0.05);
        game.enemies.splice(i, 1);
      }
    }
    // Queen terbunuh: semua worker langsung mati
    if (queenDied) {
      for (let i = game.enemies.length - 1; i >= 0; i--) {
        if (game.enemies[i].type === "queen_worker") {
          for (let j = 0; j < 5; j++)
            game.particles.push({ x: game.enemies[i].x, y: game.enemies[i].y, vx: Math.cos(j * 1.26) * 1.8, vy: Math.sin(j * 1.26) * 1.8, life: 18, col: "#9b59b6" });
          game.enemies.splice(i, 1);
        }
      }
    }
  }

  function maybeNextWave() {
    if (game.enemies.length > 0) return;
    game.spawnDelay--;
    if (game.spawnDelay <= 0) {
      game.wave += 1;
      game.spawnDelay = DIFFICULTY[state.settings.difficulty].spawnGap;
      spawnWave();
      addProgress(15 + game.wave * 2, 2, 30 + game.wave * 5);
      flash(`Wave ${game.wave} started.`);
    }
  }

  function drawBullet(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    const bAng = Math.atan2(b.dy, b.dx);
    ctx.rotate(bAng);
    if (b.kind === "single") {
      ctx.fillStyle = "#9fe8ff";
      ctx.shadowColor = "#9fe8ff"; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    } else if (b.kind === "scatter") {
      ctx.fillStyle = "#ffb347";
      ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (b.kind === "burst") {
      ctx.fillStyle = "#fffde8";
      ctx.shadowColor = "#fffde8"; ctx.shadowBlur = 5;
      ctx.fillRect(-6, -1.5, 12, 3);
    } else if (b.kind === "sniper") {
      ctx.fillStyle = "#e040fb";
      ctx.shadowColor = "#e040fb"; ctx.shadowBlur = 10;
      ctx.fillRect(-18, -1.5, 36, 3);
    } else if (b.kind === "machinegun") {
      ctx.fillStyle = "#ffcdd2";
      ctx.fillRect(-5, -1.5, 10, 3);
    } else if (b.kind === "railgun") {
      ctx.fillStyle = "#4fc3f7";
      ctx.shadowColor = "#4fc3f7"; ctx.shadowBlur = 12;
      ctx.fillRect(-14, -2, 28, 4);
      ctx.fillStyle = "rgba(79,195,247,0.35)";
      ctx.fillRect(-16, -4, 32, 8);
    } else if (b.kind === "plasma") {
      const t = (b.startLife - b.life) / b.startLife;
      ctx.fillStyle = "#ce93d8";
      ctx.shadowColor = "#ce93d8"; ctx.shadowBlur = 14 + Math.sin(t * 10) * 4;
      ctx.beginPath(); ctx.arc(0, 0, 9 + Math.sin(t * 8) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(206,147,216,0.25)";
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
    } else if (b.kind === "auto") {
      ctx.fillStyle = "#a5d6a7";
      ctx.shadowColor = "#a5d6a7"; ctx.shadowBlur = 4;
      ctx.fillRect(-5, -1.5, 10, 3);
    } else {
      ctx.fillStyle = "#9fe8ff";
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.restore();
    // Trails for single/burst/sniper
    if (b.trail) {
      for (let t = 0; t < b.trail.length; t++) {
        const tp = b.trail[t];
        ctx.globalAlpha = (t + 1) / b.trail.length * 0.35;
        ctx.fillStyle = b.kind === "sniper" ? "#e040fb" : b.kind === "burst" ? "#fffde8" : "#9fe8ff";
        ctx.beginPath(); ctx.arc(tp.x, tp.y, b.r * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawEnemy(enemy) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.ang || 0);
    const COLORS = { boss: "#ff9ea8", shooter: "#8bc8ff", charger: "#ff687d", sniper: "#b39ddb", tank: "#ef9a9a", sprinter: "#ffee58", drone: "#ffb8b8", shielder: "#80cbc4", healer: "#a5d6a7", queen_worker: "#c39dff" };
    // Stun: grey tint
    const col = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : (COLORS[enemy.type] || "#ffb8b8");
    ctx.fillStyle = col;

    if (enemy.type === "boss") {
      const bt = enemy.bossType || "boss_spinner";
      if (bt === "boss_swarm") {
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#00bcd4";
        ctx.beginPath(); ctx.arc(0, 0, enemy.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#bdbdbd" : "#80deea";
        for (let i = 0; i < 4; i++) {
          const oa = (Date.now() / 400) + i * Math.PI / 2;
          ctx.beginPath(); ctx.arc(Math.cos(oa) * enemy.r * 1.3, Math.sin(oa) * enemy.r * 1.3, 5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (bt === "boss_laser") {
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#ff5722";
        ctx.beginPath();
        ctx.moveTo(enemy.r, 0); ctx.lineTo(0, enemy.r * 0.7); ctx.lineTo(-enemy.r * 0.6, enemy.r * 0.4);
        ctx.lineTo(-enemy.r * 0.6, -enemy.r * 0.4); ctx.lineTo(0, -enemy.r * 0.7);
        ctx.closePath(); ctx.fill();
      } else if (bt === "boss_chaser") {
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#e53935";
        ctx.shadowColor = "#e53935"; ctx.shadowBlur = (enemy.chargeFrames || 0) > 0 ? 24 : 12;
        ctx.beginPath();
        ctx.moveTo(enemy.r * 1.2, 0); ctx.lineTo(-enemy.r * 0.6, enemy.r * 0.8); ctx.lineTo(-enemy.r * 0.6, -enemy.r * 0.8);
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      } else if (bt === "boss_bomber") {
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#f57c00";
        ctx.shadowColor = "#f57c00"; ctx.shadowBlur = 14;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rr = i % 2 === 0 ? enemy.r : enemy.r * 0.6;
          i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      } else if (bt === "boss_shield") {
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#7e57c2";
        ctx.shadowColor = "#7e57c2"; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(0, 0, enemy.r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      } else if (bt === "boss_twins") {
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#ec407a";
        ctx.beginPath(); ctx.arc(-enemy.r * 0.35, 0, enemy.r * 0.7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc( enemy.r * 0.35, 0, enemy.r * 0.7, 0, Math.PI * 2); ctx.fill();
      } else if (bt === "boss_titan") {
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#b71c1c";
        ctx.shadowColor = "#b71c1c"; ctx.shadowBlur = 22;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          i === 0 ? ctx.moveTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r) : ctx.lineTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r);
        }
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      } else if (bt === "boss_queen") {
        // Swarm Queen: hexagon body + rotating orbiting particles
        ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#9b59b6";
        ctx.shadowColor = "#9b59b6"; ctx.shadowBlur = 18;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          i === 0 ? ctx.moveTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r) : ctx.lineTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r);
        }
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        // Orbiting worker indicator dots
        ctx.fillStyle = "#c39dff";
        for (let i = 0; i < 6; i++) {
          const a = (Date.now() / 600) + i * Math.PI / 3;
          ctx.beginPath(); ctx.arc(Math.cos(a) * enemy.r * 1.4, Math.sin(a) * enemy.r * 1.4, 3.5, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillStyle = col;
        ctx.shadowColor = "#ff9ea8"; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(0, 0, enemy.r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      // Boss shield ring
      if ((enemy.shield || 0) > 0 && enemy.maxShield > 0) {
        const sFrac = enemy.shield / enemy.maxShield;
        ctx.strokeStyle = `rgba(130,180,255,${0.5 + sFrac * 0.5})`;
        ctx.lineWidth = 4;
        ctx.shadowColor = "#8bc8ff"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(0, 0, enemy.r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sFrac); ctx.stroke();
        ctx.shadowBlur = 0;
      }
      // Boss HP/Shield bars
      const barY = enemy.r + 8;
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(-enemy.r, barY, enemy.r * 2, 6);
      ctx.fillStyle = "#ff687d";
      ctx.fillRect(-enemy.r, barY, enemy.r * 2 * Math.max(0, enemy.hp / enemy.maxHp), 6);
      if ((enemy.maxShield || 0) > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(-enemy.r, barY + 7, enemy.r * 2, 4);
        ctx.fillStyle = "#8bc8ff";
        ctx.fillRect(-enemy.r, barY + 7, enemy.r * 2 * Math.max(0, (enemy.shield || 0) / enemy.maxShield), 4);
      }
    } else if (enemy.type === "tank") {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        i === 0 ? ctx.moveTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r) : ctx.lineTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r);
      }
      ctx.closePath(); ctx.fill();
      // Shield ring
      if ((enemy.shield || 0) > 0 && enemy.maxShield > 0) {
        ctx.strokeStyle = "rgba(130,180,255,0.7)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, enemy.r + 5, 0, Math.PI * 2 * enemy.shield / enemy.maxShield); ctx.stroke();
      }
      // HP + shield bars
      ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(-enemy.r, enemy.r + 4, enemy.r * 2, 4);
      ctx.fillStyle = "#ef9a9a"; ctx.fillRect(-enemy.r, enemy.r + 4, enemy.r * 2 * Math.max(0, enemy.hp / enemy.maxHp), 4);
      if ((enemy.maxShield || 0) > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(-enemy.r, enemy.r + 9, enemy.r * 2, 3);
        ctx.fillStyle = "#8bc8ff"; ctx.fillRect(-enemy.r, enemy.r + 9, enemy.r * 2 * Math.max(0, (enemy.shield || 0) / enemy.maxShield), 3);
      }
    } else if (enemy.type === "sniper") {
      ctx.beginPath();
      ctx.moveTo(enemy.r * 1.4, 0);
      ctx.lineTo(-enemy.r * 0.4, enemy.r * 0.4);
      ctx.lineTo(-enemy.r * 0.4, -enemy.r * 0.4);
      ctx.closePath(); ctx.fill();
    } else if (enemy.type === "sprinter") {
      ctx.beginPath();
      ctx.moveTo(enemy.r, 0);
      ctx.lineTo(-enemy.r * 0.5, enemy.r * 0.55);
      ctx.lineTo(-enemy.r * 0.5, -enemy.r * 0.55);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,238,88,0.2)";
      ctx.fillRect(-enemy.r * 2.5, -enemy.r * 0.25, enemy.r * 2, enemy.r * 0.5);
    } else if (enemy.type === "shielder") {
      // Pentagon body
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        i === 0 ? ctx.moveTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r) : ctx.lineTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r);
      }
      ctx.closePath(); ctx.fill();
      // Shield arc
      if ((enemy.shield || 0) > 0 && enemy.maxShield > 0) {
        ctx.strokeStyle = "rgba(130,220,255,0.85)"; ctx.lineWidth = 4;
        ctx.shadowColor = "#8bc8ff"; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(0, 0, enemy.r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (enemy.shield / enemy.maxShield)); ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(-enemy.r, enemy.r + 4, enemy.r * 2, 4);
      ctx.fillStyle = "#80cbc4"; ctx.fillRect(-enemy.r, enemy.r + 4, enemy.r * 2 * Math.max(0, enemy.hp / enemy.maxHp), 4);
      if ((enemy.maxShield || 0) > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(-enemy.r, enemy.r + 9, enemy.r * 2, 3);
        ctx.fillStyle = "#8bc8ff"; ctx.fillRect(-enemy.r, enemy.r + 9, enemy.r * 2 * Math.max(0, (enemy.shield || 0) / enemy.maxShield), 3);
      }
    } else if (enemy.type === "healer") {
      ctx.beginPath(); ctx.arc(0, 0, enemy.r, 0, Math.PI * 2); ctx.fill();
      // Pulsing green cross
      const pulse = 0.8 + Math.sin(Date.now() / 200) * 0.2;
      ctx.fillStyle = `rgba(76,175,80,${pulse})`;
      ctx.fillRect(-3, -enemy.r * 0.65, 6, enemy.r * 1.3);
      ctx.fillRect(-enemy.r * 0.65, -3, enemy.r * 1.3, 6);
      ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(-enemy.r, enemy.r + 4, enemy.r * 2, 4);
      ctx.fillStyle = "#a5d6a7"; ctx.fillRect(-enemy.r, enemy.r + 4, enemy.r * 2 * Math.max(0, enemy.hp / enemy.maxHp), 4);
    } else if (enemy.type === "queen_worker") {
      // Diamond shape dengan warna ungu, glow saat boid bergerak berkelompok
      ctx.fillStyle = (enemy.stunTimer || 0) > 0 ? "#9e9e9e" : "#c39dff";
      ctx.shadowColor = "#9b59b6"; ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(0, -enemy.r); ctx.lineTo(enemy.r, 0);
      ctx.lineTo(0, enemy.r); ctx.lineTo(-enemy.r, 0);
      ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Default triangle (drone, shooter, charger)
      ctx.beginPath();
      ctx.moveTo(enemy.r, 0);
      ctx.lineTo(-enemy.r * 0.6, enemy.r * 0.7);
      ctx.lineTo(-enemy.r * 0.6, -enemy.r * 0.7);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawOverlayPanel(cx, cy, w, h, title, lines, buttons) {
    game.overlayButtons = [];
    ctx.fillStyle = "rgba(5,8,20,0.88)";
    ctx.strokeStyle = "rgba(105,239,207,0.4)";
    ctx.lineWidth = 1.5;
    const x = cx - w / 2, y = cy - h / 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#69efcf";
    ctx.font = "bold 22px Inter,system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, cx, y + 38);
    ctx.fillStyle = "#9db1d2";
    ctx.font = "14px Inter,system-ui,sans-serif";
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], cx, y + 68 + i * 22);
    }
    const btnY0 = y + 72 + lines.length * 22 + 10;
    const btnW = w - 60, btnH = 38;
    buttons.forEach((btn, i) => {
      const by = btnY0 + i * (btnH + 10);
      const bx = cx - btnW / 2;
      const hover = mouse.x >= bx && mouse.x <= bx + btnW && mouse.y >= by && mouse.y <= by + btnH;
      ctx.fillStyle = hover ? "rgba(105,239,207,0.22)" : "rgba(255,255,255,0.06)";
      ctx.strokeStyle = hover ? "rgba(105,239,207,0.6)" : "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(bx, by, btnW, btnH, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hover ? "#69efcf" : "#edf4ff";
      ctx.font = "bold 15px Inter,system-ui,sans-serif";
      ctx.fillText(btn.label, cx, by + btnH / 2 + 5);
      game.overlayButtons.push({ x: bx, y: by, w: btnW, h: btnH, action: btn.action });
    });
    ctx.textAlign = "left";
  }

  function drawCanvasHud() {
    const p = game.player;
    const pad = 16;
    // HP bar
    const hpBarW = 160, hpBarH = 12;
    const hpFrac = Math.max(0, p.hp / p.maxHp);
    const hpColor = hpFrac > 0.5 ? "#69efcf" : hpFrac > 0.25 ? "#ffd36d" : "#ff687d";
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(pad, pad, hpBarW, hpBarH);
    ctx.fillStyle = hpColor;
    ctx.fillRect(pad, pad, hpBarW * hpFrac, hpBarH);
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.strokeRect(pad, pad, hpBarW, hpBarH);
    ctx.fillStyle = "#edf4ff";
    ctx.font = "bold 12px Inter,system-ui,sans-serif";
    ctx.fillText(`HP  ${Math.ceil(p.hp)} / ${p.maxHp}`, pad, pad + hpBarH + 14);

    // Ammo
    const clipSize = Math.round(game.load.weapon.clipSize * (game.load.clipMul || 1));
    const reloadTimeEff = Math.round(game.load.weapon.reloadTime * (game.load.reloadMul || 1));
    ctx.fillStyle = "#9db1d2";
    ctx.font = "12px Inter,system-ui,sans-serif";
    if (p.reloading) {
      const rFrac = 1 - p.reloadTimer / reloadTimeEff;
      ctx.fillStyle = "#ffd36d";
      ctx.fillText(`RELOADING...`, pad, pad + hpBarH + 30);
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(pad, pad + hpBarH + 34, hpBarW, 4);
      ctx.fillStyle = "#ffd36d";
      ctx.fillRect(pad, pad + hpBarH + 34, hpBarW * rFrac, 4);
    } else {
      ctx.fillStyle = "#edf4ff";
      ctx.fillText(`${game.load.weapon.name}  ${p.ammo} / ${clipSize}`, pad, pad + hpBarH + 30);
    }

    // Wave / Score top-right
    ctx.textAlign = "right";
    ctx.fillStyle = "#9db1d2"; ctx.font = "13px Inter,system-ui,sans-serif";
    ctx.fillText(`WAVE  ${game.wave}`, W - pad, pad + 14);
    ctx.fillStyle = "#edf4ff"; ctx.font = "bold 18px Inter,system-ui,sans-serif";
    ctx.fillText(game.score.toLocaleString(), W - pad, pad + 34);
    ctx.fillStyle = "#ffd36d"; ctx.font = "12px Inter,system-ui,sans-serif";
    ctx.fillText(`${game.enemies.length} enemies`, W - pad, pad + 50);

    // Run coins bottom-right
    ctx.fillStyle = "#ffd36d"; ctx.font = "13px Inter,system-ui,sans-serif";
    ctx.fillText(`⬡ ${game.runCoins} coins`, W - pad, H - pad);

    // XP bar (below HP)
    const xpBarY = pad + hpBarH + 42;
    const xpFrac = Math.min(1, (profile.xp || 0) / xpForLevel(profile.level || 1));
    ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(pad, xpBarY, hpBarW, 5);
    ctx.fillStyle = "#ffd36d"; ctx.fillRect(pad, xpBarY, hpBarW * xpFrac, 5);
    ctx.fillStyle = "#9db1d2"; ctx.font = "10px Inter,system-ui,sans-serif";
    ctx.fillText(`Lv.${profile.level || 1}  SP:${profile.skillPoints || 0}`, pad, xpBarY + 16);

    // Skill cooldown icons bottom-center
    const drawSkillIcon = (skillId, label, iconX, iconY, size) => {
      if (!skillId) return;
      const cd = SKILL_CD[skillId] || 600;
      const remaining = game.cooldowns[skillId] || 0;
      const frac = remaining / cd;
      const ready = remaining === 0;
      ctx.fillStyle = ready ? "rgba(105,239,207,0.15)" : "rgba(0,0,0,0.5)";
      ctx.strokeStyle = ready ? "rgba(105,239,207,0.6)" : "rgba(255,255,255,0.2)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(iconX, iconY, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (!ready) {
        ctx.strokeStyle = "#ffd36d"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(iconX, iconY, size - 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - frac)); ctx.stroke();
      }
      ctx.fillStyle = ready ? "#69efcf" : "#9db1d2";
      ctx.font = `bold 10px Inter,system-ui,sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(label.toUpperCase(), iconX, iconY + 3.5);
      ctx.textAlign = "left";
    };
    const icCx = W / 2;
    drawSkillIcon(profile.qSkill, "Q", icCx - 28, H - 26, 20);
    drawSkillIcon(profile.eSkill, "E", icCx + 28, H - 26, 20);

    // Dash charge indicators near player
    const totalDash = game.load.dashCharges || 0;
    if (totalDash > 0) {
      for (let di = 0; di < totalDash; di++) {
        const dcx = game.player.x - (totalDash - 1) * 7 + di * 14;
        const dcy = game.player.y + game.player.r + 10;
        ctx.fillStyle = di < (p.dashCharges || 0) ? "#69efcf" : "rgba(105,239,207,0.2)";
        ctx.beginPath();
        ctx.moveTo(dcx, dcy - 5); ctx.lineTo(dcx + 4, dcy); ctx.lineTo(dcx, dcy + 5); ctx.lineTo(dcx - 4, dcy);
        ctx.closePath(); ctx.fill();
      }
    }

    // Active status indicators near player
    if ((p.cloakTimer || 0) > 0) {
      ctx.fillStyle = "rgba(105,239,207,0.5)"; ctx.font = "10px Inter,system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.fillText("CLOAKED", game.player.x, game.player.y - game.player.r - 8); ctx.textAlign = "left";
    }
    if ((p.barrierTimer || 0) > 0) {
      ctx.strokeStyle = "rgba(105,239,207,0.4)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(game.player.x, game.player.y, game.player.r + 6, 0, Math.PI * 2); ctx.stroke();
    }
    if ((p.personalShield || 0) > 0) {
      ctx.strokeStyle = "rgba(130,180,255,0.6)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(game.player.x, game.player.y, game.player.r + 4, 0, Math.PI * 2); ctx.stroke();
    }

    // Controls hint bottom-left
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(pad, H - 46, 260, 38);
    ctx.fillStyle = "#9db1d2"; ctx.font = "11px Inter,system-ui,sans-serif";
    ctx.fillText(`WASD move  •  Mouse aim  •  Click fire`, pad + 6, H - 30);
    ctx.fillText(`R reload  •  Esc pause  •  Q/E skills`, pad + 6, H - 14);

    ctx.textAlign = "left";
  }

  function draw() {
    if (!game) return;
    game.overlayButtons = [];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, W, H);

    // Starfield
    for (let i = 0; i < 80; i++) {
      const sx = (i * 137 + 17) % W;
      const sy = (i * 89 + 31) % H;
      const bright = 0.02 + (i % 5) * 0.01;
      ctx.fillStyle = `rgba(255,255,255,${bright})`;
      ctx.fillRect(sx, sy, 1, 1);
    }

    // Grid
    for (let x = 0; x < cols; x++)
      for (let y = 0; y < rows; y++) {
        ctx.strokeStyle = "rgba(255,255,255,0.018)";
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x * cellW, y * cellH, cellW, cellH);
      }

    // Obstacles
    for (const key of obstacles) {
      const [x, y] = key.split(",").map(Number);
      const pos = centerOf({ x, y });
      ctx.fillStyle = "#1a2a3e";
      ctx.strokeStyle = "rgba(139,200,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, Math.min(cellW, cellH) * 0.44, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Coins
    for (const c of game.coins) {
      ctx.fillStyle = "#ffd36d";
      ctx.shadowColor = "#ffd36d"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Particles
    for (const p of game.particles) {
      ctx.globalAlpha = Math.max(0, p.life / 28);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Mines
    for (const m of game.mines) {
      const mCol = m.armed ? "#ffd36d" : (m.fromEnemy ? "#ff6b7d" : "#8bc8ff");
      ctx.fillStyle = mCol;
      ctx.shadowColor = mCol; ctx.shadowBlur = m.armed ? 14 : 5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        i === 0 ? ctx.moveTo(m.x + Math.cos(a)*7, m.y + Math.sin(a)*7) : ctx.lineTo(m.x + Math.cos(a)*7, m.y + Math.sin(a)*7);
      }
      ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
      if (!m.armed && (m.countdown || 0) > 0) {
        ctx.fillStyle = "#050814";
        ctx.font = "bold 8px Inter,system-ui,sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(m.countdown, m.x, m.y + 3);
        ctx.textAlign = "left";
      }
    }

    // Railgun beam flash
    if (game.railgunBeam && game.railgunBeam.life > 0) {
      const rb = game.railgunBeam;
      rb.life--;
      const alpha = rb.life / 10;
      const bx2 = rb.x1 + Math.cos(rb.ang) * 3000;
      const by2 = rb.y1 + Math.sin(rb.ang) * 3000;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#4fc3f7"; ctx.shadowColor = "#4fc3f7"; ctx.shadowBlur = 22;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(rb.x1, rb.y1); ctx.lineTo(bx2, by2); ctx.stroke();
      ctx.lineWidth = 9; ctx.strokeStyle = "rgba(79,195,247,0.18)"; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.moveTo(rb.x1, rb.y1); ctx.lineTo(bx2, by2); ctx.stroke();
      ctx.restore();
    }

    // Enemy bullets
    ctx.fillStyle = "#ff6b7d";
    ctx.shadowColor = "#ff6b7d"; ctx.shadowBlur = 6;
    for (const b of game.enemyBullets) {
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Missiles
    for (const m of game.missiles) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(Math.atan2(m.dy, m.dx));
      ctx.fillStyle = "#ffd36d";
      ctx.shadowColor = "#ffd36d"; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(8, 0); ctx.lineTo(-4, 4); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
      if (m.trail) {
        for (let t = 0; t < m.trail.length; t++) {
          ctx.globalAlpha = (t + 1) / m.trail.length * 0.3;
          ctx.fillStyle = "#ffd36d";
          ctx.beginPath(); ctx.arc(m.trail[t].x, m.trail[t].y, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    // Grenades
    for (const g of game.grenades) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.fillStyle = "#ff9c40";
      ctx.shadowColor = "#ff9c40"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(0, 0, g.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Player bullets
    for (const b of game.bullets) drawBullet(b);

    // Enemies
    for (const enemy of game.enemies) drawEnemy(enemy);

    // Player
    const cloaked = (game.player.cloakTimer || 0) > 0;
    const ghosted = (game.player.ghostTimer || 0) > 0;
    ctx.globalAlpha = ghosted ? 0.15 : cloaked ? 0.35 : 1;
    ctx.save();
    ctx.translate(game.player.x, game.player.y);
    ctx.rotate(game.player.ang);
    ctx.fillStyle = game.player.shield ? "#d4fff0" : "#69efcf";
    ctx.shadowColor = "#69efcf"; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(game.player.r + 2, 0);
    ctx.lineTo(-game.player.r * 0.7, game.player.r * 0.7);
    ctx.lineTo(-game.player.r * 0.7, -game.player.r * 0.7);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
    ctx.globalAlpha = 1;

    // Crosshair
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mouse.x - 14, mouse.y); ctx.lineTo(mouse.x - 6, mouse.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mouse.x + 6, mouse.y); ctx.lineTo(mouse.x + 14, mouse.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y - 14); ctx.lineTo(mouse.x, mouse.y - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y + 6); ctx.lineTo(mouse.x, mouse.y + 14); ctx.stroke();

    // Canvas HUD
    drawCanvasHud();

    // Wave announce
    if (game.waveAnnounce && game.waveAnnounce.timer > 0) {
      const t = game.waveAnnounce;
      const alpha = Math.min(1, t.timer / 30);
      ctx.globalAlpha = alpha;
      if (t.boss) {
        // Dramatic boss banner
        const tierLabel = t.tier >= 3 ? "TIER III" : t.tier >= 2 ? "TIER II" : "TIER I";
        ctx.fillStyle = "rgba(80,0,0,0.72)";
        ctx.fillRect(0, H / 2 - 70, W, 110);
        ctx.strokeStyle = "#ff4444";
        ctx.lineWidth = 2 + Math.sin(Date.now() / 120) * 1.5;
        ctx.strokeRect(0, H / 2 - 70, W, 110);
        ctx.fillStyle = "#ff687d";
        ctx.font = "bold 36px Inter,system-ui,sans-serif";
        ctx.textAlign = "center";
        ctx.shadowColor = "#ff0000"; ctx.shadowBlur = 18;
        ctx.fillText("⚠  BOSS APPROACHING  ⚠", W / 2, H / 2 - 24);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffb3b3";
        ctx.font = "18px Inter,system-ui,sans-serif";
        ctx.fillText(`[ ${tierLabel} ]`, W / 2, H / 2 + 18);
      } else {
        ctx.fillStyle = "#69efcf";
        ctx.font = "bold 28px Inter,system-ui,sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(t.text, W / 2, H / 2 - 30);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";
      ctx.shadowBlur = 0;
    }

    // Pause overlay (only after initial countdown)
    if (game.paused && !game.initialPause) {
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, 0, W, H);
    }

    // Cursor management
    if (!game.running || (game.paused && !game.initialPause)) {
      canvas.style.cursor = "default";
    } else if (!game.paused) {
      canvas.style.cursor = "none";
    }

    // Death overlay
    if (!game.running && game.player.hp <= 0) {
      canvas.style.cursor = "default";
      game.deathFade = Math.min(1, (game.deathFade || 0) + 0.03);
      ctx.fillStyle = `rgba(0,0,0,${game.deathFade * 0.7})`;
      ctx.fillRect(0, 0, W, H);
      if (game.deathFade > 0.4) {
        drawOverlayPanel(W / 2, H / 2, 340, 360, "MISSION FAILED", [
          `Wave Reached:  ${game.wave}`,
          `Score:  ${game.score.toLocaleString()}`,
          `Coins Earned:  ${game.runCoins}`,
        ], [
          { label: "Restart Run", action: () => { resetGame(); const pp = document.getElementById("pausePanel"); if (pp) pp.style.display = "none"; } },
          { label: "Main Menu", action: () => go("index.html") },
        ]);
      }
    }
  }

  function update() {
    if (!game) return;
    if (game.waveAnnounce && game.waveAnnounce.timer > 0) game.waveAnnounce.timer--;
    if (!game.running || game.paused) return;
    if (game.player.hp <= 0) {
      game.running = false;
      game.deathFade = 0;
      flash("Mission failed.");
      play(70, 0.12, "sawtooth", 0.06);
      return;
    }
    updatePlayer();
    // Recompute Dijkstra flow field setiap 30 frame
    if (game.flowFieldTimer <= 0) {
      const pc = cellOf(game.player.x, game.player.y);
      game.flowField = computeFlowField(pc.x, pc.y);
      game.flowFieldTimer = 30;
    }
    game.flowFieldTimer--;
    // Bangun QuadTree musuh sekali per frame (Divide & Conquer spatial partitioning)
    game.enemyQt = new QuadTree({ x: 0, y: 0, w: W, h: H });
    for (const e of game.enemies) game.enemyQt.insert({ x: e.x, y: e.y, entity: e });
    updateEnemies();
    updateProjectiles();
    updateCoins();
    updateMines();
    cleanupEnemies();
    maybeNextWave();
    updateParticles();
    updateHud();
  }

  function loop() {
    update();
    draw();
    mouse.justPressed = false;
    requestAnimationFrame(loop);
  }

  function togglePause() {
    if (!game) return;
    game.paused = !game.paused;
    const pp = document.getElementById("pausePanel");
    if (pp) {
      if (game.paused && !game.initialPause) {
        pp.style.display = "flex";
        const pvs = document.getElementById("pauseVolumeSlider");
        const pvl = document.getElementById("pauseVolumeLabel");
        if (pvs) pvs.value = state.settings.volume ?? 0.7;
        if (pvl) pvl.textContent = `${Math.round((state.settings.volume ?? 0.7) * 100)}%`;
        const pkb = document.getElementById("pauseKeybinds");
        if (pkb) {
          const ks = state.settings.keys || {};
          pkb.innerHTML = [
            ["Move","WASD"],
            ["Skill Q", (ks.skill_q||"Q").toUpperCase()],
            ["Skill E", (ks.skill_e||"E").toUpperCase()],
            ["Reload", (ks.reload||"R").toUpperCase()],
            ["Pause", (ks.pause||"P").toUpperCase()+" / Esc"],
          ].map(([a,k]) => `<div style="display:flex;justify-content:space-between"><span>${a}</span><b style="color:var(--text)">${k}</b></div>`).join("");
        }
      } else {
        pp.style.display = "none";
      }
    }
    canvas.style.cursor = game.paused ? "default" : "none";
    flash(game.paused ? "Paused." : "Running.");
  }

  function bind() {
    window.addEventListener("resize", fit);
    window.addEventListener("keydown", (e) => {
      keys.add(e.key.toLowerCase());
      const k = e.key.toLowerCase();
      const sk = state.settings.keys || {};
      if (k === (sk.reload || "r") && game && game.running && !game.paused) startReload();
      if (k === (sk.skill_q || "q") && game && game.running && !game.paused) useActiveSkill(profile.qSkill);
      if (k === (sk.skill_e || "e") && game && game.running && !game.paused) useActiveSkill(profile.eSkill);
      if ((k === "escape" || k === (sk.pause || "p")) && game && game.running) {
        e.preventDefault();
        togglePause();
      }
    });
    window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
    canvas.addEventListener("mousemove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    canvas.addEventListener("mousedown", (e) => {
      mouse.down = true;
      mouse.justPressed = true;
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      // Handle overlay button clicks
      if (game && game.overlayButtons) {
        for (const btn of game.overlayButtons) {
          if (mouse.x >= btn.x && mouse.x <= btn.x + btn.w &&
              mouse.y >= btn.y && mouse.y <= btn.y + btn.h) {
            btn.action();
            break;
          }
        }
      }
    });
    canvas.addEventListener("mouseup", () => { mouse.down = false; mouse.justPressed = false; });
    canvas.addEventListener("mouseleave", () => { mouse.down = false; mouse.justPressed = false; });
    if (buttons.start)
      buttons.start.onclick = () => {
        if (!game || !game.running) resetGame();
        game.running = true;
        game.paused = false;
        flash("Run started!");
      };
    if (buttons.restart)
      buttons.restart.onclick = () => {
        resetGame();
        play(520, 0.05, "triangle", 0.04);
      };
    if (buttons.pause)
      buttons.pause.onclick = () => togglePause();
  }

  fit();
  bind();
  resetGame(true); // start paused — countdown in game.html will unpause
  loop();
  return {
    canvas,
    get game() {
      return game;
    },
  };
}

function renderPage() {
  if (page === "menu") renderMenuPage();
  if (page === "shop") renderShopPage();
  if (page === "attributes") renderAttributesPage();
  if (page === "settings") renderSettingsPage();
  if (page === "game") currentGame = createGame();
}

wireNavigation();
wireAccountInput();
renderCommon();
renderPage();
saveAll();
