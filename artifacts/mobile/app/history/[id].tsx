import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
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
import { useWorkout } from "@/contexts/WorkoutContext";

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts, getExerciseById } = useWorkout();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const workout = workouts.find((w) => w.id === id);

  if (!workout) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <Text style={styles.notFound}>Workout not found</Text>
      </View>
    );
  }

  const d = new Date(workout.date);
  const totalSets = workout.exercises.reduce((s, e) => s + e.sets.length, 0);
  const totalWeight = workout.exercises.reduce(
    (sum, we) => sum + we.sets.reduce((s2, set) => s2 + (set.weight ?? 0) * set.reps, 0),
    0
  );

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerDate}>
            {d.toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <SummaryCard label="Exercises" value={String(workout.exercises.length)} icon="zap" />
          <SummaryCard label="Sets" value={String(totalSets)} icon="layers" />
          {totalWeight > 0 && <SummaryCard label="Volume" value={`${Math.round(totalWeight)}kg`} icon="trending-up" />}
          {workout.duration && <SummaryCard label="Duration" value={formatDur(workout.duration)} icon="clock" />}
        </View>

        {/* Exercise breakdown */}
        <Text style={styles.sectionTitle}>Exercises</Text>
        {workout.exercises.map((we) => {
          const ex = getExerciseById(we.exerciseId);
          if (!ex) return null;
          return (
            <View key={we.id} style={styles.exerciseCard}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseIconBox}>
                  <Feather name="zap" size={16} color={Colors.accent} />
                </View>
                <View>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseCat}>{ex.category} · {we.sets.length} sets</Text>
                </View>
              </View>
              <View style={styles.setsTable}>
                <View style={styles.setsTableHeader}>
                  <Text style={[styles.setsCol, { width: 28 }]}>#</Text>
                  {ex.trackingType === "weight_reps" && (
                    <Text style={[styles.setsCol, { flex: 1 }]}>Weight</Text>
                  )}
                  <Text style={[styles.setsCol, { flex: 1 }]}>Reps</Text>
                </View>
                {we.sets.map((s, i) => (
                  <View key={s.id} style={styles.setsTableRow}>
                    <Text style={[styles.setsVal, { width: 28 }]}>{i + 1}</Text>
                    {ex.trackingType === "weight_reps" && (
                      <Text style={[styles.setsVal, { flex: 1 }]}>{s.weight ?? "—"} kg</Text>
                    )}
                    <Text style={[styles.setsVal, { flex: 1 }]}>{s.reps}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function SummaryCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={sumStyles.card}>
      <Feather name={icon as any} size={14} color={Colors.accent} />
      <Text style={sumStyles.value}>{value}</Text>
      <Text style={sumStyles.label}>{label}</Text>
    </View>
  );
}

function formatDur(secs: number): string {
  const m = Math.floor(secs / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const sumStyles = StyleSheet.create({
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
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  label: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  headerCenter: {
    flex: 1,
  },
  headerDate: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  scroll: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textMuted,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  exerciseCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  exerciseIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(0,212,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  exerciseCat: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  setsTable: {
    gap: 4,
  },
  setsTableHeader: {
    flexDirection: "row",
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  setsCol: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  setsTableRow: {
    flexDirection: "row",
    paddingVertical: 5,
  },
  setsVal: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "500",
  },
  notFound: {
    fontSize: 18,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingTop: 80,
  },
});
