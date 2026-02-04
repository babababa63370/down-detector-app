import AsyncStorage from "@react-native-async-storage/async-storage";

const API_KEY_STORAGE_KEY = "down_detector_api_key";
const API_URL_STORAGE_KEY = "down_detector_api_url";
const DEFAULT_API_URL = "https://api.meonix.me";

export interface Target {
  id: number;
  url: string;
  name: string;
  created_at: string;
}

export interface Check {
  id: number;
  target_id: number;
  status: "up" | "down";
  response_time: number;
  created_at: string;
}

export interface TargetWithStatus extends Target {
  latestStatus?: "up" | "down" | "unknown";
  latestResponseTime?: number;
  lastChecked?: string;
}

async function getApiKey(): Promise<string | null> {
  return await AsyncStorage.getItem(API_KEY_STORAGE_KEY);
}

async function getApiUrl(): Promise<string> {
  const url = await AsyncStorage.getItem(API_URL_STORAGE_KEY);
  return url || DEFAULT_API_URL;
}

export async function setApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(API_KEY_STORAGE_KEY, key);
}

export async function setApiUrl(url: string): Promise<void> {
  await AsyncStorage.setItem(API_URL_STORAGE_KEY, url);
}

export async function getStoredApiKey(): Promise<string | null> {
  return await AsyncStorage.getItem(API_KEY_STORAGE_KEY);
}

export async function getStoredApiUrl(): Promise<string> {
  const url = await AsyncStorage.getItem(API_URL_STORAGE_KEY);
  return url || DEFAULT_API_URL;
}

export async function clearApiKey(): Promise<void> {
  await AsyncStorage.removeItem(API_KEY_STORAGE_KEY);
}

export async function clearApiUrl(): Promise<void> {
  await AsyncStorage.removeItem(API_URL_STORAGE_KEY);
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const apiKey = await getApiKey();
  const apiUrl = await getApiUrl();

  if (!apiKey) {
    throw new Error("API key not configured");
  }

  const response = await fetch(`${apiUrl}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `HTTP ${response.status}`);
  }

  const text = await response.text();
  if (!text) return {} as T;
  return JSON.parse(text);
}

export async function fetchTargets(): Promise<Target[]> {
  return apiRequest<Target[]>("/targets");
}

export async function addTarget(url: string, name: string): Promise<Target> {
  return apiRequest<Target>("/targets", {
    method: "POST",
    body: JSON.stringify({ url, name }),
  });
}

export async function deleteTarget(id: number): Promise<void> {
  await apiRequest(`/targets/${id}`, {
    method: "DELETE",
  });
}

export async function fetchChecks(targetId: number, limit = 50): Promise<Check[]> {
  return apiRequest<Check[]>(`/targets/${targetId}/checks?limit=${limit}`);
}

export async function triggerNotifyTest(): Promise<void> {
  await apiRequest("/notify_test", {
    method: "POST",
  });
}

export async function fetchTargetsWithStatus(): Promise<TargetWithStatus[]> {
  const targets = await fetchTargets();
  
  const targetsWithStatus: TargetWithStatus[] = await Promise.all(
    targets.map(async (target) => {
      try {
        const checks = await fetchChecks(target.id, 1);
        if (checks.length > 0) {
          const latestCheck = checks[0];
          return {
            ...target,
            latestStatus: latestCheck.status,
            latestResponseTime: latestCheck.response_time,
            lastChecked: latestCheck.created_at,
          };
        }
      } catch (e) {
        // Ignore errors fetching checks
      }
      return {
        ...target,
        latestStatus: "unknown" as const,
      };
    })
  );
  
  return targetsWithStatus;
}

export async function validateApiKey(key: string, customUrl?: string): Promise<boolean> {
  try {
    const apiUrl = customUrl || await getApiUrl();
    const response = await fetch(`${apiUrl}/targets`, {
      headers: {
        "x-api-key": key,
      },
    });
    return response.ok;
  } catch {
    return false;
  }
}
