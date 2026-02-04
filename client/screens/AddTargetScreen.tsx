import React, { useState, useLayoutEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useMutation } from "@tanstack/react-query";
import { HeaderButton } from "@react-navigation/elements";
import { useHeaderHeight } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { EmptyState } from "@/components/EmptyState";
import { useApiKey } from "@/context/ApiKeyContext";
import { addTarget } from "@/lib/api";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { queryClient } from "@/lib/query-client";

export default function AddTargetScreen() {
  const navigation = useNavigation<any>();
  const headerHeight = useHeaderHeight();
  const { apiKey } = useApiKey();
  
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");

  const mutation = useMutation({
    mutationFn: () => addTarget(url, name),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ["targets-with-status"] });
      setUrl("");
      setName("");
      Alert.alert("Success", "Target added successfully!", [
        { text: "OK", onPress: () => navigation.navigate("DashboardTab") },
      ]);
    },
    onError: (error: Error) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", error.message || "Failed to add target");
    },
  });

  const isValidUrl = url.startsWith("http://") || url.startsWith("https://");
  const canSave = isValidUrl && !mutation.isPending;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderButton
          onPress={() => mutation.mutate()}
          disabled={!canSave}
        >
          <ThemedText
            style={[
              styles.saveButton,
              { opacity: canSave ? 1 : 0.5 },
            ]}
          >
            Save
          </ThemedText>
        </HeaderButton>
      ),
    });
  }, [navigation, canSave, mutation]);

  const navigateToSettings = () => {
    navigation.navigate("SettingsTab");
  };

  if (!apiKey) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}>
        <EmptyState
          image={require("../../assets/images/empty-targets.png")}
          title="API Key Required"
          description="Configure your API key in Settings before adding targets."
          actionLabel="Go to Settings"
          onAction={navigateToSettings}
        />
      </View>
    );
  }

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: headerHeight + Spacing.xl },
      ]}
    >
      <View style={styles.formSection}>
        <ThemedText type="small" style={styles.label}>
          URL *
        </ThemedText>
        <TextInput
          style={styles.input}
          placeholder="https://example.com"
          placeholderTextColor={Colors.dark.textSecondary}
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          textContentType="URL"
          testID="input-url"
        />
        {url && !isValidUrl ? (
          <ThemedText type="small" style={styles.errorText}>
            URL must start with http:// or https://
          </ThemedText>
        ) : null}
      </View>

      <View style={styles.formSection}>
        <ThemedText type="small" style={styles.label}>
          Name (optional)
        </ThemedText>
        <TextInput
          style={styles.input}
          placeholder="My Website"
          placeholderTextColor={Colors.dark.textSecondary}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          testID="input-name"
        />
      </View>

      <View style={styles.infoSection}>
        <ThemedText type="small" style={styles.infoText}>
          The target will be checked every minute. You will receive notifications when the status changes.
        </ThemedText>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing["3xl"],
  },
  formSection: {
    marginBottom: Spacing.xl,
  },
  label: {
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  input: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    height: Spacing.inputHeight,
    color: Colors.dark.text,
    fontSize: 16,
  },
  errorText: {
    color: Colors.dark.danger,
    marginTop: Spacing.xs,
  },
  infoSection: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
  },
  infoText: {
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  saveButton: {
    color: Colors.dark.link,
    fontSize: 17,
    fontWeight: "600",
  },
});
