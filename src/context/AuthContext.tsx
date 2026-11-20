"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  type User,
} from "firebase/auth";
import { firebaseConfigured, getFirebase } from "@/lib/firebase";
import { initializeProfile } from "@/lib/progress";
import { friendlyError } from "@/lib/errors";
interface AuthValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  configured: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      return onAuthStateChanged(
        getFirebase().auth,
        (nextUser) => {
          setUser(nextUser);
          setLoading(false);
          setError(null);
        },
        (failure) => {
          setError(friendlyError(failure));
          setLoading(false);
        },
      );
    } catch (failure) {
      setError(friendlyError(failure));
      setLoading(false);
    }
  }, []);
  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const { auth } = getFirebase();
      await setPersistence(auth, browserLocalPersistence);
      const result = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      await updateProfile(result.user, { displayName: name.trim() });
      await initializeProfile(result.user.uid, name.trim());
      await sendEmailVerification(result.user);
    },
    [],
  );
  const login = useCallback(async (email: string, password: string) => {
    const { auth } = getFirebase();
    await setPersistence(auth, browserLocalPersistence);
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);
  const logout = useCallback(async () => {
    await signOut(getFirebase().auth);
  }, []);
  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      configured: firebaseConfigured,
      register,
      login,
      logout,
    }),
    [user, loading, error, register, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth requires AuthProvider");
  return value;
}
