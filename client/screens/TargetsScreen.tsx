import React, { useCallback, useState } from "react";
import { View, FlatList, RefreshControl, StyleSheet, TextInput, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from "react-native-reanimated";

import { TargetCard } from "@/components/TargetCard";
import { EmptyState } from "@/components/EmptyState";
import { TargetCardSkeleton } from "@/components/LoadingSkeleton";
import { useApiKey } from "@/context/ApiKeyContext";
import { fetchTargetsWithStatus, deleteTarget, TargetWithStatus } from "@/lib/api";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { queryClient } from "@/lib/query-client";

interface SwipeableTargetCardProps {
  target: TargetWithStatus;
  onPress: () => void;
  onDelete: () => void;
}

function SwipeableTargetCard({ target, onPress, onDelete }: SwipeableTargetCardProps) {
  const translateX = useSharedValue(0);
  const deleteWidth = 80;

  const confirmDelete = () => {
    Alert.alert(
      "Delete Target",
      `Are you sure you want to delete "${target.name || target.url}"?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: onDelete },
      ]
    );
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -deleteWidth);
      }
    })
    .onEnd((event) => {
      if (event.translationX < -deleteWidth / 2) {
        translateX.value = withSpring(-deleteWidth);
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const deleteButtonStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, -translateX.value / deleteWidth),
  }));

  return (
    <View style={styles.swipeContainer}>
      <Animated.View style={[styles.deleteButton, deleteButtonStyle]}>
        <Pressable
          onPress={() => {
            translateX.value = withSpring(0);
            confirmDelete();
          }}
          style={styles.deleteButtonInner}
        >
          <Feather name="trash-2" size={24} color="#FFFFFF" />
        </Pressable>
      </Animated.View>
      
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedStyle}>
          <TargetCard target={target} onPress={onPress} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export default function TargetsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { apiKey } = useApiKey();
  const navigation = useNavigation<any>();
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const { data: targets, isLoading, refetch } = useQuery({
    queryKey: ["targets-with-status"],
    queryFn: fetchTargetsWithStatus,
    enabled: !!apiKey,
    staleTime: 30000,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTarget,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ["targets-with-status"] });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await queryClient.invalidateQueries({ queryKey: ["targets-with-status"] });
    await refetch();
  }, [refetch]);

  const filteredTargets = targets?.filter((target) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      target.name.toLowerCase().includes(query) ||
      target.url.toLowerCase().includes(query)
    );
  });

  const handleTargetPress = (target: TargetWithStatus) => {
    navigation.navigate("TargetDetail", { target });
  };

  const handleDelete = (targetId: number) => {
    deleteMutation.mutate(targetId);
  };

  const navigateToSettings = () => {
    navigation.navigate("SettingsTab");
  };

  if (!apiKey) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}>
        <EmptyState
          image={require("../../assets/images/empty-targets.png")}
          title="API Key Required"
          description="Configure your API key in Settings to view your targets."
          actionLabel="Go to Settings"
          onAction={navigateToSettings}
        />
      </View>
    );
  }

  const renderItem = ({ item }: { item: TargetWithStatus }) => (
    <SwipeableTargetCard
      target={item}
      onPress={() => handleTargetPress(item)}
      onDelete={() => handleDelete(item.id)}
    />
  );

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <EmptyState
        image={require("../../assets/images/empty-targets.png")}
        title="No Targets Yet"
        description="Start monitoring your services by adding your first target."
        actionLabel="Add Target"
        onAction={() => navigation.navigate("AddTargetTab")}
      />
    );
  };

  const renderHeader = () => {
    if (!showSearch) return null;
    return (
      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color={Colors.dark.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search targets..."
          placeholderTextColor={Colors.dark.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery("")}>
            <Feather name="x" size={20} color={Colors.dark.textSecondary} />
          </Pressable>
        ) : null}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={isLoading ? [] : filteredTargets}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          isLoading ? (
            <>
              <TargetCardSkeleton />
              <TargetCardSkeleton />
              <TargetCardSkeleton />
            </>
          ) : (
            renderEmpty()
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={onRefresh}
            tintColor={Colors.dark.text}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    height: Spacing.inputHeight,
  },
  searchInput: {
    flex: 1,
    color: Colors.dark.text,
    fontSize: 16,
    marginLeft: Spacing.sm,
  },
  swipeContainer: {
    position: "relative",
  },
  deleteButton: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: Spacing.md,
    width: 80,
    backgroundColor: Colors.dark.danger,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonInner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
});
