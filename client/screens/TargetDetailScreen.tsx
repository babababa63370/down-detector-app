import React, { useLayoutEffect } from "react";
import { View, FlatList, RefreshControl, StyleSheet, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { useQuery, useMutation } from "@tanstack/react-query";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { ResponseTimeChart } from "@/components/ResponseTimeChart";
import { CheckHistoryItem } from "@/components/CheckHistoryItem";
import { TargetCardSkeleton } from "@/components/LoadingSkeleton";
import { fetchChecks, deleteTarget, TargetWithStatus, Check } from "@/lib/api";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { queryClient } from "@/lib/query-client";

type RouteParams = {
  TargetDetail: {
    target: TargetWithStatus;
  };
};

export default function TargetDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RouteProp<RouteParams, "TargetDetail">>();
  const navigation = useNavigation<any>();
  const { target } = route.params;

  const { data: checks, isLoading, refetch } = useQuery({
    queryKey: ["checks", target.id],
    queryFn: () => fetchChecks(target.id, 100),
    staleTime: 30000,
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTarget(target.id),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ["targets-with-status"] });
      navigation.goBack();
    },
    onError: (error: Error) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", error.message || "Failed to delete target");
    },
  });

  const confirmDelete = () => {
    Alert.alert(
      "Delete Target",
      `Are you sure you want to delete "${target.name || target.url}"? This will also delete all check history.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMutation.mutate(),
        },
      ]
    );
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: target.name || "Target Details",
      headerRight: () => (
        <HeaderButton onPress={confirmDelete}>
          <Feather name="trash-2" size={22} color={Colors.dark.danger} />
        </HeaderButton>
      ),
    });
  }, [navigation, target]);

  const onRefresh = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await refetch();
  };

  const latestCheck = checks?.[0];
  const currentStatus = latestCheck?.status || target.latestStatus || "unknown";

  const uptimePercentage =
    checks && checks.length > 0
      ? Math.round(
          (checks.filter((c) => c.status === "up").length / checks.length) * 100
        )
      : 100;

  const avgResponseTime =
    checks && checks.length > 0
      ? Math.round(
          checks.reduce((sum, c) => sum + (c.response_time || 0), 0) /
            checks.length
        )
      : 0;

  const renderHeader = () => (
    <View>
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <StatusBadge status={currentStatus} size="large" />
          <ThemedText type="h3" style={styles.statusTitle}>
            {currentStatus === "up"
              ? "Operational"
              : currentStatus === "down"
              ? "Down"
              : "Unknown"}
          </ThemedText>
        </View>

        <ThemedText type="body" style={styles.urlText} numberOfLines={2}>
          {target.url}
        </ThemedText>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <ThemedText type="h4" style={styles.statValue}>
              {uptimePercentage}%
            </ThemedText>
            <ThemedText type="small" style={styles.statLabel}>
              Uptime
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ThemedText type="h4" style={styles.statValue}>
              {avgResponseTime}ms
            </ThemedText>
            <ThemedText type="small" style={styles.statLabel}>
              Avg Response
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ThemedText type="h4" style={styles.statValue}>
              {checks?.length || 0}
            </ThemedText>
            <ThemedText type="small" style={styles.statLabel}>
              Total Checks
            </ThemedText>
          </View>
        </View>
      </View>

      {checks && checks.length > 0 ? (
        <ResponseTimeChart checks={checks} title="Response Time History" />
      ) : null}

      <View style={styles.historyHeader}>
        <ThemedText type="h4">Check History</ThemedText>
      </View>
    </View>
  );

  const renderItem = ({ item }: { item: Check }) => (
    <CheckHistoryItem check={item} />
  );

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <ThemedText type="body" style={styles.emptyText}>
          No check history available yet.
        </ThemedText>
      </View>
    );
  };

  return (
    <FlatList
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={isLoading ? [] : checks}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      ListHeaderComponent={
        isLoading ? (
          <>
            <TargetCardSkeleton />
            <TargetCardSkeleton />
          </>
        ) : (
          renderHeader
        )
      }
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl
          refreshing={false}
          onRefresh={onRefresh}
          tintColor={Colors.dark.text}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  statusCard: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  statusTitle: {
    flex: 1,
  },
  urlText: {
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    marginBottom: Spacing.xs,
  },
  statLabel: {
    color: Colors.dark.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.dark.border,
  },
  historyHeader: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  emptyContainer: {
    paddingVertical: Spacing["3xl"],
    alignItems: "center",
  },
  emptyText: {
    color: Colors.dark.textSecondary,
  },
});
