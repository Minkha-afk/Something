import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';

const isWeb = Platform.OS === 'web';

const getWebStorage = (): Storage | null => {
  if (!isWeb) return null;
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
};

// ─── SecureStore utilities ────────────────────────────────────────────────────
export const getToken = async (): Promise<string | null> => {
  try {
    const webStorage = getWebStorage();
    if (webStorage) return webStorage.getItem(TOKEN_KEY);
    if (isWeb) return null;
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = async (token: string): Promise<void> => {
  try {
    const webStorage = getWebStorage();
    if (webStorage) {
      webStorage.setItem(TOKEN_KEY, token);
      return;
    }
    if (isWeb) return;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch {
    return;
  }
};

export const removeToken = async (): Promise<void> => {
  try {
    const webStorage = getWebStorage();
    if (webStorage) {
      webStorage.removeItem(TOKEN_KEY);
      return;
    }
    if (isWeb) return;
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    return;
  }
};

// ─── Axios instance ───────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

// Request interceptor: attach Bearer token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor: handle 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await removeToken();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
