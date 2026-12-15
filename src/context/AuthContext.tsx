// src/context/AuthContext.tsx

"use client";

import React, { createContext, useState, ReactNode, useEffect, useCallback, useRef } from "react";
import { postData, getData } from "@/core/api/apiHandler";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/data/queryUtils";
import { useSessionQuery } from "@/core/data/useSessionQuery";

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

export interface CompanyApproval {
  companyId: string | null;
  companyName: string | null;
  status: "PENDING_REVIEW" | "APPROVED" | "REJECTED";
  isApproved: boolean;
  actionsAllowed: boolean;
  reviewReason: string | null;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  role: string;
  isSuperAdmin?: boolean;
  profilePictureUrl?: string | null;
  associateCompanyId?: string | null;
  companyRole?: "SUPERVISOR" | "MANAGER" | "STAFF" | "VIEWER" | null;
  companyPermissions?: string[];
  companyCapabilitiesConfigured?: boolean;
  providedCapabilities?: string[];
  soughtCapabilities?: string[];
  providedCapabilityPriorities?: string[];
  soughtCapabilityPriorities?: string[];
  assignments?: string[];
  onboardingComplete?: boolean;
  registrationStatus?: string | null;
  rejectionReason?: string | null;
  pendingSince?: string | null;
  companyApproval?: CompanyApproval | null;
  isAvailable?: boolean;
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  fullyVerified?: boolean;
  verificationGraceEndsAt?: string | null;
  verificationRequired?: boolean;
  verification?: {
    emailVerified: boolean;
    phoneVerified: boolean;
    fullyVerified: boolean;
    requiredNextChannel: "email" | "whatsapp" | null;
    maskedEmail: string;
    maskedPhone: string;
    verificationGraceEndsAt: string | null;
    verificationRequired: boolean;
  };
  verified: {
    email: boolean;
    phone?: boolean;
    gst?: boolean;
    // Add more verifications here as needed
  };
}

interface AuthContextProps extends AuthState {
  login: (data: LoginData) => Promise<void>;
  loginWithGoogle: (data: GoogleLoginData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<boolean>;
}

interface LoginData {
  email: string;
  password: string;
  role: string;
  rememberMe?: boolean;
}

interface GoogleLoginData {
  idToken: string;
  role: string;
  rememberMe?: boolean;
}

const AuthContext = createContext<AuthContextProps>({
  isAuthenticated: false,
  user: null,
  loading: true, // Initial loading state
  login: async () => { },
  loginWithGoogle: async () => { },
  logout: async () => { },
  refreshUser: async () => false,
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true, // Start with loading set to true
  });

  const router = useRouter();
  const queryClient = useQueryClient();
  const sessionQuery = useSessionQuery();
  const handledInvalidSessionRef = useRef(false);

  const verifySession = useCallback(
    () => getData("/verify-token", {}, { cacheMode: "bypass" }),
    []
  );

  const clearLocalSession = useCallback((redirectTo = "/auth?view=signin") => {
    setAuth({
      isAuthenticated: false,
      user: null,
      loading: false,
    });
    queryClient.removeQueries({ queryKey: QUERY_KEYS.session });

    if (typeof window !== "undefined") {
      localStorage.removeItem("currentUserToken");
      sessionStorage.clear();
    }

    router.replace(redirectTo);
    router.refresh();
  }, [queryClient, router]);

  useEffect(() => {
    if (sessionQuery.isLoading) {
      setAuth((prev) => ({ ...prev, loading: true }));
      return;
    }

    const payload = sessionQuery.data?.data;
    if (payload?.success && payload?.user) {
      handledInvalidSessionRef.current = false;
      setAuth({
        isAuthenticated: true,
        user: payload.user,
        loading: false,
      });
      return;
    }

    if (!handledInvalidSessionRef.current) {
      handledInvalidSessionRef.current = true;
      const returnTo = typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : "/dashboard";
      if (!returnTo.startsWith("/dashboard")) {
        setAuth({ isAuthenticated: false, user: null, loading: false });
        return;
      }
      const params = new URLSearchParams({ view: "signin" });
      params.set("returnTo", returnTo);
      clearLocalSession(`/auth?${params.toString()}`);
    }
  }, [clearLocalSession, sessionQuery.data, sessionQuery.isLoading]);

  // Function to handle login
  const login = async (data: LoginData) => {
    try {
      const response = await postData("/login", data); // Unified login route

      if (response.data.success) {
        try {
          const userResponse = await verifySession();
          if (userResponse.data.success) {
            setAuth({
              isAuthenticated: true,
              user: userResponse.data.user,
              loading: false,
            });
            queryClient.setQueryData(QUERY_KEYS.session, userResponse);
          } else {
            throw new Error("Failed to retrieve user data");
          }
        } catch (verifyError: any) {
          const verifyStatus = Number(verifyError?.response?.status || 0);
          if (verifyStatus === 401) {
            const blockedError: any = new Error(
              "Session cookie was blocked by browser privacy settings. Allow cookies for obaol.com/api.obaol.com and retry."
            );
            blockedError.code = "SESSION_COOKIE_BLOCKED";
            throw blockedError;
          }
          throw verifyError;
        }
      } else {
        throw new Error(response.data.message || "Login failed");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setAuth((prev) => ({ ...prev, loading: false }));
      throw error;
    }
  };

  const loginWithGoogle = async (data: GoogleLoginData) => {
    try {
      const response = await postData("/auth/google", {
        idToken: data.idToken,
        role: data.role,
        intent: "login",
        rememberMe: Boolean(data.rememberMe),
      });

      if (response.data.success) {
        try {
          const userResponse = await verifySession();
          if (userResponse.data.success) {
            setAuth({
              isAuthenticated: true,
              user: userResponse.data.user,
              loading: false,
            });
            queryClient.setQueryData(QUERY_KEYS.session, userResponse);
          } else {
            throw new Error("Failed to retrieve user data");
          }
        } catch (verifyError: any) {
          const verifyStatus = Number(verifyError?.response?.status || 0);
          if (verifyStatus === 401) {
            const blockedError: any = new Error(
              "Session cookie was blocked by browser privacy settings. Allow cookies for obaol.com/api.obaol.com and retry."
            );
            blockedError.code = "SESSION_COOKIE_BLOCKED";
            throw blockedError;
          }
          throw verifyError;
        }
      } else {
        throw new Error(response.data.message || "Google login failed");
      }
    } catch (error: any) {
      console.error("Google login error:", error);
      setAuth((prev) => ({ ...prev, loading: false }));
      throw error;
    }
  };

  // Function to handle logout
  const logout = async () => {
    try {
      try {
        await postData("/auth/logout", {});
      } catch (logoutError) {
        console.warn("Logout API call failed, continuing with local cleanup.", logoutError);
      }
      clearLocalSession("/auth");
      if (typeof window !== "undefined") {
        window.location.href = "/auth";
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const refreshUser = useCallback(async () => {
    try {
      setAuth((prev) => ({ ...prev, loading: true }));
      const userResponse = await verifySession();
      if (userResponse?.data?.success) {
        setAuth({
          isAuthenticated: true,
          user: userResponse.data.user,
          loading: false,
        });
        queryClient.setQueryData(QUERY_KEYS.session, userResponse);
        return true;
      } else {
        clearLocalSession();
        return false;
      }
    } catch (error) {
      console.error("Refresh user error:", error);
      clearLocalSession();
      return false;
    }
  }, [clearLocalSession, queryClient, verifySession]);

  return (
    <AuthContext.Provider value={{ ...auth, login, loginWithGoogle, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
