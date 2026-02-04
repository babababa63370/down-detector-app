import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { TargetWithStatus } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

interface TargetCardProps {
  target: TargetWithStatus;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TargetCard({ target, onPress }: TargetCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const formatResponseTime = (ms: number) => {
    if (ms < 1000) {
      return `${Math.round(ms)}ms`;
    }
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getLastCheckedText = () => {
    if (!target.lastChecked) return "Never checked";
    try {
      return formatDistanceToNow(new Date(target.lastChecked), { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.card, animatedStyle]}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <ThemedText type="h4" numberOfLines={1} style={styles.name}>
            {target.name || "Unnamed Target"}
          </ThemedText>
          <ThemedText
            type="small"
            numberOfLines={1}
            style={styles.url}
          >
            {target.url}
          </ThemedText>
        </View>
        <StatusBadge status={target.latestStatus || "unknown"} />
      </View>

      <View style={styles.footer}>
        <View style={styles.statItem}>
          <Feather name="clock" size={14} color={Colors.dark.textSecondary} />
          <ThemedText type="small" style={styles.statText}>
            {getLastCheckedText()}
          </ThemedText>
        </View>

        {target.latestResponseTime !== undefined && target.latestResponseTime > 0 ? (
          <View style={styles.statItem}>
            <Feather name="zap" size={14} color={Colors.dark.textSecondary} />
            <ThemedText type="small" style={styles.statText}>
              {formatResponseTime(target.latestResponseTime)}
            </ThemedText>
          </View>
        ) : null}

        <Feather name="chevron-right" size={20} color={Colors.dark.textSecondary} />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  titleContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  name: {
    marginBottom: Spacing.xs,
  },
  url: {
    color: Colors.dark.textSecondary,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  statText: {
    color: Colors.dark.textSecondary,
  },
});
