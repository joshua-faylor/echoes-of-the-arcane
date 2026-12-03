import { createClient } from "npm:@supabase/supabase-js@2";
import { extraEncounters, extraGear, extraSkills, regions } from "../_shared/expandedContent.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { ...cors, "Content-Type": "application/json" } });
const id = () => crypto.randomUUID();
const nowISO = () => new Date().toISOString();
const skillCatalog: Record<string, any> = {
  "wizard-ember-bolt": { id: "wizard-ember-bolt", name: "Ember Bolt", characterClass: "Wizard", role: "damage", targetMode: "selectedEnemy", manaCost: 0, cooldownTurns: 0, magnitude: 18, durationRounds: 0, unlockLevel: 1 },
  "wizard-frost-shard": { id: "wizard-frost-shard", name: "Frost Shard", characterClass: "Wizard", role: "damage", targetMode: "selectedEnemy", manaCost: 3, cooldownTurns: 0, magnitude: 30, durationRounds: 0, unlockLevel: 2 },
  "wizard-starfall": { id: "wizard-starfall", name: "Starfall", characterClass: "Wizard", role: "areaDamage", targetMode: "allLivingEnemies", manaCost: 6, cooldownTurns: 1, magnitude: 15, durationRounds: 0, unlockLevel: 3 },
  "wizard-mend": { id: "wizard-mend", name: "Mend", characterClass: "Wizard", role: "heal", targetMode: "player", manaCost: 5, cooldownTurns: 1, magnitude: 28, durationRounds: 0, unlockLevel: 4 },
  "necromancer-grave-swarm": { id: "necromancer-grave-swarm", name: "Grave Swarm", characterClass: "Necromancer", role: "summon", targetMode: "selectedEnemy", manaCost: 4, cooldownTurns: 0, magnitude: 8, durationRounds: 0, unlockLevel: 1 },
  "necromancer-bone-guard": { id: "necromancer-bone-guard", name: "Bone Guard", characterClass: "Necromancer", role: "summon", targetMode: "selectedEnemy", manaCost: 4, cooldownTurns: 1, magnitude: 12, durationRounds: 0, unlockLevel: 2 },
  "necromancer-wraith": { id: "necromancer-wraith", name: "Wraith Captain", characterClass: "Necromancer", role: "summon", targetMode: "selectedEnemy", manaCost: 7, cooldownTurns: 2, magnitude: 22, durationRounds: 0, unlockLevel: 4 },
  "necromancer-soul-lash": { id: "necromancer-soul-lash", name: "Soul Lash", characterClass: "Necromancer", role: "damage", targetMode: "selectedEnemy", manaCost: 2, cooldownTurns: 0, magnitude: 13, durationRounds: 0, unlockLevel: 1 },
  "necromancer-grave-veil": { id: "necromancer-grave-veil", name: "Grave Veil", characterClass: "Necromancer", role: "buff", targetMode: "player", manaCost: 4, cooldownTurns: 2, magnitude: 4, durationRounds: 2, unlockLevel: 3 },
};
const gearCatalog: Record<string, any> = {
  "common-wizard-staff": { name: "Apprentice Staff", characterClass: "Wizard", slot: "Staff", rarity: "Common", price: 0, level: 1, stats: { attack: 3 }, set: "Apprentice" },
  "common-wizard-chest": { name: "Apprentice Robe", characterClass: "Wizard", slot: "Chest", rarity: "Common", price: 0, level: 1, stats: { maxHealth: 12, defense: 2 }, set: "Apprentice" },
  "common-necro-staff": { name: "Gravewood Scepter", characterClass: "Necromancer", slot: "Staff", rarity: "Common", price: 0, level: 1, stats: { maxHealth: 6, attack: 2 }, set: "Gravewood" },
  "common-necro-chest": { name: "Boneweave Mantle", characterClass: "Necromancer", slot: "Chest", rarity: "Common", price: 0, level: 1, stats: { maxHealth: 15, defense: 1 }, set: "Gravewood" },
  "common-trail-boots": { name: "Trail Boots", characterClass: "Wizard", slot: "Boots", rarity: "Common", price: 80, level: 1, stats: { speed: 1 }, set: null },
  "common-iron-gloves": { name: "Iron Thread Gloves", characterClass: "Wizard", slot: "Gloves", rarity: "Common", price: 100, level: 1, stats: { attack: 1, defense: 1 }, set: null },
  "common-ash-hood": { name: "Ashweave Hood", characterClass: "Wizard", slot: "Head", rarity: "Common", price: 65, level: 1, stats: { maxHealth: 5, defense: 1 }, set: "Apprentice" },
  "common-apprentice-gloves": { name: "Apprentice Gloves", characterClass: "Wizard", slot: "Gloves", rarity: "Common", price: 70, level: 1, stats: { attack: 1 }, set: "Apprentice" },
  "common-necro-head": { name: "Gravewatch Cowl", characterClass: "Necromancer", slot: "Head", rarity: "Common", price: 65, level: 1, stats: { maxHealth: 7, defense: 1 }, set: "Gravewood" },
  "common-necro-boots": { name: "Bonewalker Boots", characterClass: "Necromancer", slot: "Boots", rarity: "Common", price: 80, level: 1, stats: { maxHealth: 4, speed: 1 }, set: "Gravewood" },
  "common-necro-gloves": { name: "Gravegrip Gloves", characterClass: "Necromancer", slot: "Gloves", rarity: "Common", price: 70, level: 1, stats: { attack: 1, defense: 1 }, set: "Gravewood" },
  "common-necro-accessory": { name: "Ashen Phylactery", characterClass: "Necromancer", slot: "Accessory", rarity: "Common", price: 90, level: 1, stats: { maxHealth: 8 }, set: "Gravewood" },
  "rare-moon-ring": { name: "Moonlit Focus Ring", characterClass: "Wizard", slot: "Accessory", rarity: "Rare", price: 260, level: 3, stats: { attack: 3, critChance: 0.03 }, set: "Moonlit" },
  "rare-ossuary-charm": { name: "Ossuary Charm", characterClass: "Necromancer", slot: "Accessory", rarity: "Rare", price: 250, level: 3, stats: { maxHealth: 18, attack: 2 }, set: "Ossuary" },
  "epic-phoenix-focus": { name: "Phoenixheart Focus", characterClass: "Wizard", slot: "Staff", rarity: "Epic", price: 800, level: 8, stats: { attack: 12, critChance: 0.04 }, set: "Phoenixheart", specialEffect: "ember_echo" },
  "epic-ossuary-circlet": { name: "Ossuary Archon Circlet", characterClass: "Necromancer", slot: "Head", rarity: "Epic", price: 800, level: 8, stats: { maxHealth: 24, defense: 4 }, set: "Ossuary", specialEffect: "gravebound" },
  "legendary-sunstorm-staff": { name: "Sunstorm, Veilbreaker", characterClass: "Wizard", slot: "Staff", rarity: "Legendary", price: 0, level: 15, stats: { attack: 24, critDamage: 0.25 }, set: "Veilbreaker", specialEffect: "ember_echo" },
  "legendary-crown-of-ashes": { name: "Crown of the Unquiet", characterClass: "Necromancer", slot: "Head", rarity: "Legendary", price: 0, level: 15, stats: { maxHealth: 45, defense: 8 }, set: "Unquiet", specialEffect: "gravebound" },
};
const encounters: Record<string, any> = {
  "r1-hounds": { name: "Grave Hounds", region: 1, rank: "Normal", power: 22, respawn: 60, enemies: [{ name: "Grave Hound", health: 32, attack: 7, defense: 1, xp: 18, gold: 12, material: 1 }] },
  "r1-wisps": { name: "Ash Wisps", region: 1, rank: "Normal", power: 26, respawn: 60, enemies: [{ name: "Ash Wisp", health: 24, attack: 9, defense: 0, xp: 16, gold: 10, material: 1 }, { name: "Ash Wisp", health: 24, attack: 9, defense: 0, xp: 16, gold: 10, material: 1 }] },
  "r1-elite": { name: "The Rotted Sentinel", region: 1, rank: "Elite", power: 42, respawn: 300, enemies: [{ name: "Rotted Sentinel", health: 82, attack: 11, defense: 3, xp: 54, gold: 45, material: 3, pattern: ["Crushing Blow", "Basic Strike", "Grave Pulse"] }] },
  "r1-boss": { name: "The Hollow Warden", region: 1, rank: "Boss", power: 65, respawn: 0, enemies: [{ name: "The Hollow Warden", health: 155, attack: 14, defense: 5, xp: 180, gold: 140, material: 8, pattern: ["Warden's Cleave", "Basic Strike", "Grave Pulse"] }] },
  "r2-hollows": { name: "Hollow Stalkers", region: 2, rank: "Normal", power: 72, respawn: 60, enemies: [{ name: "Hollow Stalker", health: 55, attack: 12, defense: 3, xp: 30, gold: 22, material: 1 }, { name: "Hollow Stalker", health: 55, attack: 12, defense: 3, xp: 30, gold: 22, material: 1 }] },
  "r2-elite": { name: "The Veilbound Knight", region: 2, rank: "Elite", power: 105, respawn: 300, enemies: [{ name: "Veilbound Knight", health: 138, attack: 17, defense: 6, xp: 115, gold: 90, material: 4, pattern: ["Veil Rend", "Guarded Step", "Veil Rend"] }] },
  "r2-boss": { name: "The Mourning Sovereign", region: 2, rank: "Boss", power: 155, respawn: 0, enemies: [{ name: "Mourning Sovereign", health: 290, attack: 23, defense: 9, xp: 500, gold: 360, material: 14, pattern: ["Sovereign's Fall", "Basic Strike", "Soul Tempest", "Basic Strike"] }] },
};
for (const skill of extraSkills) skillCatalog[skill.id] = skill;
for (const gear of extraGear) gearCatalog[gear.id] = gear;
for (const encounter of extraEncounters) encounters[encounter.id] = encounter;

function classRecord(kind: string, equipped: boolean) {
  const wizard = kind === "Wizard";
  const loadoutID = id();
  const starter = wizard ? "wizard-ember-bolt" : "necromancer-grave-swarm";
  const baseStats = wizard ? { maxHealth: 100, attack: 13, defense: 5, speed: 12, critChance: 0.08, critDamage: 1.5 } : { maxHealth: 116, attack: 11, defense: 8, speed: 9, critChance: 0.05, critDamage: 1.5 };
  const startingMaxHealth = baseStats.maxHealth + (equipped ? (wizard ? 12 : 21) : 0);
  const inventory: any[] = [];
  const equippedGearBySlot: Record<string, string> = {};
  if (equipped) for (const definitionID of wizard ? ["common-wizard-staff", "common-wizard-chest"] : ["common-necro-staff", "common-necro-chest"]) {
    const itemID = id(); inventory.push({ id: itemID, definitionID, itemLevel: 1, rarity: "Common", acquiredAt: nowISO(), upgradeCount: 0 }); equippedGearBySlot[gearCatalog[definitionID].slot] = itemID;
  }
  return { id: id(), characterClass: kind, level: 1, xp: 0, currentHealth: startingMaxHealth, maxHealth: startingMaxHealth, baseStats,
    loadouts: [{ id: loadoutID, customName: null, skillIDs: [starter, ...Array(wizard ? 3 : 4).fill(null)], equippedGearBySlot }], activeLoadoutID: loadoutID,
    unlockedSkills: [{ definitionID: starter, level: 1, xp: 0 }], inventory,
    regionProgress: regions.map(region => ({ regionNumber: region.number, isUnlocked: region.number === 1, hasVisited: false, bossDefeated: false })),
    lastRegionNumber: null, mapX: 0.08, mapY: 0.82, encounterDefeatTimes: {} };
}
function newSave(name: string, presentation: string, kind: string) {
  const createdAt = nowISO();
  const state: any = { character: { name: name.trim(), avatarPresentation: presentation, activeClass: kind, currency: 300, upgradeMaterial: 0 },
    classes: [classRecord("Wizard", kind === "Wizard"), classRecord("Necromancer", kind === "Necromancer")],
    economy: [{ id: id(), createdAt, kind: "grant", currencyDelta: 300, materialDelta: 0, className: null, note: "Starting currency" }],
    activeBattle: null, lastBattleOutcome: null, lastUpdatedAt: createdAt };
  state.shopRotation = makeShopRotation(0, new Date(), state);
  return state;
}
const shopIntervalMs = 4 * 60 * 60 * 1000;
function shopOffers(kind: string, level: number, cycleID: number) {
  const eligible = Object.entries(gearCatalog).filter(([, g]: any) => g.characterClass === kind && g.price > 0 && g.level <= level && g.rarity !== "Legendary" && (g.rarity !== "Epic" || level >= 8)).map(([key]) => key).sort();
  if (!eligible.length) return [];
  const start = (cycleID * 3 + (kind === "Wizard" ? 0 : 1)) % eligible.length;
  return Array.from({ length: Math.min(4, eligible.length) }, (_, offset) => eligible[(start + offset) % eligible.length]);
}
function makeShopRotation(cycleID: number, start: Date, state?: any) {
  return { cycleID, refreshAt: new Date(start.getTime() + shopIntervalMs).toISOString(),
    offersByClass: Object.fromEntries(["Wizard", "Necromancer"].map(kind => {
      const level = state?.classes?.find((record: any) => record.characterClass === kind)?.level ?? 1;
      return [kind, shopOffers(kind, level, cycleID)];
    })),
    purchasedByClass: { Wizard: [], Necromancer: [] } };
}
function refreshShop(state: any) {
  if (!state.shopRotation?.refreshAt) { state.shopRotation = makeShopRotation(0, new Date(), state); return; }
  const deadline = new Date(state.shopRotation.refreshAt).getTime(); const now = Date.now();
  if (now < deadline) return;
  const cycles = Math.floor((now - deadline) / shopIntervalMs) + 1;
  state.shopRotation = makeShopRotation(state.shopRotation.cycleID + cycles, new Date(deadline + (cycles - 1) * shopIntervalMs), state);
}
const progressFor = (state: any) => state.classes.find((c: any) => c.characterClass === state.character.activeClass);
const activeLoadout = (progress: any) => progress.loadouts.find((l: any) => l.id === progress.activeLoadoutID);
function battleStats(progress: any) {
  const result = { ...progress.baseStats };
  const loadout = activeLoadout(progress);
  const equipped = new Set(Object.values(loadout?.equippedGearBySlot ?? {}));
  for (const item of progress.inventory) if (equipped.has(item.id)) {
    const definition = gearCatalog[item.definitionID]; if (!definition) continue;
    const rarityFactor = ({ Common: 1, Rare: 1.25, Epic: 1.6, Legendary: 2.1 } as any)[item.rarity] ?? 1;
    const factor = rarityFactor * (1 + Math.max(0, item.itemLevel - 1) * 0.08);
    for (const key of ["maxHealth", "attack", "defense", "speed"]) result[key] += Math.round((definition.stats[key] ?? 0) * factor);
    result.critChance += (definition.stats.critChance ?? 0) * factor; result.critDamage += (definition.stats.critDamage ?? 0) * factor;
  }
  const setCounts: Record<string, number> = {};
  for (const item of progress.inventory) if (equipped.has(item.id)) { const set = gearCatalog[item.definitionID]?.set; if (set) setCounts[set] = (setCounts[set] ?? 0) + 1; }
  for (const [set, count] of Object.entries(setCounts)) { if (count >= 2) result.attack += 2; if (count >= 4) result.defense += 3; if (count >= 6) result.maxHealth += 12; }
  return result;
}
function combatPower(progress: any) { const s = battleStats(progress); return Math.floor(s.maxHealth * 0.08 + s.attack * 2.4 + s.defense * 1.5 + s.speed + s.critChance * 100 + s.critDamage * 4); }
function entry(state: any, kind: string, currency: number, material: number, className: string | null, note: string) {
  state.economy.push({ id: id(), createdAt: nowISO(), kind, currencyDelta: currency, materialDelta: material, className, note });
}
function fail(message: string, status = 400): never { throw Object.assign(new Error(message), { status }); }
function awardVictory(state: any, battle: any, quick = false) {
  const definition = encounters[battle.encounterID]; const progress = progressFor(state); const xp = battle.enemies.reduce((n: number, e: any) => n + e.xpReward, 0);
  const gold = battle.enemies.reduce((n: number, e: any) => n + e.currencyReward, 0); const material = battle.enemies.reduce((n: number, e: any) => n + e.materialReward, 0);
  state.character.currency += gold; state.character.upgradeMaterial += material; progress.currentHealth = Math.min(battleStats(progress).maxHealth, Math.max(1, battle.playerHealth));
  progress.encounterDefeatTimes[battle.encounterID] = nowISO(); progress.xp += xp;
  while (progress.xp >= 100 * progress.level && progress.level < 30) { progress.xp -= 100 * progress.level; progress.level++; progress.baseStats.maxHealth += 8; progress.baseStats.attack += 2; progress.baseStats.defense++; progress.baseStats.speed++; progress.maxHealth = battleStats(progress).maxHealth; progress.currentHealth += 8; }
  const equippedIDs = new Set((activeLoadout(progress)?.skillIDs ?? []).filter(Boolean));
  for (const skill of progress.unlockedSkills) if (equippedIDs.has(skill.definitionID)) { skill.xp += quick ? 5 : 5 + ((battle.skillUses[skill.definitionID] ?? 0) > 0 ? 4 : 0); while (skill.xp >= 20) { skill.xp -= 20; skill.level++; } }
  const discoveries: string[] = [];
  for (const skill of Object.values(skillCatalog) as any[]) if (skill.characterClass === progress.characterClass && skill.unlockLevel <= progress.level && !progress.unlockedSkills.some((s: any) => s.definitionID === skill.id)) { progress.unlockedSkills.push({ definitionID: skill.id, level: 1, xp: 0 }); discoveries.push(skill.name); }
  if (definition.rank === "Boss") { const rg = progress.regionProgress.find((r: any) => r.regionNumber === definition.region); rg.bossDefeated = true; const next = progress.regionProgress.find((r: any) => r.regionNumber === definition.region + 1); if (next) next.isUnlocked = true; }
  let gearDropName: string | null = null;
  const dropRoll = Math.random(); const rarityRoll = Math.random(); const chance = definition.rank === "Boss" ? 1 : definition.rank === "Elite" ? 0.6 : 0.22;
  if (progress.inventory.length < 500 && dropRoll < chance) {
    const rarity = rarityRoll < 0.72 ? "Common" : rarityRoll < 0.94 ? "Rare" : rarityRoll < 0.99 ? "Epic" : "Legendary";
    let choices = Object.entries(gearCatalog).filter(([, g]: any) => g.characterClass === progress.characterClass && g.rarity === rarity);
    if (!choices.length) choices = Object.entries(gearCatalog).filter(([, g]: any) => g.characterClass === progress.characterClass && g.rarity === "Common");
    if (choices.length) { const [definitionID, g]: any = choices[Math.floor(Math.random() * choices.length)]; const itemID = id(); const itemLevel = Math.max(1, Math.floor(Math.random() ** 2 * progress.level) + 1); progress.inventory.push({ id: itemID, definitionID, itemLevel, rarity, acquiredAt: nowISO(), upgradeCount: 0 }); gearDropName = g.name; }
  }
  entry(state, "battle_reward", gold, material, state.character.activeClass, definition.name);
  state.activeBattle = null;
  const nextRegionName = definition.rank === "Boss" ? regions.find((region: any) => region.number === definition.region + 1)?.name ?? null : null;
  state.lastBattleOutcome = { won: true, title: quick ? "Quick Victory" : "Victory", summary: `You earned ${xp} XP, ${gold} currency, and ${material} upgrade material.${discoveries.length ? ` New skills: ${discoveries.join(", ")}.` : ""}${gearDropName ? ` Gear found: ${gearDropName}.` : progress.inventory.length >= 500 ? " Inventory full: gear drops were skipped." : ""}`, xp, currency: gold, material, gearDropName, encounterID: battle.encounterID, encounterName: definition.name, regionCleared: definition.rank === "Boss", nextRegionName };
}
function beginBattle(state: any, encounterID: string) {
  if (state.activeBattle) fail("Finish your active battle first.");
  const definition = encounters[encounterID]; if (!definition) fail("Encounter not found.");
  const progress = progressFor(state); const region = progress.regionProgress.find((r: any) => r.regionNumber === definition.region);
  if (!region?.isUnlocked) fail("Defeat the current region boss with this class to unlock the next region.");
  if (definition.rank === "Boss" ? region.bossDefeated : progress.encounterDefeatTimes[encounterID] && Date.now() - Date.parse(progress.encounterDefeatTimes[encounterID]) < definition.respawn * 1000) fail("This encounter is not available yet.");
  const loadout = activeLoadout(progress); if (!loadout?.skillIDs.some((key: string | null) => key && progress.unlockedSkills.some((s: any) => s.definitionID === key))) fail("Equip at least one unlocked skill before exploring.");
  if (progress.characterClass === "Wizard" && !loadout.skillIDs.some((key: string) => ["damage", "areaDamage"].includes(skillCatalog[key]?.role))) fail("Wizard loadouts need at least one damage skill.");
  progress.lastRegionNumber = definition.region; region.hasVisited = true;
  const enemies = definition.enemies.map((e: any) => ({ id: id(), name: e.name, rank: definition.rank, health: e.health, maxHealth: e.health, attack: e.attack, defense: e.defense, xpReward: e.xp, currencyReward: e.gold, materialReward: e.material, turnPattern: e.pattern ?? ["Basic Attack"], patternIndex: 0, telegraphedSkill: e.pattern?.[0] ?? null, statuses: [] }));
  const stats = battleStats(progress); state.activeBattle = { id: id(), encounterID, regionNumber: definition.region, turn: 1, playerHealth: Math.min(progress.currentHealth, stats.maxHealth), currentMana: 12, maxMana: 12, minions: [], cooldowns: {}, skillUses: {}, enemies, playerStatuses: [], log: [`${definition.name} blocks the path. Choose your action.`], startedAt: nowISO() }; state.lastBattleOutcome = null;
}
function applyCommand(state: any, command: any) {
  const action = command.action; const progress = progressFor(state); const kind = state.character.activeClass; const loadout = activeLoadout(progress);
  for (const region of regions) if (!progress.regionProgress.some((item: any) => item.regionNumber === region.number)) {
    progress.regionProgress.push({ regionNumber: region.number, isUnlocked: false, hasVisited: false, bossDefeated: false });
  }
  if (action === "create_character") fail("Character already exists.");
  if (action === "update_character") { if (!command.name?.trim() || command.name.trim().length > 24) fail("Enter a name between 1 and 24 characters."); if (!["Masculine", "Feminine"].includes(command.presentation)) fail("Choose a supported avatar presentation."); state.character.name = command.name.trim(); state.character.avatarPresentation = command.presentation; }
  else if (action === "switch_class") { if (state.activeBattle) fail("Finish the active battle before switching classes."); if (!state.classes.some((c: any) => c.characterClass === command.characterClass)) fail("Class unavailable."); state.character.activeClass = command.characterClass; }
  else if (action === "load_game") return state;
  else if (action === "refresh_shop") refreshShop(state);
  else if (action === "save_map_position") { const p = progressFor(state); if (!Number.isFinite(command.x) || !Number.isFinite(command.y)) fail("Map position is invalid."); if (command.regionNumber) { const r = p.regionProgress.find((x: any) => x.regionNumber === command.regionNumber); if (!r?.isUnlocked) fail("That region is locked."); p.lastRegionNumber = command.regionNumber; r.hasVisited = true; } p.mapX = Math.min(0.95, Math.max(0.05, command.x)); p.mapY = Math.min(0.95, Math.max(0.05, command.y)); }
  else if (action === "return_to_sanctuary") { if (state.activeBattle) fail("Finish the battle first."); progress.currentHealth = battleStats(progress).maxHealth; progress.lastRegionNumber = null; progress.mapX = 0.08; progress.mapY = 0.82; }
  else if (action === "create_loadout") { if (progress.loadouts.length >= 3) fail("Each class can have up to three loadouts."); progress.loadouts.push({ id: id(), customName: null, skillIDs: Array(kind === "Wizard" ? 4 : 5).fill(null), equippedGearBySlot: {} }); }
  else if (action === "delete_loadout") { if (command.loadoutID === progress.activeLoadoutID || progress.loadouts.length <= 1) fail("Choose another loadout before deleting this one."); progress.loadouts = progress.loadouts.filter((l: any) => l.id !== command.loadoutID); }
  else if (action === "rename_loadout") { const l = progress.loadouts.find((x: any) => x.id === command.loadoutID); if (!l) fail("Loadout not found."); l.customName = command.customName?.trim() || null; }
  else if (action === "set_active_loadout") { if (state.activeBattle) fail("Finish the active battle before switching loadouts."); if (!progress.loadouts.some((l: any) => l.id === command.loadoutID)) fail("Loadout not found."); progress.activeLoadoutID = command.loadoutID; }
  else if (action === "clear_loadout") { const l = progress.loadouts.find((x: any) => x.id === command.loadoutID); if (!l) fail("Loadout not found."); l.skillIDs = Array(kind === "Wizard" ? 4 : 5).fill(null); l.equippedGearBySlot = {}; }
  else if (action === "assign_skill") { const l = progress.loadouts.find((x: any) => x.id === command.loadoutID); if (!l || command.skillSlot < 0 || command.skillSlot >= l.skillIDs.length) fail("Loadout or slot not found."); if (command.skillID && !progress.unlockedSkills.some((s: any) => s.definitionID === command.skillID)) fail("Skill is locked."); l.skillIDs[command.skillSlot] = command.skillID ?? null; if (kind === "Wizard" && l.skillIDs.some(Boolean) && !l.skillIDs.some((key: string) => ["damage", "areaDamage"].includes(skillCatalog[key]?.role))) fail("A Wizard loadout needs at least one damage skill."); }
  else if (action === "equip_gear") { const l = progress.loadouts.find((x: any) => x.id === command.loadoutID); if (!l) fail("Loadout not found."); if (!command.itemID) delete l.equippedGearBySlot[command.gearSlot]; else { const gear = progress.inventory.find((i: any) => i.id === command.itemID); const def = gearCatalog[gear?.definitionID]; if (!gear || !def || def.slot !== command.gearSlot || gear.itemLevel > progress.level) fail("Gear cannot be equipped in that slot."); l.equippedGearBySlot[command.gearSlot] = command.itemID; } progress.maxHealth = battleStats(progress).maxHealth; progress.currentHealth = Math.min(progress.currentHealth, progress.maxHealth); }
  else if (action === "buy_gear") { refreshShop(state); const def = gearCatalog[command.itemID]; const shop = state.shopRotation; if (!def || def.characterClass !== kind || def.level > progress.level || !shop.offersByClass[kind]?.includes(command.itemID) || shop.purchasedByClass[kind]?.includes(command.itemID) || def.price <= 0 || def.rarity === "Legendary" || (def.rarity === "Epic" && progress.level < 8)) fail("This gear is not available in your current shop stock."); if (progress.inventory.length >= 500) fail("Your gear inventory is full."); if (state.character.currency < def.price) fail("You don’t have enough currency."); state.character.currency -= def.price; const itemLevel = Math.max(1, Math.floor(Math.random() ** 2 * progress.level) + 1); progress.inventory.push({ id: id(), definitionID: command.itemID, itemLevel, rarity: def.rarity, acquiredAt: nowISO(), upgradeCount: 0 }); shop.purchasedByClass[kind] ??= []; shop.purchasedByClass[kind].push(command.itemID); entry(state, "purchase", -def.price, 0, kind, def.name); }
  else if (action === "sell_gear") { const item = progress.inventory.find((i: any) => i.id === command.itemID); if (!item) fail("Gear not found."); if (progress.loadouts.some((l: any) => Object.values(l.equippedGearBySlot).includes(command.itemID))) fail("Remove this item from every saved loadout before selling it."); const price = Math.max(5, Math.floor((gearCatalog[item.definitionID]?.price ?? 40) / 3)); progress.inventory = progress.inventory.filter((i: any) => i.id !== command.itemID); state.character.currency += price; entry(state, "sale", price, 0, kind, gearCatalog[item.definitionID]?.name ?? "Gear"); }
  else if (action === "upgrade_gear") { const item = progress.inventory.find((i: any) => i.id === command.itemID); if (!item || item.itemLevel >= progress.level) fail("Gear cannot be upgraded further."); const cost = 50 + item.itemLevel * 40; if (state.character.currency < cost || state.character.upgradeMaterial < 1) fail("Upgrade requires currency and one upgrade material."); state.character.currency -= cost; state.character.upgradeMaterial--; item.itemLevel++; item.upgradeCount++; entry(state, "upgrade", -cost, -1, kind, "Gear upgrade"); }
  else if (action === "begin_battle") { if (state.activeBattle) fail("Finish your active battle first."); beginBattle(state, command.encounterID); }
  else if (action === "quick_victory") { const def = encounters[command.encounterID]; if (!def || def.rank === "Boss" || combatPower(progress) < def.power * 2) fail("Quick Victory is only available when your power is twice the encounter power."); beginBattle(state, command.encounterID); const battle = state.activeBattle; battle.enemies.forEach((e: any) => e.health = 0); awardVictory(state, battle, true); }
  else if (action === "advance_turn" || action === "skip_turn") resolveTurn(state, command);
  else if (action === "retreat") { if (!state.activeBattle) fail("There is no active battle."); const battle = state.activeBattle; const cost = Math.max(1, Math.ceil(battleStats(progress).maxHealth * 0.1)); if (battle.playerHealth <= cost) { state.activeBattle = null; progress.currentHealth = battleStats(progress).maxHealth; progress.lastRegionNumber = null; progress.mapX = 0.08; progress.mapY = 0.82; state.lastBattleOutcome = { won: false, title: "Defeat", summary: "Retreat would have defeated you. You return to Sanctuary at full health; battle rewards are forfeited.", xp: 0, currency: 0, material: 0, gearDropName: null }; } else { progress.currentHealth = battle.playerHealth - cost; state.activeBattle = null; state.lastBattleOutcome = { won: false, title: "Retreated", summary: `You return to the map with ${cost} less health. Rewards are forfeited.`, xp: 0, currency: 0, material: 0, gearDropName: null }; } }
  else if (action === "confirm_defeat") { fail("There is no battle awaiting defeat confirmation."); }
  else if (action === "abandon_battle") { state.activeBattle = null; state.lastBattleOutcome = null; }
  else if (action === "dismiss_outcome") state.lastBattleOutcome = null;
  else fail(`Unsupported game action: ${action}`);
  state.lastUpdatedAt = nowISO(); return state;
}
function resolveTurn(state: any, command: any) {
  const battle = state.activeBattle; if (!battle) fail("There is no active battle."); const progress = progressFor(state); const loadout = activeLoadout(progress); const stats = battleStats(progress);
  const isSkip = command.action === "skip_turn"; const skillID = command.skillID; const skill = skillCatalog[skillID];
  if (isSkip && loadout.skillIDs.some((key: string | null) => { if (!key) return false; const definition = skillCatalog[key]; return definition && progress.unlockedSkills.some((s: any) => s.definitionID === key) && battle.currentMana >= definition.manaCost && (battle.cooldowns[key] ?? 0) === 0; })) fail("A skill is ready; choose an action.");
  if (!isSkip && (!skill || !loadout.skillIDs.includes(skillID) || !progress.unlockedSkills.some((s: any) => s.definitionID === skillID) || battle.currentMana < skill.manaCost || (battle.cooldowns[skillID] ?? 0) > 0)) fail("That skill is locked, cooling down, or unaffordable.");
  const target = battle.enemies.find((e: any) => e.id === command.targetEnemyID && e.health > 0);
  if (!isSkip && skill.targetMode === "selectedEnemy" && !target) fail("Choose a living enemy for that skill.");
  if (isSkip) battle.log.push("You skip your action.");
  else {
    battle.currentMana -= skill.manaCost; battle.cooldowns[skillID] = skill.cooldownTurns + 1; battle.skillUses[skillID] = (battle.skillUses[skillID] ?? 0) + 1;
    const skillProgress = progress.unlockedSkills.find((s: any) => s.definitionID === skillID);
    let magnitude = Math.round(skill.magnitude * (1 + Math.max(0, (skillProgress?.level ?? 1) - 1) * 0.05));
    if (["damage", "areaDamage"].includes(skill.role) && hasSpecialEffect(progress, "ember_echo")) magnitude = Math.round(magnitude * 1.2);
    if (skill.role === "damage") hit(target, magnitude, stats, battle);
    if (skill.role === "areaDamage") battle.enemies.filter((e: any) => e.health > 0).forEach((e: any) => hit(e, magnitude, stats, battle));
    if (skill.role === "heal") battle.playerHealth = Math.min(stats.maxHealth, battle.playerHealth + magnitude);
    if (skill.role === "buff") addStatus(battle.playerStatuses, "ward", magnitude, skill.durationRounds);
    if (skill.role === "debuff" && skill.targetMode === "allLivingEnemies") battle.enemies.filter((enemy: any) => enemy.health > 0).forEach((enemy: any) => addStatus(enemy.statuses, "weakened", magnitude, skill.durationRounds));
    else if (skill.role === "debuff" && target) addStatus(target.statuses, "weakened", magnitude, skill.durationRounds);
    if (skill.role === "summon") { battle.minions.push({ id: id(), name: skill.name, attack: magnitude, firstAttackTurn: battle.turn + 1 }); battle.log.push(`You summon ${skill.name}. It will attack next turn.`); }
  }
  for (const minion of battle.minions) if (minion.firstAttackTurn <= battle.turn) { const enemy = (target?.health > 0 ? target : battle.enemies.find((e: any) => e.health > 0)); if (enemy) { const base = Math.max(1, Math.floor(stats.attack / 2) + minion.attack - enemy.defense); enemy.health = Math.max(0, enemy.health - Math.round(base * (hasSpecialEffect(progress, "gravebound") ? 1.2 : 1))); } }
  if (battle.enemies.every((e: any) => e.health <= 0)) { awardVictory(state, battle); return; }
  for (const enemy of battle.enemies) if (enemy.health > 0) {
    const move = enemy.turnPattern[enemy.patternIndex % Math.max(1, enemy.turnPattern.length)]; const weakened = enemy.statuses.filter((s: any) => s.effectID === "weakened").reduce((n: number, s: any) => n + s.magnitude, 0); const ward = battle.playerStatuses.filter((s: any) => s.effectID === "ward").reduce((n: number, s: any) => n + s.magnitude, 0);
    const incoming = Math.max(1, enemy.attack + (move === "Basic Attack" ? 0 : 3) - stats.defense - ward - weakened); battle.playerHealth = Math.max(0, battle.playerHealth - incoming); battle.log.push(`${enemy.name} uses ${move} for ${incoming} damage.`); enemy.patternIndex = (enemy.patternIndex + 1) % Math.max(1, enemy.turnPattern.length); enemy.telegraphedSkill = enemy.turnPattern[enemy.patternIndex];
  }
  for (const key of Object.keys(battle.cooldowns)) battle.cooldowns[key] = Math.max(0, battle.cooldowns[key] - 1);
  battle.playerStatuses = tick(battle.playerStatuses); battle.enemies.forEach((e: any) => e.statuses = tick(e.statuses)); battle.currentMana = Math.min(battle.maxMana, battle.currentMana + 2); battle.turn++;
  if (battle.playerHealth === 0) { progress.currentHealth = stats.maxHealth; progress.lastRegionNumber = null; progress.mapX = 0.08; progress.mapY = 0.82; state.activeBattle = null; state.lastBattleOutcome = { won: false, title: "Defeat", summary: "You return to Sanctuary at full health. Earlier progress remains; battle rewards are forfeited.", xp: 0, currency: 0, material: 0, gearDropName: null }; }
  else progress.currentHealth = battle.playerHealth;
}
function hit(enemy: any, magnitude: number, stats: any, battle: any) { let damage = Math.max(1, stats.attack + magnitude - enemy.defense); if (Math.random() < stats.critChance) { damage = Math.round(damage * stats.critDamage); battle.log.push("Critical hit!"); } enemy.health = Math.max(0, enemy.health - damage); battle.log.push(`You deal ${damage} damage to ${enemy.name}.`); }
function hasSpecialEffect(progress: any, effect: string) { const loadout = activeLoadout(progress); const equipped = new Set(Object.values(loadout?.equippedGearBySlot ?? {})); return progress.inventory.some((item: any) => equipped.has(item.id) && gearCatalog[item.definitionID]?.specialEffect === effect); }
function addStatus(statuses: any[], effectID: string, magnitude: number, duration: number) { if (statuses.filter(s => s.effectID === effectID).length < 3) statuses.push({ id: id(), effectID, magnitude, roundsRemaining: duration }); }
function tick(statuses: any[]) { return statuses.map(s => ({ ...s, roundsRemaining: s.roundsRemaining - 1 })).filter(s => s.roundsRemaining > 0); }

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return json({ error: "POST required" }, 405);
  const authorization = request.headers.get("Authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return json({ error: "Authentication required." }, 401);
  const url = Deno.env.get("SUPABASE_URL"); const anonKey = Deno.env.get("SUPABASE_ANON_KEY"); const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Server configuration is incomplete." }, 500);
  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Session expired. Sign in again." }, 401);
  const userID = authData.user.id;
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let body: any;
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
  const action = body.action;
  if (action === "delete_account") {
    const { error } = await admin.auth.admin.deleteUser(userID);
    return error ? json({ error: "Account deletion failed." }, 500) : json({ ok: true });
  }
  let row: any = null;
  if (action !== "create_character") {
    const { data, error } = await admin.from("game_saves").select("state,version").eq("user_id", userID).maybeSingle();
    if (error) return json({ error: "Unable to load game save." }, 500);
    row = data;
    if (action === "load_game") return json({ state: row?.state ?? null });
    if (!row) return json({ error: "Create a character before continuing." }, 404);
  } else if (true) {
    const { data, error } = await admin.from("game_saves").select("user_id").eq("user_id", userID).maybeSingle();
    if (error) return json({ error: "Unable to check character state." }, 500);
    if (data) return json({ error: "A character already exists for this account." }, 409);
  }
  try {
    let state = row?.state;
    if (action === "create_character") {
      if (!body.name?.trim() || !["Wizard", "Necromancer"].includes(body.characterClass) || !["Masculine", "Feminine"].includes(body.presentation)) fail("Enter a name and choose a class/presentation.");
      state = newSave(body.name, body.presentation, body.characterClass);
    } else state = applyCommand(structuredClone(state), body);
    const expectedVersion = row?.version ?? 0;
    const { error } = await admin.rpc("commit_game_save", { p_user_id: userID, p_expected_version: expectedVersion, p_state: state });
    if (error) return json({ error: error.code === "40001" ? "Save changed. Reopen the screen and try again." : "Unable to save game progress." }, error.code === "40001" ? 409 : 500);
    return json({ state });
  } catch (error) {
    const status = (error as any)?.status ?? 400;
    return json({ error: error instanceof Error ? error.message : "Game action failed." }, status);
  }
});
