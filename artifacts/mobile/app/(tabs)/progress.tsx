import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line, Path, Polyline, Text as SvgText } from "react-native-svg";
import Colors from "@/constants/colors";
import { Exercise, useWorkout } from "@/contexts/WorkoutContext";

const { width: SCREEN_W } = Dimensions.get("window");
const CHART_WIDTH = SCREEN_W - 64;
const CHART_HEIGHT = 160;

export default function ProgressScreen() {
  const { workouts, allExercises, getPersonalBest } = useWorkout();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 84;

  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);

  const exercisesWithData = useMemo(() => {
    return allExercises.filter((ex) =>
      workouts.some((w) => w.completed && w.exercises.some((we) => we.exerciseId === ex.id))
    );
  }, [allExercises, workouts]);

  const selectedExercise = selectedExerciseId
    ? allExercises.find((e) => e.id === selectedExerciseId) ?? null
    : exercisesWithData[0] ?? null;

  const chartData = useMemo(() => {
    if (!selectedExercise) return [];
    return workouts
      .filter((w) => w.completed)
      .flatMap((w) => {
        const we = w.exercises.find((e) => e.exerciseId === selectedExercise.id);
        if (!we || !we.sets.length) return [];
        const maxWeight = we.sets.reduce((m, s) => Math.max(m, s.weight ?? 0), 0);
        return [{ date: w.date, value: maxWeight, reps: we.sets[0].reps }];
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [selectedExercise, workouts]);

  const personalBest = selectedExercise ? getPersonalBest(selectedExercise.id) : null;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Text style={styles.heading}>Progress</Text>
      <ScrollView contentContainerStyle={{ paddingBottom: botPad, gap: 16 }} showsVerticalScrollIndicator={false}>
        {/* Exercise selector */}
        {exercisesWithData.length > 0 ? (
          <>
            <View style={{ paddingHorizontal: 16 }}>
              <Text style={styles.sectionTitle}>Select Exercise</Text>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={exercisesWithData}
                keyExtractor={(e) => e.id}
                contentContainerStyle={{ gap: 8 }}
                renderItem={({ item: ex }) => (
                  <TouchableOpacity
                    style={[
                      styles.exPill,
                      (selectedExercise?.id === ex.id) && styles.exPillActive,
                    ]}
                    onPress={() => setSelectedExerciseId(ex.id)}
                  >
                    <Text style={[styles.exPillText, (selectedExercise?.id === ex.id) && styles.exPillTextActive]}>
                      {ex.name}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            {/* PB card */}
            {personalBest !== null && (
              <View style={[styles.pbCard, { marginHorizontal: 16 }]}>
                <View>
                  <Text style={styles.pbLabel}>Personal Best</Text>
                  <Text style={styles.pbValue}>{personalBest} kg</Text>
                </View>
                <View style={styles.pbIcon}>
                  <Feather name="award" size={22} color={Colors.warning} />
                </View>
              </View>
            )}

            {/* Chart */}
            {chartData.length >= 2 ? (
              <View style={[styles.chartCard, { marginHorizontal: 16 }]}>
                <Text style={styles.chartTitle}>{selectedExercise?.name} — Weight over time</Text>
                <WeightChart data={chartData} />
              </View>
            ) : chartData.length === 1 ? (
              <View style={[styles.chartCard, { marginHorizontal: 16 }]}>
                <Text style={styles.chartTitle}>{selectedExercise?.name}</Text>
                <Text style={styles.chartHint}>Add more workouts to see a graph</Text>
              </View>
            ) : null}

            {/* Set history */}
            {selectedExercise && (
              <View style={{ marginHorizontal: 16 }}>
                <Text style={styles.sectionTitle}>Session History</Text>
                {workouts
                  .filter(
                    (w) =>
                      w.completed &&
                      w.exercises.some((we) => we.exerciseId === selectedExercise.id)
                  )
                  .slice(-10)
                  .reverse()
                  .map((w) => {
                    const we = w.exercises.find((e) => e.exerciseId === selectedExercise.id)!;
                    const d = new Date(w.date);
                    return (
                      <View key={w.id} style={styles.sessionRow}>
                        <Text style={styles.sessionDate}>
                          {d.toLocaleDateString("en", { month: "short", day: "numeric" })}
                        </Text>
                        <View style={styles.sessionSets}>
                          {we.sets.map((s, i) => (
                            <View key={i} style={styles.setChip}>
                              <Text style={styles.setChipText}>
                                {selectedExercise.trackingType === "weight_reps"
                                  ? `${s.weight ?? 0}kg × ${s.reps}`
                                  : `${s.reps}r`}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    );
                  })}
              </View>
            )}
          </>
        ) : (
          <View style={styles.empty}>
            <Feather name="trending-up" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No data yet</Text>
            <Text style={styles.emptyDesc}>Complete workouts to see your progress</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function WeightChart({ data }: { data: { date: string; value: number }[] }) {
  const maxVal = Math.max(...data.map((d) => d.value));
  const minVal = Math.min(...data.map((d) => d.value));
  const range = maxVal - minVal || 1;
  const padX = 8;
  const padY = 16;

  const points = data.map((d, i) => {
    const x = padX + (i / (data.length - 1)) * (CHART_WIDTH - padX * 2);
    const y = padY + ((maxVal - d.value) / range) * (CHART_HEIGHT - padY * 2);
    return { x, y, value: d.value, date: d.date };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  return (
    <Svg width={CHART_WIDTH} height={CHART_HEIGHT + 24}>
      {/* Grid lines */}
      {[0, 0.5, 1].map((t) => {
        const y = padY + t * (CHART_HEIGHT - padY * 2);
        const val = maxVal - t * range;
        return (
          <React.Fragment key={t}>
            <Line x1={padX} y1={y} x2={CHART_WIDTH - padX} y2={y} stroke={Colors.border} strokeWidth={1} />
            <SvgText x={padX} y={y - 4} fill={Colors.textMuted} fontSize={9}>{Math.round(val)}kg</SvgText>
          </React.Fragment>
        );
      })}

      {/* Line */}
      <Path d={pathD} stroke={Colors.accent} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {/* Dots */}
      {points.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={5} fill={Colors.bg} stroke={Colors.accent} strokeWidth={2} />
      ))}

      {/* Last label */}
      {points.length > 0 && (
        <SvgText
          x={points[points.length - 1].x}
          y={points[points.length - 1].y - 10}
          fill={Colors.accent}
          fontSize={11}
          fontWeight="700"
          textAnchor="middle"
        >
          {points[points.length - 1].value}kg
        </SvgText>
      )}
    </Svg>
  );
}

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
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textMuted,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  exPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exPillActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  exPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  exPillTextActive: {
    color: Colors.bg,
    fontWeight: "700",
  },
  pbCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pbLabel: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: "500",
    marginBottom: 4,
  },
  pbValue: {
    fontSize: 30,
    fontWeight: "800",
    color: Colors.warning,
  },
  pbIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(245,158,11,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  chartCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  chartHint: {
    fontSize: 13,
    color: Colors.textMuted,
    paddingVertical: 24,
    textAlign: "center",
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sessionDate: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: "600",
    width: 60,
    paddingTop: 2,
  },
  sessionSets: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  setChip: {
    backgroundColor: Colors.cardRaised,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  setChipText: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: "500",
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
