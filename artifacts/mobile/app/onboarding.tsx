import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { UserGender, UserProfile, useWorkout } from "@/contexts/WorkoutContext";

const GENDERS: { id: UserGender; label: string }[] = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
  { id: "other", label: "Other" },
  { id: "prefer_not_say", label: "Prefer not to say" },
];

const GOALS = [
  { id: "strength", label: "Strength", desc: "Lift heavier", icon: "zap" },
  { id: "muscle", label: "Muscle", desc: "Build mass", icon: "trending-up" },
  { id: "fat_loss", label: "Fat Loss", desc: "Burn calories", icon: "activity" },
] as const;

const ENVS = [
  { id: "gym", label: "Gym", desc: "Commercial gym", icon: "home" },
  { id: "home", label: "Home", desc: "Home setup", icon: "box" },
  { id: "bodyweight", label: "Bodyweight", desc: "No equipment", icon: "user" },
] as const;

export default function OnboardingScreen() {
  const { saveProfile } = useWorkout();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<UserGender | null>(null);
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [goal, setGoal] = useState<UserProfile["goal"] | null>(null);
  const [environment, setEnvironment] = useState<UserProfile["environment"] | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const heightNum = parseFloat(heightCm.replace(",", "."));
  const weightNum = parseFloat(weightKg.replace(",", "."));

  const canNext =
    step === 0
      ? age.length > 0 &&
        parseInt(age, 10) > 0 &&
        gender !== null &&
        !Number.isNaN(heightNum) &&
        heightNum > 0 &&
        !Number.isNaN(weightNum) &&
        weightNum > 0
      : step === 1
        ? goal !== null
        : environment !== null;

  const handleNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < 2) {
      setStep(step + 1);
    } else {
      await saveProfile({
        age,
        gender: gender!,
        heightCm: heightCm.trim().replace(",", "."),
        weightKg: weightKg.trim().replace(",", "."),
        goal: goal!,
        environment: environment!,
      });
      router.replace("/(tabs)");
    }
  };

  const STEPS = ["About You", "Your Goal", "Your Setup"];

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <LinearGradient
        colors={["rgba(0,212,255,0.06)", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        pointerEvents="none"
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Progress dots */}
        <View style={styles.dots}>
          {STEPS.map((_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive, i < step && styles.dotDone]} />
          ))}
        </View>

        <Text style={styles.stepLabel}>Step {step + 1} of 3</Text>
        <Text style={styles.heading}>{STEPS[step]}</Text>

        {step === 0 && (
          <View style={styles.aboutBlock}>
            <View style={styles.ageContainer}>
              <TextInput
                style={styles.ageInput}
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
                placeholder="25"
                placeholderTextColor={Colors.textMuted}
                maxLength={3}
                autoFocus
              />
              <Text style={styles.ageUnit}>years old</Text>
            </View>

            <Text style={styles.subheading}>Gender</Text>
            <View style={styles.genderGrid}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.genderChip, gender === g.id && styles.genderChipActive]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setGender(g.id);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.genderChipText, gender === g.id && styles.genderChipTextActive]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.subheading}>Height</Text>
            <View style={styles.metricRow}>
              <TextInput
                style={styles.metricInput}
                value={heightCm}
                onChangeText={(t) => {
                  const n = t.replace(",", ".");
                  if (n === "" || /^(\d*\.?\d*)$/.test(n)) setHeightCm(n);
                }}
                keyboardType="decimal-pad"
                placeholder="175"
                placeholderTextColor={Colors.textMuted}
              />
              <Text style={styles.metricUnit}>cm</Text>
            </View>

            <Text style={styles.subheading}>Weight</Text>
            <View style={styles.metricRow}>
              <TextInput
                style={styles.metricInput}
                value={weightKg}
                onChangeText={(t) => {
                  const n = t.replace(",", ".");
                  if (n === "" || /^(\d*\.?\d*)$/.test(n)) setWeightKg(n);
                }}
                keyboardType="decimal-pad"
                placeholder="70"
                placeholderTextColor={Colors.textMuted}
              />
              <Text style={styles.metricUnit}>kg</Text>
            </View>
          </View>
        )}

        {step === 1 && (
          <View style={styles.optionGrid}>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[styles.optionCard, goal === g.id && styles.optionCardActive]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setGoal(g.id); }}
                activeOpacity={0.8}
              >
                <View style={[styles.optionIcon, goal === g.id && styles.optionIconActive]}>
                  <Feather name={g.icon as any} size={24} color={goal === g.id ? Colors.bg : Colors.textSecondary} />
                </View>
                <Text style={[styles.optionLabel, goal === g.id && styles.optionLabelActive]}>{g.label}</Text>
                <Text style={styles.optionDesc}>{g.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 2 && (
          <View style={styles.optionGrid}>
            {ENVS.map((e) => (
              <TouchableOpacity
                key={e.id}
                style={[styles.optionCard, environment === e.id && styles.optionCardActive]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setEnvironment(e.id); }}
                activeOpacity={0.8}
              >
                <View style={[styles.optionIcon, environment === e.id && styles.optionIconActive]}>
                  <Feather name={e.icon as any} size={24} color={environment === e.id ? Colors.bg : Colors.textSecondary} />
                </View>
                <Text style={[styles.optionLabel, environment === e.id && styles.optionLabelActive]}>{e.label}</Text>
                <Text style={styles.optionDesc}>{e.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.nextBtn, !canNext && styles.nextBtnDisabled]}
        onPress={handleNext}
        disabled={!canNext}
        activeOpacity={0.85}
      >
        <Text style={styles.nextBtnText}>{step < 2 ? "Continue" : "Get Started"}</Text>
        <Feather name="arrow-right" size={18} color={Colors.bg} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: 24,
  },
  scroll: {
    flexGrow: 1,
    paddingTop: 20,
    paddingBottom: 20,
  },
  dots: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    backgroundColor: Colors.accent,
    width: 24,
  },
  dotDone: {
    backgroundColor: Colors.success,
  },
  stepLabel: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  heading: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 40,
  },
  aboutBlock: {
    gap: 8,
    marginTop: 8,
    paddingBottom: 8,
  },
  subheading: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textMuted,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: 16,
    marginBottom: 8,
  },
  genderGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  genderChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  genderChipActive: {
    borderColor: Colors.accent,
    backgroundColor: "rgba(0,212,255,0.08)",
  },
  genderChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  genderChipTextActive: {
    color: Colors.accent,
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    height: 52,
  },
  metricInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: "700",
    color: Colors.textPrimary,
    padding: 0,
  },
  metricUnit: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textMuted,
    minWidth: 28,
  },
  ageContainer: {
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  ageInput: {
    fontSize: 72,
    fontWeight: "800",
    color: Colors.accent,
    textAlign: "center",
    minWidth: 180,
  },
  ageUnit: {
    fontSize: 18,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  optionGrid: {
    gap: 12,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  optionCardActive: {
    borderColor: Colors.accent,
    backgroundColor: "rgba(0,212,255,0.06)",
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.cardRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconActive: {
    backgroundColor: Colors.accent,
  },
  optionLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.textPrimary,
    flex: 1,
  },
  optionLabelActive: {
    color: Colors.accent,
  },
  optionDesc: {
    fontSize: 13,
    color: Colors.textMuted,
    position: "absolute",
    bottom: 10,
    left: 82,
  },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.accent,
    borderRadius: 16,
    paddingVertical: 18,
    marginTop: 12,
  },
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextBtnText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.bg,
  },
});
