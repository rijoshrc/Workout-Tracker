import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { ComponentProps, useEffect, useState } from "react";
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
import AppDialog from "@/components/AppDialog";
import Colors from "@/constants/colors";
import { UserGender, UserProfile, useWorkout } from "@/contexts/WorkoutContext";

const GENDERS: { id: UserGender; label: string }[] = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
  { id: "other", label: "Other" },
  { id: "prefer_not_say", label: "Prefer not to say" },
];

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
  const { profile, saveProfile, resetApp, exportData, workouts, exerciseGroups } = useWorkout();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 84;

  const [editAge, setEditAge] = useState(profile?.age ?? "");
  const [editGender, setEditGender] = useState<UserGender>(profile?.gender ?? "prefer_not_say");
  const [editHeight, setEditHeight] = useState(profile?.heightCm ?? "");
  const [editWeight, setEditWeight] = useState(profile?.weightKg ?? "");
  const [editGoal, setEditGoal] = useState<UserProfile["goal"]>(profile?.goal ?? "strength");
  const [editEnv, setEditEnv] = useState<UserProfile["environment"]>(profile?.environment ?? "gym");
  const [saving, setSaving] = useState(false);

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [infoDialog, setInfoDialog] = useState<{ title: string; message: string; icon?: "check" | "info" } | null>(null);

  useEffect(() => {
    if (!profile) return;
    setEditAge(profile.age);
    setEditGender(profile.gender);
    setEditHeight(profile.heightCm);
    setEditWeight(profile.weightKg);
    setEditGoal(profile.goal);
    setEditEnv(profile.environment);
  }, [profile]);

  const handleSaveProfile = async () => {
    if (!editAge.trim()) return;
    const h = parseFloat(editHeight.replace(",", "."));
    const w = parseFloat(editWeight.replace(",", "."));
    if (Number.isNaN(h) || h <= 0 || Number.isNaN(w) || w <= 0) {
      setInfoDialog({
        title: "Check your stats",
        message: "Enter a valid height (cm) and weight (kg) greater than zero.",
        icon: "info",
      });
      return;
    }
    setSaving(true);
    await saveProfile({
      age: editAge.trim(),
      gender: editGender,
      heightCm: editHeight.trim().replace(",", "."),
      weightKg: editWeight.trim().replace(",", "."),
      goal: editGoal,
      environment: editEnv,
    });
    setSaving(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setInfoDialog({
      title: "Profile saved",
      message: "Your details were updated successfully.",
      icon: "check",
    });
  };

  const handleExport = async () => {
    const data = exportData();
    if (Platform.OS === "web") {
      setInfoDialog({
        title: "Export on device",
        message:
          "Scan the QR code with Expo Go to use your app on a phone or tablet, where sharing the export file is supported.",
        icon: "info",
      });
      return;
    }
    try {
      const FileSystem = await import("expo-file-system/legacy");
      const Sharing = await import("expo-sharing");
      const docDir = FileSystem.documentDirectory;
      if (!docDir) {
        throw new Error("No document directory");
      }
      const path = docDir + "workout_data.json";
      await FileSystem.writeAsStringAsync(path, data, { encoding: FileSystem.EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: "application/json" });
      } else {
        setInfoDialog({
          title: "Exported",
          message: `Data saved to ${path}`,
          icon: "check",
        });
      }
    } catch (_) {
      setInfoDialog({
        title: "Export failed",
        message: "Could not export data. Please try again.",
        icon: "info",
      });
    }
  };

  const confirmReset = async () => {
    setResetDialogOpen(false);
    await resetApp();
    router.replace("/onboarding");
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <AppDialog
        visible={resetDialogOpen}
        title="Reset everything?"
        message="This will permanently delete all workouts, exercises, and profile data. This cannot be undone."
        icon="trash-2"
        secondaryLabel="Cancel"
        primaryLabel="Reset everything"
        primaryDestructive
        onSecondary={() => setResetDialogOpen(false)}
        onPrimary={confirmReset}
        onRequestClose={() => setResetDialogOpen(false)}
      />
      <AppDialog
        visible={infoDialog !== null}
        title={infoDialog?.title ?? ""}
        message={infoDialog?.message ?? ""}
        icon={infoDialog?.icon === "check" ? "check-circle" : "info"}
        primaryLabel="OK"
        onPrimary={() => setInfoDialog(null)}
        onRequestClose={() => setInfoDialog(null)}
      />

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
            <StatItem
              label="Exercises"
              value={String(exerciseGroups.reduce((n, g) => n + g.exercises.length, 0))}
              sub="in your groups"
            />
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

          <Text style={styles.fieldLabel}>Gender</Text>
          <View style={styles.optionRow}>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[styles.optionBtn, editGender === g.id && styles.optionBtnActive]}
                onPress={() => setEditGender(g.id)}
              >
                <Text style={[styles.optionBtnText, editGender === g.id && styles.optionBtnTextActive]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Height (cm)</Text>
          <TextInput
            style={styles.textInput}
            value={editHeight}
            onChangeText={(t) => {
              const n = t.replace(",", ".");
              if (n === "" || /^(\d*\.?\d*)$/.test(n)) setEditHeight(n);
            }}
            keyboardType="decimal-pad"
            placeholder="175"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.fieldLabel}>Weight (kg)</Text>
          <TextInput
            style={styles.textInput}
            value={editWeight}
            onChangeText={(t) => {
              const n = t.replace(",", ".");
              if (n === "" || /^(\d*\.?\d*)$/.test(n)) setEditWeight(n);
            }}
            keyboardType="decimal-pad"
            placeholder="70"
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
          <SettingRow icon="trash-2" label="Reset App" sub="Delete all data" onPress={() => setResetDialogOpen(true)} color={Colors.error} />
        </View>

        {/* App info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Reptr · v1.0</Text>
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
      <Text style={statStyles.label}>
        {label}
        {sub ? ` (${sub})` : ""}
      </Text>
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
        <Feather name={icon as ComponentProps<typeof Feather>["name"]} size={18} color={color} />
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
