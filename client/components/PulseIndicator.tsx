import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Colors } from "@/constants/theme";

interface PulseIndicatorProps {
  status: "healthy" | "unhealthy" | "unknown";
  size?: number;
}

export function PulseIndicator({ status, size = 12 }: PulseIndicatorProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const duration = status === "unhealthy" ? 500 : 1500;
    
    scale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration, easing: Easing.ease }),
        withTiming(1, { duration, easing: Easing.ease })
      ),
      -1,
      false
    );

    opacity.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration, easing: Easing.ease }),
        withTiming(1, { duration, easing: Easing.ease })
      ),
      -1,
      false
    );
  }, [status]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const getColor = () => {
    switch (status) {
      case "healthy":
        return Colors.dark.success;
      case "unhealthy":
        return Colors.dark.danger;
      default:
        return Colors.dark.textSecondary;
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.pulseOuter,
          {
            width: size * 2,
            height: size * 2,
            borderRadius: size,
            backgroundColor: getColor(),
          },
          animatedStyle,
        ]}
      />
      <View
        style={[
          styles.pulseInner,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: getColor(),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  pulseOuter: {
    position: "absolute",
    opacity: 0.3,
  },
  pulseInner: {},
});
