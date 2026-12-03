import { encounterCatalog, gearCatalog, regions, skillCatalog } from "../content/catalog";
import type { GameClass, Save } from "./types";

const uid = () => globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const now = () => new Date().toISOString();
const blankLoadout = (kind: GameClass, starter: string) => ({ id: uid(), customName: null, skillIDs: [starter, ...Array(kind === "Wizard" ? 3 : 4).fill(null)], equippedGearBySlot: {} as Record<string, string> });
const classProgress = (kind: GameClass, selected: boolean) => {
  const starter = kind === "Wizard" ? "wizard-ember-bolt" : "necromancer-grave-swarm";
  const loadout = blankLoadout(kind, starter);
  const inventory: any[] = [];
  if (selected) for (const definitionID of kind === "Wizard" ? ["common-wizard-staff", "common-wizard-chest"] : ["common-necro-staff", "common-necro-chest"]) {
    const itemID = uid(); inventory.push({ id: itemID, definitionID, itemLevel: 1, rarity: "Common", acquiredAt: now(), upgradeCount: 0 });
    const item = gearCatalog.find((gear: any) => gear.id === definitionID); if (item) loadout.equippedGearBySlot[item.slot] = itemID;
  }
  const maxHealth = kind === "Wizard" ? 100 : 116;
  return { id: uid(), characterClass: kind, level: 1, xp: 0, currentHealth: maxHealth, maxHealth, baseStats: { maxHealth, attack: kind === "Wizard" ? 13 : 11, defense: kind === "Wizard" ? 5 : 8, speed: kind === "Wizard" ? 12 : 9, critChance: kind === "Wizard" ? 0.08 : 0.05, critDamage: 1.5 }, loadouts: [loadout], activeLoadoutID: loadout.id,
    unlockedSkills: [{ definitionID: starter, level: 1, xp: 0 }], inventory, regionProgress: regions.map(r => ({ regionNumber: r.number, isUnlocked: r.number === 1, hasVisited: false, bossDefeated: false })), lastRegionNumber: null, mapX: 0.13, mapY: 0.82, encounterDefeatTimes: {} as Record<string, string> };
};
const progress = (state: Save) => state.classes.find(item => item.characterClass === state.character.activeClass)!;
const loadout = (p: any) => p.loadouts.find((item: any) => item.id === p.activeLoadoutID);
const derivedStats = (p: any) => {
  const stats = { ...p.baseStats }; const active = loadout(p); const equipped = new Set(Object.values(active?.equippedGearBySlot ?? {}));
  for (const item of p.inventory.filter((g: any) => equipped.has(g.id))) {
    const definition = gearCatalog.find((g: any) => g.id === item.definitionID); if (!definition) continue;
    const rarity = ({ Common: 1, Rare: 1.25, Epic: 1.6, Legendary: 2.1 } as Record<string, number>)[item.rarity] ?? 1;
    const factor = rarity * (1 + Math.max(0, item.itemLevel - 1) * 0.08);
    for (const key of ["maxHealth", "attack", "defense", "speed"] as const) stats[key] += Math.round((definition.stats[key] ?? 0) * factor);
    stats.critChance += (definition.stats.critChance ?? 0) * factor; stats.critDamage += (definition.stats.critDamage ?? 0) * factor;
  }
  return stats;
};
const rotation = (cycleID: number, from = Date.now()) => ({ cycleID, refreshAt: new Date(from + 4 * 60 * 60 * 1000).toISOString(), offersByClass: Object.fromEntries(["Wizard", "Necromancer"].map(kind => [kind, gearCatalog.filter((g: any) => g.characterClass === kind && g.price > 0 && g.level <= 1 && g.rarity !== "Legendary").slice(cycleID % 2, (cycleID % 2) + 4).map((g: any) => g.id)])), purchasedByClass: { Wizard: [], Necromancer: [] } });
export function createDemoSave(name: string, kind: GameClass, presentation: "Masculine" | "Feminine" = "Feminine"): Save {
  const state: Save = { character: { name: name.trim() || "Wayfarer", avatarPresentation: presentation, activeClass: kind, currency: 500, upgradeMaterial: 0 }, classes: [classProgress("Wizard", kind === "Wizard"), classProgress("Necromancer", kind === "Necromancer")], economy: [], activeBattle: null, lastBattleOutcome: null, lastUpdatedAt: now() };
  state.shopRotation = rotation(0); return state;
}
function entry(state: Save, kind: string, currencyDelta: number, materialDelta: number, className: string | null, note: string) { state.economy.push({ id: uid(), createdAt: now(), kind, currencyDelta, materialDelta, className, note }); }
function awardVictory(state: Save, battle: any, quick = false) {
  const p = progress(state); const encounter = encounterCatalog.find(item => item.id === battle.encounterID)!;
  const xp = battle.enemies.reduce((n: number, e: any) => n + e.xpReward, 0); const gold = battle.enemies.reduce((n: number, e: any) => n + e.currencyReward, 0); const material = battle.enemies.reduce((n: number, e: any) => n + e.materialReward, 0);
  state.character.currency += gold; state.character.upgradeMaterial += material; p.currentHealth = Math.min(derivedStats(p).maxHealth, Math.max(1, battle.playerHealth)); p.encounterDefeatTimes[battle.encounterID] = now(); p.xp += xp;
  while (p.xp >= 100 * p.level && p.level < 30) { p.xp -= 100 * p.level; p.level++; p.baseStats.maxHealth += 8; p.baseStats.attack += 2; p.baseStats.defense++; p.baseStats.speed++; p.maxHealth = derivedStats(p).maxHealth; p.currentHealth += 8; }
  const active = loadout(p); const equippedSkills = new Set((active?.skillIDs ?? []).filter(Boolean));
  for (const item of p.unlockedSkills) if (equippedSkills.has(item.definitionID)) { item.xp += quick ? 5 : 5 + (battle.skillUses[item.definitionID] ? 4 : 0); while (item.xp >= 20) { item.xp -= 20; item.level++; } }
  const discoveries: string[] = [];
  for (const skill of skillCatalog.filter((item: any) => item.characterClass === p.characterClass && item.unlockLevel <= p.level)) if (!p.unlockedSkills.some((item: any) => item.definitionID === skill.id)) { p.unlockedSkills.push({ definitionID: skill.id, level: 1, xp: 0 }); discoveries.push(skill.name); }
  if (encounter.rank === "Boss") { const region = p.regionProgress.find((r: any) => r.regionNumber === encounter.region); if (region) region.bossDefeated = true; const next = p.regionProgress.find((r: any) => r.regionNumber === encounter.region + 1); if (next) next.isUnlocked = true; }
  let gearDropName: string | null = null; const drop = Math.random() < (encounter.rank === "Boss" ? 1 : encounter.rank === "Elite" ? 0.6 : 0.3);
  if (drop && p.inventory.length < 500) { const choices = gearCatalog.filter((g: any) => g.characterClass === p.characterClass && (g.level <= Math.max(1, p.level)) && (encounter.rank === "Boss" || g.rarity !== "Legendary")); const gear = choices[Math.floor(Math.random() * choices.length)]; if (gear) { p.inventory.push({ id: uid(), definitionID: gear.id, itemLevel: Math.max(1, Math.floor(Math.random() ** 2 * p.level) + 1), rarity: gear.rarity, acquiredAt: now(), upgradeCount: 0 }); gearDropName = gear.name; } }
  entry(state, "battle_reward", gold, material, p.characterClass, encounter.name); state.activeBattle = null;
  const nextRegionName = encounter.rank === "Boss" ? regions.find((region: any) => region.number === encounter.region + 1)?.name ?? null : null;
  state.lastBattleOutcome = { won: true, title: quick ? "Quick Victory" : "Victory", summary: `+${xp} XP · +${gold} gold · +${material} materials${discoveries.length ? ` · New: ${discoveries.join(", ")}` : ""}${gearDropName ? ` · Found ${gearDropName}` : ""}`, xp, currency: gold, material, gearDropName, encounterID: encounter.id, encounterName: encounter.name, regionCleared: encounter.rank === "Boss", nextRegionName };
}
function beginBattle(state: Save, encounterID: string) {
  const encounter = encounterCatalog.find(item => item.id === encounterID); if (!encounter) throw new Error("Encounter not found.");
  const p = progress(state); const region = p.regionProgress.find((r: any) => r.regionNumber === encounter.region);
  if (!region?.isUnlocked) throw new Error("This region is still sealed. Defeat your class's current regional boss first.");
  if (encounter.rank === "Boss" ? region.bossDefeated : p.encounterDefeatTimes[encounter.id] && Date.now() - Date.parse(p.encounterDefeatTimes[encounter.id]) < encounter.respawn * 1000) throw new Error("This encounter is resting and will return later.");
  const active = loadout(p); if (!active?.skillIDs.some((id: string | null) => id && p.unlockedSkills.some((s: any) => s.definitionID === id))) throw new Error("Equip at least one unlocked skill before battle.");
  const enemies = encounter.enemies.map((e: any) => ({ id: uid(), name: e.name, rank: encounter.rank, health: e.health, maxHealth: e.health, attack: e.attack, defense: e.defense, xpReward: e.xp, currencyReward: e.gold, materialReward: e.material, turnPattern: e.pattern ?? ["Basic Attack"], patternIndex: 0, telegraphedSkill: e.pattern?.[0] ?? null, statuses: [] }));
  p.lastRegionNumber = encounter.region; region.hasVisited = true;
  state.activeBattle = { id: uid(), encounterID, regionNumber: encounter.region, turn: 1, playerHealth: Math.min(p.currentHealth, derivedStats(p).maxHealth), currentMana: 12, maxMana: 12, minions: [], cooldowns: {}, skillUses: {}, enemies, playerStatuses: [], log: [`${encounter.name} blocks the path. Choose an action.`], startedAt: now() }; state.lastBattleOutcome = null;
}
function hit(enemy: any, damage: number, battle: any) { enemy.health = Math.max(0, enemy.health - Math.max(1, damage)); battle.log.push(`⚡ You deal ${Math.max(1, damage)} damage to ${enemy.name}.`); }
function resolveTurn(state: Save, payload: any) {
  const battle = state.activeBattle; const p = progress(state); const stats = derivedStats(p); const active = loadout(p); if (!battle) throw new Error("No battle is active.");
  const skill = skillCatalog.find((s: any) => s.id === payload.skillID); const skip = payload.action === "skip_turn";
  if (!skip && (!skill || !active.skillIDs.includes(skill.id) || !p.unlockedSkills.some((s: any) => s.definitionID === skill.id) || battle.currentMana < skill.manaCost || (battle.cooldowns[skill.id] ?? 0) > 0)) throw new Error("That skill is locked, cooling down, or unaffordable.");
  const target = battle.enemies.find((e: any) => e.id === payload.targetEnemyID && e.health > 0);
  if (!skip && skill.targetMode === "selectedEnemy" && !target) throw new Error("Choose a living enemy first.");
  if (skip) battle.log.push("⏭ Your action is skipped. The enemy phase continues.");
  else {
    battle.currentMana -= skill.manaCost; battle.cooldowns[skill.id] = skill.cooldownTurns + 1; battle.skillUses[skill.id] = (battle.skillUses[skill.id] ?? 0) + 1;
    if (["damage", "areaDamage"].includes(skill.role)) { const targets = skill.role === "areaDamage" ? battle.enemies.filter((e: any) => e.health > 0) : [target]; for (const e of targets) hit(e, stats.attack + skill.magnitude - e.defense, battle); }
    if (skill.role === "heal") battle.playerHealth = Math.min(stats.maxHealth, battle.playerHealth + skill.magnitude);
    if (skill.role === "summon") { battle.minions.push({ id: uid(), name: skill.name, attack: skill.magnitude, firstAttackTurn: battle.turn + 1 }); battle.log.push(`🦴 You summon ${skill.name}; it attacks next turn.`); }
    if (skill.role === "buff") { battle.playerStatuses.push({ effectID: "ward", magnitude: skill.magnitude, roundsRemaining: skill.durationRounds }); battle.log.push(`🛡 ${skill.name} guards you for ${skill.durationRounds} rounds.`); }
    if (skill.role === "debuff") { const enemies = skill.targetMode === "allLivingEnemies" ? battle.enemies.filter((e: any) => e.health > 0) : [target]; for (const e of enemies) e.statuses.push({ effectID: "weakened", magnitude: skill.magnitude, roundsRemaining: skill.durationRounds }); battle.log.push(`🌘 ${skill.name} weakens ${enemies.length > 1 ? "the enemy line" : target.name}.`); }
    battle.log.push(`${skill.icon ?? "✨"} ${skill.name} resolves.`);
  }
  for (const minion of battle.minions) if (minion.firstAttackTurn <= battle.turn) { const enemy = (target?.health > 0 ? target : battle.enemies.find((e: any) => e.health > 0)); if (enemy) hit(enemy, Math.max(1, Math.floor(stats.attack / 2) + minion.attack - enemy.defense), battle); }
  if (battle.enemies.every((e: any) => e.health <= 0)) { awardVictory(state, battle); return; }
  for (const enemy of battle.enemies.filter((e: any) => e.health > 0)) { const move = enemy.turnPattern[enemy.patternIndex % enemy.turnPattern.length]; const ward = battle.playerStatuses.reduce((n: number, x: any) => n + x.magnitude, 0); const weakened = enemy.statuses.reduce((n: number, x: any) => n + x.magnitude, 0); const damage = Math.max(1, enemy.attack + (move === "Basic Attack" ? 0 : 3) - stats.defense - ward - weakened); battle.playerHealth = Math.max(0, battle.playerHealth - damage); battle.log.push(`🔥 ${enemy.name} uses ${move} for ${damage} damage.`); enemy.patternIndex = (enemy.patternIndex + 1) % enemy.turnPattern.length; enemy.telegraphedSkill = enemy.turnPattern[enemy.patternIndex]; }
  Object.keys(battle.cooldowns).forEach(key => { battle.cooldowns[key] = Math.max(0, battle.cooldowns[key] - 1); });
  battle.playerStatuses = battle.playerStatuses.map((s: any) => ({ ...s, roundsRemaining: s.roundsRemaining - 1 })).filter((s: any) => s.roundsRemaining > 0);
  battle.enemies.forEach((e: any) => { e.statuses = e.statuses.map((s: any) => ({ ...s, roundsRemaining: s.roundsRemaining - 1 })).filter((s: any) => s.roundsRemaining > 0); });
  battle.currentMana = Math.min(battle.maxMana, battle.currentMana + 2); battle.turn++;
  if (battle.playerHealth === 0) { p.currentHealth = stats.maxHealth; p.lastRegionNumber = null; p.mapX = 0.13; p.mapY = 0.82; state.activeBattle = null; state.lastBattleOutcome = { won: false, title: "Defeat", summary: "Return to Sanctuary. Your earlier progress remains; battle rewards are forfeited.", xp: 0, currency: 0, material: 0 }; }
  else p.currentHealth = battle.playerHealth;
}

export function applyDemoAction(current: Save, action: string, payload: Record<string, any> = {}): Save {
  const state = structuredClone(current); const p = progress(state);
  switch (action) {
    case "update_character": state.character.name = String(payload.name).trim().slice(0, 24); state.character.avatarPresentation = payload.presentation; break;
    case "switch_class": if (state.activeBattle) throw new Error("Finish the battle before switching classes."); state.character.activeClass = payload.characterClass; break;
    case "save_map_position": if (payload.regionNumber && !p.regionProgress.find((r: any) => r.regionNumber === payload.regionNumber)?.isUnlocked) throw new Error("That region is locked."); p.mapX = Math.max(0.04, Math.min(0.96, payload.x)); p.mapY = Math.max(0.04, Math.min(0.96, payload.y)); if (payload.regionNumber) { p.lastRegionNumber = payload.regionNumber; p.regionProgress.find((r: any) => r.regionNumber === payload.regionNumber).hasVisited = true; } break;
    case "return_to_sanctuary": p.currentHealth = derivedStats(p).maxHealth; p.lastRegionNumber = null; p.mapX = 0.13; p.mapY = 0.82; break;
    case "create_loadout": if (p.loadouts.length >= 3) throw new Error("Maximum of three saved loadouts reached."); p.loadouts.push({ id: uid(), customName: null, skillIDs: Array(p.characterClass === "Wizard" ? 4 : 5).fill(null), equippedGearBySlot: {} }); break;
    case "delete_loadout": if (payload.loadoutID === p.activeLoadoutID || p.loadouts.length <= 1) throw new Error("Switch to another loadout before deleting this one."); p.loadouts = p.loadouts.filter((l: any) => l.id !== payload.loadoutID); break;
    case "rename_loadout": { const l = p.loadouts.find((i: any) => i.id === payload.loadoutID); if (!l) throw new Error("Loadout not found."); l.customName = String(payload.customName ?? "").trim() || null; break; }
    case "set_active_loadout": if (state.activeBattle) throw new Error("Finish the battle before switching loadouts."); p.activeLoadoutID = payload.loadoutID; break;
    case "clear_loadout": { const l = p.loadouts.find((i: any) => i.id === payload.loadoutID); if (!l) throw new Error("Loadout not found."); l.skillIDs = Array(p.characterClass === "Wizard" ? 4 : 5).fill(null); l.equippedGearBySlot = {}; break; }
    case "assign_skill": { const l = p.loadouts.find((i: any) => i.id === payload.loadoutID); if (!l) throw new Error("Loadout not found."); l.skillIDs[payload.skillSlot] = payload.skillID ?? null; break; }
    case "equip_gear": { const l = p.loadouts.find((i: any) => i.id === payload.loadoutID); const item = p.inventory.find((i: any) => i.id === payload.itemID); if (!l) throw new Error("Loadout not found."); if (item && gearCatalog.find((g: any) => g.id === item.definitionID)?.slot !== payload.gearSlot) throw new Error("That item belongs in a different slot."); if (payload.itemID) l.equippedGearBySlot[payload.gearSlot] = payload.itemID; else delete l.equippedGearBySlot[payload.gearSlot]; p.maxHealth = derivedStats(p).maxHealth; p.currentHealth = Math.min(p.currentHealth, p.maxHealth); break; }
    case "buy_gear": { const d = gearCatalog.find((g: any) => g.id === payload.itemID); if (!d || d.characterClass !== p.characterClass || state.character.currency < d.price || d.price <= 0) throw new Error("That item is not available or you need more currency."); if (p.inventory.length >= 500) throw new Error("Inventory full. Sell or remove an item first."); state.character.currency -= d.price; p.inventory.push({ id: uid(), definitionID: d.id, itemLevel: Math.min(p.level, d.level), rarity: d.rarity, acquiredAt: now(), upgradeCount: 0 }); state.shopRotation.purchasedByClass[p.characterClass].push(d.id); entry(state, "purchase", -d.price, 0, p.characterClass, d.name); break; }
    case "sell_gear": { const item = p.inventory.find((g: any) => g.id === payload.itemID); if (!item) throw new Error("Gear not found."); if (p.loadouts.some((l: any) => Object.values(l.equippedGearBySlot).includes(item.id))) throw new Error("Remove this item from all saved builds before selling it."); const price = Math.max(5, Math.floor((gearCatalog.find((g: any) => g.id === item.definitionID)?.price ?? 40) / 3)); p.inventory = p.inventory.filter((g: any) => g.id !== item.id); state.character.currency += price; entry(state, "sale", price, 0, p.characterClass, "Gear sale"); break; }
    case "upgrade_gear": { const item = p.inventory.find((g: any) => g.id === payload.itemID); const cost = 50 + item.itemLevel * 40; if (!item || item.itemLevel >= p.level || state.character.currency < cost || state.character.upgradeMaterial < 1) throw new Error("Upgrade requires one material and enough currency; gear must be below your class level."); state.character.currency -= cost; state.character.upgradeMaterial--; item.itemLevel++; item.upgradeCount++; entry(state, "upgrade", -cost, -1, p.characterClass, "Gear upgrade"); break; }
    case "refresh_shop": if (Date.now() >= Date.parse(state.shopRotation.refreshAt)) state.shopRotation = rotation(state.shopRotation.cycleID + 1); break;
    case "begin_battle": beginBattle(state, payload.encounterID); break;
    case "quick_victory": { const encounter = encounterCatalog.find(item => item.id === payload.encounterID); const stats = derivedStats(p); const power = stats.maxHealth * 0.08 + stats.attack * 2.4 + stats.defense * 1.5 + stats.speed + stats.critChance * 100 + stats.critDamage * 4; if (!encounter || encounter.rank === "Boss" || power < encounter.power * 2) throw new Error("Quick Victory requires 2× combat power and is not available for bosses."); beginBattle(state, payload.encounterID); state.activeBattle.enemies.forEach((e: any) => e.health = 0); awardVictory(state, state.activeBattle, true); break; }
    case "advance_turn": case "skip_turn": resolveTurn(state, { ...payload, action }); break;
    case "retreat": { const battle = state.activeBattle; if (!battle) throw new Error("No battle is active."); const cost = Math.ceil(derivedStats(p).maxHealth * 0.1); if (battle.playerHealth <= cost) { p.currentHealth = derivedStats(p).maxHealth; p.lastRegionNumber = null; p.mapX = 0.13; p.mapY = 0.82; state.lastBattleOutcome = { won: false, title: "Defeat", summary: "Retreat would defeat you. You return to Sanctuary at full health.", xp: 0, currency: 0, material: 0 }; } else { p.currentHealth = battle.playerHealth - cost; state.lastBattleOutcome = { won: false, title: "Retreated", summary: `You lose ${cost} health and return to the map. Battle rewards are forfeited.`, xp: 0, currency: 0, material: 0 }; } state.activeBattle = null; break; }
    case "dismiss_outcome": state.lastBattleOutcome = null; break;
    case "abandon_battle": state.activeBattle = null; state.lastBattleOutcome = null; break;
    default: throw new Error(`Unsupported demo action: ${action}`);
  }
  state.lastUpdatedAt = now(); return state;
}
