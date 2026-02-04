import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { format, formatDistanceToNow } from "date-fns";

interface IncidentCardProps {
  targetName: string;
  targetUrl: string;
  status: "up" | "down";
  timestamp: string;
  responseTime?: number;
}

export function IncidentCard({
  targetName,
  targetUrl,
  status,
  timestamp,
  responseTime,
}: IncidentCardProps) {
  const getTimeText = () => {
    try {
      const date = new Date(timestamp);
      return {
        relative: formatDistanceToNow(date, { addSuffix: true }),
        absolute: format(date, "MMM d, HH:mm"),
      };
    } catch {
      return { relative: "Unknown", absolute: "" };
    }
  };

  const time = getTimeText();

  return (
    <View style={styles.container}>
      <View style={[
        styles.indicator,
        { backgroundColor: status === "down" ? Colors.dark.danger : Colors.dark.success }
      ]} />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <ThemedText type="body" style={styles.name} numberOfLines={1}>
              {targetName || "Unnamed Target"}
            </ThemedText>
            <ThemedText type="small" style={styles.url} numberOfLines={1}>
              {targetUrl}
            </ThemedText>
          </View>
          <StatusBadge status={status} />
        </View>

        <View style={styles.footer}>
          <View style={styles.timeRow}>
            <Feather name="clock" size={12} color={Colors.dark.textSecondary} />
            <ThemedText type="small" style={styles.timeText}>
              {time.relative}
            </ThemedText>
            <ThemedText type="small" style={styles.absoluteTime}>
              {time.absolute}
            </ThemedText>
          </View>
          
          {responseTime !== undefined && responseTime > 0 ? (
            <View style={styles.responseTime}>
              <Feather name="zap" size={12} color={Colors.dark.textSecondary} />
              <ThemedText type="small" style={styles.timeText}>
                {responseTime < 1000 ? `${Math.round(responseTime)}ms` : `${(responseTime / 1000).toFixed(2)}s`}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  indicator: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  titleContainer: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  name: {
    fontWeight: "600",
    marginBottom: 2,
  },
  url: {
    color: Colors.dark.textSecondary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  timeText: {
    color: Colors.dark.textSecondary,
  },
  absoluteTime: {
    color: Colors.dark.border,
    marginLeft: Spacing.xs,
  },
  responseTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
});
