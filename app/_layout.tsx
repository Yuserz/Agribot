import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import "react-native-reanimated";

import { StaticSplash } from "@/components/static-splash";
import { AuthProvider, useAuth } from "@/context/auth";
import { BotpressProvider } from "@/context/botpress";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Keep the splash up briefly so it doesn't flash past on fast devices.
const MIN_SPLASH_MS = 1000;

function RootNavigator() {
  const { session, isGuest, loading } = useAuth();
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  // Signed-in users and guests use the app; everyone else starts at welcome.
  // When these flags change (sign in, continue as guest, log out), the guards
  // move the user to the right screen on their own.
  const inApp = !!session || isGuest;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={inApp} redirectTo="/welcome">
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={!inApp} redirectTo="/">
          <Stack.Screen name="welcome" />
        </Stack.Protected>
        <Stack.Protected guard={!session} redirectTo="/">
          <Stack.Screen name="auth" />
        </Stack.Protected>
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", headerShown: true, title: "Modal" }}
        />
      </Stack>
      {/* Covers the navigator until the stored session is read, so the first
          screen shown is already the right one. */}
      {(loading || !minTimeElapsed) && <StaticSplash />}
    </>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <BotpressProvider>
        <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
          <RootNavigator />
          <StatusBar style="auto" />
        </ThemeProvider>
      </BotpressProvider>
    </AuthProvider>
  );
}
