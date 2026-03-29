import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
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
import { UserProfile, useWorkout } from "@/contexts/WorkoutContext";

const GOALS = [
  { id: "strength", label: "Strength" },
  { id: "muscle", label: "Muscle" },
  { id: "fat_loss", label: "Fat Loss" },
] as const;

const ENVS = [
  { id: "gym", label: "Gym" },
  { id: "home", label: "Home" },
  { id: "bodyweight", label: "Bodyweight" },
] as const;

export default function SettingsScreen() {
  const { profile, saveProfile, resetApp, exportData, workouts, customExercises } = useWorkout();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 84;

  const [editAge, setEditAge] = useState(profile?.age ?? "");
  const [editGoal, setEditGoal] = useState<UserProfile["goal"]>(profile?.goal ?? "strength");
  const [editEnv, setEditEnv] = useState<UserProfile["environment"]>(profile?.environment ?? "gym");
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    if (!editAge.trim()) return;
    setSaving(true);
    await saveProfile({ age: editAge, goal: editGoal, environment: editEnv });
    setSaving(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Saved", "Profile updated successfully.");
  };

  const handleExport = async () => {
    const data = exportData();
    if (Platform.OS === "web") {
      Alert.alert("Export", "Scan the QR code with Expo Go to use your app on device, where export is supported.");
      return;
    }
    try {
      const FileSystem = await import("expo-file-system");
      const Sharing = await import("expo-sharing");
      const path = FileSystem.documentDirectory + "workout_data.json";
      await FileSystem.writeAsStringAsync(path, data, { encoding: FileSystem.EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: "application/json" });
      } else {
        Alert.alert("Exported", `Data saved to ${path}`);
      }
    } catch (_) {
      Alert.alert("Error", "Could not export data.");
    }
  };

  const handleReset = () => {
    Alert.alert(
      "Reset App",
      "This will permanently delete all your workouts, exercises, and profile data. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset Everything",
          style: "destructive",
          onPress: async () => {
            await resetApp();
            router.replace("/onboarding");
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Text style={styles.heading}>Settings</Text>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Stats summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Stats</Text>
          <View style={styles.statsGrid}>
            <StatItem label="Workouts" value={String(workouts.filter((w) => w.completed).length)} />
            <StatItem label="Exercises" value={String(customExercises.length)} sub="custom" />
          </View>
        </View>

        {/* Profile editor */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Profile</Text>

          <Text style={styles.fieldLabel}>Age</Text>
          <TextInput
            style={styles.textInput}
            value={editAge}
            onChangeText={setEditAge}
            keyboardType="number-pad"
            placeholder="Your age"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.fieldLabel}>Goal</Text>
          <View style={styles.optionRow}>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[styles.optionBtn, editGoal === g.id && styles.optionBtnActive]}
                onPress={() => setEditGoal(g.id)}
              >
                <Text style={[styles.optionBtnText, editGoal === g.id && styles.optionBtnTextActive]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Environment</Text>
          <View style={styles.optionRow}>
            {ENVS.map((e) => (
              <TouchableOpacity
                key={e.id}
                style={[styles.optionBtn, editEnv === e.id && styles.optionBtnActive]}
                onPress={() => setEditEnv(e.id)}
              >
                <Text style={[styles.optionBtnText, editEnv === e.id && styles.optionBtnTextActive]}>
                  {e.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={saving} activeOpacity={0.85}>
            <Text style={styles.saveBtnText}>{saving ? "Saving…" : "Save Profile"}</Text>
          </TouchableOpacity>
        </View>

        {/* Data */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Data</Text>
          <SettingRow icon="download" label="Export Data" sub="Export as JSON" onPress={handleExport} color={Colors.accent} />
          <SettingRow icon="trash-2" label="Reset App" sub="Delete all data" onPress={handleReset} color={Colors.error} />
        </View>

        {/* App info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Workout Tracker · v1.0</Text>
          <Text style={styles.appInfoText}>Offline · No account required</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function StatItem({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <View style={statStyles.item}>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}{sub ? ` (${sub})` : ""}</Text>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  sub,
  onPress,
  color,
}: {
  icon: string;
  label: string;
  sub: string;
  onPress: () => void;
  color: string;
}) {
  return (
    <TouchableOpacity style={rowStyles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={[rowStyles.icon, { backgroundColor: `${color}18` }]}>
        <Feather name={icon as any} size={18} color={color} />
      </View>
      <View style={rowStyles.info}>
        <Text style={[rowStyles.label, { color }]}>{label}</Text>
        <Text style={rowStyles.sub}>{sub}</Text>
      </View>
      <Feather name="chevron-right" size={16} color={Colors.textMuted} />
    </TouchableOpacity>
  );
}

const statStyles = StyleSheet.create({
  item: {
    flex: 1,
    alignItems: "center",
  },
  value: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.accent,
  },
  label: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
});

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
  sub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.textPrimary,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  scroll: {
    paddingHorizontal: 16,
    gap: 16,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textMuted,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: -4,
  },
  textInput: {
    height: 48,
    backgroundColor: Colors.bg,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  optionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionBtnActive: {
    borderColor: Colors.accent,
    backgroundColor: "rgba(0,212,255,0.1)",
  },
  optionBtnText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  optionBtnTextActive: {
    color: Colors.accent,
    fontWeight: "700",
  },
  saveBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.bg,
  },
  appInfo: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
  },
  appInfoText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
});
