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
  onUpdate: (data: Partial<WorkoutSet>) => void;
  onDelete: () => void;
}

function weightToString(w?: number): string {
  if (w == null || Number.isNaN(w)) return "";
  return String(w);
}

export default function SetRow({ set, index, trackingType, onUpdate, onDelete }: Props) {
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
      return;
    }
    const num = parseFloat(raw);
    if (Number.isNaN(num)) {
      onUpdate({ weight: undefined });
      setWeightText("");
      return;
    }
    onUpdate({ weight: num });
    setWeightText(weightToString(num));
  }, [onUpdate, weightText]);

  const handleRepsChange = useCallback(
    (v: string) => {
      const num = parseInt(v, 10);
      onUpdate({ reps: isNaN(num) ? 0 : num });
    },
    [onUpdate]
  );

  const handleDelete = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete();
  }, [onDelete]);

  return (
    <View style={styles.row}>
      <View style={styles.indexBadge}>
        <Text style={styles.indexText}>{index + 1}</Text>
      </View>

      {trackingType === "weight_reps" && (
        <View style={styles.inputGroup}>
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

      <View style={styles.inputGroup}>
        <TextInput
          style={styles.input}
          value={set.reps > 0 ? String(set.reps) : ""}
          onChangeText={handleRepsChange}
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
    paddingVertical: 8,
    gap: 8,
  },
  indexBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  indexText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  inputGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 10,
    height: 40,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    padding: 0,
  },
  unit: {
    fontSize: 11,
    color: Colors.textMuted,
    marginLeft: 4,
  },
  deleteBtn: {
    padding: 4,
  },
});
