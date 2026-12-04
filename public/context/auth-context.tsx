"use client";
import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  useMeQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
} from "@/store/api/auth-api";
import { baseApi } from "@/store/api/base-api";
import { useAppDispatch, resetInvestigation } from "@/store/investigation";
import { friendlyError } from "@/lib/errors";
import type { Player } from "@/types/auth";
interface AuthValue {
  user: Player | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const { currentData, isLoading, error, refetch } = useMeQuery(undefined, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const [registerPlayer] = useRegisterMutation();
  const [loginPlayer] = useLoginMutation();
  const [logoutPlayer] = useLogoutMutation();
  const dispatch = useAppDispatch();
  const user = currentData?.user ?? null;
  const previous = useRef<number | null>(null);
  useEffect(() => {
    if (previous.current !== user?.id) {
      dispatch(resetInvestigation());
      previous.current = user?.id ?? null;
    }
  }, [user?.id, dispatch]);
  const register = useCallback(
    async (username: string, email: string, password: string) => {
      await registerPlayer({ username, email, password }).unwrap();
      await refetch().unwrap();
    },
    [registerPlayer, refetch],
  );
  const login = useCallback(
    async (email: string, password: string) => {
      await loginPlayer({ email, password }).unwrap();
      await refetch().unwrap();
    },
    [loginPlayer, refetch],
  );
  const logout = useCallback(async () => {
    await logoutPlayer().unwrap();
    dispatch(baseApi.util.resetApiState());
    dispatch(resetInvestigation());
  }, [logoutPlayer, dispatch]);
  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);
  const value = useMemo(
    () => ({
      user,
      loading: isLoading,
      error: error ? friendlyError(error) : null,
      retry,
      register,
      login,
      logout,
    }),
    [user, isLoading, error, retry, register, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth requires AuthProvider");
  return value;
}
