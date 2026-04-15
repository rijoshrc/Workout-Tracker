import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppDialog from "@/components/AppDialog";
import ConfettiCelebration from "@/components/ConfettiCelebration";
import ExercisePickerSheet from "@/components/ExercisePickerSheet";
import WorkoutExerciseCard from "@/components/WorkoutExerciseCard";
import Colors from "@/constants/colors";
import { useWorkout } from "@/contexts/WorkoutContext";

export default function WorkoutScreen() {
  const {
    currentWorkout,
    addExerciseToWorkout,
    finishWorkout,
    discardWorkout,
    celebration,
    dismissCelebration,
  } = useWorkout();
  const insets = useSafeAreaInsets();
  const [pickerVisible, setPickerVisible] = useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [emptyWorkoutDialogOpen, setEmptyWorkoutDialogOpen] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!currentWorkout) {
    router.replace("/(tabs)");
    return null;
  }

  const totalSets = currentWorkout.exercises.reduce((sum, we) => sum + we.sets.length, 0);

  const handleFinish = () => {
    if (currentWorkout.exercises.length === 0) {
      setEmptyWorkoutDialogOpen(true);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    finishWorkout().then(() => router.replace("/(tabs)"));
  };

  const confirmDiscard = () => {
    setDiscardDialogOpen(false);
    discardWorkout();
    router.replace("/(tabs)");
  };

  const startedAt = new Date(currentWorkout.date);
  const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 60000);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <ConfettiCelebration
        visible={celebration.type === "progress"}
        message={celebration.message}
        onDismiss={dismissCelebration}
        variant="compact"
      />
      <AppDialog
        visible={discardDialogOpen}
        title="Discard workout?"
        message="Your exercises and sets will not be saved."
        icon="x-circle"
        secondaryLabel="Cancel"
        primaryLabel="Discard"
        primaryDestructive
        onSecondary={() => setDiscardDialogOpen(false)}
        onPrimary={confirmDiscard}
        onRequestClose={() => setDiscardDialogOpen(false)}
      />
      <AppDialog
        visible={emptyWorkoutDialogOpen}
        title="Add an exercise"
        message="Add at least one exercise before you finish this workout."
        icon="info"
        primaryLabel="OK"
        onPrimary={() => setEmptyWorkoutDialogOpen(false)}
        onRequestClose={() => setEmptyWorkoutDialogOpen(false)}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setDiscardDialogOpen(true)} style={styles.headerBtn}>
          <Feather name="x" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Workout</Text>
          <Text style={styles.headerSub}>
            {elapsed}min · {currentWorkout.exercises.length} exercises · {totalSets} sets
          </Text>
        </View>
        <TouchableOpacity style={styles.finishBtn} onPress={handleFinish} activeOpacity={0.85}>
          <Text style={styles.finishBtnText}>Finish</Text>
        </TouchableOpacity>
      </View>

      {/* Exercises */}
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {currentWorkout.exercises.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="plus-circle" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No exercises yet</Text>
            <Text style={styles.emptyDesc}>Tap the button below to add your first exercise</Text>
          </View>
        ) : (
          currentWorkout.exercises.map((we) => (
            <WorkoutExerciseCard key={we.id} workoutExercise={we} />
          ))
        )}
      </ScrollView>

      {/* Add exercise FAB */}
      <View style={[styles.fab, { bottom: botPad + 16 }]}>
        <TouchableOpacity
          style={styles.addExerciseBtn}
          onPress={() => setPickerVisible(true)}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={20} color={Colors.bg} />
          <Text style={styles.addExerciseBtnText}>Add Exercise</Text>
        </TouchableOpacity>
      </View>

      <ExercisePickerSheet
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={addExerciseToWorkout}
      />
    </View>
  );
}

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
  headerBtn: {
    padding: 6,
    width: 44,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  finishBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    minWidth: 76,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  finishBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.bg,
  },
  scroll: {
    padding: 16,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
    paddingHorizontal: 32,
  },
  fab: {
    position: "absolute",
    left: 16,
    right: 16,
  },
  addExerciseBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.accent,
    borderRadius: 16,
    paddingVertical: 16,
  },
  addExerciseBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.bg,
  },
});
