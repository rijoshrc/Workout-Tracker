import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";

const LOGO_SIZE = 104;
const RING_BASE = LOGO_SIZE + 28;

export default function AppSplash() {
  const insets = useSafeAreaInsets();
  const pulse = useSharedValue(0);
  const pulseB = useSharedValue(0);
  const shimmer = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    pulseB.value = withDelay(
      400,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );
    shimmer.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse, pulseB, shimmer]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(pulse.value, [0, 1], [1, 1.06], Extrapolation.CLAMP),
      },
    ],
  }));

  const ringOuterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.12, 0.38], Extrapolation.CLAMP),
    transform: [
      {
        scale: interpolate(pulse.value, [0, 1], [1, 1.22], Extrapolation.CLAMP),
      },
    ],
  }));

  const ringInnerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulseB.value, [0, 1], [0.18, 0.5], Extrapolation.CLAMP),
    transform: [
      {
        scale: interpolate(pulseB.value, [0, 1], [1, 1.18], Extrapolation.CLAMP),
      },
    ],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.75, 1, 0.75], Extrapolation.CLAMP),
  }));

  return (
    <Animated.View
      exiting={FadeOut.duration(300)}
      style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <StatusBar style="light" />
      <LinearGradient
        colors={[Colors.bg, "#0a1020", Colors.cardRaised]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} pointerEvents="none" />
      <View style={styles.center}>
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.ring, styles.ringOuter, ringOuterStyle]} />
          <Animated.View style={[styles.ring, styles.ringInner, ringInnerStyle]} />
          <Animated.View style={[styles.logoHolder, logoAnimatedStyle]}>
            <Image
              source={require("../assets/images/splash-icon.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </Animated.View>
        </View>
        <Animated.Text style={[styles.title, titleStyle]}>Reptr</Animated.Text>
        <Text style={styles.tagline}>Train. Track. Repeat.</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    top: "22%",
    alignSelf: "center",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: Colors.accent,
    opacity: 0.06,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoWrap: {
    width: RING_BASE * 1.35,
    height: RING_BASE * 1.35,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: Colors.accent,
    borderRadius: 999,
  },
  ringOuter: {
    width: RING_BASE + 36,
    height: RING_BASE + 36,
  },
  ringInner: {
    width: RING_BASE + 8,
    height: RING_BASE + 8,
  },
  logoHolder: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  title: {
    marginTop: 28,
    fontSize: 34,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
    letterSpacing: 2,
  },
  tagline: {
    marginTop: 10,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.textSecondary,
    letterSpacing: 0.8,
  },
});
