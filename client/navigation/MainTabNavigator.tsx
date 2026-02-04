import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet, View } from "react-native";
import DashboardStackNavigator from "@/navigation/DashboardStackNavigator";
import TargetsStackNavigator from "@/navigation/TargetsStackNavigator";
import AddTargetStackNavigator from "@/navigation/AddTargetStackNavigator";
import SettingsStackNavigator from "@/navigation/SettingsStackNavigator";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

export type MainTabParamList = {
  DashboardTab: undefined;
  TargetsTab: undefined;
  AddTargetTab: undefined;
  SettingsTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="DashboardTab"
      screenOptions={{
        tabBarActiveTintColor: Colors.dark.link,
        tabBarInactiveTintColor: Colors.dark.tabIconDefault,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: Platform.select({
            ios: "transparent",
            android: Colors.dark.backgroundRoot,
            web: Colors.dark.backgroundRoot,
          }),
          borderTopWidth: 0,
          borderTopColor: Colors.dark.border,
          elevation: 0,
        },
        tabBarBackground: () =>
          Platform.OS === "ios" ? (
            <BlurView
              intensity={100}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          ) : null,
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardStackNavigator}
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <Feather name="activity" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TargetsTab"
        component={TargetsStackNavigator}
        options={{
          title: "Targets",
          tabBarIcon: ({ color, size }) => (
            <Feather name="server" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AddTargetTab"
        component={AddTargetStackNavigator}
        options={{
          title: "Add",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={[
                styles.addButton,
                { backgroundColor: focused ? Colors.dark.link : Colors.dark.backgroundSecondary },
              ]}
            >
              <Feather name="plus" size={24} color="#FFFFFF" />
            </View>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Feather name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Platform.OS === "ios" ? Spacing.lg : 0,
  },
});
