"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { loginRequest } from "@/lib/api/authApi";
import { setAuthCredentialsGetter } from "@/lib/api/authTokenStore";

const STORAGE_KEY = "user-management.auth";

export type AuthUser = {
  readonly email: string;
  readonly first_name: string;
  readonly last_name: string;
  readonly accessToken: string;
  readonly tokenType: string;
};

export type AuthContextValue = {
  readonly user: AuthUser | null;
  readonly isAuthenticated: boolean;
  readonly isReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readAuthFromStorage(): AuthUser | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof (parsed as AuthUser).email !== "string" ||
      typeof (parsed as AuthUser).accessToken !== "string" ||
      typeof (parsed as AuthUser).tokenType !== "string"
    ) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    const p = parsed as Record<string, unknown>;
    const first_name =
      typeof p.first_name === "string" ? p.first_name : "";
    const last_name =
      typeof p.last_name === "string" ? p.last_name : "";
    return {
      email: (parsed as AuthUser).email,
      first_name,
      last_name,
      accessToken: (parsed as AuthUser).accessToken,
      tokenType: (parsed as AuthUser).tokenType,
    };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function persistAuth(user: AuthUser | null): void {
  if (typeof window === "undefined") {
    return;
  }
  if (user === null) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export type AuthProviderProps = {
  readonly children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const stored = readAuthFromStorage();
    setAuthCredentialsGetter(() =>
      stored
        ? { accessToken: stored.accessToken, tokenType: stored.tokenType }
        : null,
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client hydration from localStorage
    setUser(stored);
    setIsReady(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await loginRequest({ email, password });
    const next: AuthUser = {
      email,
      first_name: response.first_name,
      last_name: response.last_name,
      accessToken: response.access_token,
      tokenType: response.token_type,
    };
    setAuthCredentialsGetter(() => ({
      accessToken: next.accessToken,
      tokenType: next.tokenType,
    }));
    setUser(next);
    persistAuth(next);
  }, []);

  const logout = useCallback(() => {
    setAuthCredentialsGetter(() => null);
    setUser(null);
    persistAuth(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isReady,
      login,
      logout,
    }),
    [user, isReady, login, logout],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
