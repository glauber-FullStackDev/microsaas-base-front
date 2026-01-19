"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import httpClient from "@/lib/http-client";

type AuthContextType = {
  isAuthenticated: boolean;
  user: { name: string; email: string; avatarUrl?: string } | null;
  login: (email: string, name?: string) => void;
  loginWithTokens: (
    accessToken: string,
    refreshToken: string,
    userData: any
  ) => void;
  logout: () => void;
  refreshToken: () => Promise<string>;
  isLoading: boolean;
  isRefreshing: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<{
    name: string;
    email: string;
    avatarUrl?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if user is authenticated by checking for tokens in localStorage
    const checkAuthStatus = () => {
      try {
        const accessToken = localStorage.getItem("accessToken");
        const refreshToken = localStorage.getItem("refreshToken");

        if (accessToken && refreshToken) {
          // If both tokens exist, set user as authenticated
          setIsAuthenticated(true);

          // Try to get user data from localStorage
          const userData = localStorage.getItem("user");
          if (userData) {
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
          } else {
            // Fallback para auth data se user não existir
            const authData = localStorage.getItem("auth");
            if (authData) {
              const parsedAuth = JSON.parse(authData);
              if (parsedAuth.user) {
                setUser(parsedAuth.user);
              }
            }
          }
        } else {
          // Se não há tokens, garantir que o estado está limpo
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        console.error("Error checking auth status:", error);
        // Em caso de erro, limpar estado
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = (email: string, name?: string) => {
    const userData = {
      name: name || "User",
      email,
    };

    setIsAuthenticated(true);
    setUser(userData);

    // Store auth state
    localStorage.setItem(
      "auth",
      JSON.stringify({
        isAuthenticated: true,
        user: userData,
      })
    );
  };

  const loginWithTokens = (
    accessToken: string,
    refreshToken: string,
    userData: any
  ) => {
    // Normalizar dados do usuário
    const normalizedUser = {
      name: userData.name || userData.displayName || "User",
      email: userData.email || "",
      avatarUrl: userData.avatarUrl || "",
    };

    // Atualizar estado de autenticação
    setIsAuthenticated(true);
    setUser(normalizedUser);

    // Armazenar tokens e dados do usuário no localStorage
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(normalizedUser));

    // Também manter compatibilidade com auth data
    localStorage.setItem(
      "auth",
      JSON.stringify({
        isAuthenticated: true,
        user: normalizedUser,
      })
    );
  };

  const refreshToken = async (): Promise<string> => {
    const refreshTokenValue = localStorage.getItem("refreshToken");

    if (!refreshTokenValue) {
      throw new Error("No refresh token available");
    }

    setIsRefreshing(true);

    try {
      const response = await httpClient.post("/auth/refresh", {
        refreshToken: refreshTokenValue,
      });

      const { accessToken, refreshToken: newRefreshToken } = response.data;

      // Atualiza os tokens no localStorage
      localStorage.setItem("accessToken", accessToken);
      if (newRefreshToken) {
        localStorage.setItem("refreshToken", newRefreshToken);
      }

      return accessToken;
    } catch (error) {
      console.error("Error refreshing token:", error);
      logout();
      throw error;
    } finally {
      setIsRefreshing(false);
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem("auth");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    router.push("/");
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        loginWithTokens,
        logout,
        refreshToken,
        isLoading,
        isRefreshing,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
