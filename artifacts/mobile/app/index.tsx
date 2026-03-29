import { Redirect } from "expo-router";
import { useWorkout } from "@/contexts/WorkoutContext";

export default function Index() {
  const { profile } = useWorkout();

  if (!profile) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)/" />;
}
