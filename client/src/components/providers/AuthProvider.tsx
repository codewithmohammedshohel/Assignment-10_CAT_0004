"use client";
import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";
import { clearAuth, getStoredUser, saveAuth } from "@/lib/auth";
import { User } from "@/types";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const res = await api.get("/auth/me");
      const u = res.data.data;
      setUser(u);
      const token = localStorage.getItem("bechedaw_token");
      if (token) saveAuth(token, u);
    } catch {
      setUser(getStoredUser());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) setUser(stored);
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = (token: string, u: User) => {
    saveAuth(token, u);
    setUser(u);
  };

  const logout = () => {
    clearAuth();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
