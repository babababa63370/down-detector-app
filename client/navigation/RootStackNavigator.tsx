import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import TargetDetailScreen from "@/screens/TargetDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { TargetWithStatus } from "@/lib/api";

export type RootStackParamList = {
  Main: undefined;
  TargetDetail: { target: TargetWithStatus };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions({ transparent: false });

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TargetDetail"
        component={TargetDetailScreen}
        options={{
          headerTitle: "Target Details",
        }}
      />
    </Stack.Navigator>
  );
}
