import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TargetsScreen from "@/screens/TargetsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type TargetsStackParamList = {
  Targets: undefined;
};

const Stack = createNativeStackNavigator<TargetsStackParamList>();

export default function TargetsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Targets"
        component={TargetsScreen}
        options={{
          headerTitle: "Targets",
        }}
      />
    </Stack.Navigator>
  );
}
