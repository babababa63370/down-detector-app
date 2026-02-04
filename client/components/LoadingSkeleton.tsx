import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from "react-native-reanimated";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

interface LoadingSkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export function LoadingSkeleton({
  width = "100%",
  height = 20,
  borderRadius = BorderRadius.xs,
  style,
}: LoadingSkeletonProps) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.ease }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.3, 0.6, 0.3]),
  }));

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function TargetCardSkeleton() {
  return (
    <View style={styles.cardContainer}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <LoadingSkeleton width={150} height={24} style={styles.marginBottom} />
          <LoadingSkeleton width={200} height={16} />
        </View>
        <LoadingSkeleton width={50} height={28} />
      </View>
      <View style={styles.cardFooter}>
        <LoadingSkeleton width={80} height={16} />
        <LoadingSkeleton width={60} height={16} />
      </View>
    </View>
  );
}

export function SummaryCardSkeleton() {
  return (
    <View style={styles.summaryContainer}>
      <View style={styles.summaryHeader}>
        <LoadingSkeleton width={20} height={20} borderRadius={10} />
        <LoadingSkeleton width={200} height={28} style={{ marginLeft: Spacing.md }} />
      </View>
      <View style={styles.summaryStats}>
        <View style={styles.statBox}>
          <LoadingSkeleton width={60} height={36} style={styles.marginBottom} />
          <LoadingSkeleton width={80} height={16} />
        </View>
        <View style={styles.statBox}>
          <LoadingSkeleton width={50} height={36} style={styles.marginBottom} />
          <LoadingSkeleton width={60} height={16} />
        </View>
        <View style={styles.statBox}>
          <LoadingSkeleton width={30} height={36} style={styles.marginBottom} />
          <LoadingSkeleton width={50} height={16} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  marginBottom: {
    marginBottom: Spacing.sm,
  },
  cardContainer: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  cardFooter: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  summaryContainer: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  summaryStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
  },
});
