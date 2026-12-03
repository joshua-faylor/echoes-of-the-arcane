import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { applyDemoAction, createDemoSave } from "./demoEngine";
import { gameAction, supabase } from "./supabase";
import type { GameClass, Save, Screen } from "./types";

const DEMO_SAVE_KEY = "veilfront-demo-save-v1";
const AUDIO_KEY = "veilfront-audio-enabled-v1";
type GameContextValue = {
  session: any; save: Save | null; mode: "live" | "demo" | null; screen: Screen; isLoading: boolean; isProcessing: boolean; error: string | null; notice: string | null; audioEnabled: boolean;
  setScreen: (screen: Screen) => void; clearMessages: () => void; run: (action: string, payload?: Record<string, any>) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>; signUp: (email: string, password: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<void>; startDemo: (name: string, kind: GameClass) => Promise<void>; createCharacter: (name: string, kind: GameClass) => Promise<void>;
  signOut: () => Promise<void>; deleteAccount: () => Promise<void>; reload: () => Promise<void>; toggleAudio: () => void;
};
const GameContext = createContext<GameContextValue | null>(null);
export const useGame = () => { const value = useContext(GameContext); if (!value) throw new Error("GameProvider is missing."); return value; };

export function GameProvider({ children }: React.PropsWithChildren) {
  const musicRef = useRef<any>(null); const cuesRef = useRef<Record<string, any>>({}); const [audioReady, setAudioReady] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [session, setSession] = useState<any>(null); const [save, setSave] = useState<Save | null>(null); const [mode, setMode] = useState<GameContextValue["mode"]>(null);
  const [screen, setScreen] = useState<Screen>("Home"); const [isLoading, setIsLoading] = useState(true); const [isProcessing, setIsProcessing] = useState(false); const [error, setError] = useState<string | null>(null); const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true; let music: any = null; let cues: Record<string, any> = {};
    void import("expo-audio").then(async audio => {
      await audio.setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" });
      music = audio.createAudioPlaylist({ sources: [require("../../assets/audio/VeilfrontAmbient.wav")], loop: "single" });
      cues = { spell: audio.createAudioPlayer(require("../../assets/audio/SpellCast.wav")), impact: audio.createAudioPlayer(require("../../assets/audio/BattleWhoosh.wav")), coin: audio.createAudioPlayer(require("../../assets/audio/CoinChime.wav")), victory: audio.createAudioPlayer(require("../../assets/audio/VictoryChime.wav")), sanctuary: audio.createAudioPlayer(require("../../assets/audio/SanctuaryBell.wav")) };
      if (!mounted) { music.release(); Object.values(cues).forEach((player: any) => player.release()); return; }
      musicRef.current = music; cuesRef.current = cues; setAudioReady(true);
    }).catch(() => {});
    void AsyncStorage.getItem(AUDIO_KEY).then(value => setAudioEnabled(value === "true"));
    return () => { mounted = false; music?.release(); Object.values(cues).forEach((player: any) => player.release()); };
  }, []);
  useEffect(() => { if (!audioReady) return; if (audioEnabled) musicRef.current?.play(); else musicRef.current?.pause(); }, [audioEnabled, audioReady]);

  const toggleAudio = useCallback(() => {
    const next = !audioEnabled; setAudioEnabled(next); void AsyncStorage.setItem(AUDIO_KEY, String(next));
    if (next) musicRef.current?.play(); else musicRef.current?.pause();
  }, [audioEnabled]);
  const playCue = useCallback((cue: "spell" | "impact" | "coin" | "victory" | "sanctuary") => {
    if (!audioEnabled) return;
    const player = cuesRef.current[cue]; if (!player) return;
    void player.seekTo(0).then(() => player.play()).catch(() => {});
  }, [audioEnabled]);

  const restoreGuestSave = useCallback(async () => {
    const stored = await AsyncStorage.getItem(DEMO_SAVE_KEY);
    setSession(null);
    if (stored) { setMode("demo"); setSave(JSON.parse(stored)); setScreen("Home"); }
    else { setMode(null); setSave(null); }
  }, []);
  const reload = useCallback(async () => {
    setIsLoading(true);
    try {
      if (!supabase) { await restoreGuestSave(); return; }
      const { data } = await supabase.auth.getSession(); const currentSession = data.session;
      setSession(currentSession);
      if (currentSession) {
        setMode("live"); const response = await gameAction<{ state: Save | null }>("load_game");
        let state = response.state;
        if (state?.activeBattle) { const abandoned = await gameAction<{ state: Save }>("abandon_battle"); state = abandoned.state; setNotice("An interrupted battle was cleared. You’re back at base without a penalty."); }
        setSave(state);
      } else await restoreGuestSave();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not restore the hosted game."); }
    finally { setIsLoading(false); }
  }, [restoreGuestSave]);

  useEffect(() => {
    const initialRestore = setTimeout(() => { void reload(); }, 0);
    if (!supabase) return () => clearTimeout(initialRestore);
    let initialAuthEvent = true;
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      const isInitialEvent = initialAuthEvent; initialAuthEvent = false;
      setSession(nextSession); if (!nextSession) { if (isInitialEvent || event === "INITIAL_SESSION") void restoreGuestSave(); else { setMode(null); setSave(null); } }
      else { setMode("live"); setTimeout(() => reload(), 0); }
    });
    return () => { clearTimeout(initialRestore); data.subscription.unsubscribe(); };
  }, [reload, restoreGuestSave]);

  const run = useCallback(async (action: string, payload: Record<string, any> = {}) => {
    if (!save || !mode) throw new Error("Start a game before performing that action.");
    setIsProcessing(true); setError(null);
    try {
      if (["advance_turn", "skip_turn"].includes(action)) playCue(action === "skip_turn" ? "impact" : "spell");
      if (["buy_gear", "sell_gear", "upgrade_gear"].includes(action)) playCue("coin");
      if (action === "return_to_sanctuary") playCue("sanctuary");
      await new Promise(resolve => setTimeout(resolve, action === "advance_turn" || action === "skip_turn" ? 450 : 120));
      let updated: Save;
      if (mode === "live") { const response = await gameAction<{ state: Save }>(action, payload); updated = response.state; setSave(updated); }
      else { updated = applyDemoAction(save, action, payload); setSave(updated); await AsyncStorage.setItem(DEMO_SAVE_KEY, JSON.stringify(updated)); }
      if (!save.lastBattleOutcome?.won && updated.lastBattleOutcome?.won) playCue("victory");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "That action could not be completed.";
      const isBattleTurn = ["advance_turn", "skip_turn"].includes(action);
      const isConnectionFailure = /timeout|timed out|abort|fetch|network|connection/i.test(message);
      if (mode === "live" && isBattleTurn && isConnectionFailure) {
        try {
          const latest = await gameAction<{ state: Save | null }>("load_game");
          if (latest.state) {
            setSave(latest.state);
            setError("The battle response was delayed. Your latest saved battle state is restored; check the combat log before choosing again.");
          } else setError("The battle response was delayed. Your saved character could not be loaded; try reloading the game.");
        } catch {
          setError("The battle service did not respond. Your turn stopped waiting; check your connection and reload before continuing.");
        }
      } else setError(message);
      throw caught;
    }
    finally { setIsProcessing(false); }
  }, [mode, save, playCue]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!audioEnabled) { setAudioEnabled(true); void AsyncStorage.setItem(AUDIO_KEY, "true"); musicRef.current?.play(); }
    if (!supabase) throw new Error("Add Supabase settings to .env.local to enable hosted accounts.");
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password }); if (authError) throw authError;
    setSession(data.session); setMode("live"); const response = await gameAction<{ state: Save | null }>("load_game"); setSave(response.state); setScreen(response.state ? "Home" : "Home");
  }, [audioEnabled]);
  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error("Add Supabase settings to .env.local to enable hosted accounts.");
    const { data, error: authError } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: typeof window !== "undefined" ? window.location.origin + window.location.pathname : undefined } });
    if (authError) throw authError;
    if (!data.session) { setNotice("Check your email to confirm your account, then return here to sign in."); return false; }
    setSession(data.session); setMode("live"); setSave(null); return true;
  }, []);
  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error("Password reset email requires a configured Supabase project.");
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: typeof window !== "undefined" ? window.location.href : undefined }); if (authError) throw authError;
    setNotice("If this email has an account, a password reset message is on its way.");
  }, []);
  const startDemo = useCallback(async (name: string, kind: GameClass) => {
    if (!audioEnabled) { setAudioEnabled(true); void AsyncStorage.setItem(AUDIO_KEY, "true"); musicRef.current?.play(); }
    const stored = await AsyncStorage.getItem(DEMO_SAVE_KEY); let local: Save;
    if (stored) local = JSON.parse(stored); else { local = createDemoSave(name, kind); await AsyncStorage.setItem(DEMO_SAVE_KEY, JSON.stringify(local)); }
    setMode("demo"); setSave(local); setSession(null); setScreen("Home");
  }, [audioEnabled]);
  const createCharacter = useCallback(async (name: string, kind: GameClass) => {
    if (!mode) throw new Error("Sign in or start a guest demo first.");
    if (mode === "live") { const response = await gameAction<{ state: Save }>("create_character", { name, characterClass: kind, presentation: "Feminine" }); setSave(response.state); }
    else { const local = createDemoSave(name, kind); setSave(local); await AsyncStorage.setItem(DEMO_SAVE_KEY, JSON.stringify(local)); }
  }, [mode]);
  const signOut = useCallback(async () => {
    if (mode === "live" && supabase) await supabase.auth.signOut();
    setSession(null); setMode(null); setSave(null); setScreen("Home");
  }, [mode]);
  const deleteAccount = useCallback(async () => {
    if (mode === "live") { await gameAction("delete_account"); await supabase?.auth.signOut(); }
    else await AsyncStorage.removeItem(DEMO_SAVE_KEY);
    setSession(null); setMode(null); setSave(null); setScreen("Home"); setNotice("Your account and its game data have been deleted.");
  }, [mode]);
  const clearMessages = useCallback(() => { setError(null); setNotice(null); }, []);
  const value = useMemo<GameContextValue>(() => ({ session, save, mode, screen, isLoading, isProcessing, error, notice, audioEnabled, setScreen, clearMessages, run, signIn, signUp, resetPassword, startDemo, createCharacter, signOut, deleteAccount, reload, toggleAudio }), [session, save, mode, screen, isLoading, isProcessing, error, notice, audioEnabled, setScreen, clearMessages, run, signIn, signUp, resetPassword, startDemo, createCharacter, signOut, deleteAccount, reload, toggleAudio]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
