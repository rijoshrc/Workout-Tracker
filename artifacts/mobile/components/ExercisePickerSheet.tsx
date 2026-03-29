import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { Exercise, TrackingType, useWorkout } from "@/contexts/WorkoutContext";

const CATEGORIES = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio", "Custom"];

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (exerciseId: string) => void;
}

export default function ExercisePickerSheet({ visible, onClose, onSelect }: Props) {
  const { allExercises, addCustomExercise } = useWorkout();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTracking, setNewTracking] = useState<TrackingType>("weight_reps");

  const filtered = useMemo(() => {
    return allExercises.filter((ex) => {
      const matchQ = ex.name.toLowerCase().includes(query.toLowerCase());
      const matchC = activeCategory === "All" || ex.category === activeCategory;
      return matchQ && matchC;
    });
  }, [allExercises, query, activeCategory]);

  const handleSelect = useCallback(
    (ex: Exercise) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSelect(ex.id);
      onClose();
    },
    [onSelect, onClose]
  );

  const handleCreate = useCallback(async () => {
    if (!newName.trim()) return;
    await addCustomExercise(newName.trim(), newTracking);
    setNewName("");
    setNewTracking("weight_reps");
    setShowCreateForm(false);
  }, [newName, newTracking, addCustomExercise]);

  const renderItem = useCallback(
    ({ item }: { item: Exercise }) => (
      <TouchableOpacity style={styles.exerciseRow} onPress={() => handleSelect(item)} activeOpacity={0.7}>
        <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(item.category) }]} />
        <View style={styles.exerciseInfo}>
          <Text style={styles.exerciseName}>{item.name}</Text>
          <Text style={styles.exerciseCategory}>{item.category}</Text>
        </View>
        <View style={[styles.badge, item.trackingType === "weight_reps" ? styles.weightBadge : styles.repBadge]}>
          <Text style={styles.badgeText}>
            {item.trackingType === "weight_reps" ? "W+R" : "Reps"}
          </Text>
        </View>
        {item.isCustom && (
          <View style={styles.customBadge}>
            <Text style={styles.customBadgeText}>Custom</Text>
          </View>
        )}
      </TouchableOpacity>
    ),
    [handleSelect]
  );

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { paddingBottom: bottomPad }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Add Exercise</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Feather name="x" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <Feather name="search" size={16} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises..."
            placeholderTextColor={Colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
        </View>

        {/* Category pills */}
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(c) => c}
          style={styles.categoryList}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item: cat }) => (
            <TouchableOpacity
              style={[styles.catPill, activeCategory === cat && styles.catPillActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.catPillText, activeCategory === cat && styles.catPillTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Exercise list */}
        <FlatList
          data={filtered}
          keyExtractor={(ex) => ex.id}
          renderItem={renderItem}
          style={styles.list}
          contentContainerStyle={{ paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="search" size={32} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No exercises found</Text>
            </View>
          }
        />

        {/* Create custom */}
        {showCreateForm ? (
          <View style={styles.createForm}>
            <TextInput
              style={styles.createInput}
              placeholder="Exercise name"
              placeholderTextColor={Colors.textMuted}
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />
            <View style={styles.trackingRow}>
              <TouchableOpacity
                style={[styles.trackingBtn, newTracking === "weight_reps" && styles.trackingBtnActive]}
                onPress={() => setNewTracking("weight_reps")}
              >
                <Text style={[styles.trackingBtnText, newTracking === "weight_reps" && styles.trackingBtnTextActive]}>
                  Weight + Reps
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.trackingBtn, newTracking === "reps_only" && styles.trackingBtnActive]}
                onPress={() => setNewTracking("reps_only")}
              >
                <Text style={[styles.trackingBtnText, newTracking === "reps_only" && styles.trackingBtnTextActive]}>
                  Reps Only
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.createActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowCreateForm(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
                <Text style={styles.saveBtnText}>Save Exercise</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={styles.createTrigger} onPress={() => setShowCreateForm(true)}>
            <Feather name="plus-circle" size={18} color={Colors.accent} />
            <Text style={styles.createTriggerText}>Create Custom Exercise</Text>
          </TouchableOpacity>
        )}
      </View>
    </Modal>
  );
}

function getCategoryColor(cat: string): string {
  const map: Record<string, string> = {
    Chest: "#FF6B6B",
    Back: "#4ECDC4",
    Legs: "#A8E6CF",
    Shoulders: "#FFE66D",
    Arms: "#FF8B94",
    Core: "#C3A6FF",
    Cardio: "#FF9A3C",
    Custom: Colors.accent,
  };
  return map[cat] ?? Colors.textMuted;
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: Colors.textPrimary,
    fontSize: 15,
  },
  categoryList: {
    flexShrink: 0,
    marginBottom: 8,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catPillActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  catPillText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  catPillTextActive: {
    color: Colors.bg,
    fontWeight: "700",
  },
  list: {
    flex: 1,
    paddingHorizontal: 16,
  },
  exerciseRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  exerciseCategory: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  weightBadge: {
    backgroundColor: "rgba(0,212,255,0.1)",
  },
  repBadge: {
    backgroundColor: "rgba(124,58,237,0.15)",
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.accent,
  },
  customBadge: {
    backgroundColor: "rgba(16,217,126,0.1)",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  customBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.success,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textMuted,
  },
  createTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderStyle: "dashed",
    marginTop: 8,
  },
  createTriggerText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.accent,
  },
  createForm: {
    margin: 16,
    padding: 16,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  createInput: {
    height: 44,
    backgroundColor: Colors.bg,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: Colors.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  trackingRow: {
    flexDirection: "row",
    gap: 8,
  },
  trackingBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  trackingBtnActive: {
    borderColor: Colors.accent,
    backgroundColor: "rgba(0,212,255,0.1)",
  },
  trackingBtnText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  trackingBtnTextActive: {
    color: Colors.accent,
    fontWeight: "700",
  },
  createActions: {
    flexDirection: "row",
    gap: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelBtnText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: Colors.accent,
  },
  saveBtnText: {
    fontSize: 14,
    color: Colors.bg,
    fontWeight: "700",
  },
});
