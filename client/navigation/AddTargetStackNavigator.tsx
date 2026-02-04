import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AddTargetScreen from "@/screens/AddTargetScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type AddTargetStackParamList = {
  AddTarget: undefined;
};

const Stack = createNativeStackNavigator<AddTargetStackParamList>();

export default function AddTargetStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="AddTarget"
        component={AddTargetScreen}
        options={{
          headerTitle: "Add Target",
        }}
      />
    </Stack.Navigator>
  );
}
