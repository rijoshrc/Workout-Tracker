import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import ConfettiCelebration from "@/components/ConfettiCelebration";
import { useWorkout } from "@/contexts/WorkoutContext";

export default function HomeScreen() {
  const {
    workouts,
    profile,
    exerciseGroups,
    startWorkout,
    startWorkoutFromGroup,
    continueLastWorkout,
    celebration,
    dismissCelebration,
  } = useWorkout();
  const insets = useSafeAreaInsets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 84;

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const completedWorkouts = workouts.filter((w) => w.completed);
  const weeklyCount = completedWorkouts.filter((w) => new Date(w.date) >= weekStart).length;
  const monthlyCount = completedWorkouts.filter((w) => new Date(w.date) >= monthStart).length;
  const totalCount = completedWorkouts.length;

  const lastWorkout = completedWorkouts[completedWorkouts.length - 1];
  const lastDate = lastWorkout ? new Date(lastWorkout.date) : null;
  const daysSince = lastDate
    ? Math.floor((now.getTime() - lastDate.getTime()) / 86400000)
    : null;

  const streak = useMemo(() => {
    let s = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const nextD = new Date(d);
      nextD.setDate(d.getDate() + 1);
      const worked = completedWorkouts.some((w) => {
        const wd = new Date(w.date);
        return wd >= d && wd < nextD;
      });
      if (worked) s++;
      else if (i > 0) break;
    }
    return s;
  }, [completedWorkouts]);

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startWorkout();
    router.push("/workout");
  };

  const handleContinue = () => {
    if (!lastWorkout) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    continueLastWorkout();
    router.push("/workout");
  };

  const goalLabel: Record<string, string> = {
    strength: "Strength",
    muscle: "Muscle Building",
    fat_loss: "Fat Loss",
  };

  return (
    <View style={[styles.container]}>
      <ConfettiCelebration
        visible={celebration.type !== null && celebration.type !== "progress"}
        message={celebration.message}
        onDismiss={dismissCelebration}
        variant="full"
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 8, paddingBottom: botPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.greeting}>
          <View>
            <Text style={styles.greetingLabel}>
              {daysSince === 0
                ? "Today's goal"
                : daysSince === 1
                ? "Yesterday you crushed it"
                : daysSince != null
                ? `${daysSince} days since last workout`
                : "Welcome"}
            </Text>
            <Text style={styles.greetingTitle}>
              {profile ? goalLabel[profile.goal] ?? "Train Hard" : "Ready to train?"}
            </Text>
          </View>
          {streak > 0 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakNum}>{streak}</Text>
              <Text style={styles.streakLabel}>day{streak !== 1 ? "s" : ""}</Text>
            </View>
          )}
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard label="This Week" value={String(weeklyCount)} icon="calendar" accent={Colors.accent} target={3} current={weeklyCount} />
          <StatCard label="This Month" value={String(monthlyCount)} icon="bar-chart-2" accent={Colors.purple} target={12} current={monthlyCount} />
          <StatCard label="All Time" value={String(totalCount)} icon="award" accent={Colors.success} />
        </View>

        {/* Primary CTA */}
        <TouchableOpacity style={styles.startBtn} onPress={handleStart} activeOpacity={0.85}>
          <LinearGradient
            colors={[Colors.accent, Colors.accentDim]}
            style={styles.startGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Feather name="zap" size={22} color={Colors.bg} />
            <Text style={styles.startBtnText}>Start Workout</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Secondary actions */}
        {lastWorkout && (
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleContinue} activeOpacity={0.8}>
            <Feather name="refresh-cw" size={18} color={Colors.textSecondary} />
            <Text style={styles.secondaryBtnText}>Continue Last Workout</Text>
          </TouchableOpacity>
        )}

        <View style={styles.section}>
          <View style={styles.routineSectionHeader}>
            <Text style={styles.routineSectionTitle}>My groups</Text>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/routines");
              }}
              hitSlop={8}
            >
              <Text style={styles.manageLink}>Manage</Text>
            </TouchableOpacity>
          </View>
          {exerciseGroups.length === 0 ? (
            <Text style={styles.routineEmpty}>
              Create a group with your exercises, then start it here whenever you train.
            </Text>
          ) : (
            exerciseGroups.slice(0, 5).map((g) => (
              <View key={g.id} style={styles.routineRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.routineTitle}>{g.title}</Text>
                  <Text style={styles.routineMeta}>{g.exercises.length} exercises</Text>
                </View>
                <TouchableOpacity
                  style={styles.routineStart}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    startWorkoutFromGroup(g.id);
                    router.push("/workout");
                  }}
                  activeOpacity={0.85}
                >
                  <Feather name="play" size={16} color={Colors.bg} />
                  <Text style={styles.routineStartText}>Start</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Recent workouts */}
        {completedWorkouts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Workouts</Text>
            {completedWorkouts
              .slice(-5)
              .reverse()
              .map((w) => {
                const d = new Date(w.date);
                const totalSets = w.exercises.reduce((s, e) => s + e.sets.length, 0);
                return (
                  <TouchableOpacity
                    key={w.id}
                    style={styles.workoutRow}
                    onPress={() => router.push({ pathname: "/history/[id]", params: { id: w.id } })}
                    activeOpacity={0.8}
                  >
                    <View style={styles.workoutRowDate}>
                      <Text style={styles.workoutDateDay}>{d.getDate()}</Text>
                      <Text style={styles.workoutDateMonth}>{d.toLocaleString("en", { month: "short" }).toUpperCase()}</Text>
                    </View>
                    <View style={styles.workoutRowInfo}>
                      <Text style={styles.workoutRowTitle}>{w.exercises.length} exercises</Text>
                      <Text style={styles.workoutRowMeta}>{totalSets} sets · {formatDuration(w.duration)}</Text>
                    </View>
                    <Feather name="chevron-right" size={16} color={Colors.textMuted} />
                  </TouchableOpacity>
                );
              })}
          </View>
        )}

        {completedWorkouts.length === 0 && (
          <View style={styles.emptyCard}>
            <Feather name="zap" size={36} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No workouts yet</Text>
            <Text style={styles.emptyDesc}>Start your first workout and begin tracking your progress</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent,
  target,
  current,
}: {
  label: string;
  value: string;
  icon: string;
  accent: string;
  target?: number;
  current?: number;
}) {
  const progress = target && current != null ? Math.min(current / target, 1) : null;

  return (
    <View style={statStyles.card}>
      <Feather name={icon as any} size={14} color={accent} />
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
      {progress !== null && (
        <View style={statStyles.progressBg}>
          <View style={[statStyles.progressFill, { width: `${progress * 100}%` as any, backgroundColor: accent }]} />
        </View>
      )}
    </View>
  );
}

function formatDuration(secs?: number): string {
  if (!secs) return "";
  const m = Math.floor(secs / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 12,
    alignItems: "flex-start",
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  value: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginTop: 4,
  },
  label: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  progressBg: {
    width: "100%",
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginTop: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: 3,
    borderRadius: 2,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    paddingHorizontal: 20,
    gap: 16,
  },
  greeting: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  greetingLabel: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: "500",
    marginBottom: 4,
  },
  greetingTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  streakBadge: {
    alignItems: "center",
    backgroundColor: "rgba(0,212,255,0.1)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(0,212,255,0.3)",
  },
  streakNum: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.accent,
  },
  streakLabel: {
    fontSize: 10,
    color: Colors.accent,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  startBtn: {
    borderRadius: 18,
    overflow: "hidden",
  },
  startGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 20,
  },
  startBtnText: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.bg,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  section: {
    gap: 2,
  },
  routineSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  manageLink: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.accent,
  },
  routineEmpty: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
    marginBottom: 8,
  },
  routineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  routineTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  routineMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  routineStart: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  routineStartText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.bg,
  },
  routineSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  workoutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  workoutRowDate: {
    width: 40,
    alignItems: "center",
  },
  workoutDateDay: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.accent,
  },
  workoutDateMonth: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textMuted,
  },
  workoutRowInfo: {
    flex: 1,
  },
  workoutRowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  workoutRowMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 40,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  emptyDesc: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
});
