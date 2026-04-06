import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const TOKEN_KEY = 'turnify_token';
const extra = Constants.expoConfig?.extra || {};

const configuredBaseUrl = String(extra.apiBaseUrl || 'http://localhost:8080').replace(/\/$/, '');
const webBaseUrl = String(process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

export const API_BASE_URL = Platform.OS === 'web' ? webBaseUrl : configuredBaseUrl;

let authToken = '';

export async function setToken(token) {
  authToken = String(token || '');
  await AsyncStorage.setItem(TOKEN_KEY, authToken);
}

export async function getToken() {
  if (authToken) return authToken;
  const stored = await AsyncStorage.getItem(TOKEN_KEY);
  authToken = String(stored || '');
  return authToken;
}

export async function clearToken() {
  authToken = '';

  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (_) {
    // Ignore storage cleanup errors and continue forcing local cleanup.
  }

  if (Platform.OS === 'web' && typeof globalThis !== 'undefined' && globalThis.localStorage) {
    try {
      globalThis.localStorage.removeItem(TOKEN_KEY);
      globalThis.localStorage.removeItem(`@${TOKEN_KEY}`);
    } catch (_) {
      // Ignore localStorage access errors.
    }
  }
}

async function request(path, options = {}) {
  const { skipAuth = false, ...fetchOptions } = options;
  const token = skipAuth ? '' : await getToken();

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(fetchOptions.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    throw new Error(payload?.error || `Erro ${res.status}`);
  }

  return payload;
}

export const api = {
  setToken(token) {
    authToken = String(token || '');
  },
  get(path) {
    return request(`/api${path}`, { method: 'GET' });
  },
  post(path, body, options = {}) {
    return request(`/api${path}`, { method: 'POST', body: JSON.stringify(body || {}), ...options });
  },
  put(path, body, options = {}) {
    return request(`/api${path}`, { method: 'PUT', body: JSON.stringify(body || {}), ...options });
  },
  delete(path, options = {}) {
    return request(`/api${path}`, { method: 'DELETE', ...options });
  },
};
