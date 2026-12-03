import { extraEncounters, extraGear, extraSkills, regions } from "./expandedContent";
export { extraEncounters, extraGear, extraSkills, regions };

const oldSkillRows: any[] = [
  ["wizard-ember-bolt", "Ember Bolt", "Wizard", "damage", "selectedEnemy", 1, 0, 0, 18, 0, "A focused bolt of flame.", "🔥"],
  ["wizard-frost-shard", "Frost Shard", "Wizard", "damage", "selectedEnemy", 2, 3, 0, 30, 0, "Piercing ice with reliable damage.", "❄️"],
  ["wizard-starfall", "Starfall", "Wizard", "areaDamage", "allLivingEnemies", 3, 6, 1, 15, 0, "Strikes every living enemy.", "☄️"],
  ["wizard-mend", "Mend", "Wizard", "heal", "player", 4, 5, 1, 28, 0, "Restore health without leaving the fight.", "💠"],
  ["necromancer-grave-swarm", "Grave Swarm", "Necromancer", "summon", "selectedEnemy", 1, 4, 0, 8, 0, "Raise a group of small bone minions.", "💀"],
  ["necromancer-bone-guard", "Bone Guard", "Necromancer", "summon", "selectedEnemy", 2, 4, 1, 12, 0, "Raise a sturdy skeletal guardian.", "🛡️"],
  ["necromancer-wraith", "Wraith Captain", "Necromancer", "summon", "selectedEnemy", 4, 7, 2, 22, 0, "Summon a powerful wraith.", "👻"],
  ["necromancer-soul-lash", "Soul Lash", "Necromancer", "damage", "selectedEnemy", 1, 2, 0, 13, 0, "Strike one enemy with a soul-bound lash.", "🕸️"],
  ["necromancer-grave-veil", "Grave Veil", "Necromancer", "buff", "player", 3, 4, 2, 4, 2, "Reduce incoming damage for two rounds.", "🌑"],
].map(([id, name, characterClass, role, targetMode, unlockLevel, manaCost, cooldownTurns, magnitude, durationRounds, description, icon]) => ({ id, name, characterClass, role, targetMode, unlockLevel, manaCost, cooldownTurns, magnitude, durationRounds, description, icon }));
export const skillCatalog = [...oldSkillRows, ...extraSkills.map(s => ({ ...s, icon: s.role === "heal" ? "💠" : s.role === "areaDamage" ? "✴️" : s.role === "summon" ? "🦴" : s.role === "buff" ? "🛡️" : s.characterClass === "Wizard" ? "✨" : "☠️" }))];

export const baseGear: any[] = [
  ["common-wizard-staff", "Apprentice Staff", "Wizard", "Staff", "Common", 1, 0, { attack: 3 }, "Apprentice"], ["common-wizard-chest", "Apprentice Robe", "Wizard", "Chest", "Common", 1, 0, { maxHealth: 12, defense: 2 }, "Apprentice"],
  ["common-necro-staff", "Gravewood Scepter", "Necromancer", "Staff", "Common", 1, 0, { maxHealth: 6, attack: 2 }, "Gravewood"], ["common-necro-chest", "Boneweave Mantle", "Necromancer", "Chest", "Common", 1, 0, { maxHealth: 15, defense: 1 }, "Gravewood"],
  ["common-trail-boots", "Trail Boots", "Wizard", "Boots", "Common", 1, 80, { speed: 1 }, null], ["common-iron-gloves", "Iron Thread Gloves", "Wizard", "Gloves", "Common", 1, 100, { attack: 1, defense: 1 }, null],
  ["common-ash-hood", "Ashweave Hood", "Wizard", "Head", "Common", 1, 65, { maxHealth: 5, defense: 1 }, "Apprentice"], ["common-apprentice-gloves", "Apprentice Gloves", "Wizard", "Gloves", "Common", 1, 70, { attack: 1 }, "Apprentice"],
  ["common-necro-head", "Gravewatch Cowl", "Necromancer", "Head", "Common", 1, 65, { maxHealth: 7, defense: 1 }, "Gravewood"], ["common-necro-boots", "Bonewalker Boots", "Necromancer", "Boots", "Common", 1, 80, { maxHealth: 4, speed: 1 }, "Gravewood"],
  ["common-necro-gloves", "Gravegrip Gloves", "Necromancer", "Gloves", "Common", 1, 70, { attack: 1, defense: 1 }, "Gravewood"], ["common-necro-accessory", "Ashen Phylactery", "Necromancer", "Accessory", "Common", 1, 90, { maxHealth: 8 }, "Gravewood"],
  ["rare-moon-ring", "Moonlit Focus Ring", "Wizard", "Accessory", "Rare", 3, 260, { attack: 3, critChance: 0.03 }, "Moonlit"], ["rare-ossuary-charm", "Ossuary Charm", "Necromancer", "Accessory", "Rare", 3, 250, { maxHealth: 18, attack: 2 }, "Ossuary"],
  ["epic-phoenix-focus", "Phoenixheart Focus", "Wizard", "Staff", "Epic", 8, 800, { attack: 12, critChance: 0.04 }, "Phoenixheart", "ember_echo"], ["epic-ossuary-circlet", "Ossuary Archon Circlet", "Necromancer", "Head", "Epic", 8, 800, { maxHealth: 24, defense: 4 }, "Ossuary", "gravebound"],
  ["legendary-sunstorm-staff", "Sunstorm, Veilbreaker", "Wizard", "Staff", "Legendary", 15, 0, { attack: 24, critDamage: 0.25 }, "Veilbreaker", "ember_echo"], ["legendary-crown-of-ashes", "Crown of the Unquiet", "Necromancer", "Head", "Legendary", 15, 0, { maxHealth: 45, defense: 8 }, "Unquiet", "gravebound"],
].map(([id, name, characterClass, slot, rarity, level, price, stats, set, specialEffect]) => ({ id, name, characterClass, slot, rarity, level, price, stats, set, ...(specialEffect ? { specialEffect } : {}) }));
export const gearCatalog = [...baseGear, ...extraGear];

const early: any[] = [
  { id: "r1-hounds", name: "Grave Hounds", region: 1, rank: "Normal", power: 22, respawn: 60, enemies: [{ name: "Grave Hound", health: 32, attack: 7, defense: 1, xp: 18, gold: 12, material: 1 }] },
  { id: "r1-wisps", name: "Ash Wisps", region: 1, rank: "Normal", power: 26, respawn: 60, enemies: [{ name: "Ash Wisp", health: 24, attack: 9, defense: 0, xp: 16, gold: 10, material: 1 }, { name: "Ash Wisp", health: 24, attack: 9, defense: 0, xp: 16, gold: 10, material: 1 }] },
  { id: "r1-elite", name: "The Rotted Sentinel", region: 1, rank: "Elite", power: 42, respawn: 300, enemies: [{ name: "Rotted Sentinel", health: 82, attack: 11, defense: 3, xp: 54, gold: 45, material: 3, pattern: ["Crushing Blow", "Basic Strike", "Grave Pulse"] }] },
  { id: "r1-boss", name: "The Hollow Warden", region: 1, rank: "Boss", power: 65, respawn: 0, enemies: [{ name: "The Hollow Warden", health: 155, attack: 14, defense: 5, xp: 180, gold: 140, material: 8, pattern: ["Warden's Cleave", "Basic Strike", "Grave Pulse"] }] },
  { id: "r2-hollows", name: "Hollow Stalkers", region: 2, rank: "Normal", power: 72, respawn: 60, enemies: [{ name: "Hollow Stalker", health: 55, attack: 12, defense: 3, xp: 30, gold: 22, material: 1 }, { name: "Hollow Stalker", health: 55, attack: 12, defense: 3, xp: 30, gold: 22, material: 1 }] },
  { id: "r2-elite", name: "The Veilbound Knight", region: 2, rank: "Elite", power: 105, respawn: 300, enemies: [{ name: "Veilbound Knight", health: 138, attack: 17, defense: 6, xp: 115, gold: 90, material: 4, pattern: ["Veil Rend", "Guarded Step", "Veil Rend"] }] },
  { id: "r2-boss", name: "The Mourning Sovereign", region: 2, rank: "Boss", power: 155, respawn: 0, enemies: [{ name: "Mourning Sovereign", health: 290, attack: 23, defense: 9, xp: 500, gold: 360, material: 14, pattern: ["Sovereign's Fall", "Basic Strike", "Soul Tempest", "Basic Strike"] }] },
];
export const encounterCatalog = [...early, ...extraEncounters];
export const encounterPositions: Record<string, [number, number]> = {
  "r1-hounds": [0.27, 0.57], "r1-wisps": [0.57, 0.35], "r1-elite": [0.77, 0.23], "r1-boss": [0.89, 0.16], "r2-hollows": [0.31, 0.58], "r2-elite": [0.68, 0.34], "r2-boss": [0.88, 0.18],
};
for (const region of regions.filter(item => item.number > 2)) encounterCatalog.filter(item => item.region === region.number).forEach((item, index) => {
  encounterPositions[item.id] = index < 5 ? [0.23 + (index % 3) * 0.22, 0.65 - Math.floor(index / 3) * 0.2] : index === 5 ? [0.71, 0.3] : [0.88, 0.16];
});
export const skillsByClass = (characterClass: string) => skillCatalog.filter(skill => skill.characterClass === characterClass);
