import { OfflineBanner, RequirementPill } from "@/components/requirement-notice";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/context/auth";
import { useIsOnline } from "@/hooks/use-online";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp,
  ZoomIn,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

interface FeatureItem {
  id: number;
  title: string;
  description: string;
}

const features: FeatureItem[] = [
  { id: 1, title: "Expert Guidance", description: "Get answers on planting, care, and harvesting" },
  { id: 2, title: "Sustainable Practices", description: "Learn eco-friendly farming methods" },
  { id: 3, title: "24/7 Support", description: "Get help anytime, anywhere" },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { continueAsGuest } = useAuth();
  const online = useIsOnline();

  // The root layout's route guards open the app once guest mode is on.
  const handleGuest = () => continueAsGuest();

  return (
    <SafeAreaView style={styles.container}>
      {!online && (
        <OfflineBanner message="You're offline. Signing in needs internet, but you can continue as a guest." />
      )}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Logo */}
        <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.logoContainer}>
          <View style={styles.logoBox}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Title */}
        <Animated.View entering={FadeInDown.delay(280).duration(500)}>
          <Text style={styles.title}>Welcome to AgriBot</Text>
        </Animated.View>

        {/* Subtitle */}
        <Animated.View entering={FadeInDown.delay(420).duration(500)}>
          <Text style={styles.subtitle}>Your expert guide for sustainable dragon fruit farming</Text>
        </Animated.View>

        {/* Features */}
        <View style={styles.featuresContainer}>
          {features.map((feature, index) => (
            <Animated.View
              key={feature.id}
              entering={FadeInRight.delay(580 + index * 130).duration(450)}
              style={styles.featureItem}
            >
              <LinearGradient
                colors={["#25d366", Colors.agribot.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.featureNumber}
              >
                <Text style={styles.featureNumberText}>{feature.id}</Text>
              </LinearGradient>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Buttons */}
        <Animated.View entering={FadeInUp.delay(1020).duration(500)} style={styles.buttonsContainer}>
          <Pressable
            style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
            onPress={() => router.push("/auth/signup")}
          >
            <LinearGradient
              colors={["#25d366", Colors.agribot.primary, Colors.agribot.dark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
              <Text style={styles.arrowIcon}>→</Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.secondaryButton, { opacity: pressed ? 0.85 : 1 }]}
            onPress={() => router.push("/auth/login")}
          >
            <Text style={styles.secondaryButtonText}>I Already Have an Account</Text>
          </Pressable>

          {!online && (
            <View style={styles.pillRow}>
              <RequirementPill requirement="internet" />
              <Text style={styles.pillHint}>for sign up and login</Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [styles.guestButton, { opacity: pressed ? 0.6 : 1 }]}
            onPress={handleGuest}
          >
            <Text style={styles.guestButtonText}>Continue as Guest</Text>
          </Pressable>
          <Text style={styles.guestHint}>
            No account needed. Tips and FAQs work offline; AI chat needs internet.
          </Text>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F8F5",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoBox: {
    width: 140,
    height: 140,
    backgroundColor: "white",
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  logoImage: {
    width: 100,
    height: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1A1A1A",
    textAlign: "center",
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "400",
    color: "#666666",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 24,
  },
  featuresContainer: {
    gap: 24,
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  featureNumber: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  featureNumberText: {
    fontSize: 20,
    fontWeight: "700",
    color: "white",
  },
  featureContent: {
    flex: 1,
    paddingTop: 4,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    fontWeight: "400",
    color: "#666666",
    lineHeight: 20,
  },
  buttonsContainer: {
    gap: 12,
  },
  primaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    shadowColor: Colors.agribot.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  arrowIcon: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "white",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.agribot.primary,
  },
  secondaryButtonText: {
    color: Colors.agribot.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  pillRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  pillHint: {
    fontSize: 12,
    color: "#666666",
  },
  guestButton: {
    paddingVertical: 12,
    alignItems: "center",
  },
  guestButtonText: {
    color: "#1A1A1A",
    fontSize: 16,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  guestHint: {
    fontSize: 13,
    color: "#666666",
    textAlign: "center",
    lineHeight: 18,
    marginTop: -8,
  },
});
