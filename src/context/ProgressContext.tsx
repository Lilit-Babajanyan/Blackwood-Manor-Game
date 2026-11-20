"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import {
  discoverClue,
  subscribeToClues,
  type DiscoveredClue,
} from "@/lib/progress";
import { friendlyError } from "@/lib/errors";
interface ProgressValue {
  clues: DiscoveredClue[];
  loading: boolean;
  error: string | null;
  fromCache: boolean;
  save: (id: string) => Promise<void>;
  retry: () => void;
}
const ProgressContext = createContext<ProgressValue | null>(null);
export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, setState] = useState<{
    uid: string | undefined;
    clues: DiscoveredClue[];
    loading: boolean;
    error: string | null;
    fromCache: boolean;
  }>({
    uid: undefined,
    clues: [],
    loading: false,
    error: null,
    fromCache: false,
  });
  const [attempt, setAttempt] = useState(0);
  const identity = useRef(uid);
  identity.current = uid;
  useEffect(() => {
    setState({ uid, clues: [], loading: !!uid, error: null, fromCache: false });
    if (!uid) return;
    let active = true;
    try {
      const unsubscribe = subscribeToClues(
        uid,
        (clues, fromCache) => {
          if (active)
            setState({ uid, clues, loading: false, error: null, fromCache });
        },
        (error) => {
          if (active)
            setState({
              uid,
              clues: [],
              loading: false,
              error: friendlyError(error),
              fromCache: false,
            });
        },
      );
      return () => {
        active = false;
        unsubscribe();
      };
    } catch (error) {
      setState({
        uid,
        clues: [],
        loading: false,
        error: friendlyError(error),
        fromCache: false,
      });
    }
  }, [uid, attempt]);
  const save = useCallback(
    async (id: string) => {
      if (!uid) throw new Error("Sign in before saving evidence.");
      await discoverClue(uid, id);
      // Subscription, rather than optimistic Redux state, is the source of truth.
      if (identity.current !== uid)
        throw new Error("Your session changed. Please reopen the clue.");
    },
    [uid],
  );
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const value = useMemo(
    () => ({
      clues: state.uid === uid ? state.clues : [],
      loading: !!uid && (state.uid !== uid || state.loading),
      error: state.uid === uid ? state.error : null,
      fromCache: state.uid === uid && state.fromCache,
      save,
      retry,
    }),
    [uid, state, save, retry],
  );
  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}
export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) throw new Error("useProgress requires ProgressProvider");
  return value;
}
