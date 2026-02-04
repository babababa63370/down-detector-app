import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Colors, BorderRadius, Spacing } from "@/constants/theme";

interface StatusBadgeProps {
  status: "up" | "down" | "unknown";
  size?: "small" | "large";
}

export function StatusBadge({ status, size = "small" }: StatusBadgeProps) {
  const getBackgroundColor = () => {
    switch (status) {
      case "up":
        return Colors.dark.success;
      case "down":
        return Colors.dark.danger;
      default:
        return Colors.dark.textSecondary;
    }
  };

  const getLabel = () => {
    switch (status) {
      case "up":
        return "UP";
      case "down":
        return "DOWN";
      default:
        return "N/A";
    }
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: getBackgroundColor() },
        size === "large" && styles.badgeLarge,
      ]}
    >
      <ThemedText
        style={[
          styles.badgeText,
          size === "large" && styles.badgeTextLarge,
        ]}
      >
        {getLabel()}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    alignSelf: "flex-start",
  },
  badgeLarge: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  badgeTextLarge: {
    fontSize: 16,
  },
});
