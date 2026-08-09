import { refreshToken } from './auth_api';

const TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes in milliseconds
const STORAGE_KEY_ACCESS_TOKEN = 'accessToken';
const STORAGE_KEY_REFRESH_TOKEN = 'refreshToken';
const STORAGE_KEY_TOKEN_EXPIRES_AT = 'tokenExpiresAt';

export interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export function saveTokens(accessToken: string, refreshToken: string, expiresIn: number): void {
  const expiresAt = Date.now() + (expiresIn * 1000);
  
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_ACCESS_TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEY_REFRESH_TOKEN, refreshToken);
    localStorage.setItem(STORAGE_KEY_TOKEN_EXPIRES_AT, expiresAt.toString());
  }
}

export function getTokens(): TokenData | null {
  if (typeof window === "undefined") return null;
  
  const accessToken = localStorage.getItem(STORAGE_KEY_ACCESS_TOKEN);
  const refreshToken = localStorage.getItem(STORAGE_KEY_REFRESH_TOKEN);
  const expiresAt = localStorage.getItem(STORAGE_KEY_TOKEN_EXPIRES_AT);
  
  if (!accessToken || !refreshToken || !expiresAt) {
    return null;
  }
  
  return {
    accessToken,
    refreshToken,
    expiresAt: parseInt(expiresAt, 10),
  };
}

export function clearTokens(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY_ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEY_REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEY_TOKEN_EXPIRES_AT);
  }
}

export function isTokenExpiringSoon(): boolean {
  const tokens = getTokens();
  if (!tokens) return true;
  
  const timeUntilExpiry = tokens.expiresAt - Date.now();
  return timeUntilExpiry <= TOKEN_REFRESH_THRESHOLD;
}

export async function refreshAccessToken(): Promise<boolean> {
  const tokens = getTokens();
  if (!tokens) return false;
  
  try {
    const response = await refreshToken({ refreshToken: tokens.refreshToken });
    
    if (response.success && response.data) {
      saveTokens(
        response.data.accessToken,
        response.data.refreshToken,
        response.data.expiresIn
      );
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Failed to refresh token:', error);
    return false;
  }
}

export function setupTokenRefresh(): void {
  // Check every minute if token needs refresh
  setInterval(async () => {
    if (isTokenExpiringSoon()) {
      const success = await refreshAccessToken();
      if (!success) {
        console.warn('Failed to refresh token, user may need to re-login');
        clearTokens();
      }
    }
  }, 60 * 1000); // Check every minute
}

export function getAccessToken(): string | null {
  const tokens = getTokens();
  return tokens?.accessToken || null;
}
