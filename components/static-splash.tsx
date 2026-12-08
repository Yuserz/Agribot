import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { Colors } from "@/constants/theme";

const LOGO_SIZE = 128;

/**
 * Static launch screen: logo and app name, no loading indicator.
 *
 * The logo sits dead-centre, where the native splash (app.json) draws it, so
 * the hand-off from native to JS splash doesn't jump. The name hangs below.
 */
export function StaticSplash() {
  return (
    <View style={styles.container} accessibilityLabel="AgriBot">
      <Image
        source={require("@/assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      <View style={styles.titleWrap}>
        <Text style={styles.title}>AgriBot</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.ui.white,
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  titleWrap: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    marginTop: LOGO_SIZE / 2 + 8,
    alignItems: "center",
  },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.agribot.primary,
    letterSpacing: 0.5,
  },
});
