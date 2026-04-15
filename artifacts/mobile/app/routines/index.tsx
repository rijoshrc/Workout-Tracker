import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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

export default function GroupsListScreen() {
  const { exerciseGroups, deleteExerciseGroup, startWorkoutFromGroup } = useWorkout();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
          <Feather name="arrow-left" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.title}>My groups</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.createCard}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/routines/new");
          }}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={22} color={Colors.accent} />
          <Text style={styles.createCardText}>New group</Text>
        </TouchableOpacity>

        {exerciseGroups.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Create a named group and add your own exercises. Use a group to start a workout with that list — no need to rebuild it each time.
            </Text>
          </View>
        ) : (
          exerciseGroups.map((g) => (
            <View key={g.id} style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{g.title}</Text>
                <Text style={styles.cardMeta}>{g.exercises.length} exercises</Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push(`/routines/${g.id}`);
                  }}
                >
                  <Feather name="edit-2" size={16} color={Colors.textSecondary} />
                  <Text style={styles.secondaryBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    startWorkoutFromGroup(g.id);
                    router.push("/workout");
                  }}
                >
                  <Feather name="play" size={16} color={Colors.bg} />
                  <Text style={styles.primaryBtnText}>Start</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.trashBtn}
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                    deleteExerciseGroup(g.id);
                  }}
                  hitSlop={8}
                >
                  <Feather name="trash-2" size={18} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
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
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  scroll: {
    padding: 16,
    gap: 12,
  },
  createCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderStyle: "dashed",
    backgroundColor: "rgba(0,212,255,0.06)",
  },
  createCardText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.accent,
  },
  empty: {
    paddingVertical: 24,
    paddingHorizontal: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
    textAlign: "center",
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  cardTop: {
    gap: 4,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  cardMeta: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: Colors.cardRaised,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: Colors.accent,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.bg,
  },
  trashBtn: {
    padding: 10,
  },
});
