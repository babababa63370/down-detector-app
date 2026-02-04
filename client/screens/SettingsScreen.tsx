import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert, Linking, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useApiKey } from "@/context/ApiKeyContext";
import { validateApiKey, triggerNotifyTest } from "@/lib/api";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { queryClient } from "@/lib/query-client";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { apiKey, setApiKey, removeApiKey } = useApiKey();
  
  const [inputApiKey, setInputApiKey] = useState(apiKey || "");
  const [isValidating, setIsValidating] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  const handleSaveApiKey = async () => {
    if (!inputApiKey.trim()) {
      Alert.alert("Error", "Please enter an API key");
      return;
    }

    setIsValidating(true);
    try {
      const isValid = await validateApiKey(inputApiKey.trim());
      if (isValid) {
        await setApiKey(inputApiKey.trim());
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: ["targets-with-status"] });
        Alert.alert("Success", "API key saved successfully!");
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Invalid API Key", "The API key could not be validated. Please check and try again.");
      }
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to validate API key. Please check your connection.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemoveApiKey = () => {
    Alert.alert(
      "Remove API Key",
      "Are you sure you want to remove your API key? You will need to re-enter it to use the app.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            await removeApiKey();
            setInputApiKey("");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            queryClient.clear();
          },
        },
      ]
    );
  };

  const handleTestNotification = async () => {
    try {
      await triggerNotifyTest();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Test notification triggered!");
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", error.message || "Failed to trigger notification");
    }
  };

  const openApiDocs = () => {
    Linking.openURL("https://api.meonix.me/docs");
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={styles.section}>
        <ThemedText type="small" style={styles.sectionTitle}>
          API CONFIGURATION
        </ThemedText>
        
        <View style={styles.card}>
          <ThemedText type="body" style={styles.label}>
            API Key
          </ThemedText>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Enter your API key"
              placeholderTextColor={Colors.dark.textSecondary}
              value={inputApiKey}
              onChangeText={setInputApiKey}
              secureTextEntry={!showApiKey}
              autoCapitalize="none"
              autoCorrect={false}
              testID="input-api-key"
            />
            <Pressable
              onPress={() => setShowApiKey(!showApiKey)}
              style={styles.eyeButton}
            >
              <Feather
                name={showApiKey ? "eye-off" : "eye"}
                size={20}
                color={Colors.dark.textSecondary}
              />
            </Pressable>
          </View>
          
          <ThemedText type="small" style={styles.helpText}>
            Get your API key from api.meonix.me
          </ThemedText>
          
          <View style={styles.buttonRow}>
            <Button
              onPress={handleSaveApiKey}
              disabled={isValidating}
              style={styles.saveButton}
            >
              {isValidating ? "Validating..." : "Save API Key"}
            </Button>
            
            {apiKey ? (
              <Pressable onPress={handleRemoveApiKey} style={styles.removeButton}>
                <Feather name="trash-2" size={20} color={Colors.dark.danger} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>

      {apiKey ? (
        <View style={styles.section}>
          <ThemedText type="small" style={styles.sectionTitle}>
            NOTIFICATIONS
          </ThemedText>
          
          <Pressable style={styles.menuItem} onPress={handleTestNotification}>
            <Feather name="bell" size={20} color={Colors.dark.text} />
            <ThemedText type="body" style={styles.menuItemText}>
              Test Notification
            </ThemedText>
            <Feather name="chevron-right" size={20} color={Colors.dark.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.section}>
        <ThemedText type="small" style={styles.sectionTitle}>
          ABOUT
        </ThemedText>
        
        <View style={styles.menuGroup}>
          <Pressable style={styles.menuItem} onPress={openApiDocs}>
            <Feather name="book-open" size={20} color={Colors.dark.text} />
            <ThemedText type="body" style={styles.menuItemText}>
              API Documentation
            </ThemedText>
            <Feather name="external-link" size={20} color={Colors.dark.textSecondary} />
          </Pressable>
          
          <View style={styles.menuDivider} />
          
          <View style={styles.menuItem}>
            <Feather name="info" size={20} color={Colors.dark.text} />
            <ThemedText type="body" style={styles.menuItemText}>
              Version
            </ThemedText>
            <ThemedText type="body" style={styles.menuItemValue}>
              1.0.0
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <ThemedText type="small" style={styles.footerText}>
          Powered by api.meonix.me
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
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.md,
    marginLeft: Spacing.sm,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.sm,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
  },
  input: {
    flex: 1,
    height: Spacing.inputHeight,
    paddingHorizontal: Spacing.lg,
    color: Colors.dark.text,
    fontSize: 16,
  },
  eyeButton: {
    padding: Spacing.md,
  },
  helpText: {
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.lg,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  saveButton: {
    flex: 1,
  },
  removeButton: {
    width: Spacing.buttonHeight,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  menuGroup: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundDefault,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  menuItemText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  menuItemValue: {
    color: Colors.dark.textSecondary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginLeft: Spacing.lg + 20 + Spacing.md,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  footerText: {
    color: Colors.dark.textSecondary,
  },
});
