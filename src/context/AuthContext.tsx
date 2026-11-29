"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  createGoogleProvider,
  getFirebaseAuth,
  isFirebaseConfigured,
} from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  isConfigured: boolean;
  authToast: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  dismissAuthToast: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authLoading: false,
  isConfigured: false,
  authToast: null,
  signInWithGoogle: async () => {},
  signOutUser: async () => {},
  dismissAuthToast: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [authToast, setAuthToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setAuthToast(message);
  }, []);

  useEffect(() => {
    if (!authToast) return;
    const t = setTimeout(() => setAuthToast(null), 4200);
    return () => clearTimeout(t);
  }, [authToast]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(firebaseUser);
        setAuthLoading(false);
      },
      () => {
        setAuthLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured) {
      showToast("Cloud sync not configured yet — your items stay saved locally");
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      showToast("Saved locally — cloud sync unavailable right now");
      return;
    }

    try {
      const provider = createGoogleProvider();
      await signInWithPopup(auth, provider);
      showToast("Signed in — syncing My Atelier to the cloud");
    } catch (err) {
      const code = (err as { code?: string })?.code || "";
      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
      ) {
        return;
      }
      showToast("Could not sign in right now — continuing in guest mode");
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    try {
      await signOut(auth);
      showToast("Signed out — guest mode active (localStorage)");
    } catch {
      showToast("Could not sign out right now");
    }
  }, [showToast]);

  const dismissAuthToast = useCallback(() => setAuthToast(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isConfigured: isFirebaseConfigured,
        authToast,
        signInWithGoogle,
        signOutUser,
        dismissAuthToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
