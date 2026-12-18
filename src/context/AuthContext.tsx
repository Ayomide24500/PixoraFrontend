import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authGetMe, authLogin, authRegister, authLogout } from "@/api";
import { getApiErrorMessage } from "@/api/client";
import type { AuthUser, BackendProvider } from "@/types";

interface AuthContextValue {
  user: AuthUser | null;
  providerProfile: BackendProvider | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    role: "customer" | "provider";
    location?: string;
  }) => Promise<{
    user: AuthUser;
    emailDispatched: boolean;
    emailConfigured: boolean;
  }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
  setProviderProfile: React.Dispatch<
    React.SetStateAction<BackendProvider | null>
  >;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [providerProfile, setProviderProfile] =
    useState<BackendProvider | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authGetMe();
      if (res instanceof Error) throw res;
      setUser(res.data.user);
      setProviderProfile(res.data.providerProfile);
    } catch {
      setUser(null);
      setProviderProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await authLogin({ email, password });
    if (res instanceof Error) throw res;
    setUser(res.data.user);
    setProviderProfile(res.data.providerProfile);
    return res.data.user;
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    role: "customer" | "provider";
    location?: string;
  }) => {
    const res = await authRegister(payload);
    if (res instanceof Error) throw res;
    setUser(res.data.user);
    setProviderProfile(res.data.providerProfile);
    return {
      user: res.data.user,
      emailDispatched: res.data.emailDispatched,
      emailConfigured: res.data.emailConfigured,
    };
  };

  const logout = async () => {
    try {
      const apiResult1 = await authLogout();
      if (apiResult1 instanceof Error) throw apiResult1;
    } catch (err) {
      console.warn("Logout notice:", getApiErrorMessage(err));
    } finally {
      setUser(null);
      setProviderProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        providerProfile,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
        setUser,
        setProviderProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
};
