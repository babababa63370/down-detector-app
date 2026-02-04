import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { Check } from "@/lib/api";
import { format } from "date-fns";

interface CheckHistoryItemProps {
  check: Check;
}

export function CheckHistoryItem({ check }: CheckHistoryItemProps) {
  const formatTime = () => {
    try {
      return format(new Date(check.created_at), "MMM d, yyyy HH:mm:ss");
    } catch {
      return "Unknown time";
    }
  };

  const formatResponseTime = (ms: number) => {
    if (ms === 0) return "-";
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusContainer}>
        <View style={[
          styles.dot,
          { backgroundColor: check.status === "up" ? Colors.dark.success : Colors.dark.danger }
        ]} />
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <ThemedText type="body" style={styles.time}>
            {formatTime()}
          </ThemedText>
          <StatusBadge status={check.status} size="small" />
        </View>

        <View style={styles.details}>
          <Feather name="zap" size={14} color={Colors.dark.textSecondary} />
          <ThemedText type="small" style={styles.responseTime}>
            {formatResponseTime(check.response_time)}
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  statusContainer: {
    width: 24,
    alignItems: "center",
    paddingTop: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  time: {
    fontWeight: "500",
  },
  details: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  responseTime: {
    color: Colors.dark.textSecondary,
  },
});
