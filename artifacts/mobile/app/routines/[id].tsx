import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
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
import Colors from "@/constants/colors";
import {
  GroupExercise,
  TrackingType,
  useWorkout,
} from "@/contexts/WorkoutContext";
import {
  getLibraryCategoryColor,
  LibraryExercise,
  libraryCategoriesForPicker,
  STATIC_EXERCISES,
} from "@/data/exercises";

export default function GroupEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === "new";
  const { exerciseGroups, addExerciseGroup, updateExerciseGroup } = useWorkout();
  const group = useMemo(
    () => (isNew ? null : exerciseGroups.find((g) => g.id === id)),
    [isNew, id, exerciseGroups]
  );

  const [title, setTitle] = useState("");
  const [exercises, setExercises] = useState<GroupExercise[]>([]);
  const [draftName, setDraftName] = useState("");
  const [draftTracking, setDraftTracking] = useState<TrackingType>("weight_reps");
  const [libraryQuery, setLibraryQuery] = useState("");
  const [libraryCategory, setLibraryCategory] = useState<string>("All");
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  useEffect(() => {
    if (isNew) {
      setTitle("");
      setExercises([]);
    } else if (group) {
      setTitle(group.title);
      setExercises(group.exercises.map((e) => ({ ...e })));
    }
  }, [isNew, group]);

  const handleSave = useCallback(() => {
    const t = title.trim() || "Untitled group";
    if (isNew) {
      addExerciseGroup(t, exercises);
    } else if (id) {
      updateExerciseGroup(id, { title: t, exercises });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }, [isNew, id, title, exercises, addExerciseGroup, updateExerciseGroup]);

  const addDraftExercise = useCallback(() => {
    const name = draftName.trim();
    if (!name) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const ge: GroupExercise = {
      id: "g" + Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      trackingType: draftTracking,
    };
    setExercises((prev) => [...prev, ge]);
    setDraftName("");
    setDraftTracking("weight_reps");
  }, [draftName, draftTracking]);

  const removeAt = useCallback((index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExercises((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const addFromLibrary = useCallback((row: LibraryExercise) => {
    setExercises((prev) => {
      if (prev.some((e) => e.id === row.id)) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return prev;
      }
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const ge: GroupExercise = {
        id: row.id,
        name: row.name,
        trackingType: row.trackingType,
      };
      return [...prev, ge];
    });
  }, []);

  const libraryCategories = useMemo(
    () => ["All", ...libraryCategoriesForPicker()],
    []
  );

  const filteredLibrary = useMemo(() => {
    let list = STATIC_EXERCISES;
    if (libraryCategory !== "All") {
      list = list.filter((e) => e.category === libraryCategory);
    }
    const q = libraryQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [libraryQuery, libraryCategory]);

  const idsInGroup = useMemo(() => new Set(exercises.map((e) => e.id)), [exercises]);

  const exerciseMetaLine = useCallback((ge: GroupExercise) => {
    const fromLib = STATIC_EXERCISES.some((e) => e.id === ge.id);
    const track = ge.trackingType === "weight_reps" ? "Weight + reps" : "Reps only";
    return fromLib ? `${track} · Library` : track;
  }, []);

  if (!isNew && !group) {
    return (
      <View style={[styles.container, { paddingTop: topPad, paddingHorizontal: 20 }]}>
        <Text style={styles.missing}>Group not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.link}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
          <Feather name="arrow-left" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isNew ? "New group" : "Edit group"}</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveHeader} hitSlop={8}>
          <Text style={styles.saveHeaderText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 120 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Group name</Text>
        <TextInput
          style={styles.titleInput}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Push day, Home legs"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Exercises in this group</Text>
        <Text style={styles.hint}>
          Build your list below: add custom exercises by name, then pick built-in moves from the library section. This order is what you see when you start a workout from this group.
        </Text>

        {exercises.map((ge, index) => (
          <View key={`${ge.id}-${index}`} style={styles.row}>
            <Text style={styles.rowIndex}>{index + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowName}>{ge.name}</Text>
              <Text style={styles.rowMeta}>{exerciseMetaLine(ge)}</Text>
            </View>
            <TouchableOpacity onPress={() => removeAt(index)} hitSlop={10}>
              <Feather name="x" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.addCard}>
          <Text style={styles.addCardTitle}>Add exercise</Text>
          <TextInput
            style={styles.addInput}
            value={draftName}
            onChangeText={setDraftName}
            placeholder="Exercise name"
            placeholderTextColor={Colors.textMuted}
          />
          <View style={styles.trackingRow}>
            <TouchableOpacity
              style={[styles.trackingBtn, draftTracking === "weight_reps" && styles.trackingBtnActive]}
              onPress={() => setDraftTracking("weight_reps")}
            >
              <Text
                style={[
                  styles.trackingBtnText,
                  draftTracking === "weight_reps" && styles.trackingBtnTextActive,
                ]}
              >
                Weight + reps
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.trackingBtn, draftTracking === "reps_only" && styles.trackingBtnActive]}
              onPress={() => setDraftTracking("reps_only")}
            >
              <Text
                style={[
                  styles.trackingBtnText,
                  draftTracking === "reps_only" && styles.trackingBtnTextActive,
                ]}
              >
                Reps only
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={addDraftExercise} activeOpacity={0.85}>
            <Feather name="plus" size={18} color={Colors.bg} />
            <Text style={styles.addBtnText}>Add to group</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.librarySection}>
          <Text style={styles.librarySectionTitle}>Built-in library</Text>
          <Text style={styles.libraryHint}>
            Tap any exercise to add it to this group. Already-added items are dimmed; tap does nothing.
          </Text>
          <TextInput
            style={styles.librarySearch}
            value={libraryQuery}
            onChangeText={setLibraryQuery}
            placeholder="Search library…"
            placeholderTextColor={Colors.textMuted}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.libraryCatRow}
            keyboardShouldPersistTaps="handled"
          >
            {libraryCategories.map((cat) => {
              const active = libraryCategory === cat;
              const pillColor =
                cat === "All" ? Colors.accent : getLibraryCategoryColor(cat);
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.libraryCatPill,
                    active && { borderColor: pillColor, backgroundColor: `${pillColor}22` },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setLibraryCategory(cat);
                  }}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[styles.libraryCatPillText, active && { color: pillColor, fontWeight: "700" }]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={styles.libraryList}>
            {filteredLibrary.map((row) => {
              const added = idsInGroup.has(row.id);
              const catColor = getLibraryCategoryColor(row.category);
              return (
                <TouchableOpacity
                  key={row.id}
                  style={[styles.libraryRow, added && styles.libraryRowAdded]}
                  onPress={() => addFromLibrary(row)}
                  activeOpacity={added ? 1 : 0.7}
                  disabled={added}
                >
                  <View style={[styles.libraryRowDot, { backgroundColor: catColor }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.libraryRowName, added && styles.libraryRowNameAdded]}>
                      {row.name}
                    </Text>
                    <Text style={styles.libraryRowCat}>{row.category}</Text>
                  </View>
                  {added ? (
                    <Feather name="check" size={18} color={Colors.textMuted} />
                  ) : (
                    <Feather name="plus-circle" size={20} color={Colors.accent} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  missing: {
    marginTop: 24,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  link: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.accent,
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  saveHeader: {
    width: 56,
    alignItems: "flex-end",
    paddingRight: 12,
  },
  saveHeaderText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.accent,
  },
  scroll: {
    padding: 16,
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  titleInput: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  hint: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
    marginBottom: 8,
  },
  librarySection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  librarySectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  libraryHint: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  librarySearch: {
    height: 44,
    backgroundColor: Colors.card,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: Colors.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  libraryCatRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 4,
  },
  libraryCatPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  libraryCatPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  libraryList: {
    gap: 0,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    backgroundColor: Colors.card,
  },
  libraryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  libraryRowAdded: {
    opacity: 0.45,
  },
  libraryRowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  libraryRowName: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  libraryRowNameAdded: {
    color: Colors.textSecondary,
  },
  libraryRowCat: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  rowIndex: {
    width: 24,
    fontSize: 14,
    fontWeight: "800",
    color: Colors.accent,
  },
  rowName: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  rowMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  addCard: {
    marginTop: 8,
    padding: 16,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  addCardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  addInput: {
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
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.accent,
  },
  addBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.bg,
  },
});
