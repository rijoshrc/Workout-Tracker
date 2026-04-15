import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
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
import {
  getLibraryCategoryColor,
  libraryCategoriesForPicker,
  STATIC_EXERCISES,
} from "@/data/exercises";
import { Exercise, useWorkout } from "@/contexts/WorkoutContext";

export type ExercisePickerPickSource = "workoutGroups" | "catalog";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (exerciseId: string) => void;
  /**
   * workoutGroups — your custom groups (add to a live workout).
   * catalog — built-in exercise library (e.g. add to a group).
   */
  pickSource?: ExercisePickerPickSource;
}

const CATALOG_CATEGORIES = ["All", ...libraryCategoriesForPicker()];

export default function ExercisePickerSheet({
  visible,
  onClose,
  onSelect,
  pickSource = "workoutGroups",
}: Props) {
  const { exerciseGroups, pickerExercises } = useWorkout();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  /** workoutGroups: "all" or group id. catalog: "All" or muscle category name */
  const [activeGroupId, setActiveGroupId] = useState<string>("all");
  const [activeCatalogCategory, setActiveCatalogCategory] = useState("All");

  const staticAsExercise = useMemo(
    () => STATIC_EXERCISES as unknown as Exercise[],
    []
  );

  useEffect(() => {
    if (!visible) {
      setQuery("");
      setActiveGroupId("all");
      setActiveCatalogCategory("All");
    }
  }, [visible]);

  const groupPills = useMemo(() => {
    return [{ id: "all" as const, label: "All" }, ...exerciseGroups.map((g) => ({ id: g.id, label: g.title }))];
  }, [exerciseGroups]);

  const filteredWorkoutGroups = useMemo(() => {
    return pickerExercises.filter((ex) => {
      const matchQ = ex.name.toLowerCase().includes(query.toLowerCase());
      const matchG =
        activeGroupId === "all" ||
        exerciseGroups.some((g) => g.id === activeGroupId && g.title === ex.category);
      return matchQ && matchG;
    });
  }, [pickerExercises, query, activeGroupId, exerciseGroups]);

  const filteredCatalog = useMemo(() => {
    return staticAsExercise.filter((ex) => {
      const matchQ = ex.name.toLowerCase().includes(query.toLowerCase());
      const matchC = activeCatalogCategory === "All" || ex.category === activeCatalogCategory;
      return matchQ && matchC;
    });
  }, [staticAsExercise, query, activeCatalogCategory]);

  const filtered = pickSource === "catalog" ? filteredCatalog : filteredWorkoutGroups;

  const handleSelect = useCallback(
    (ex: Exercise) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSelect(ex.id);
      onClose();
    },
    [onSelect, onClose]
  );

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const openManageGroups = useCallback(() => {
    onClose();
    router.push("/routines");
  }, [onClose]);

  const isCatalog = pickSource === "catalog";

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { paddingBottom: bottomPad }]}>
        <View style={styles.header}>
          <Text style={styles.title}>{isCatalog ? "Exercise library" : "Add exercise"}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Feather name="x" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <Feather name="search" size={16} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={isCatalog ? "Search library…" : "Search your exercises…"}
            placeholderTextColor={Colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
        </View>

        {isCatalog ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={CATALOG_CATEGORIES}
            keyExtractor={(c) => c}
            style={styles.categoryList}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            renderItem={({ item: cat }) => (
              <TouchableOpacity
                style={[styles.catPill, activeCatalogCategory === cat && styles.catPillActive]}
                onPress={() => setActiveCatalogCategory(cat)}
              >
                <Text
                  style={[styles.catPillText, activeCatalogCategory === cat && styles.catPillTextActive]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            )}
          />
        ) : exerciseGroups.length > 0 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={groupPills}
            keyExtractor={(c) => c.id}
            style={styles.categoryList}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            renderItem={({ item: pill }) => (
              <TouchableOpacity
                style={[styles.catPill, activeGroupId === pill.id && styles.catPillActive]}
                onPress={() => setActiveGroupId(pill.id)}
              >
                <Text style={[styles.catPillText, activeGroupId === pill.id && styles.catPillTextActive]}>
                  {pill.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        ) : (
          <View style={styles.noGroupsBanner}>
            <Text style={styles.noGroupsText}>
              You do not have any exercise groups yet. Create groups and add your own exercises — then they will show up here.
            </Text>
          </View>
        )}

        <FlatList
          data={filtered}
          keyExtractor={(ex) => ex.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.exerciseRow}
              onPress={() => handleSelect(item)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.categoryDot,
                  { backgroundColor: isCatalog ? getLibraryCategoryColor(item.category) : Colors.accent },
                ]}
              />
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseName}>{item.name}</Text>
                <Text style={styles.exerciseCategory}>{item.category}</Text>
              </View>
              <View
                style={[
                  styles.badge,
                  item.trackingType === "weight_reps" ? styles.weightBadge : styles.repBadge,
                ]}
              >
                <Text style={styles.badgeText}>
                  {item.trackingType === "weight_reps" ? "W+R" : "Reps"}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          style={styles.list}
          contentContainerStyle={{ paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name={isCatalog ? "search" : "folder-plus"} size={32} color={Colors.textMuted} />
              <Text style={styles.emptyText}>
                {isCatalog
                  ? "No exercises match your search or filter."
                  : exerciseGroups.length === 0
                    ? "Create a group first."
                    : "No exercises match your search or filter."}
              </Text>
            </View>
          }
        />

        {!isCatalog && (
          <TouchableOpacity style={styles.manageTrigger} onPress={openManageGroups} activeOpacity={0.85}>
            <Feather name="settings" size={18} color={Colors.accent} />
            <Text style={styles.manageTriggerText}>Manage my groups</Text>
          </TouchableOpacity>
        )}
      </View>
    </Modal>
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
  noGroupsBanner: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.cardRaised,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noGroupsText: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    maxWidth: 160,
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
  empty: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 24,
  },
  manageTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    marginHorizontal: 16,
    marginTop: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  manageTriggerText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.accent,
  },
});
