import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();
export const liveBackendAvailable = Boolean(url && key && !url.includes("YOUR_") && !key.includes("YOUR_"));
export const supabase: SupabaseClient | null = liveBackendAvailable
  ? createClient(url!, key!, { auth: { storage: Platform.OS === "web" ? undefined : AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } })
  : null;
export async function gameAction<T = any>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  if (!supabase) throw new Error("The hosted backend is not configured in this build.");
  const { data, error } = await supabase.functions.invoke("game-api", { body: { action, ...payload }, timeout: 12000 });
  if (error) throw new Error(error.message || "The game service could not complete that action.");
  if (data?.error) throw new Error(data.error);
  return data as T;
}
