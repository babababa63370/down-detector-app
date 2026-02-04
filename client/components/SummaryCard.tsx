import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { PulseIndicator } from "@/components/PulseIndicator";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

interface SummaryCardProps {
  totalTargets: number;
  upCount: number;
  downCount: number;
}

export function SummaryCard({ totalTargets, upCount, downCount }: SummaryCardProps) {
  const uptimePercentage = totalTargets > 0 
    ? Math.round((upCount / totalTargets) * 100) 
    : 100;

  const status = downCount > 0 ? "unhealthy" : (totalTargets > 0 ? "healthy" : "unknown");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.statusRow}>
          <PulseIndicator status={status} size={16} />
          <ThemedText type="h3" style={styles.statusText}>
            {status === "healthy" ? "All Systems Operational" : 
             status === "unhealthy" ? "Issues Detected" : "No Targets"}
          </ThemedText>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <ThemedText type="h2" style={styles.statNumber}>
            {upCount}/{totalTargets}
          </ThemedText>
          <ThemedText type="small" style={styles.statLabel}>
            Services Up
          </ThemedText>
        </View>

        <View style={styles.divider} />

        <View style={styles.statBox}>
          <ThemedText type="h2" style={[
            styles.statNumber,
            { color: uptimePercentage < 100 ? Colors.dark.warning : Colors.dark.success }
          ]}>
            {uptimePercentage}%
          </ThemedText>
          <ThemedText type="small" style={styles.statLabel}>
            Uptime
          </ThemedText>
        </View>

        <View style={styles.divider} />

        <View style={styles.statBox}>
          <ThemedText type="h2" style={[
            styles.statNumber,
            { color: downCount > 0 ? Colors.dark.danger : Colors.dark.success }
          ]}>
            {downCount}
          </ThemedText>
          <ThemedText type="small" style={styles.statLabel}>
            Down
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  statusText: {
    flex: 1,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    color: Colors.dark.text,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    color: Colors.dark.textSecondary,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.dark.border,
  },
});
