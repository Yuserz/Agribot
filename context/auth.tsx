import AsyncStorage from "@react-native-async-storage/async-storage";
import { Session, User } from "@supabase/supabase-js";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import { supabase } from "@/utils/supabase";

const GUEST_KEY = "@agribot_guest";

type AuthContextType = {
  user: User | null;
  session: Session | null;
  /** True while the stored session and guest flag are being read. */
  loading: boolean;
  /** Browsing without an account: offline features only. */
  isGuest: boolean;
  continueAsGuest: () => Promise<void>;
  /** Leaves guest mode, or signs out a signed-in user. Works offline. */
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isGuest: false,
  continueAsGuest: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Both reads are local (AsyncStorage), so start-up works offline.
    Promise.all([
      supabase.auth.getSession().then(({ data }) => data.session),
      AsyncStorage.getItem(GUEST_KEY),
    ])
      .then(([storedSession, guestFlag]) => {
        setSession(storedSession);
        setIsGuest(!storedSession && guestFlag === "1");
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) {
        // Signing in ends guest mode.
        setIsGuest(false);
        AsyncStorage.removeItem(GUEST_KEY).catch(() => {});
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const continueAsGuest = useCallback(async () => {
    setIsGuest(true);
    await AsyncStorage.setItem(GUEST_KEY, "1").catch(() => {});
  }, []);

  const signOut = useCallback(async () => {
    setIsGuest(false);
    await AsyncStorage.removeItem(GUEST_KEY).catch(() => {});

    const { error } = await supabase.auth.signOut();
    if (error) {
      // Offline: Supabase can't reach the server and keeps the session.
      // Drop it on this device anyway so logging out always works.
      const storageKey = (supabase.auth as unknown as { storageKey: string }).storageKey;
      await AsyncStorage.removeItem(storageKey).catch(() => {});
      setSession(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        loading,
        isGuest,
        continueAsGuest,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
