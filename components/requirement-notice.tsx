import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { Colors } from "@/constants/theme";

/** What a feature needs that the user doesn't have right now. */
export type Requirement = "account" | "internet";

const REQUIREMENT = {
  account: {
    icon: "account-lock-outline",
    label: "Account required",
    color: "#7b5800",
    background: "#FFF4D6",
  },
  internet: {
    icon: "wifi-off",
    label: "Needs internet",
    color: "#a23b2a",
    background: "#FDE7E2",
  },
} as const;

/** Small label that marks a feature as unavailable and says why. */
export function RequirementPill({
  requirement,
  style,
}: {
  requirement: Requirement;
  style?: StyleProp<ViewStyle>;
}) {
  const r = REQUIREMENT[requirement];
  return (
    <View
      style={[styles.pill, { backgroundColor: r.background }, style]}
      accessibilityLabel={r.label}
    >
      <MaterialCommunityIcons name={r.icon} size={13} color={r.color} />
      <Text style={[styles.pillText, { color: r.color }]}>{r.label}</Text>
    </View>
  );
}

/** Thin strip shown at the top of a screen while the device is offline. */
export function OfflineBanner({ message }: { message: string }) {
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <MaterialCommunityIcons name="wifi-off" size={16} color={REQUIREMENT.internet.color} />
      <Text style={styles.bannerText}>{message}</Text>
    </View>
  );
}

type Action = { label: string; onPress: () => void };

/** Full-screen explanation shown in place of a feature that can't be used. */
export function RequirementGate({
  requirement,
  title,
  message,
  primary,
  secondary,
}: {
  requirement: Requirement;
  title: string;
  message: string;
  primary?: Action;
  secondary?: Action;
}) {
  const r = REQUIREMENT[requirement];
  return (
    <View style={styles.gate}>
      <View style={[styles.gateIcon, { backgroundColor: r.background }]}>
        <MaterialCommunityIcons name={r.icon} size={40} color={r.color} />
      </View>
      <RequirementPill requirement={requirement} style={styles.gatePill} />
      <Text style={styles.gateTitle}>{title}</Text>
      <Text style={styles.gateMessage}>{message}</Text>
      {primary && (
        <Pressable
          style={({ pressed }) => [styles.primaryButton, { opacity: pressed ? 0.85 : 1 }]}
          onPress={primary.onPress}
        >
          <Text style={styles.primaryButtonText}>{primary.label}</Text>
        </Pressable>
      )}
      {secondary && (
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, { opacity: pressed ? 0.7 : 1 }]}
          onPress={secondary.onPress}
        >
          <Text style={styles.secondaryButtonText}>{secondary.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillText: { fontSize: 11, fontWeight: "600" },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: REQUIREMENT.internet.background,
  },
  bannerText: { flex: 1, fontSize: 13, color: REQUIREMENT.internet.color, fontWeight: "500" },
  gate: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  gateIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  gatePill: { alignSelf: "center" },
  gateTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.ui.textPrimary,
    textAlign: "center",
    marginTop: 4,
  },
  gateMessage: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.ui.textSecondary,
    textAlign: "center",
    marginBottom: 12,
  },
  primaryButton: {
    alignSelf: "stretch",
    backgroundColor: Colors.agribot.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryButtonText: { color: Colors.ui.white, fontSize: 16, fontWeight: "600" },
  secondaryButton: {
    alignSelf: "stretch",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.agribot.primary,
  },
  secondaryButtonText: { color: Colors.agribot.primary, fontSize: 16, fontWeight: "600" },
});
