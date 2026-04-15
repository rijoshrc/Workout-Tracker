import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "@/constants/colors";
import { TrackingType, WorkoutSet } from "@/contexts/WorkoutContext";

interface Props {
  set: WorkoutSet;
  index: number;
  trackingType: TrackingType;
  /** When true, show read-only “last session” columns (may be empty for this set index). */
  showLastSessionColumns: boolean;
  prevSet?: WorkoutSet;
  onUpdate: (data: Partial<WorkoutSet>) => void;
  onDelete: () => void;
  /** Called after weight or reps are committed (blur) to evaluate progress vs last session. */
  onProgressCommitted?: () => void;
}

function weightToString(w?: number): string {
  if (w == null || Number.isNaN(w)) return "";
  return String(w);
}

function prevWeightLabel(s?: WorkoutSet, trackingType?: TrackingType): string {
  if (!s) return "—";
  if (trackingType === "weight_reps" && s.weight != null) return String(s.weight);
  if (trackingType === "reps_only") return "—";
  return s.weight != null ? String(s.weight) : "—";
}

function prevRepsLabel(s?: WorkoutSet): string {
  if (!s || s.reps <= 0) return "—";
  return String(s.reps);
}

export default function SetRow({
  set,
  index,
  trackingType,
  showLastSessionColumns,
  prevSet,
  onUpdate,
  onDelete,
  onProgressCommitted,
}: Props) {
  const [weightText, setWeightText] = useState(() => weightToString(set.weight));

  useEffect(() => {
    setWeightText(weightToString(set.weight));
  }, [set.id, set.weight]);

  const handleWeightChange = useCallback((v: string) => {
    const n = v.replace(",", ".");
    if (n !== "" && !/^(\d*\.?\d*)$/.test(n)) return;
    setWeightText(n);
  }, []);

  const commitWeight = useCallback(() => {
    const raw = weightText.trim().replace(",", ".");
    if (raw === "" || raw === ".") {
      onUpdate({ weight: undefined });
      setWeightText("");
      onProgressCommitted?.();
      return;
    }
    const num = parseFloat(raw);
    if (Number.isNaN(num)) {
      onUpdate({ weight: undefined });
      setWeightText("");
      onProgressCommitted?.();
      return;
    }
    onUpdate({ weight: num });
    setWeightText(weightToString(num));
    onProgressCommitted?.();
  }, [onUpdate, onProgressCommitted, weightText]);

  const handleRepsChange = useCallback(
    (v: string) => {
      const num = parseInt(v, 10);
      onUpdate({ reps: isNaN(num) ? 0 : num });
    },
    [onUpdate]
  );

  const handleRepsEndEditing = useCallback(() => {
    onProgressCommitted?.();
  }, [onProgressCommitted]);

  const handleDelete = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete();
  }, [onDelete]);

  return (
    <View style={styles.row}>
      <View style={styles.indexBadge}>
        <Text style={styles.indexText}>{index + 1}</Text>
      </View>

      {showLastSessionColumns && trackingType === "weight_reps" && (
        <View style={[styles.prevCell, { flex: 0.85 }]}>
          <Text style={styles.prevText} numberOfLines={1}>
            {prevWeightLabel(prevSet, trackingType)}
          </Text>
        </View>
      )}

      {trackingType === "weight_reps" && (
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <TextInput
            style={styles.input}
            value={weightText}
            onChangeText={handleWeightChange}
            onBlur={commitWeight}
            keyboardType="decimal-pad"
            placeholder="kg"
            placeholderTextColor={Colors.textMuted}
            selectTextOnFocus
          />
          <Text style={styles.unit}>kg</Text>
        </View>
      )}

      {showLastSessionColumns && (
        <View style={[styles.prevCell, { flex: trackingType === "weight_reps" ? 0.75 : 1 }]}>
          <Text style={styles.prevText} numberOfLines={1}>
            {prevRepsLabel(prevSet)}
          </Text>
        </View>
      )}

      <View style={[styles.inputGroup, { flex: 1 }]}>
        <TextInput
          style={styles.input}
          value={set.reps > 0 ? String(set.reps) : ""}
          onChangeText={handleRepsChange}
          onEndEditing={handleRepsEndEditing}
          keyboardType="number-pad"
          placeholder="reps"
          placeholderTextColor={Colors.textMuted}
          selectTextOnFocus
        />
        <Text style={styles.unit}>reps</Text>
      </View>

      <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="trash-2" size={15} color={Colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    gap: 6,
  },
  indexBadge: {
    width: 24,
    height: 26,
    borderRadius: 8,
    backgroundColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  indexText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  prevCell: {
    justifyContent: "center",
    backgroundColor: Colors.cardRaised,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 6,
    minHeight: 36,
  },
  prevText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textMuted,
    textAlign: "center",
  },
  inputGroup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 8,
    height: 36,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
    padding: 0,
  },
  unit: {
    fontSize: 10,
    color: Colors.textMuted,
    marginLeft: 2,
  },
  deleteBtn: {
    padding: 4,
    flexShrink: 0,
  },
});
