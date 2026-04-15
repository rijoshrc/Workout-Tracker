import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  LEGACY_EXERCISES_BY_ID,
  LEGACY_STATIC_EXERCISE_IDS,
  STATIC_EXERCISES,
} from "@/data/exercises";

export { STATIC_EXERCISES } from "@/data/exercises";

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

/** One movement inside a user-defined group (reusable routine). */
export interface GroupExercise {
  id: string;
  name: string;
  trackingType: TrackingType;
}

/** User-defined group of exercises — used as a reusable routine. */
export interface CustomExerciseGroup {
  id: string;
  title: string;
  exercises: GroupExercise[];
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
  heightCm: string;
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
  type: "first" | "weekly" | "monthly" | "complete" | "progress" | null;
  message: string;
}

interface LegacyRoutine {
  id: string;
  title: string;
  exerciseIds: string[];
}

const KEYS = {
  profile: "wt_profile",
  workouts: "wt_workouts",
  customExercises: "wt_custom_exercises",
  routines: "wt_routines",
  exerciseGroups: "wt_exercise_groups",
  exerciseSlugMigration: "wt_exercise_slug_migration_v1",
};

interface WorkoutContextValue {
  profile: UserProfile | null;
  workouts: Workout[];
  /** User-defined exercise groups (each acts as a reusable routine). */
  exerciseGroups: CustomExerciseGroup[];
  /**
   * Legacy flat custom list — kept only until first migration into `exerciseGroups`;
   * always empty after migration. Still used for `getExerciseById` resolution of old ids when needed.
   */
  customExercises: Exercise[];
  allExercises: Exercise[];
  /** Exercises shown in the “add to workout” sheet (groups only, no built-in catalog). */
  pickerExercises: Exercise[];
  currentWorkout: Workout | null;
  celebration: CelebrationState;
  isLoaded: boolean;

  saveProfile: (p: UserProfile) => Promise<void>;
  startWorkout: () => void;
  startWorkoutFromGroup: (groupId: string) => void;
  continueLastWorkout: () => void;
  addExerciseToWorkout: (exerciseId: string) => void;
  addSet: (workoutExerciseId: string) => void;
  updateSet: (workoutExerciseId: string, setId: string, data: Partial<WorkoutSet>) => void;
  deleteSet: (workoutExerciseId: string, setId: string) => void;
  repeatLastSet: (workoutExerciseId: string) => void;
  removeExerciseFromWorkout: (workoutExerciseId: string) => void;
  finishWorkout: () => Promise<void>;
  discardWorkout: () => void;
  addExerciseGroup: (title: string, exercises: GroupExercise[]) => void;
  updateExerciseGroup: (
    id: string,
    updates: Partial<Pick<CustomExerciseGroup, "title" | "exercises">>
  ) => void;
  deleteExerciseGroup: (id: string) => void;
  dismissCelebration: () => void;
  checkSetProgress: (workoutExerciseId: string, setId: string) => void;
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

function migrateWorkoutExerciseIds(workouts: Workout[]): Workout[] {
  return workouts.map((w) => ({
    ...w,
    exercises: w.exercises.map((we) => {
      const next = LEGACY_STATIC_EXERCISE_IDS[we.exerciseId];
      return next ? { ...we, exerciseId: next } : we;
    }),
  }));
}

function groupExerciseToExercise(g: CustomExerciseGroup, ge: GroupExercise): Exercise {
  return {
    id: ge.id,
    name: ge.name,
    category: g.title,
    trackingType: ge.trackingType,
    icon: "star",
    isCustom: true,
  };
}

function flattenGroupsToExercises(groups: CustomExerciseGroup[]): Exercise[] {
  return groups.flatMap((g) => g.exercises.map((ge) => groupExerciseToExercise(g, ge)));
}

function buildGroupsFromLegacy(
  legacyRoutines: LegacyRoutine[],
  flatCustoms: Exercise[],
  staticList: Exercise[]
): CustomExerciseGroup[] {
  const out: CustomExerciseGroup[] = [];
  if (flatCustoms.length > 0) {
    out.push({
      id: generateId(),
      title: "My exercises",
      exercises: flatCustoms.map((e) => ({
        id: e.id,
        name: e.name,
        trackingType: e.trackingType,
      })),
    });
  }
  for (const r of legacyRoutines) {
    const exercises: GroupExercise[] = [];
    for (const eid of r.exerciseIds) {
      const ex =
        staticList.find((x) => x.id === eid) ||
        flatCustoms.find((x) => x.id === eid) ||
        (LEGACY_EXERCISES_BY_ID.find((x) => x.id === eid) as Exercise | undefined);
      if (ex) {
        exercises.push({
          id: ex.id,
          name: ex.name,
          trackingType: ex.trackingType,
        });
      }
    }
    out.push({
      id: r.id,
      title: r.title,
      exercises,
    });
  }
  return out;
}

function resolveExerciseById(
  id: string,
  groups: CustomExerciseGroup[],
  legacyCustoms: Exercise[],
  staticList: Exercise[]
): Exercise | undefined {
  for (const g of groups) {
    const ge = g.exercises.find((e) => e.id === id);
    if (ge) return groupExerciseToExercise(g, ge);
  }
  const c = legacyCustoms.find((e) => e.id === id);
  if (c) return c;
  const s = staticList.find((e) => e.id === id);
  if (s) return s;
  return LEGACY_EXERCISES_BY_ID.find((e) => e.id === id) as Exercise | undefined;
}

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exerciseGroups, setExerciseGroups] = useState<CustomExerciseGroup[]>([]);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);
  const [celebration, setCelebration] = useState<CelebrationState>({ type: null, message: "" });
  const [isLoaded, setIsLoaded] = useState(false);

  const currentWorkoutRef = useRef<Workout | null>(null);
  const lastProgressCelebrationAt = useRef(0);

  useEffect(() => {
    currentWorkoutRef.current = currentWorkout;
  }, [currentWorkout]);

  const staticAsExercise = useMemo(
    () => STATIC_EXERCISES as unknown as Exercise[],
    []
  );

  const pickerExercises = useMemo(
    () => flattenGroupsToExercises(exerciseGroups),
    [exerciseGroups]
  );

  const allExercises = useMemo(() => {
    const map = new Map<string, Exercise>();
    for (const e of staticAsExercise) {
      map.set(e.id, e);
    }
    for (const e of customExercises) {
      map.set(e.id, e);
    }
    for (const e of pickerExercises) {
      map.set(e.id, e);
    }
    return Array.from(map.values());
  }, [staticAsExercise, customExercises, pickerExercises]);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRaw, workoutsRaw, customRaw, routinesRaw, groupsRaw, migratedRaw] =
          await Promise.all([
            AsyncStorage.getItem(KEYS.profile),
            AsyncStorage.getItem(KEYS.workouts),
            AsyncStorage.getItem(KEYS.customExercises),
            AsyncStorage.getItem(KEYS.routines),
            AsyncStorage.getItem(KEYS.exerciseGroups),
            AsyncStorage.getItem(KEYS.exerciseSlugMigration),
          ]);
        if (profileRaw) setProfile(normalizeProfile(JSON.parse(profileRaw)));

        let parsedWorkouts: Workout[] = workoutsRaw ? JSON.parse(workoutsRaw) : [];
        if (!migratedRaw && Array.isArray(parsedWorkouts)) {
          parsedWorkouts = migrateWorkoutExerciseIds(parsedWorkouts);
          await AsyncStorage.setItem(KEYS.workouts, JSON.stringify(parsedWorkouts));
          await AsyncStorage.setItem(KEYS.exerciseSlugMigration, "1");
        }
        setWorkouts(parsedWorkouts);

        const flatCustoms: Exercise[] = customRaw ? JSON.parse(customRaw) : [];
        let groups: CustomExerciseGroup[] = [];
        if (groupsRaw) {
          groups = JSON.parse(groupsRaw) as CustomExerciseGroup[];
          setCustomExercises([]);
        } else {
          const legacyRoutines: LegacyRoutine[] = routinesRaw ? JSON.parse(routinesRaw) : [];
          groups = buildGroupsFromLegacy(
            legacyRoutines,
            flatCustoms,
            STATIC_EXERCISES as unknown as Exercise[]
          );
          await AsyncStorage.setItem(KEYS.exerciseGroups, JSON.stringify(groups));
          await AsyncStorage.multiRemove([KEYS.routines, KEYS.customExercises]);
          setCustomExercises([]);
        }
        setExerciseGroups(groups);
      } catch (_) {}
      setIsLoaded(true);
    };
    void load();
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

  const persistExerciseGroups = useCallback(
    (updater: (prev: CustomExerciseGroup[]) => CustomExerciseGroup[]) => {
      setExerciseGroups((prev) => {
        const next = updater(prev);
        void AsyncStorage.setItem(KEYS.exerciseGroups, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const startWorkout = useCallback(() => {
    const w: Workout = {
      id: generateId(),
      date: new Date().toISOString(),
      exercises: [],
      completed: false,
    };
    setCurrentWorkout(w);
  }, []);

  const startWorkoutFromGroup = useCallback(
    (groupId: string) => {
      const g = exerciseGroups.find((x) => x.id === groupId);
      if (!g) return;
      const exercises: WorkoutExercise[] = [];
      for (const ge of g.exercises) {
        exercises.push({ id: generateId(), exerciseId: ge.id, sets: [] });
      }
      const w: Workout = {
        id: generateId(),
        date: new Date().toISOString(),
        exercises,
        completed: false,
      };
      setCurrentWorkout(w);
    },
    [exerciseGroups]
  );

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

  const checkSetProgress = useCallback(
    (workoutExerciseId: string, setId: string) => {
      const cw = currentWorkoutRef.current;
      if (!cw) return;
      const we = cw.exercises.find((x) => x.id === workoutExerciseId);
      if (!we) return;
      const setIdx = we.sets.findIndex((s) => s.id === setId);
      if (setIdx < 0) return;
      const set = we.sets[setIdx];
      const prevSets = getPreviousSets(we.exerciseId);
      const prev = prevSets[setIdx];
      if (!prev) return;

      const ex = resolveExerciseById(we.exerciseId, exerciseGroups, customExercises, staticAsExercise);
      if (!ex) return;

      let beat = false;
      let msg = "";
      if (ex.trackingType === "weight_reps") {
        const wNow = set.weight;
        const wPrev = prev.weight;
        const rNow = set.reps;
        const rPrev = prev.reps;
        if (wNow != null && wPrev != null && wNow > wPrev) {
          beat = true;
          msg = "Heavier than last session!";
        } else if (rNow > rPrev) {
          beat = true;
          msg = "More reps than last session!";
        }
      } else if (set.reps > prev.reps) {
        beat = true;
        msg = "More reps than last session!";
      }

      if (!beat) return;

      const now = Date.now();
      if (now - lastProgressCelebrationAt.current < 2500) return;
      lastProgressCelebrationAt.current = now;
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCelebration({ type: "progress", message: msg });
    },
    [getPreviousSets, exerciseGroups, customExercises, staticAsExercise]
  );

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

  const addExerciseGroup = useCallback(
    (title: string, exercises: GroupExercise[]) => {
      const g: CustomExerciseGroup = {
        id: generateId(),
        title: title.trim() || "Untitled group",
        exercises: exercises.map((e) => ({ ...e })),
      };
      persistExerciseGroups((prev) => [...prev, g]);
    },
    [persistExerciseGroups]
  );

  const updateExerciseGroup = useCallback(
    (id: string, updates: Partial<Pick<CustomExerciseGroup, "title" | "exercises">>) => {
      persistExerciseGroups((prev) =>
        prev.map((g) =>
          g.id === id
            ? {
                ...g,
                ...updates,
                exercises: updates.exercises ? updates.exercises.map((e) => ({ ...e })) : g.exercises,
              }
            : g
        )
      );
    },
    [persistExerciseGroups]
  );

  const deleteExerciseGroup = useCallback(
    (id: string) => {
      persistExerciseGroups((prev) => prev.filter((g) => g.id !== id));
    },
    [persistExerciseGroups]
  );

  const dismissCelebration = useCallback(() => {
    setCelebration({ type: null, message: "" });
  }, []);

  const getExerciseById = useCallback(
    (id: string) => resolveExerciseById(id, exerciseGroups, customExercises, staticAsExercise),
    [exerciseGroups, customExercises, staticAsExercise]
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
      { profile, workouts, exerciseGroups, customExercises },
      null,
      2
    );
  }, [profile, workouts, exerciseGroups, customExercises]);

  const resetApp = useCallback(async () => {
    await AsyncStorage.multiRemove([
      KEYS.profile,
      KEYS.workouts,
      KEYS.customExercises,
      KEYS.routines,
      KEYS.exerciseGroups,
      KEYS.exerciseSlugMigration,
    ]);
    setProfile(null);
    setWorkouts([]);
    setCustomExercises([]);
    setExerciseGroups([]);
    setCurrentWorkout(null);
  }, []);

  return (
    <WorkoutContext.Provider
      value={{
        profile,
        workouts,
        exerciseGroups,
        customExercises,
        allExercises,
        pickerExercises,
        currentWorkout,
        celebration,
        isLoaded,
        saveProfile,
        startWorkout,
        startWorkoutFromGroup,
        continueLastWorkout,
        addExerciseToWorkout,
        addSet,
        updateSet,
        deleteSet,
        repeatLastSet,
        removeExerciseFromWorkout,
        finishWorkout,
        discardWorkout,
        addExerciseGroup,
        updateExerciseGroup,
        deleteExerciseGroup,
        dismissCelebration,
        checkSetProgress,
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
