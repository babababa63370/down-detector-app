import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { Check } from "@/lib/api";
import { format } from "date-fns";

interface ResponseTimeChartProps {
  checks: Check[];
  title?: string;
}

export function ResponseTimeChart({ checks, title = "Response Time" }: ResponseTimeChartProps) {
  const screenWidth = Dimensions.get("window").width - Spacing.lg * 2;

  if (checks.length === 0) {
    return (
      <View style={styles.container}>
        <ThemedText type="h4" style={styles.title}>{title}</ThemedText>
        <View style={styles.emptyChart}>
          <ThemedText type="small" style={styles.emptyText}>
            No data available
          </ThemedText>
        </View>
      </View>
    );
  }

  const sortedChecks = [...checks]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .slice(-20);

  const data = {
    labels: sortedChecks.map((check, index) => {
      if (index === 0 || index === sortedChecks.length - 1) {
        try {
          return format(new Date(check.created_at), "HH:mm");
        } catch {
          return "";
        }
      }
      return "";
    }),
    datasets: [
      {
        data: sortedChecks.map((check) => check.response_time || 0),
        color: (opacity = 1) => `rgba(52, 199, 89, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: Colors.dark.backgroundDefault,
    backgroundGradientFrom: Colors.dark.backgroundDefault,
    backgroundGradientTo: Colors.dark.backgroundDefault,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(52, 199, 89, ${opacity})`,
    labelColor: () => Colors.dark.textSecondary,
    style: {
      borderRadius: BorderRadius.sm,
    },
    propsForDots: {
      r: "4",
      strokeWidth: "2",
      stroke: Colors.dark.success,
    },
    propsForBackgroundLines: {
      strokeDasharray: "",
      stroke: Colors.dark.border,
      strokeWidth: 0.5,
    },
  };

  return (
    <View style={styles.container}>
      <ThemedText type="h4" style={styles.title}>{title}</ThemedText>
      <LineChart
        data={data}
        width={screenWidth}
        height={180}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        withInnerLines={true}
        withOuterLines={false}
        withHorizontalLabels={true}
        withVerticalLabels={true}
        yAxisSuffix="ms"
        fromZero
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  title: {
    marginBottom: Spacing.md,
  },
  chart: {
    marginLeft: -Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  emptyChart: {
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
  },
});
