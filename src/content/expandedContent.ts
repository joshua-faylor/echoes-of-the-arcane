export type GameClass = "Wizard" | "Necromancer";
export type SkillDefinition = {
  id: string; name: string; characterClass: GameClass; role: "damage" | "areaDamage" | "heal" | "buff" | "debuff" | "summon";
  targetMode: "player" | "selectedEnemy" | "allLivingEnemies"; unlockLevel: number; manaCost: number;
  cooldownTurns: number; magnitude: number; durationRounds: number; description: string;
};
const s = (id: string, name: string, characterClass: GameClass, role: SkillDefinition["role"], targetMode: SkillDefinition["targetMode"], unlockLevel: number, manaCost: number, cooldownTurns: number, magnitude: number, durationRounds: number, description: string): SkillDefinition => ({ id, name, characterClass, role, targetMode, unlockLevel, manaCost, cooldownTurns, magnitude, durationRounds, description });
export const extraSkills: SkillDefinition[] = [
  s("wizard-cinder-storm", "Cinder Storm", "Wizard", "areaDamage", "allLivingEnemies", 5, 7, 2, 20, 0, "A ring of fire sweeps across every foe."),
  s("wizard-tidal-lance", "Tidal Lance", "Wizard", "damage", "selectedEnemy", 6, 4, 0, 38, 0, "A compressed lance of water pierces one enemy."),
  s("wizard-glacial-aegis", "Glacial Aegis", "Wizard", "buff", "player", 7, 5, 2, 7, 2, "A layered ice shield softens incoming strikes."),
  s("wizard-tempest-chain", "Tempest Chain", "Wizard", "areaDamage", "allLivingEnemies", 9, 9, 2, 25, 0, "Lightning jumps between all living enemies."),
  s("wizard-prismatic-surge", "Prismatic Surge", "Wizard", "heal", "player", 11, 8, 3, 42, 0, "Restore a large measure of health."),
  s("wizard-scorch-mark", "Scorch Mark", "Wizard", "debuff", "selectedEnemy", 13, 5, 1, 4, 2, "A lingering mark weakens its target."),
  s("wizard-astral-comet", "Astral Comet", "Wizard", "areaDamage", "allLivingEnemies", 16, 12, 3, 34, 0, "Call down a star-forged impact on the field."),
  s("wizard-mirror-ward", "Mirror Ward", "Wizard", "buff", "player", 19, 8, 3, 10, 3, "A reflective ward stacks protection over time."),
  s("necromancer-bone-battalion", "Bone Battalion", "Necromancer", "summon", "selectedEnemy", 5, 7, 1, 15, 0, "Raise three disciplined skeletal soldiers."),
  s("necromancer-rot-cloud", "Rot Cloud", "Necromancer", "debuff", "allLivingEnemies", 6, 6, 2, 5, 2, "A creeping haze weakens the whole enemy line."),
  s("necromancer-soul-siphon", "Soul Siphon", "Necromancer", "damage", "selectedEnemy", 7, 5, 1, 34, 0, "Tear a thread of life from one foe."),
  s("necromancer-grave-choir", "Grave Choir", "Necromancer", "summon", "selectedEnemy", 9, 9, 2, 20, 0, "Call a spectral chorus that strikes next turn."),
  s("necromancer-bone-bulwark", "Bone Bulwark", "Necromancer", "buff", "player", 11, 6, 2, 8, 2, "A ribbed barrier absorbs part of the next attacks."),
  s("necromancer-wither-wave", "Wither Wave", "Necromancer", "areaDamage", "allLivingEnemies", 13, 8, 2, 22, 0, "A pulse of grave energy strikes every foe."),
  s("necromancer-lost-knight", "Lost Knight", "Necromancer", "summon", "selectedEnemy", 16, 12, 3, 31, 0, "Bind an ancient knight to your command."),
  s("necromancer-last-rites", "Last Rites", "Necromancer", "heal", "player", 19, 9, 3, 38, 0, "Convert a fallen enemy's echo into health."),
];
export type GearDefinition = { id: string; name: string; characterClass: GameClass; slot: "Head" | "Chest" | "Boots" | "Gloves" | "Staff" | "Accessory"; rarity: "Common" | "Rare" | "Epic" | "Legendary"; price: number; level: number; stats: Record<string, number>; set: string | null; specialEffect?: string };
const gearSeeds: [string, GameClass, GearDefinition["slot"], GearDefinition["rarity"], number, number, Record<string, number>, string, string?][] = [
  ["wizard", "Wizard", "Head", "Common", 2, 130, { maxHealth: 8, defense: 2 }, "Dawnweave"], ["wizard", "Wizard", "Chest", "Rare", 4, 290, { maxHealth: 22, defense: 4 }, "Stormglass"],
  ["wizard", "Wizard", "Boots", "Rare", 5, 320, { speed: 2, defense: 2 }, "Stormglass"], ["wizard", "Wizard", "Gloves", "Epic", 8, 820, { attack: 7, critChance: 0.025 }, "Starfall", "ember_echo"],
  ["wizard", "Wizard", "Accessory", "Epic", 9, 900, { maxHealth: 18, attack: 4, critDamage: 0.1 }, "Starfall", "ember_echo"], ["wizard", "Wizard", "Chest", "Legendary", 16, 0, { maxHealth: 48, defense: 9 }, "Worldfire", "ember_echo"],
  ["necromancer", "Necromancer", "Head", "Rare", 3, 260, { maxHealth: 15, defense: 3 }, "Hollow King"], ["necromancer", "Necromancer", "Chest", "Rare", 4, 300, { maxHealth: 23, defense: 3 }, "Hollow King"],
  ["necromancer", "Necromancer", "Boots", "Epic", 8, 780, { maxHealth: 15, speed: 3 }, "Night Regent", "gravebound"], ["necromancer", "Necromancer", "Gloves", "Epic", 9, 850, { attack: 7, defense: 3 }, "Night Regent", "gravebound"],
  ["necromancer", "Necromancer", "Accessory", "Legendary", 16, 0, { maxHealth: 50, critDamage: 0.2 }, "Eternal Court", "gravebound"], ["necromancer", "Necromancer", "Staff", "Rare", 5, 310, { attack: 4, maxHealth: 8 }, "Ossuary"],
  ["wizard", "Wizard", "Accessory", "Rare", 6, 390, { critChance: 0.04, speed: 1 }, "Glowtide"], ["wizard", "Wizard", "Chest", "Rare", 7, 430, { maxHealth: 25, defense: 3 }, "Azure Mantle"],
  ["wizard", "Wizard", "Boots", "Epic", 10, 1050, { speed: 4, maxHealth: 16 }, "Tempest"], ["wizard", "Wizard", "Gloves", "Epic", 12, 1190, { attack: 10, critChance: 0.03 }, "Astral"],
  ["wizard", "Wizard", "Staff", "Epic", 14, 1370, { attack: 16, critDamage: 0.15 }, "Tidal Focus", "ember_echo"], ["wizard", "Wizard", "Head", "Legendary", 20, 0, { maxHealth: 42, critChance: 0.08 }, "Atlas Crown", "ember_echo"],
  ["necromancer", "Necromancer", "Staff", "Rare", 6, 390, { attack: 5, critDamage: 0.08 }, "Hollow Regent"], ["necromancer", "Necromancer", "Chest", "Rare", 7, 420, { maxHealth: 29, defense: 4 }, "Reaper's Shroud"],
  ["necromancer", "Necromancer", "Boots", "Epic", 10, 1000, { speed: 3, maxHealth: 23 }, "Night Regent"], ["necromancer", "Necromancer", "Gloves", "Epic", 12, 1180, { attack: 9, critChance: 0.035 }, "Ossuary"],
  ["necromancer", "Necromancer", "Accessory", "Epic", 14, 1350, { maxHealth: 28, attack: 5 }, "Soulglass", "gravebound"], ["necromancer", "Necromancer", "Chest", "Legendary", 20, 0, { maxHealth: 58, defense: 10 }, "Grave Sovereign", "gravebound"],
];
export const extraGear: GearDefinition[] = gearSeeds.map(([prefix, characterClass, slot, rarity, level, price, stats, set, specialEffect]) => {
  const names: Record<string, string> = { "wizard-Head": "Dawnweave Circlet", "wizard-Chest": rarity === "Legendary" ? "Mantle of the First Flame" : "Stormglass Mantle", "wizard-Boots": "Stormglass Treads", "wizard-Gloves": "Starfall Grips", "wizard-Accessory": "Cometglass Sigil", "necromancer-Head": "Hollow King's Visage", "necromancer-Chest": "Hollow King's Shroud", "necromancer-Boots": "Night Regent's Steps", "necromancer-Gloves": "Night Regent's Clasp", "necromancer-Accessory": "Heart of the Eternal Court", "necromancer-Staff": "Ossuary Branch" };
  const key = `${prefix}-${slot}`;
  return { id: `${rarity.toLowerCase()}-${prefix}-${slot.toLowerCase()}-${level}`, name: names[key] ?? `${set} ${slot}`, characterClass, slot, rarity, price, level, stats, set, ...(specialEffect ? { specialEffect } : {}) };
});
export const regions = [
  { number: 1, id: "ashen-crossing", name: "Ashen Crossing", subtitle: "The fallen road", palette: ["#221f22", "#5e4638", "#d2914b"], mapAsset: "ashen", bossName: "The Hollow Warden", bossID: "r1-boss" },
  { number: 2, id: "whispering-wilds", name: "Whispering Wilds", subtitle: "Where roots remember", palette: ["#172527", "#315441", "#98c07a"], mapAsset: "wilds", bossName: "The Mourning Sovereign", bossID: "r2-boss" },
  { number: 3, id: "moonfen-marsh", name: "Moonfen Marsh", subtitle: "The drowned lanterns", palette: ["#122a31", "#28555c", "#73cbd1"], mapAsset: "wilds", bossName: "The Lantern-Eater", bossID: "r3-boss" },
  { number: 4, id: "glassfall-ruins", name: "Glassfall Ruins", subtitle: "A city caught in crystal", palette: ["#272238", "#57446d", "#c2a8f5"], mapAsset: "ashen", bossName: "The Shard Matriarch", bossID: "r4-boss" },
  { number: 5, id: "embercrown-peaks", name: "Embercrown Peaks", subtitle: "The mountain still burns", palette: ["#311f1a", "#7d392a", "#ff9c52"], mapAsset: "ashen", bossName: "The Cinder Colossus", bossID: "r5-boss" },
  { number: 6, id: "the-veil", name: "The Veil", subtitle: "The war's quiet heart", palette: ["#211e32", "#453a68", "#d6bf9f"], mapAsset: "wilds", bossName: "The Veil Sovereign", bossID: "r6-boss" },
];
export type EncounterDefinition = { id: string; name: string; region: number; rank: "Normal" | "Elite" | "Boss"; power: number; respawn: number; enemies: { name: string; health: number; attack: number; defense: number; xp: number; gold: number; material: number; pattern?: string[] }[] };
const regionThemes = [
  { creatures: ["Moonfen Leech", "Drowned Wisp", "Reed Stalker", "Bogling", "Lantern Moth"], elite: "The Mirebound Keeper", boss: "The Lantern-Eater", moves: ["Blackwater Slam", "Gasping Pull", "Lantern Flare"] },
  { creatures: ["Glassback Hound", "Prism Wisp", "Shiverling", "Shardling", "Crystal Mite"], elite: "The Splintered Curator", boss: "The Shard Matriarch", moves: ["Prism Break", "Mirror Guard", "Shatterwave"] },
  { creatures: ["Cinder Imp", "Ashen Ram", "Lava Wisp", "Coalwing", "Basalt Crawler"], elite: "The Furnace Herald", boss: "The Cinder Colossus", moves: ["Magma Fist", "Molten Guard", "Eruption"] },
  { creatures: ["Veil Echo", "Nameless Page", "Hush Stalker", "Waking Shade", "Null Wisp"], elite: "The Unwritten Knight", boss: "The Veil Sovereign", moves: ["Silence Falls", "Folded Step", "World's End"] },
];
export const extraEncounters: EncounterDefinition[] = regionThemes.flatMap((theme, index) => {
  const region = index + 3; const tier = region; const scale = tier * tier;
  const normals = theme.creatures.map((name, i): EncounterDefinition => ({ id: `r${region}-patrol-${i + 1}`, name: `${name} Patrol`, region, rank: "Normal", power: 38 * tier + i * 6, respawn: 60, enemies: [{ name, health: 24 * tier + i * 5, attack: 5 + tier * 2 + i, defense: tier, xp: 25 + scale * 4 + i * 3, gold: 18 + scale * 3 + i * 2, material: 1 + (i === 4 ? 1 : 0) }] }));
  const elite: EncounterDefinition = { id: `r${region}-elite`, name: theme.elite, region, rank: "Elite", power: 58 * tier, respawn: 300, enemies: [{ name: theme.elite, health: 70 * tier, attack: 8 + tier * 3, defense: tier * 2, xp: 90 * tier, gold: 55 * tier, material: 4 + tier, pattern: theme.moves }] };
  const boss: EncounterDefinition = { id: `r${region}-boss`, name: theme.boss, region, rank: "Boss", power: 90 * tier, respawn: 0, enemies: [{ name: theme.boss, health: 150 * tier, attack: 9 + tier * 3, defense: tier * 2 + 1, xp: 210 * tier, gold: 120 * tier, material: 8 + tier * 2, pattern: theme.moves }] };
  return [...normals, elite, boss];
});
