import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export type TrackingType = "reps_only" | "weight_reps";

export interface Exercise {
  id: string;
  name: string;
  category: string;
  trackingType: TrackingType;
  icon: string;
  isCustom: boolean;
}

export interface WorkoutSet {
  id: string;
  weight?: number;
  reps: number;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  date: string;
  duration?: number;
  exercises: WorkoutExercise[];
  completed: boolean;
}

export type UserGender = "male" | "female" | "other" | "prefer_not_say";

export interface UserProfile {
  age: string;
  gender: UserGender;
  /** Height in centimeters (string for form input, e.g. "175" or "175.5") */
  heightCm: string;
  /** Weight in kilograms */
  weightKg: string;
  goal: "strength" | "muscle" | "fat_loss";
  environment: "gym" | "home" | "bodyweight";
  equipment?: string[];
}

function normalizeProfile(raw: Partial<UserProfile> | null): UserProfile | null {
  if (!raw) return null;
  return {
    age: raw.age ?? "",
    gender: raw.gender ?? "prefer_not_say",
    heightCm: raw.heightCm ?? "",
    weightKg: raw.weightKg ?? "",
    goal: raw.goal ?? "strength",
    environment: raw.environment ?? "gym",
    equipment: raw.equipment,
  };
}

export interface CelebrationState {
  type: "first" | "weekly" | "monthly" | "complete" | null;
  message: string;
}

// ─── Static Exercise Library ─────────────────────────────────────────────────

export const STATIC_EXERCISES: Exercise[] = [
  // Chest
  { id: "s1", name: "Bench Press", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "s2", name: "Incline Bench Press", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "s3", name: "Push-Up", category: "Chest", trackingType: "reps_only", icon: "activity", isCustom: false },
  { id: "s4", name: "Cable Fly", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  { id: "s5", name: "Dumbbell Fly", category: "Chest", trackingType: "weight_reps", icon: "activity", isCustom: false },
  // Back
  { id: "s6", name: "Deadlift", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "s7", name: "Pull-Up", category: "Back", trackingType: "reps_only", icon: "zap", isCustom: false },
  { id: "s8", name: "Barbell Row", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "s9", name: "Lat Pulldown", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  { id: "s10", name: "Seated Cable Row", category: "Back", trackingType: "weight_reps", icon: "zap", isCustom: false },
  // Legs
  { id: "s11", name: "Squat", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s12", name: "Leg Press", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s13", name: "Romanian Deadlift", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s14", name: "Leg Curl", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s15", name: "Lunges", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  { id: "s16", name: "Calf Raise", category: "Legs", trackingType: "weight_reps", icon: "trending-up", isCustom: false },
  // Shoulders
  { id: "s17", name: "Overhead Press", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "s18", name: "Lateral Raise", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "s19", name: "Front Raise", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  { id: "s20", name: "Face Pull", category: "Shoulders", trackingType: "weight_reps", icon: "arrow-up", isCustom: false },
  // Arms
  { id: "s21", name: "Barbell Curl", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "s22", name: "Tricep Dip", category: "Arms", trackingType: "reps_only", icon: "wind", isCustom: false },
  { id: "s23", name: "Hammer Curl", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "s24", name: "Skull Crusher", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  { id: "s25", name: "Cable Curl", category: "Arms", trackingType: "weight_reps", icon: "wind", isCustom: false },
  // Core
  { id: "s26", name: "Plank", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "s27", name: "Crunch", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "s28", name: "Leg Raise", category: "Core", trackingType: "reps_only", icon: "shield", isCustom: false },
  { id: "s29", name: "Russian Twist", category: "Core", trackingType: "weight_reps", icon: "shield", isCustom: false },
  // Cardio
  { id: "s30", name: "Treadmill", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "s31", name: "Cycling", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
  { id: "s32", name: "Jump Rope", category: "Cardio", trackingType: "reps_only", icon: "heart", isCustom: false },
];

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const KEYS = {
  profile: "wt_profile",
  workouts: "wt_workouts",
  customExercises: "wt_custom_exercises",
};

// ─── Context ──────────────────────────────────────────────────────────────────

interface WorkoutContextValue {
  profile: UserProfile | null;
  workouts: Workout[];
  customExercises: Exercise[];
  allExercises: Exercise[];
  currentWorkout: Workout | null;
  celebration: CelebrationState;
  isLoaded: boolean;

  saveProfile: (p: UserProfile) => Promise<void>;
  startWorkout: () => void;
  continueLastWorkout: () => void;
  addExerciseToWorkout: (exerciseId: string) => void;
  addSet: (workoutExerciseId: string) => void;
  updateSet: (workoutExerciseId: string, setId: string, data: Partial<WorkoutSet>) => void;
  deleteSet: (workoutExerciseId: string, setId: string) => void;
  repeatLastSet: (workoutExerciseId: string) => void;
  removeExerciseFromWorkout: (workoutExerciseId: string) => void;
  finishWorkout: () => Promise<void>;
  discardWorkout: () => void;
  addCustomExercise: (name: string, trackingType: TrackingType) => Promise<void>;
  dismissCelebration: () => void;
  exportData: () => string;
  resetApp: () => Promise<void>;
  getExerciseById: (id: string) => Exercise | undefined;
  getPreviousSets: (exerciseId: string) => WorkoutSet[];
  getPersonalBest: (exerciseId: string) => number | null;
}

const WorkoutContext = createContext<WorkoutContextValue | null>(null);

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);
  const [celebration, setCelebration] = useState<CelebrationState>({ type: null, message: "" });
  const [isLoaded, setIsLoaded] = useState(false);

  const allExercises = [...STATIC_EXERCISES, ...customExercises];

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRaw, workoutsRaw, customRaw] = await Promise.all([
          AsyncStorage.getItem(KEYS.profile),
          AsyncStorage.getItem(KEYS.workouts),
          AsyncStorage.getItem(KEYS.customExercises),
        ]);
        if (profileRaw) setProfile(normalizeProfile(JSON.parse(profileRaw)));
        if (workoutsRaw) setWorkouts(JSON.parse(workoutsRaw));
        if (customRaw) setCustomExercises(JSON.parse(customRaw));
      } catch (_) {}
      setIsLoaded(true);
    };
    load();
  }, []);

  const saveProfile = useCallback(async (p: UserProfile) => {
    const merged = normalizeProfile({ ...(profile ?? {}), ...p })!;
    setProfile(merged);
    await AsyncStorage.setItem(KEYS.profile, JSON.stringify(merged));
  }, [profile]);

  const saveWorkouts = useCallback(async (ws: Workout[]) => {
    setWorkouts(ws);
    await AsyncStorage.setItem(KEYS.workouts, JSON.stringify(ws));
  }, []);

  const startWorkout = useCallback(() => {
    const w: Workout = {
      id: generateId(),
      date: new Date().toISOString(),
      exercises: [],
      completed: false,
    };
    setCurrentWorkout(w);
  }, []);

  const continueLastWorkout = useCallback(() => {
    const completed = workouts.filter((w) => w.completed);
    if (!completed.length) return;
    const last = completed[completed.length - 1];
    const w: Workout = {
      id: generateId(),
      date: new Date().toISOString(),
      exercises: last.exercises.map((we) => ({
        ...we,
        id: generateId(),
        sets: [],
      })),
      completed: false,
    };
    setCurrentWorkout(w);
  }, [workouts]);

  const addExerciseToWorkout = useCallback((exerciseId: string) => {
    setCurrentWorkout((prev) => {
      if (!prev) return prev;
      const already = prev.exercises.find((we) => we.exerciseId === exerciseId);
      if (already) return prev;
      return {
        ...prev,
        exercises: [
          ...prev.exercises,
          { id: generateId(), exerciseId, sets: [] },
        ],
      };
    });
  }, []);

  const getPreviousSets = useCallback(
    (exerciseId: string): WorkoutSet[] => {
      const completed = workouts.filter((w) => w.completed);
      for (let i = completed.length - 1; i >= 0; i--) {
        const we = completed[i].exercises.find((e) => e.exerciseId === exerciseId);
        if (we && we.sets.length > 0) return we.sets;
      }
      return [];
    },
    [workouts]
  );

  const addSet = useCallback(
    (workoutExerciseId: string) => {
      setCurrentWorkout((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          exercises: prev.exercises.map((we) => {
            if (we.id !== workoutExerciseId) return we;
            const lastSet = we.sets[we.sets.length - 1];
            const prevSets = getPreviousSets(we.exerciseId);
            const prevSet = prevSets[we.sets.length] ?? prevSets[prevSets.length - 1];
            const newSet: WorkoutSet = {
              id: generateId(),
              reps: lastSet?.reps ?? prevSet?.reps ?? 10,
              weight: lastSet?.weight ?? prevSet?.weight,
            };
            return { ...we, sets: [...we.sets, newSet] };
          }),
        };
      });
    },
    [getPreviousSets]
  );

  const updateSet = useCallback(
    (workoutExerciseId: string, setId: string, data: Partial<WorkoutSet>) => {
      setCurrentWorkout((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          exercises: prev.exercises.map((we) => {
            if (we.id !== workoutExerciseId) return we;
            return {
              ...we,
              sets: we.sets.map((s) =>
                s.id === setId ? { ...s, ...data } : s
              ),
            };
          }),
        };
      });
    },
    []
  );

  const deleteSet = useCallback(
    (workoutExerciseId: string, setId: string) => {
      setCurrentWorkout((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          exercises: prev.exercises.map((we) => {
            if (we.id !== workoutExerciseId) return we;
            return { ...we, sets: we.sets.filter((s) => s.id !== setId) };
          }),
        };
      });
    },
    []
  );

  const repeatLastSet = useCallback((workoutExerciseId: string) => {
    setCurrentWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((we) => {
          if (we.id !== workoutExerciseId) return we;
          const last = we.sets[we.sets.length - 1];
          if (!last) return we;
          return {
            ...we,
            sets: [...we.sets, { ...last, id: generateId() }],
          };
        }),
      };
    });
  }, []);

  const removeExerciseFromWorkout = useCallback((workoutExerciseId: string) => {
    setCurrentWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.filter((we) => we.id !== workoutExerciseId),
      };
    });
  }, []);

  const finishWorkout = useCallback(async () => {
    if (!currentWorkout) return;
    const finished: Workout = {
      ...currentWorkout,
      completed: true,
      duration: Math.round(
        (Date.now() - new Date(currentWorkout.date).getTime()) / 1000
      ),
    };
    const updated = [...workouts, finished];
    await saveWorkouts(updated);
    setCurrentWorkout(null);

    // Check milestones
    const completedCount = updated.filter((w) => w.completed).length;
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisWeek = updated.filter(
      (w) => w.completed && new Date(w.date) >= weekStart
    ).length;
    const thisMonth = updated.filter(
      (w) => w.completed && new Date(w.date) >= monthStart
    ).length;

    if (completedCount === 1) {
      setCelebration({ type: "first", message: "First Workout!" });
    } else if (thisMonth >= 20) {
      setCelebration({ type: "monthly", message: "Monthly Goal Crushed!" });
    } else if (thisWeek >= 3) {
      setCelebration({ type: "weekly", message: "Weekly Goal Hit!" });
    } else {
      setCelebration({ type: "complete", message: "Workout Complete!" });
    }
  }, [currentWorkout, workouts, saveWorkouts]);

  const discardWorkout = useCallback(() => {
    setCurrentWorkout(null);
  }, []);

  const addCustomExercise = useCallback(
    async (name: string, trackingType: TrackingType) => {
      const ex: Exercise = {
        id: "c" + generateId(),
        name,
        category: "Custom",
        trackingType,
        icon: "star",
        isCustom: true,
      };
      const updated = [...customExercises, ex];
      setCustomExercises(updated);
      await AsyncStorage.setItem(KEYS.customExercises, JSON.stringify(updated));
    },
    [customExercises]
  );

  const dismissCelebration = useCallback(() => {
    setCelebration({ type: null, message: "" });
  }, []);

  const getExerciseById = useCallback(
    (id: string) => allExercises.find((e) => e.id === id),
    [allExercises]
  );

  const getPersonalBest = useCallback(
    (exerciseId: string): number | null => {
      let best: number | null = null;
      for (const w of workouts) {
        if (!w.completed) continue;
        const we = w.exercises.find((e) => e.exerciseId === exerciseId);
        if (!we) continue;
        for (const s of we.sets) {
          if (s.weight != null && (best === null || s.weight > best)) {
            best = s.weight;
          }
        }
      }
      return best;
    },
    [workouts]
  );

  const exportData = useCallback((): string => {
    return JSON.stringify(
      { profile, workouts, customExercises },
      null,
      2
    );
  }, [profile, workouts, customExercises]);

  const resetApp = useCallback(async () => {
    await AsyncStorage.multiRemove([
      KEYS.profile,
      KEYS.workouts,
      KEYS.customExercises,
    ]);
    setProfile(null);
    setWorkouts([]);
    setCustomExercises([]);
    setCurrentWorkout(null);
  }, []);

  return (
    <WorkoutContext.Provider
      value={{
        profile,
        workouts,
        customExercises,
        allExercises,
        currentWorkout,
        celebration,
        isLoaded,
        saveProfile,
        startWorkout,
        continueLastWorkout,
        addExerciseToWorkout,
        addSet,
        updateSet,
        deleteSet,
        repeatLastSet,
        removeExerciseFromWorkout,
        finishWorkout,
        discardWorkout,
        addCustomExercise,
        dismissCelebration,
        exportData,
        resetApp,
        getExerciseById,
        getPreviousSets,
        getPersonalBest,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error("useWorkout must be inside WorkoutProvider");
  return ctx;
}
