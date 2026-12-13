"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import axios from "axios";
import SessionExpiredAlert from "@/components/session-expired-alert";
import { ParkSetup } from "./park-setup-dialog";
import { useSessionStorage } from "@/hooks/use-storage"

// const TOKEN_KEY = "token";

interface AuthContextValue {
  showLoginDialog: boolean;
  setShowLoginDialog: (value: boolean) => void;
  isAuthenticated: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  authTokenKey?: string
  children: ReactNode;
}

export default function AuthProvider({ authTokenKey = "auth-token", children }: AuthProviderProps) {
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showSetupDialog, setShowSetupDialog] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [ authToken, setAuthToken ] = useSessionStorage(authTokenKey, "")
  const [ parkData, setParkData ] = useSessionStorage("park-data", {})

  const logout = useCallback(() => {
    // sessionStorage.removeItem(TOKEN_KEY);
    setAuthToken("")
    setIsAuthenticated(false);
    setShowLoginDialog(true);
  }, []);

  // Check token on mount
  useEffect(() => {
    // const authToken = sessionStorage.getItem(TOKEN_KEY);
    if (!authToken || !parkData.id) {
      setShowLoginDialog(true);
    } else {
      setIsAuthenticated(true);
    }
    if(parkData.id && !(parkData.latitude && parkData.longitude)){
      setShowSetupDialog(true)
    }
  }, []);

  // Catch 401s from any axios call and surface the dialog
  useEffect(() => {
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // sessionStorage.removeItem(TOKEN_KEY);
          setAuthToken("")
          setIsAuthenticated(false);
          setShowLoginDialog(true);
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptorId);
    };
  }, []);

  // Cross-tab: if the token is cleared in another tab, reflect it here too
  useEffect(() => {
    function handleStorageChange(e: StorageEvent) {
    //   if (e.key === TOKEN_KEY && !e.newValue) { 
    if (e.key === authTokenKey && !e.newValue) {
        setIsAuthenticated(false);
        setShowLoginDialog(true);
      }
    }
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const value: AuthContextValue = {
    showLoginDialog,
    setShowLoginDialog,
    isAuthenticated,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SessionExpiredAlert
        open={showLoginDialog}
        onClose={() => setShowLoginDialog(false)}
      />
      <ParkSetup
        open={showSetupDialog}
        onClose={() => setShowSetupDialog(false)}
      />
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}