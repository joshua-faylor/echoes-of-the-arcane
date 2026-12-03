import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { GameProvider } from "../lib/GameContext";
import { colors } from "../lib/theme";

export default function RootLayout() {
  return <GameProvider><StatusBar style="light" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ink } }}><Stack.Screen name="index" /></Stack></GameProvider>;
}
