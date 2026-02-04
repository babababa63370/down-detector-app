import React, { useCallback } from "react";
import { View, FlatList, RefreshControl, StyleSheet, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { SummaryCard } from "@/components/SummaryCard";
import { ResponseTimeChart } from "@/components/ResponseTimeChart";
import { IncidentCard } from "@/components/IncidentCard";
import { EmptyState } from "@/components/EmptyState";
import { SummaryCardSkeleton, TargetCardSkeleton } from "@/components/LoadingSkeleton";
import { useApiKey } from "@/context/ApiKeyContext";
import { fetchTargetsWithStatus, fetchChecks, TargetWithStatus, Check } from "@/lib/api";
import { Colors, Spacing } from "@/constants/theme";
import { queryClient } from "@/lib/query-client";
import { useNavigation } from "@react-navigation/native";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { apiKey } = useApiKey();
  const navigation = useNavigation<any>();

  const { data: targets, isLoading: targetsLoading, refetch: refetchTargets } = useQuery({
    queryKey: ["targets-with-status"],
    queryFn: fetchTargetsWithStatus,
    enabled: !!apiKey,
    staleTime: 30000,
  });

  const { data: allChecks, isLoading: checksLoading, refetch: refetchChecks } = useQuery({
    queryKey: ["all-checks"],
    queryFn: async () => {
      if (!targets || targets.length === 0) return [];
      const allChecksPromises = targets.map((t) => 
        fetchChecks(t.id, 20).catch(() => [])
      );
      const results = await Promise.all(allChecksPromises);
      return results.flat().sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
    enabled: !!apiKey && !!targets && targets.length > 0,
    staleTime: 30000,
  });

  const isLoading = targetsLoading || checksLoading;

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await queryClient.invalidateQueries({ queryKey: ["targets-with-status"] });
    await refetchTargets();
    await refetchChecks();
  }, [refetchTargets, refetchChecks]);

  const upCount = targets?.filter((t) => t.latestStatus === "up").length || 0;
  const downCount = targets?.filter((t) => t.latestStatus === "down").length || 0;
  const totalTargets = targets?.length || 0;

  const recentIncidents = allChecks
    ?.filter((c) => c.status === "down")
    .slice(0, 5) || [];

  const getTargetForCheck = (check: Check): TargetWithStatus | undefined => {
    return targets?.find((t) => t.id === check.target_id);
  };

  const navigateToSettings = () => {
    navigation.navigate("SettingsTab");
  };

  if (!apiKey) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}>
        <EmptyState
          image={require("../../assets/images/empty-dashboard.png")}
          title="API Key Required"
          description="Configure your API key in Settings to start monitoring your services."
          actionLabel="Go to Settings"
          onAction={navigateToSettings}
        />
      </View>
    );
  }

  const renderHeader = () => (
    <View>
      {isLoading ? (
        <>
          <SummaryCardSkeleton />
          <TargetCardSkeleton />
          <TargetCardSkeleton />
        </>
      ) : (
        <>
          <SummaryCard
            totalTargets={totalTargets}
            upCount={upCount}
            downCount={downCount}
          />

          {allChecks && allChecks.length > 0 ? (
            <ResponseTimeChart
              checks={allChecks.slice(0, 50)}
              title="Response Time (Last 24h)"
            />
          ) : null}

          {recentIncidents.length > 0 ? (
            <View style={styles.sectionContainer}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Recent Incidents
              </ThemedText>
              {recentIncidents.map((check) => {
                const target = getTargetForCheck(check);
                return (
                  <IncidentCard
                    key={check.id}
                    targetName={target?.name || "Unknown"}
                    targetUrl={target?.url || ""}
                    status={check.status}
                    timestamp={check.created_at}
                    responseTime={check.response_time}
                  />
                );
              })}
            </View>
          ) : null}
        </>
      )}
    </View>
  );

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <EmptyState
        image={require("../../assets/images/empty-dashboard.png")}
        title="No Targets Monitored"
        description="Add your first target to start monitoring your services."
        actionLabel="Add Target"
        onAction={() => navigation.navigate("AddTargetTab")}
      />
    );
  };

  return (
    <FlatList
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={targets && targets.length > 0 ? [1] : []}
      renderItem={() => null}
      ListHeaderComponent={targets && targets.length > 0 ? renderHeader : null}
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
    flexGrow: 1,
  },
  sectionContainer: {
    marginTop: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
});
