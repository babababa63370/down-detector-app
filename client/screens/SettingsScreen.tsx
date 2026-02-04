import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert, Linking } from "react-native";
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

const DEFAULT_API_URL = "https://api.meonix.me";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { apiKey, apiUrl, setApiKey, setApiUrl, removeApiKey, resetApiUrl } = useApiKey();
  
  const [inputApiKey, setInputApiKey] = useState("");
  const [inputApiUrl, setInputApiUrl] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    setInputApiKey(apiKey || "");
    setInputApiUrl(apiUrl || DEFAULT_API_URL);
  }, [apiKey, apiUrl]);

  const handleSaveSettings = async () => {
    if (!inputApiKey.trim()) {
      Alert.alert("Error", "Please enter an API key");
      return;
    }

    if (!inputApiUrl.trim()) {
      Alert.alert("Error", "Please enter an API URL");
      return;
    }

    const urlToUse = inputApiUrl.trim();
    if (!urlToUse.startsWith("http://") && !urlToUse.startsWith("https://")) {
      Alert.alert("Error", "API URL must start with http:// or https://");
      return;
    }

    setIsValidating(true);
    try {
      const isValid = await validateApiKey(inputApiKey.trim(), urlToUse);
      if (isValid) {
        await setApiUrl(urlToUse);
        await setApiKey(inputApiKey.trim());
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: ["targets-with-status"] });
        Alert.alert("Success", "Settings saved successfully!");
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Invalid Settings", "Could not connect to the API with these settings. Please check your API URL and API key.");
      }
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to validate settings. Please check your connection and API URL.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemoveSettings = () => {
    Alert.alert(
      "Remove Settings",
      "Are you sure you want to remove your API settings? You will need to re-enter them to use the app.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            await removeApiKey();
            await resetApiUrl();
            setInputApiKey("");
            setInputApiUrl(DEFAULT_API_URL);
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
            API URL
          </ThemedText>
          <TextInput
            style={styles.inputSimple}
            placeholder="https://api.meonix.me"
            placeholderTextColor={Colors.dark.textSecondary}
            value={inputApiUrl}
            onChangeText={setInputApiUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            testID="input-api-url"
          />
          <ThemedText type="small" style={styles.helpText}>
            Use https://api.meonix.me or your own backend URL
          </ThemedText>

          <ThemedText type="body" style={[styles.label, { marginTop: Spacing.lg }]}>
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
            For your own backend, use: ma_super_cle_api
          </ThemedText>
          
          <View style={styles.buttonRow}>
            <Button
              onPress={handleSaveSettings}
              disabled={isValidating}
              style={styles.saveButton}
            >
              {isValidating ? "Validating..." : "Save Settings"}
            </Button>
            
            {apiKey ? (
              <Pressable onPress={handleRemoveSettings} style={styles.removeButton}>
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
          Powered by Down Detector API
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
  inputSimple: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.xs,
    height: Spacing.inputHeight,
    paddingHorizontal: Spacing.lg,
    color: Colors.dark.text,
    fontSize: 16,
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
