import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import AppSplash from "@/components/AppSplash";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { WorkoutProvider, useWorkout } from "@/contexts/WorkoutContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function NavigationRoot() {
  const { isLoaded } = useWorkout();

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {!isLoaded && <AppSplash />}
      {isLoaded && (
        <Animated.View entering={FadeIn.duration(360)} style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen name="workout" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen name="history/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="routines" options={{ headerShown: false }} />
          </Stack>
        </Animated.View>
      )}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <WorkoutProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <KeyboardProvider>
                <NavigationRoot />
              </KeyboardProvider>
            </GestureHandlerRootView>
          </WorkoutProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
