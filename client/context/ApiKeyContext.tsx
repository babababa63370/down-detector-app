import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getStoredApiKey, setApiKey as saveApiKey, clearApiKey } from "@/lib/api";

interface ApiKeyContextType {
  apiKey: string | null;
  isLoading: boolean;
  setApiKey: (key: string) => Promise<void>;
  removeApiKey: () => Promise<void>;
}

const ApiKeyContext = createContext<ApiKeyContextType | undefined>(undefined);

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadApiKey();
  }, []);

  const loadApiKey = async () => {
    try {
      const key = await getStoredApiKey();
      setApiKeyState(key);
    } catch (error) {
      console.error("Failed to load API key:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetApiKey = async (key: string) => {
    await saveApiKey(key);
    setApiKeyState(key);
  };

  const handleRemoveApiKey = async () => {
    await clearApiKey();
    setApiKeyState(null);
  };

  return (
    <ApiKeyContext.Provider
      value={{
        apiKey,
        isLoading,
        setApiKey: handleSetApiKey,
        removeApiKey: handleRemoveApiKey,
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
