import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { 
  getStoredApiKey, 
  setApiKey as saveApiKey, 
  clearApiKey,
  getStoredApiUrl,
  setApiUrl as saveApiUrl,
  clearApiUrl
} from "@/lib/api";

interface ApiKeyContextType {
  apiKey: string | null;
  apiUrl: string;
  isLoading: boolean;
  setApiKey: (key: string) => Promise<void>;
  setApiUrl: (url: string) => Promise<void>;
  removeApiKey: () => Promise<void>;
  resetApiUrl: () => Promise<void>;
}

const DEFAULT_API_URL = "https://api.meonix.me";

const ApiKeyContext = createContext<ApiKeyContextType | undefined>(undefined);

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [apiUrl, setApiUrlState] = useState<string>(DEFAULT_API_URL);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [key, url] = await Promise.all([
        getStoredApiKey(),
        getStoredApiUrl(),
      ]);
      setApiKeyState(key);
      setApiUrlState(url);
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetApiKey = async (key: string) => {
    await saveApiKey(key);
    setApiKeyState(key);
  };

  const handleSetApiUrl = async (url: string) => {
    await saveApiUrl(url);
    setApiUrlState(url);
  };

  const handleRemoveApiKey = async () => {
    await clearApiKey();
    setApiKeyState(null);
  };

  const handleResetApiUrl = async () => {
    await clearApiUrl();
    setApiUrlState(DEFAULT_API_URL);
  };

  return (
    <ApiKeyContext.Provider
      value={{
        apiKey,
        apiUrl,
        isLoading,
        setApiKey: handleSetApiKey,
        setApiUrl: handleSetApiUrl,
        removeApiKey: handleRemoveApiKey,
        resetApiUrl: handleResetApiUrl,
      }}
    >
      {children}
    </ApiKeyContext.Provider>
  );
}

export function useApiKey() {
  const context = useContext(ApiKeyContext);
  if (context === undefined) {
    throw new Error("useApiKey must be used within an ApiKeyProvider");
  }
  return context;
}
