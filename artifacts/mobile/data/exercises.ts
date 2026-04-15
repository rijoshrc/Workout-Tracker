import Colors from "@/constants/colors";

/** Matches `Exercise` from WorkoutContext without importing it (avoids circular dependency). */
export type LibraryExercise = {
  id: string;
  name: string;
  category: string;
  trackingType: "reps_only" | "weight_reps";
  icon: string;
  isCustom: false;
};

/**
 * Curated default library for history / progress resolution. User-facing exercises live in custom groups.
 * Reps-only: bodyweight/cardio where logging "reps" or duration-as-reps is the norm.
 * Weight+reps: loaded movements and weighted core.
 */
export const LIBRARY_CATEGORY_ORDER = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Forearms",
  "Legs",
  "Calves",
  "Core",
  "Full Body",
  "Cardio",
] as const;

export type LibraryCategory = (typeof LIBRARY_CATEGORY_ORDER)[number];

export const STATIC_EXERCISES: LibraryExercise[] = [
  // Chest
  { id: "bench-press-barbell", name: "Bench Press (Barbell)", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "bench-press-dumbbell", name: "Bench Press (Dumbbell)", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "incline-press-dumbbell", name: "Incline Press (Dumbbell)", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "push-up", name: "Push-up", category: "Chest", trackingType: "reps_only", icon: "activity", isCustom: false },
  { id: "cable-fly", name: "Chest Fly (Cable)", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "dip-bodyweight", name: "Dips (Bodyweight)", category: "Chest", trackingType: "reps_only", icon: "activity", isCustom: false },
  // Back
  { id: "deadlift-barbell", name: "Deadlift (Barbell)", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "pull-up", name: "Pull-up", category: "Back", trackingType: "reps_only", icon: "zap", isCustom: false },
  { id: "barbell-row", name: "Row (Barbell)", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "lat-pulldown", name: "Lat Pulldown (Cable)", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "cable-row", name: "Row (Cable)", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "face-pull-back", name: "Face Pull (Cable)", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  // Shoulders
  { id: "overhead-press-barbell", name: "Overhead Press (Barbell)", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "overhead-press-dumbbell", name: "Overhead Press (Dumbbell)", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "lateral-raise-dumbbell", name: "Lateral Raise (Dumbbell)", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "front-raise-dumbbell", name: "Front Raise (Dumbbell)", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "face-pull-shoulder", name: "Face Pull (Cable)", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  // Biceps
  { id: "bicep-curl-barbell", name: "Bicep Curl (Barbell)", category: "Biceps", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "bicep-curl-dumbbell", name: "Bicep Curl (Dumbbell)", category: "Biceps", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "hammer-curl-dumbbell", name: "Hammer Curl (Dumbbell)", category: "Biceps", trackingType: "weight_reps", icon: "wind", isCustom: false },
  // Triceps
  { id: "tricep-dip-bodyweight", name: "Tricep Dips (Bodyweight)", category: "Triceps", trackingType: "reps_only", icon: "wind", isCustom: false },
  { id: "tricep-pushdown-cable", name: "Tricep Pushdown (Cable)", category: "Triceps", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "skull-crusher-barbell", name: "Skull Crushers (Barbell)", category: "Triceps", trackingType: "weight_reps", icon: "wind", isCustom: false },
  // Forearms
  { id: "wrist-curl-barbell", name: "Wrist Curl (Barbell)", category: "Forearms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "farmers-walk-dumbbell", name: "Farmer's Walk (Dumbbell)", category: "Forearms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  // Legs
  { id: "squat-barbell", name: "Squat (Barbell)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "leg-press", name: "Leg Press (Machine)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "romanian-deadlift-barbell", name: "Romanian Deadlift (Barbell)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "leg-curl", name: "Leg Curl (Machine)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "leg-extension", name: "Leg Extension (Machine)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "lunge-dumbbell", name: "Lunges (Dumbbell)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "bulgarian-split-squat-dumbbell", name: "Bulgarian Split Squat (Dumbbell)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "hip-thrust-barbell", name: "Hip Thrust (Barbell)", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  // Calves
  { id: "calf-raise-standing", name: "Calf Raise Standing", category: "Calves", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "calf-raise-seated", name: "Calf Raise Seated (Machine)", category: "Calves", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  // Core
  { id: "plank", name: "Plank", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "crunch", name: "Crunch", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "hanging-leg-raise", name: "Leg Raise Hanging", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "cable-crunch", name: "Cable Crunch", category: "Core", trackingType: "weight_reps", icon: "shield", isCustom: false },
  { id: "russian-twist-dumbbell", name: "Russian Twist (Dumbbell)", category: "Core", trackingType: "weight_reps", icon: "shield", isCustom: false },
  // Full body
  { id: "kettlebell-swing", name: "Kettlebell Swing", category: "Full Body", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "burpee", name: "Burpees", category: "Full Body", trackingType: "reps_only", icon: "zap", isCustom: false },
  { id: "thruster-dumbbell", name: "Thrusters (Dumbbell)", category: "Full Body", trackingType: "weight_reps", icon: "zap", isCustom: false },
  // Cardio
  { id: "running", name: "Running", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "cycling-stationary", name: "Cycling (Machine)", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "jump-rope", name: "Jump Rope", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "rowing-machine", name: "Rowing (Machine)", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "elliptical", name: "Elliptical (Machine)", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
];

/** Old static ids (pre-slug) for one-time migration of saved workouts. */
export const LEGACY_STATIC_EXERCISE_IDS: Record<string, string> = {
  s1: "bench-press-barbell",
  s2: "incline-press-dumbbell",
  s3: "push-up",
  s4: "cable-fly",
  s5: "cable-fly", // was Dumbbell Fly — closest default
  s6: "deadlift-barbell",
  s7: "pull-up",
  s8: "barbell-row",
  s9: "lat-pulldown",
  s10: "cable-row",
  s11: "squat-barbell",
  s12: "leg-press",
  s13: "romanian-deadlift-barbell",
  s14: "leg-curl",
  s15: "lunge-dumbbell",
  s16: "calf-raise-standing",
  s17: "overhead-press-barbell",
  s18: "lateral-raise-dumbbell",
  s19: "front-raise-dumbbell",
  s20: "face-pull-shoulder",
  s21: "bicep-curl-barbell",
  s22: "tricep-dip-bodyweight",
  s23: "hammer-curl-dumbbell",
  s24: "skull-crusher-barbell",
  s25: "bicep-curl-dumbbell", // was Cable Curl
  s26: "plank",
  s27: "crunch",
  s28: "hanging-leg-raise",
  s29: "russian-twist-dumbbell",
  s30: "running",
  s31: "cycling-stationary",
  s32: "jump-rope",
};

/** Fallback definitions so history still resolves if an id was not migrated. */
export const LEGACY_EXERCISES_BY_ID: LibraryExercise[] = [
  { id: "s1", name: "Bench Press", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "s2", name: "Incline Bench Press", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "s3", name: "Push-Up", category: "Chest", trackingType: "reps_only", icon: "activity", isCustom: false },
  { id: "s4", name: "Cable Fly", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "s5", name: "Dumbbell Fly", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "s6", name: "Deadlift", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "s7", name: "Pull-Up", category: "Back", trackingType: "reps_only", icon: "zap", isCustom: false },
  { id: "s8", name: "Barbell Row", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "s9", name: "Lat Pulldown", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "s10", name: "Seated Cable Row", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "s11", name: "Squat", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s12", name: "Leg Press", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s13", name: "Romanian Deadlift", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s14", name: "Leg Curl", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s15", name: "Lunges", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s16", name: "Calf Raise", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s17", name: "Overhead Press", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "s18", name: "Lateral Raise", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "s19", name: "Front Raise", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "s20", name: "Face Pull", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "s21", name: "Barbell Curl", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "s22", name: "Tricep Dip", category: "Arms", trackingType: "reps_only", icon: "wind", isCustom: false },
  { id: "s23", name: "Hammer Curl", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "s24", name: "Skull Crusher", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "s25", name: "Cable Curl", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "s26", name: "Plank", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "s27", name: "Crunch", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "s28", name: "Leg Raise", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "s29", name: "Russian Twist", category: "Core", trackingType: "weight_reps", icon: "shield", isCustom: false },
  { id: "s30", name: "Treadmill", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "s31", name: "Cycling", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "s32", name: "Jump Rope", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
];

export function libraryCategoriesForPicker(): string[] {
  const present = new Set(STATIC_EXERCISES.map((e) => e.category));
  return LIBRARY_CATEGORY_ORDER.filter((c) => present.has(c));
}

const LIBRARY_CATEGORY_COLORS: Record<string, string> = {
  Chest: "#FF6B6B",
  Back: "#4ECDC4",
  Shoulders: "#FFE66D",
  Biceps: "#FF8B94",
  Triceps: "#C3A6FF",
  Forearms: "#88C0D0",
  Legs: "#A8E6CF",
  Calves: "#8FBCBB",
  Core: "#C3A6FF",
  "Full Body": "#EBCB8B",
  Cardio: "#FF9A3C",
  Custom: Colors.accent,
  Arms: "#FF8B94",
};

export function getLibraryCategoryColor(category: string): string {
  return LIBRARY_CATEGORY_COLORS[category] ?? Colors.textMuted;
}
