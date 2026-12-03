export type GameClass = "Wizard" | "Necromancer";
export type Save = {
  character: { name: string; avatarPresentation: "Masculine" | "Feminine"; activeClass: GameClass; currency: number; upgradeMaterial: number };
  classes: any[]; economy: any[]; activeBattle: any | null; lastBattleOutcome: any | null; lastUpdatedAt: string; shopRotation?: any;
};
export type Screen = "Home" | "Explore" | "Gear" | "Shop" | "Guild" | "Profile";
