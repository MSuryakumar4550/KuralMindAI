import { useState, useEffect, useCallback } from "react";
import { currentUser, loginUser, registerUser, signOut, fetchCurrentUser, type AuthUser } from "@/lib/auth";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => currentUser());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    try {
      const u = await fetchCurrentUser();
      setUser(u);
    } catch {
      // ignore error
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (e: string, p: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await loginUser(e, p);
      setUser(res.user);
      return res.user;
    } catch (err: any) {
      setError(err.message || "Failed to log in.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, e: string, p: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await registerUser(name, e, p);
      setUser(res.user);
      return res.user;
    } catch (err: any) {
      setError(err.message || "Failed to register.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    signOut();
    setUser(null);
    sessionStorage.removeItem("kuralmind_greeted");
  };

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    register,
    logout,
    refreshUser,
  };
}
