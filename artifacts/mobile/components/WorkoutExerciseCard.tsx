import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "@/constants/colors";
import { WorkoutExercise, useWorkout } from "@/contexts/WorkoutContext";
import SetRow from "@/components/SetRow";

interface Props {
  workoutExercise: WorkoutExercise;
}

export default function WorkoutExerciseCard({ workoutExercise }: Props) {
  const { getExerciseById, addSet, updateSet, deleteSet, repeatLastSet, removeExerciseFromWorkout, getPreviousSets } =
    useWorkout();
  const exercise = getExerciseById(workoutExercise.exerciseId);
  const [collapsed, setCollapsed] = useState(false);

  const prevSets = getPreviousSets(workoutExercise.exerciseId);

  const handleAddSet = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addSet(workoutExercise.id);
  }, [addSet, workoutExercise.id]);

  const handleRepeatLast = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    repeatLastSet(workoutExercise.id);
  }, [repeatLastSet, workoutExercise.id]);

  const handleRemove = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    removeExerciseFromWorkout(workoutExercise.id);
  }, [removeExerciseFromWorkout, workoutExercise.id]);

  if (!exercise) return null;

  return (
    <View style={styles.card}>
      {/* Card header */}
      <TouchableOpacity style={styles.header} onPress={() => setCollapsed((c) => !c)} activeOpacity={0.7}>
        <View style={styles.headerLeft}>
          <View style={styles.exerciseIcon}>
            <Feather name="zap" size={16} color={Colors.accent} />
          </View>
          <View>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <Text style={styles.exerciseMeta}>
              {exercise.category} · {workoutExercise.sets.length} sets
              {prevSets.length > 0 && ` · prev ${prevSets.length} sets`}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name="x" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
          <Feather
            name={collapsed ? "chevron-down" : "chevron-up"}
            size={16}
            color={Colors.textMuted}
          />
        </View>
      </TouchableOpacity>

      {!collapsed && (
        <>
          {/* Column headers */}
          {workoutExercise.sets.length > 0 && (
            <View style={styles.colHeaders}>
              <View style={{ width: 26 }} />
              {exercise.trackingType === "weight_reps" && (
                <Text style={[styles.colHeader, { flex: 1 }]}>Weight</Text>
              )}
              <Text style={[styles.colHeader, { flex: 1 }]}>Reps</Text>
              <View style={{ width: 24 }} />
            </View>
          )}

          {/* Previous sets hint */}
          {workoutExercise.sets.length === 0 && prevSets.length > 0 && (
            <View style={styles.prevHint}>
              <Text style={styles.prevHintText}>
                Last: {prevSets.map((s) =>
                  exercise.trackingType === "weight_reps"
                    ? `${s.weight ?? "?"}kg × ${s.reps}`
                    : `${s.reps} reps`
                ).join(", ")}
              </Text>
            </View>
          )}

          {/* Sets */}
          <View style={styles.setsContainer}>
            {workoutExercise.sets.map((s, i) => (
              <SetRow
                key={s.id}
                set={s}
                index={i}
                trackingType={exercise.trackingType}
                onUpdate={(data) => updateSet(workoutExercise.id, s.id, data)}
                onDelete={() => deleteSet(workoutExercise.id, s.id)}
              />
            ))}
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.addSetBtn} onPress={handleAddSet} activeOpacity={0.7}>
              <Feather name="plus" size={15} color={Colors.accent} />
              <Text style={styles.addSetText}>Add Set</Text>
            </TouchableOpacity>
            {workoutExercise.sets.length > 0 && (
              <TouchableOpacity style={styles.repeatBtn} onPress={handleRepeatLast} activeOpacity={0.7}>
                <Feather name="copy" size={14} color={Colors.textSecondary} />
                <Text style={styles.repeatText}>Repeat</Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  exerciseIcon: {
    width: 36,
    height: 36,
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
  exerciseMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  colHeaders: {
    flexDirection: "row",
    paddingHorizontal: 14,
    gap: 8,
    marginBottom: 2,
  },
  colHeader: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  prevHint: {
    marginHorizontal: 14,
    marginBottom: 8,
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.cardRaised,
  },
  prevHintText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  setsContainer: {
    paddingHorizontal: 14,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    padding: 14,
    paddingTop: 8,
  },
  addSetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.accent,
    borderStyle: "dashed",
  },
  addSetText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.accent,
  },
  repeatBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: Colors.cardRaised,
  },
  repeatText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
});
