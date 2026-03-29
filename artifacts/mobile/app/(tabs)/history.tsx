import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { Workout, useWorkout } from "@/contexts/WorkoutContext";

export default function HistoryScreen() {
  const { workouts } = useWorkout();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 84;

  const completed = [...workouts].filter((w) => w.completed).reverse();

  const renderItem = ({ item: w }: { item: Workout }) => {
    const d = new Date(w.date);
    const totalSets = w.exercises.reduce((s, e) => s + e.sets.length, 0);
    const totalWeight = w.exercises.reduce((sum, we) =>
      sum + we.sets.reduce((s2, set) => s2 + (set.weight ?? 0) * set.reps, 0), 0);

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push({ pathname: "/history/[id]", params: { id: w.id } })}
        activeOpacity={0.8}
      >
        <View style={styles.dateBox}>
          <Text style={styles.dateDay}>{d.getDate()}</Text>
          <Text style={styles.dateMonth}>{d.toLocaleString("en", { month: "short" }).toUpperCase()}</Text>
          <Text style={styles.dateYear}>{d.getFullYear()}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.workoutTitle}>{w.exercises.length} exercises</Text>
          <View style={styles.metaRow}>
            <MetaPill icon="layers" label={`${totalSets} sets`} />
            {totalWeight > 0 && <MetaPill icon="trending-up" label={`${Math.round(totalWeight)}kg`} />}
            {w.duration && <MetaPill icon="clock" label={formatDuration(w.duration)} />}
          </View>
        </View>
        <Feather name="chevron-right" size={16} color={Colors.textMuted} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Text style={styles.heading}>History</Text>
      <FlatList
        data={completed}
        keyExtractor={(w) => w.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad, gap: 10 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="clock" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No workouts yet</Text>
            <Text style={styles.emptyDesc}>Your completed workouts will appear here</Text>
          </View>
        }
      />
    </View>
  );
}

function MetaPill({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={pillStyles.pill}>
      <Feather name={icon as any} size={11} color={Colors.textMuted} />
      <Text style={pillStyles.label}>{label}</Text>
    </View>
  );
}

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const pillStyles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.cardRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  label: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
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
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateBox: {
    width: 44,
    alignItems: "center",
  },
  dateDay: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.accent,
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textMuted,
  },
  dateYear: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  info: {
    flex: 1,
    gap: 6,
  },
  workoutTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  metaRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  emptyDesc: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
  },
});
