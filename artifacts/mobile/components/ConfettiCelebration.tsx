import React, { useCallback, useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "@/constants/colors";

const { width, height } = Dimensions.get("window");

const COLORS = [
  Colors.accent,
  Colors.purple,
  "#FF6B6B",
  "#FFE66D",
  "#A8E6CF",
  "#FF8B94",
];

interface ConfettiPiece {
  x: Animated.Value;
  y: Animated.Value;
  rotation: Animated.Value;
  opacity: Animated.Value;
  color: string;
  size: number;
}

export type ConfettiVariant = "full" | "compact";

interface Props {
  visible: boolean;
  message: string;
  onDismiss: () => void;
  /** Compact = fewer particles, shorter animation (per-set progress). */
  variant?: ConfettiVariant;
}

const PIECE_COUNT_FULL = 40;
const PIECE_COUNT_COMPACT = 14;

export default function ConfettiCelebration({
  visible,
  message,
  onDismiss,
  variant = "full",
}: Props) {
  const pieces = useRef<ConfettiPiece[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const targetCount = variant === "compact" ? PIECE_COUNT_COMPACT : PIECE_COUNT_FULL;

  if (pieces.current.length === 0) {
    for (let i = 0; i < PIECE_COUNT_FULL; i++) {
      pieces.current.push({
        x: new Animated.Value(Math.random() * width),
        y: new Animated.Value(-20),
        rotation: new Animated.Value(0),
        opacity: new Animated.Value(1),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: Math.random() * 8 + 4,
      });
    }
  }

  const animate = useCallback(() => {
    const active = pieces.current.slice(0, targetCount);
    active.forEach((p) => {
      p.x.setValue(Math.random() * width);
      p.y.setValue(-20);
      p.rotation.setValue(0);
      p.opacity.setValue(1);
    });

    const fallDuration = variant === "compact" ? 900 : 1400;
    const fallRandom = variant === "compact" ? 350 : 600;

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: variant === "compact" ? 120 : 200,
        useNativeDriver: true,
      }),
      ...active.map((p) =>
        Animated.parallel([
          Animated.timing(p.y, {
            toValue: height + 20,
            duration: fallDuration + Math.random() * fallRandom,
            useNativeDriver: true,
          }),
          Animated.timing(p.rotation, {
            toValue: Math.random() * 720 - 360,
            duration: fallDuration + Math.random() * fallRandom,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(variant === "compact" ? 450 : 800),
            Animated.timing(p.opacity, {
              toValue: 0,
              duration: variant === "compact" ? 350 : 600,
              useNativeDriver: true,
            }),
          ]),
        ])
      ),
    ]).start(() => {
      setTimeout(onDismiss, variant === "compact" ? 120 : 300);
    });
  }, [fadeAnim, onDismiss, targetCount, variant]);

  useEffect(() => {
    if (visible) {
      animate();
    } else {
      fadeAnim.setValue(0);
    }
  }, [visible, animate, fadeAnim]);

  if (!visible) return null;

  const activePieces = pieces.current.slice(0, targetCount);

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      {activePieces.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.piece,
            {
              backgroundColor: p.color,
              width: p.size,
              height: p.size,
              borderRadius: p.size / 4,
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                {
                  rotate: p.rotation.interpolate({
                    inputRange: [-360, 360],
                    outputRange: ["-360deg", "360deg"],
                  }),
                },
              ],
              opacity: p.opacity,
            },
          ]}
        />
      ))}
      <TouchableOpacity
        style={[styles.messageBox, variant === "compact" && styles.messageBoxCompact]}
        onPress={onDismiss}
        activeOpacity={0.9}
      >
        <Text style={[styles.emoji, variant === "compact" && styles.emojiCompact]}>🎉</Text>
        <Text style={[styles.message, variant === "compact" && styles.messageCompact]}>{message}</Text>
        <Text style={styles.sub}>Tap to continue</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(8,12,20,0.85)",
    zIndex: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  piece: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  messageBox: {
    backgroundColor: Colors.cardRaised,
    borderRadius: 24,
    paddingHorizontal: 40,
    paddingVertical: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  messageBoxCompact: {
    paddingHorizontal: 28,
    paddingVertical: 24,
    borderRadius: 20,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emojiCompact: {
    fontSize: 36,
    marginBottom: 8,
  },
  message: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  messageCompact: {
    fontSize: 20,
  },
  sub: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
