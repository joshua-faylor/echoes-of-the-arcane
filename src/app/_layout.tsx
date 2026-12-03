import { Stack } from "expo-router";
import { Head } from "expo-router/head";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { GameProvider } from "../lib/GameContext";
import { colors } from "../lib/theme";

export default function RootLayout() {
  return <GameProvider><Head><title>Echoes of the Arcane</title><meta name="description" content="Explore the frontier, master your spells, and uncover the truth behind the Veilfall." /></Head><StatusBar style="light" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ink } }}><Stack.Screen name="index" options={{ title: "Echoes of the Arcane" }} /></Stack></GameProvider>;
}
