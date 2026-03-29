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

interface Props {
  visible: boolean;
  message: string;
  onDismiss: () => void;
}

export default function ConfettiCelebration({ visible, message, onDismiss }: Props) {
  const pieces = useRef<ConfettiPiece[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  if (pieces.current.length === 0) {
    for (let i = 0; i < 40; i++) {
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
    pieces.current.forEach((p) => {
      p.x.setValue(Math.random() * width);
      p.y.setValue(-20);
      p.rotation.setValue(0);
      p.opacity.setValue(1);
    });

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      ...pieces.current.map((p) =>
        Animated.parallel([
          Animated.timing(p.y, {
            toValue: height + 20,
            duration: 1400 + Math.random() * 600,
            useNativeDriver: true,
          }),
          Animated.timing(p.rotation, {
            toValue: Math.random() * 720 - 360,
            duration: 1400 + Math.random() * 600,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(800),
            Animated.timing(p.opacity, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
          ]),
        ])
      ),
    ]).start(() => {
      setTimeout(onDismiss, 300);
    });
  }, [fadeAnim, onDismiss]);

  useEffect(() => {
    if (visible) {
      animate();
    } else {
      fadeAnim.setValue(0);
    }
  }, [visible, animate, fadeAnim]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      {pieces.current.map((p, i) => (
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
      <TouchableOpacity style={styles.messageBox} onPress={onDismiss} activeOpacity={0.9}>
        <Text style={styles.emoji}>🎉</Text>
        <Text style={styles.message}>{message}</Text>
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
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  message: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  sub: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
